import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import HomePage from "@/app/page";
import ProduktePage from "@/app/produkte/page";
import { bestaetigungsmail } from "@/lib/bestaetigungsmail";

import { pdfText } from "./pdftext";

// Aussagen, die am 24.12.2026 gegen Produktseiten, Stores, Vertrag und Code
// geprüft wurden und dort keinen Beleg haben oder überholt sind.
const UEBERHOLT: [string, RegExp][] = [
  ["DealBuddy wird ohne Tipprunden beworben", /Tipprunde|Tippspiel|Sammelkarte/i],
  ["DealBuddy ist veröffentlicht", /vor dem Marktstart/i],
  ["Der Vertrag gilt nicht für alle Produkte", /(ganze|gesamte)s? Portfolio/i],
  ["Der Vertrag kennt eine zweite Stufe", /Downline|keine geworbenen Werber/i],
  ["Provisionssätze stehen auf Partnerseiten der Produkte", /veröffentlichen keine Sätze/i],
  ["Vollständigkeit ist nicht belegt", /vollständige Belege|lückenlos/i],
  ["Nicht alle Produkte laufen nur in der EU", /Produkte laufen auf Servern in der EU|keine Tracker|Hosting in Deutschland/i],
  ["Simvi hat andere Tarife", /4,99 €|Familie Groß/i],
  ["Geschwindigkeit ist nicht belegt", /2 Minuten startklar|innerhalb eines Werktags/i],
];

const flyer = path.join(process.cwd(), "public", "flyer");
const quellen: [string, string][] = [
  ["Startseite", renderToStaticMarkup(<HomePage />).replace(/<[^>]+>/g, " ")],
  ["Produktseite", renderToStaticMarkup(<ProduktePage />).replace(/<[^>]+>/g, " ")],
  ["Bestätigungsmail", Object.values(bestaetigungsmail("partner")).join(" ").replace(/<[^>]+>/g, " ")],
  ...readdirSync(flyer).map((f): [string, string] => [`Flyer ${f}`, pdfText(readFileSync(path.join(flyer, f)))]),
];

describe("Aussagen ohne Beleg", () => {
  it.each(quellen)("%s enthält keine", (_, roh) => {
    const text = roh.replace(/\s+/g, " ");
    expect(text.length).toBeGreaterThan(200);
    expect(UEBERHOLT.filter(([, muster]) => muster.test(text)).map(([grund]) => grund)).toEqual([]);
  });
});
