import { beforeEach, describe, expect, it, vi } from "vitest";

// Sicherheitswelle 6: Kontaktformular als Mail-Relay und CRM-Schreibweg.
// Resend, CRM (supabase-js) und Drossel sind Doubles, die jeden Aufruf mitschreiben.

const mails: { to: string; subject: string; html?: string; text?: string; replyTo?: string }[] = [];
vi.mock("resend", () => ({
  Resend: class {
    emails = {
      send: async (m: (typeof mails)[number]) => (mails.push(m), { data: { id: "x" }, error: null }),
    };
  },
}));
vi.mock("next/server", async (orig) => {
  const mod = await orig<typeof import("next/server")>();
  return { ...mod, after: () => undefined };
});

type CrmAufruf = { tabelle: string; art: string; wert: unknown };
const crmAufrufe: CrmAufruf[] = [];
let bekannterKontakt: { account_id: string; account_name_cache: string } | null = null;
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from(tabelle: string) {
      const kette = {
        select: () => kette,
        ilike: (_spalte: string, wert: string) => (crmAufrufe.push({ tabelle, art: "ilike", wert }), kette),
        limit: () => kette,
        maybeSingle: async () => ({ data: bekannterKontakt, error: null }),
        single: async () => ({ data: { id: "neuer-account" }, error: null }),
        insert: (wert: unknown) => {
          crmAufrufe.push({ tabelle, art: "insert", wert });
          const ergebnis = { error: null, select: () => kette };
          return ergebnis;
        },
        update: (wert: unknown) => (crmAufrufe.push({ tabelle, art: "update", wert }), kette),
      };
      return kette;
    },
  }),
}));

const drosselAufrufe: [string, string, string][] = [];
let drosselAntwort: string | Error = "ok";
vi.mock("@/lib/formular-drossel", async (orig) => {
  const mod = await orig<typeof import("@/lib/formular-drossel")>();
  return {
    ...mod,
    formularDrossel: async (scope: string, ip: string, email: string) => {
      drosselAufrufe.push([scope, ip, email]);
      if (drosselAntwort instanceof Error) throw drosselAntwort;
      return drosselAntwort;
    },
  };
});

const { POST } = await import("@/app/api/contact/route");

const SPAM = {
  vorname: "Gewinn",
  nachname: "Jetzt-klicken",
  firmenname: "https://spam.example/firma",
  telefon: "+49 1 SPAMTELEFON",
  beschreibung: "Kaufen Sie hier: https://spam.example/text",
};

function anfrage(body: Record<string, unknown>, ip = "203.0.113.7") {
  return new Request("https://smart-signals.de/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": ip, "x-forwarded-for": "198.51.100.1, 10.0.0.1" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  mails.length = 0;
  crmAufrufe.length = 0;
  drosselAufrufe.length = 0;
  drosselAntwort = "ok";
  bekannterKontakt = null;
  process.env.RESEND_API_KEY = "test";
  process.env.SUPABASE_URL_CRM = "https://crm.example";
  process.env.SUPABASE_SERVICE_ROLE_KEY_CRM = "test";
});

describe("Bestätigung an den Absender enthält keinen Formularwert", () => {
  for (const produkt of ["Partnerprogramm", "Belegify", "<b>Produkt frei gewählt</b>"]) {
    it(`produkt=${produkt}`, async () => {
      const res = await POST(anfrage({ ...SPAM, produkt, email: "opfer@example.org", _t: 5000 }));
      expect(res.status).toBe(200);
      const an = mails.filter((m) => m.to === "opfer@example.org");
      expect(an).toHaveLength(1);
      // Inhalt = Betreff, HTML und Text. Die Adresse steht nur im Empfaenger-Feld.
      const inhalt = `${an[0].subject}\n${an[0].html}\n${an[0].text}`;
      const verboten = [...Object.values(SPAM), "spam.example", "SPAMTELEFON", "Gewinn", "opfer@example.org"];
      if (produkt !== "Partnerprogramm") verboten.push(produkt, "Produkt frei");
      for (const wert of verboten) expect(inhalt).not.toContain(wert);
      expect(an[0].subject).toMatch(produkt === "Partnerprogramm" ? /^Deine Anmeldung zum Smart Signals Partnerprogramm$/ : /^Ihre Anfrage bei Smart Signals ist angekommen$/);
      expect(an[0].html).toContain("Comms Connect GmbH");
    });
  }

  it("interne Mail geht weiter mit allen Angaben an das eigene Postfach", async () => {
    await POST(anfrage({ ...SPAM, produkt: "Belegify", email: "opfer@example.org", _t: 5000 }));
    const intern = mails.filter((m) => m.to !== "opfer@example.org");
    expect(intern).toHaveLength(1);
    expect(intern[0].text).toContain("Kaufen Sie hier");
  });
});

