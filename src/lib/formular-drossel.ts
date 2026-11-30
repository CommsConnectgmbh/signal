// Dauerhafte Drossel fuer die oeffentlichen Formulare (Sicherheitswelle 6).
//
// Zaehler liegt in der Supabase-Datenbank smart-signals-portal (Schema
// web_form, Migration 20261130200000_web_form_drossel.sql im Repo signal) und
// gilt gemeinsam fuer smart-signals.de, case-connect.de und comms-connect.de.
// Verbunden wird mit der eigenen Rolle web_form_limiter, die nur
// web_form.hit() ausfuehren darf, ueber den Supabase-Pooler mit gepinnter
// Supabase-Root-CA. Ohne Konfiguration oder bei jedem Fehler wirft die
// Funktion: die Formulare antworten dann mit 503 (fail-closed) und
// verschicken nichts.
//
// Diese Datei ist in allen drei Repos wortgleich.

import postgres from "postgres";

export type DrosselErgebnis = "ok" | "global" | "ip" | "email_hour" | "email_day";
export type Drossel = (scope: string, ip: string, email: string) => Promise<DrosselErgebnis>;

const ANTWORTEN: ReadonlySet<string> = new Set(["ok", "global", "ip", "email_hour", "email_day"]);

/** Supabase Root 2021 CA (sha256 80:70:25:AD:...:72:E6:CA:FA, gueltig bis 26.04.2031). */
export const SUPABASE_ROOT_CA = `-----BEGIN CERTIFICATE-----
MIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL
BQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l
dyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh
c2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow
azELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD
YXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug
Um9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW
QyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q
DmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2
GtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi
cvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4
O4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt
NaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX
uXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt
aUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU
tVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b
VW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6
jB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx
Cea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2
CMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P
o/bKiIz+Fq8=
-----END CERTIFICATE-----
`;

const POOLER_HOST = /^aws-[0-9]+-eu-central-1\.pooler\.supabase\.com$/;

type Sql = ReturnType<typeof postgres>;
let verbindung: Sql | null = null;
let verbindungsUrl = "";

/** Prueft die Verbindungs-URL: nur Supabase-Pooler, nur Rolle web_form_limiter. */
export function pruefeUrl(url: string): URL {
  const u = new URL(url);
  if (u.protocol !== "postgres:" && u.protocol !== "postgresql:") throw new Error("Drossel: falsches Protokoll");
  if (!POOLER_HOST.test(u.hostname)) throw new Error("Drossel: Host ist nicht der Supabase-Pooler");
  if (!/^web_form_limiter\.[a-z0-9]{20}$/.test(decodeURIComponent(u.username))) throw new Error("Drossel: falsche Rolle");
  if (!u.password) throw new Error("Drossel: Passwort fehlt");
  return u;
}

function holeVerbindung(url: string): Sql {
  if (verbindung && verbindungsUrl === url) return verbindung;
  const u = pruefeUrl(url);
  verbindung = postgres(url, {
    prepare: false,
    max: 1,
    idle_timeout: 20,
    connect_timeout: 5,
    ssl: { ca: SUPABASE_ROOT_CA, rejectUnauthorized: true, servername: u.hostname },
  });
  verbindungsUrl = url;
  return verbindung;
}

/** Ergebnis von web_form.hit() pruefen: alles ausser den fuenf bekannten Werten ist ein Fehler. */
export function pruefeAntwort(r: unknown): DrosselErgebnis {
  if (typeof r !== "string" || !ANTWORTEN.has(r)) throw new Error("Drossel: unerwartete Antwort");
  return r as DrosselErgebnis;
}

/** Echte Drossel. Wirft bei fehlender Konfiguration, Verbindungs- oder Datenbankfehler. */
export const formularDrossel: Drossel = async (scope, ip, email) => {
  const url = process.env.FORM_LIMIT_DB_URL;
  if (!url) throw new Error("Drossel: FORM_LIMIT_DB_URL fehlt");
  const sql = holeVerbindung(url);
  const zeilen = await sql`select web_form.hit(${scope}, ${ip}, ${email}) as r`;
  return pruefeAntwort(zeilen[0]?.r);
};

/** Client-IP hinter Vercel: x-real-ip, sonst der erste Eintrag aus x-forwarded-for. */
export function clientIp(get: (name: string) => string | null | undefined): string {
  const real = (get("x-real-ip") || "").trim();
  if (real) return real.slice(0, 100);
  return (get("x-forwarded-for") || "").split(",")[0].trim().slice(0, 100);
}

/**
 * Mindestzeit zwischen Anzeige und Absenden. Das Formular schickt _t = vergangene
 * Millisekunden seit dem Anzeigen. Fehlt der Wert, ist die Seite veraltet oder der
 * Aufruf kommt nicht vom Formular ("neu_laden"); unter 3 Sekunden gilt als Bot ("zu_schnell").
 */
export const MINDESTZEIT_MS = 3000;
export function pruefeZeit(t: unknown): "ok" | "zu_schnell" | "neu_laden" {
  const n = typeof t === "number" ? t : typeof t === "string" && t.trim() !== "" ? Number(t) : NaN;
  if (!Number.isFinite(n) || n < 0) return "neu_laden";
  return n < MINDESTZEIT_MS ? "zu_schnell" : "ok";
}
