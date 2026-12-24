import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { metadata as linksMeta } from "@/app/links/page";
import { metadata as produkteMeta } from "@/app/produkte/page";
import { produkte, produktnamen, produktzahlWort } from "@/lib/produkte";

import { pdfText } from "./pdftext";

const ZAHLWORT: Record<string, number> = {
  drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12,
};

function dateien(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? dateien(p) : /\.tsx?$/.test(n) ? [p] : [];
  });
}

describe("Produktzahl", () => {
  it("kommt aus der Produktliste", () => {
    expect(ZAHLWORT[produktzahlWort]).toBe(produkte.length);
  });

  it("steht nirgends von Hand im Text", () => {
    const vonHand = /\b(\d+|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)\s+(eigene\s+)?(Software-Produkte|Produkte|Apps)\b/i;
    const treffer = dateien(path.join(process.cwd(), "src")).filter((f) => vonHand.test(readFileSync(f, "utf8")));
    expect(treffer).toEqual([]);
  });

  it("nennt in den Metadaten jedes Produkt", () => {
    for (const p of produkte) {
      expect(produktnamen).toContain(p.name);
      expect(produkteMeta.description).toContain(p.name);
      expect(linksMeta.description).toContain(p.name);
    }
  });
});

describe("Zusagen zur Prüfung", () => {
  const ZUSAGE = /prüf(ungs)?-?\s*(sicher|fest)|(revisions|rechts|finanzamts?)-?\s*sicher|gobd-?\s*(konform|sicher)/i;
  const flyerDir = path.join(process.cwd(), "public/flyer");
  const flyer = readdirSync(flyerDir).filter((n) => n.endsWith(".pdf"));

  it("erkennt die Wortformen", () => {
    for (const w of ["prüfsicher", "Bewirtung prüfungssicher", "prüfungsfest", "revisionssicher", "GoBD-konform"]) expect(w).toMatch(ZUSAGE);
    expect("Angaben prüfen, sicher anmelden").not.toMatch(ZUSAGE);
  });

  it("stehen in keinem Seitentext", () => {
    const treffer = dateien(path.join(process.cwd(), "src")).filter((f) => ZUSAGE.test(readFileSync(f, "utf8")));
    expect(treffer).toEqual([]);
  });

  it.each(flyer)("stehen nicht im Flyer %s", (name) => {
    const text = pdfText(readFileSync(path.join(flyerDir, name)));
    // Ohne lesbaren Text wäre die Prüfung wertlos.
    expect(text).toContain("Comms Connect GmbH");
    expect(text).not.toMatch(ZUSAGE);
  });
});
