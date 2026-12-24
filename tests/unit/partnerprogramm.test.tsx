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
const ohne = produkte.filter((p) => p.partnerprogramm === "keins");
const namen = (liste: { name: string }[]) => liste.map((p) => p.name).sort();
const treffer = (html: string, muster: RegExp) => [...html.matchAll(muster)].map((m) => text(m[1]).trim());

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
    // Ganze Namen vergleichen: "Obacht" steckt auch in "Obacht Talents".
    expect(treffer(sortiment, /alt="Ansicht von ([^"]*)"/g).sort()).toEqual(namen(aktiv));
    expect(treffer(sortiment, /<h3 class="mt-2[^"]*">([^<]*)<\/h3>/g).sort()).toEqual(namen(aktiv));
  });

  it("nennt jedes Produkt ohne Programm, und nur diese", () => {
    const satz = /Für ([^.]*?) gibt es derzeit kein Partnerprogramm\./.exec(text(start))?.[1] ?? "";
    expect(satz.split(/, | und /).sort()).toEqual(namen(ohne));
  });
});

describe("Verfügbarkeit", () => {
  it("zeigt je Produkt genau eine Zeile mit dem Stand aus den Produktdaten", () => {
    const zellen = [...renderToStaticMarkup(<ProduktePage />).matchAll(/<tr class="border-b border-border align-top">(.*?)<\/tr>/g)].map((z) => treffer(z[1], /<td[^>]*>(.*?)<\/td>/g));
    expect(zellen.map((z) => [z[0], z[3]])).toEqual(produkte.map((p) => [p.name, p.status === "live" ? "Verfügbar" : "In Vorbereitung"]));
  });

  it("hat für jedes verfügbare Produkt ein Symbol auf /links", () => {
    for (const p of produkte.filter((p) => p.status === "live")) expect(existsSync(oeffentlich("images/icons", `${p.slug}.png`)), p.slug).toBe(true);
  });
});
