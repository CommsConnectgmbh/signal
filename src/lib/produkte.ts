// Single Source of Truth für das Smart-Signals-Portfolio.
//
// Smart Signals ist die Produktmarke der Comms Connect GmbH. Auf dieser Seite
// stehen ausschließlich die eigenen Software-Produkte. Telekommunikation
// (Mobilfunk-Brokerage, 5G-Koffer) und CommsOS gehören bewusst NICHT dazu:
// die Marke trägt die Abgrenzung vom Telko-Geschäft und darf nicht wieder
// damit vermischt werden.
//
// Regeln für Einträge:
// - Keine Preise. Preise stehen auf der jeweiligen Produkt-Domain und ändern
//   sich dort, ohne dass jemand an diese Datei denkt.
// - Keine Provisionszahlen. Die stehen im Partnervertrag, nicht öffentlich.
// - Keine Superlative, keine unbelegten Zahlen (siehe DESIGN.md §8).

export type ProduktStatus = "live" | "vorbereitung";
export type ProduktSegment = "betrieb" | "privat";

/**
 * Stand des Partnerprogramms je Produkt.
 * - "aktiv":   Programm läuft, Konditionen stehen als Anlage im Rahmenvertrag
 * - "geplant": Programm soll kommen, ist aber noch nicht aufgelegt
 * - "keins":   bewusst kein Partnerprogramm vorgesehen
 *
 * Wichtig für /partner: unter "Kommt dazu" dürfen nur "geplant"-Produkte
 * stehen. Ein Produkt ohne vorgesehenes Programm dort zu listen, wäre ein
 * Versprechen, das niemand einlösen will.
 */
export type PartnerprogrammStand = "aktiv" | "geplant" | "keins";

export type Produkt = {
  slug: string;
  name: string;
  /** Kurzes Kategorie-Label über dem Titel. */
  kategorie: string;
  segment: ProduktSegment;
  /** Eine Zeile, was das Produkt tut. */
  claim: string;
  /** Zwei bis drei Sätze für die Detailkarte. */
  beschreibung: string;
  zielgruppe: string;
  punkte: string[];
  url: string;
  /** Anzeigename der Domain, ohne Protokoll. */
  domain: string;
  status: ProduktStatus;
  partnerprogramm: PartnerprogrammStand;
  /** Auf der Startseite groß ausgespielt. */
  featured?: boolean;
};