describe("Drossel, Honeypot und Mindestzeit", () => {
  it("Drossel bekommt Scope, IP aus x-real-ip und E-Mail", async () => {
    await POST(anfrage({ firmenname: "A", email: "a@b.de", _t: 5000 }));
    expect(drosselAufrufe).toEqual([["smart-signals-kontakt", "203.0.113.7", "a@b.de"]]);
  });

  for (const grund of ["global", "ip", "email_hour", "email_day"]) {
    it(`Drossel ${grund}: 429, keine Mail, kein CRM`, async () => {
      drosselAntwort = grund;
      const res = await POST(anfrage({ firmenname: "A", email: "a@b.de", _t: 5000 }));
      expect(res.status).toBe(429);
      expect(mails).toHaveLength(0);
      expect(crmAufrufe).toHaveLength(0);
    });
  }

  it("Drossel nicht erreichbar: 503, keine Mail, kein CRM (fail-closed)", async () => {
    drosselAntwort = new Error("weg");
    const res = await POST(anfrage({ firmenname: "A", email: "a@b.de", _t: 5000 }));
    expect(res.status).toBe(503);
    expect(mails).toHaveLength(0);
    expect(crmAufrufe).toHaveLength(0);
  });

  it("Honeypot: 204 ohne Drossel, Mail oder CRM", async () => {
    const res = await POST(anfrage({ firmenname: "A", email: "a@b.de", _t: 5000, _honey: "x" }));
    expect(res.status).toBe(204);
    expect(drosselAufrufe).toHaveLength(0);
    expect(mails).toHaveLength(0);
  });

  for (const t of [undefined, "", "abc", -5, 0, 2999]) {
    it(`_t=${String(t)}: 400 ohne Drossel, Mail oder CRM`, async () => {
      const res = await POST(anfrage({ firmenname: "A", email: "a@b.de", ...(t === undefined ? {} : { _t: t }) }));
      expect(res.status).toBe(400);
      expect(drosselAufrufe).toHaveLength(0);
      expect(mails).toHaveLength(0);
      expect(crmAufrufe).toHaveLength(0);
    });
  }

  for (const email of ["a@b.de, c@d.de", "a@b.de;c@d.de", "Name <a@b.de>", "a b@c.de", "kein-at.de"]) {
    it(`E-Mail ${JSON.stringify(email)} abgelehnt`, async () => {
      const res = await POST(anfrage({ firmenname: "A", email, _t: 5000 }));
      expect(res.status).toBe(400);
      expect(mails).toHaveLength(0);
    });
  }
});

describe("CRM: nie an bestehende Accounts schreiben", () => {
  it("bekannte Adresse: offene Aufgabe ohne Account, kein Insert in accounts/account_activities", async () => {
    bekannterKontakt = { account_id: "bestand-1", account_name_cache: "Bestandskunde AG" };
    const res = await POST(anfrage({ firmenname: "Fremd", email: "chef@bestand.de", beschreibung: "untergeschoben", _t: 5000 }));
    expect(res.status).toBe(200);
    const inserts = crmAufrufe.filter((a) => a.art === "insert");
    expect(inserts.map((a) => a.tabelle)).toEqual(["reminders"]);
    const r = inserts[0].wert as Record<string, unknown>;
    expect(r.account_id).toBeNull();
    expect(r.status).toBeUndefined();
    expect(r.source).toBe("manual");
    expect(String(r.body)).toContain("ungeprüft");
    expect(crmAufrufe.some((a) => a.art === "update")).toBe(false);
  });

  it("bekannter Kontakt OHNE Account: ebenfalls nur Aufgabe, kein neuer Account", async () => {
    bekannterKontakt = { account_id: null as unknown as string, account_name_cache: "" };
    await POST(anfrage({ firmenname: "Fremd", email: "kontakt@ohne-account.de", _t: 5000 }));
    expect(crmAufrufe.filter((a) => a.art === "insert").map((a) => a.tabelle)).toEqual(["reminders"]);
  });

  it("neue Adresse: neuer Account mit Kontakt und Notiz (wie bisher)", async () => {
    await POST(anfrage({ firmenname: "Neu GmbH", email: "neu@example.org", _t: 5000 }));
    expect(crmAufrufe.filter((a) => a.art === "insert").map((a) => a.tabelle)).toEqual([
      "accounts",
      "account_contacts",
      "account_activities",
    ]);
  });

  it("ilike-Platzhalter aus der Eingabe sind maskiert", async () => {
    await POST(anfrage({ firmenname: "A", email: "%_x\\y@b.de", _t: 5000 }));
    expect(crmAufrufe.find((a) => a.art === "ilike")?.wert).toBe("\\%\\_x\\\\y@b.de");
  });
});
