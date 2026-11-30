import { describe, expect, it } from "vitest";
import { clientIp, pruefeAntwort, pruefeUrl, pruefeZeit, SUPABASE_ROOT_CA } from "@/lib/formular-drossel";
import { X509Certificate } from "node:crypto";

describe("formular-drossel", () => {
  it("pruefeUrl: nur Supabase-Pooler in eu-central-1 mit Rolle web_form_limiter", () => {
    const ok = "postgresql://web_form_limiter.fioxjsrznbqliaxgafkx:geheim@aws-1-eu-central-1.pooler.supabase.com:6543/postgres";
    expect(pruefeUrl(ok).hostname).toBe("aws-1-eu-central-1.pooler.supabase.com");
    for (const falsch of [
      "postgresql://postgres.fioxjsrznbqliaxgafkx:geheim@aws-1-eu-central-1.pooler.supabase.com:6543/postgres",
      "postgresql://web_form_limiter.fioxjsrznbqliaxgafkx:geheim@evil.example:6543/postgres",
      "postgresql://web_form_limiter.fioxjsrznbqliaxgafkx:geheim@aws-1-eu-central-1.pooler.supabase.com.evil.example:6543/postgres",
      "postgresql://web_form_limiter.fioxjsrznbqliaxgafkx@aws-1-eu-central-1.pooler.supabase.com:6543/postgres",
      "https://web_form_limiter.fioxjsrznbqliaxgafkx:geheim@aws-1-eu-central-1.pooler.supabase.com/",
    ])
      expect(() => pruefeUrl(falsch)).toThrow();
  });

  it("pruefeAntwort: nur die fuenf bekannten Werte", () => {
    for (const w of ["ok", "global", "ip", "email_hour", "email_day"]) expect(pruefeAntwort(w)).toBe(w);
    for (const w of [undefined, null, "", "OK", "true", 1, true]) expect(() => pruefeAntwort(w)).toThrow();
  });

  it("pruefeZeit", () => {
    expect(pruefeZeit(3000)).toBe("ok");
    expect(pruefeZeit("4000")).toBe("ok");
    expect(pruefeZeit(2999)).toBe("zu_schnell");
    expect(pruefeZeit(0)).toBe("zu_schnell");
    for (const w of [undefined, null, "", "x", -1, NaN, Infinity, {}]) expect(pruefeZeit(w)).toBe("neu_laden");
  });

  it("clientIp: x-real-ip vor x-forwarded-for", () => {
    const h = (o: Record<string, string>) => (n: string) => o[n];
    expect(clientIp(h({ "x-real-ip": "1.2.3.4", "x-forwarded-for": "5.6.7.8" }))).toBe("1.2.3.4");
    expect(clientIp(h({ "x-forwarded-for": "5.6.7.8, 10.0.0.1" }))).toBe("5.6.7.8");
    expect(clientIp(h({}))).toBe("");
  });

  it("gepinnte CA ist die Supabase Root 2021 CA", () => {
    const c = new X509Certificate(SUPABASE_ROOT_CA);
    expect(c.subject).toContain("CN=Supabase Root 2021 CA");
    expect(c.fingerprint256).toBe("80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA");
  });
});