export const produkte: Produkt[] = [
  {
    slug: "belegify",
    name: "Belegify",
    kategorie: "Buchhaltung",
    segment: "betrieb",
    claim: "Belege erfassen und Angaben prüfen.",
    beschreibung:
      "Belegify erfasst Kassenbons, Rechnungen und Bewirtungsbelege per Foto, Sprachnachricht, Messenger oder E-Mail. Die App liest die Belegdaten aus und ermöglicht es, sie zu prüfen und zu korrigieren. Bei Bewirtungen fragt sie Anlass und Teilnehmer ab und erfasst das Trinkgeld.",
    zielgruppe: "Selbstständige, kleine Betriebe, Steuerkanzleien",
    punkte: [
      "Bewirtungsbeleg mit Anlass, Teilnehmern und Trinkgeld",
      "Aufteilung 70/30 und PDF mit Korrekturhistorie",
      "DATEV-fertig für sevDesk, Lexware und DATEV",
    ],
    url: "https://belegify.app",
    domain: "belegify.app",
    status: "live",
    partnerprogramm: "aktiv",
    featured: true,
  },
  {
    slug: "obacht",
    name: "Obacht",
    kategorie: "Personaleinsatz",
    segment: "betrieb",
    claim: "Wer arbeitet heute an welchem Standort.",
    beschreibung:
      "Personaleinsatz, Zeiterfassung und Ausrüstungsverwaltung für Betriebe, die an wechselnden Standorten arbeiten. Die Leitung sieht in einer Ansicht, wer eingeteilt ist, wer eingestempelt hat und welches Gerät ausgegeben wurde.",
    zielgruppe: "Handwerk, Gastronomie, Sicherheitsdienste, Veranstalter",
    punkte: [
      "Einsatzplanung je Standort",
      "Zeiterfassung per App, Scan oder Anruf",
      "Ausrüstung mit lückenlosem Ausgabe-Protokoll",
    ],
    url: "https://obacht.app",
    domain: "obacht.app",
    status: "live",
    partnerprogramm: "aktiv",
    featured: true,
  },
  {
    slug: "obacht-talents",
    name: "Obacht Talents",
    kategorie: "Personalvermittlung",
    segment: "betrieb",
    claim: "Fachkräfte und Schichtpersonal finden.",
    beschreibung:
      "Vermittlungsportal für freie Fachkräfte und Schichtpersonal. Betriebe schreiben ihren Bedarf aus, passende Profile werden vorgeschlagen, die Vermittlung läuft über die Plattform.",
    zielgruppe: "Betriebe mit Personalbedarf, Freelancer, Schichtkräfte",
    punkte: [
      "Zwei Segmente: Fachkräfte und Schichtpersonal",
      "Vorschläge statt Lebenslauf-Stapel",
      "Optional an Obacht angebunden",
    ],
    url: "https://talents.obacht.app",
    domain: "talents.obacht.app",
    // Registrierung für Talente und Firmen ist öffentlich offen (geprüft 24.12.2026).
    status: "live",
    partnerprogramm: "geplant",
  },
  {
    slug: "conduit",
    name: "Conduit",
    kategorie: "Arbeiten von unterwegs",
    segment: "betrieb",
    claim: "Der eigene Rechner, bedienbar vom Handy.",
    beschreibung:
      "Conduit verbindet das Handy mit dem KI-Assistenten auf dem eigenen Rechner. Aufträge unterwegs diktieren, Ergebnisse später am Schreibtisch weiterverwenden.",
    zielgruppe: "Selbstständige und Teams, die viel unterwegs sind",
    punkte: [
      "Text und Sprache",
      "Kopplung ohne fremden Cloud-Account",
      "Als App und im Browser",
    ],
    url: "https://tryconduit.de",
    domain: "tryconduit.de",
    status: "live",
    partnerprogramm: "aktiv",
  },
  {
    slug: "simvi",
    name: "Simvi",
    kategorie: "Familie",
    segment: "privat",
    claim: "Messenger und Notruf für Großeltern.",
    beschreibung:
      "Nachrichten, Videoanrufe und Notruf in einer Oberfläche, die für ältere Menschen gebaut ist. Eingerichtet wird sie von der Familie, bedient wird sie mit großen Flächen und klarer Schrift.",
    zielgruppe: "Familien mit älteren Angehörigen",
    punkte: [
      "Große Bedienelemente, keine Menü-Ebenen",
      "Einrichtung per Kopplungscode durch die Familie",
      "Notruf an hinterlegte Kontakte",
    ],
    url: "https://simvi.de",
    domain: "simvi.de",
    status: "live",
    partnerprogramm: "aktiv",
  },
  {
    slug: "swing-and-savor",
    name: "Swing & Savor",
    kategorie: "Golf",
    segment: "privat",
    claim: "Golfrunden planen und auswerten.",
    beschreibung:
      "App für Golfrunden im Freundeskreis: Turniere anlegen, Ergebnisse eintragen, Wertungen nachvollziehen.",
    zielgruppe: "Golfer und private Turnierrunden",
    punkte: ["Turniere und Wertungen", "Ergebnisse direkt auf dem Platz", "Für Gruppen ausgelegt"],
    url: "https://swingandsavor.at",
    domain: "swingandsavor.at",
    status: "live",
    partnerprogramm: "aktiv",
  },
  {
    slug: "tagesteller",
    name: "Tagesteller",
    kategorie: "Gastronomie",
    segment: "betrieb",
    claim: "Schau, was es heute gibt.",
    beschreibung:
      "Gäste sehen auf einer Karte, wo es heute Mittag was gibt, ohne Konto und ohne Umweg. Betriebe pflegen ihr Angebot, indem sie ein Foto ihres Aushangs an einen Telegram-Bot schicken.",
    zielgruppe: "Wirtshäuser, Bäckereien, Metzgereien, Imbisse und Kantinen",
    punkte: [
      "Ein Foto genügt zur Pflege",
      "Basis-Eintrag kostenlos",
      "Keine Bestellung, keine Provision auf den Umsatz",
    ],
    url: "https://tagesteller.app",
    domain: "tagesteller.app",
    status: "live",
    partnerprogramm: "geplant",
  },
  {
    slug: "dealbuddy",
    name: "DealBuddy",
    kategorie: "Freundeskreis",
    segment: "privat",
    // Sprachregel aus /Volumes/Code/Vertrieb/README.md: DealBuddy verwendet nie
    // die Wörter Wette, Einsatz, Quote oder Gewinn. Formulierungen deshalb an
    // die freigegebene Flyer-Copy angeglichen.
    claim: "Challenges und Tipprunden unter Freunden.",
    beschreibung:
      "Challenges und Tipprunden im Freundeskreis anlegen und nachhalten. Kein Geld im Spiel, stattdessen ein Zuverlässigkeits-Score und Sammelkarten.",
    zielgruppe: "Freundeskreise, Vereine und Kollegen",
    punkte: ["Kein Geld im Spiel", "Nachvollziehbare Auswertung", "Für Gruppen gebaut"],
    url: "https://deal-buddy.app",
    domain: "deal-buddy.app",
    status: "live",
    // Vermittlungsvertrag (Fassung 2.1) und Flyer schließen eine Provision aus.
    partnerprogramm: "keins",
  },
];

export const produkteBetrieb = produkte.filter((p) => p.segment === "betrieb");
export const produktePrivat = produkte.filter((p) => p.segment === "privat");
export const produkteFeatured = produkte.filter((p) => p.featured);

const ZAHLWORTE = ["null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];

/**
 * Anzahl aller Produkte als Wort für Fließtext und Metadaten. Einzige Quelle
 * für die Produktzahl: nie von Hand schreiben, sonst nennen zwei Seiten
 * verschiedene Zahlen.
 */
export const produktzahlWort = ZAHLWORTE[produkte.length] ?? String(produkte.length);
export const produktzahlWortGross = produktzahlWort[0].toUpperCase() + produktzahlWort.slice(1);

/** Alle Produktnamen als Aufzählung, z. B. "A, B und C". */
export const produktnamen = produkte
  .map((p) => p.name)
  .join(", ")
  .replace(/, ([^,]*)$/, " und $1");

/** Optionen für die Produktauswahl im Kontaktformular. */
export const kontaktProduktOptionen = [
  ...produkte.map((p) => p.name),
  "Mitarbeitervorteile",
  "Partnerprogramm",
  "Etwas anderes",
];
