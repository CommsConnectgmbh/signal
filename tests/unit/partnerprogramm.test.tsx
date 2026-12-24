import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import HomePage from "@/app/page";
import ProduktePage from "@/app/produkte/page";
import { produkte } from "@/lib/produkte";

import { pdfText } from "./pdftext";

const oeffentlich = (...teile: string[]) => path.join(process.cwd(), "public", ...teile);
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const start = renderToStaticMarkup(<HomePage />);
const aktiv = produkte.filter((p) => p.partnerprogramm === "aktiv");

describe("Partnerprogramm", () => {
  it.each(produkte.filter((p) => existsSync(oeffentlich("flyer", `${p.slug}.pdf`))).map((p) => [p.slug, p.partnerprogramm] as const))(
    "Stand von %s widerspricht dem Flyer nicht",
    (slug, stand) => {
      const flyer = pdfText(readFileSync(oeffentlich("flyer", `${slug}.pdf`))).replace(/\s+/g, " ");
      if (/bewusst keins|keine Vermittlungsprovision/i.test(flyer)) expect(stand).toBe("keins");
    },
  );

  it("zählt und zeigt auf der Startseite nur aktive Programme", () => {
    expect(text(start)).toMatch(new RegExp(`Aktive Programme\\s+${aktiv.length}\\b`));
    const sortiment = start.slice(start.indexOf('id="sortiment"'), start.indexOf("So läuft es ab"));
    for (const p of produkte) expect(sortiment.includes(`Ansicht von ${p.name.replace("&", "&amp;")}"`), p.name).toBe(p.partnerprogramm === "aktiv");
  });
});

describe("Verfügbarkeit", () => {
  it("nennt nur Produkte live, die auch die Produktseite als verfügbar führt", () => {
    const genannt = /Die Software für (.*?) ist bereits live/.exec(text(start))?.[1] ?? "";
    const zeilen = renderToStaticMarkup(<ProduktePage />).match(/<tr.*?<\/tr>/g) ?? [];
    const inPlanung = produkte.filter((p) => genannt.includes(p.name));
    expect(inPlanung.length).toBeGreaterThan(0);
    for (const p of inPlanung) expect(text(zeilen.find((z) => text(z).trim().startsWith(p.name + " ")) ?? ""), p.name).toContain("Verfügbar");
  });

  it("hat für jedes verfügbare Produkt ein Symbol auf /links", () => {
    for (const p of produkte.filter((p) => p.status === "live")) expect(existsSync(oeffentlich("images/icons", `${p.slug}.png`)), p.slug).toBe(true);
  });
});
