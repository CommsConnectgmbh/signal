import { TuerLink } from "@/components/TuerLink";
import { produktPing } from "@/lib/tuer";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PartnerAnmeldung from "@/components/PartnerAnmeldung";
import { produkte } from "@/lib/produkte";

export const metadata = {
  title: "Software empfehlen statt selbst bauen",
  description:
    "Empfiehl als Partner von Smart Signals passende Software an Betriebe, Kanzleien und Vereine. Wir übernehmen Vertrag, Abrechnung und Support.",
  alternates: { canonical: "https://smart-signals.de" },
};

// Hier stehen bewusst KEINE Provisionszahlen. Sätze, Laufzeiten und
// Zuordnungsfenster stehen im Rahmenvertrag und dessen Produkt-Anlagen
// (siehe vertrieb/), nicht öffentlich: öffentliche Angaben verwässern den
// Produktpreis und verhandeln gegen uns selbst.

const argumente = [
  {
    titel: "Ein Vertrag für das ganze Portfolio",
    text: "Du unterschreibst einmal, nicht je Produkt. Kommt ein Produkt dazu, kommt eine Anlage dazu. Du unterschreibst nicht neu.",
    gross: true,
  },
  {
    titel: "Kein Lager, kein Invest",
    text: "Die Teilnahme kostet nichts. Keine Startgebühr, kein Mindestumsatz, keine Pflicht, ein Produkt selbst zu kaufen.",
  },
  {
    titel: "Support ist nicht dein Problem",
    text: "Fragen zum Produkt beantworten wir. Du verlierst keine Zeit mit Einrichtung oder Störungen.",
  },
  {
    titel: "Du empfiehlst, wir schließen ab",
    text: "Du stellst den Kontakt her. Vertrag, Rechnung und Inkasso laufen über uns. Du musst nichts verkaufen und nichts kassieren.",
    gross: true,
  },
];

const ablauf = [
  {
    nummer: "01",
    titel: "Anmelden",
    text: "Du meldest dich über das Formular unten an. Wir schauen uns an, mit wem du arbeitest und welche Produkte dazu passen.",
  },
  {
    nummer: "02",
    titel: "Rahmenvertrag unterschreiben",
    text: "Du bekommst einen Vertrag für das gesamte Portfolio. Die Konditionen je Produkt stehen als Anlage darin.",
  },
  {
    nummer: "03",
    titel: "Empfehlen",
    text: "Du bekommst deinen Empfehlungslink, Unterlagen und Zugang zum Partnerbereich. Abgeschlossen und abgerechnet wird von uns.",
  },
  {
    nummer: "04",
    titel: "Abrechnung",
    text: "Deine Provision wird gebucht, sobald der geworbene Kunde zahlt. Die Abrechnung erstellen wir per Gutschrift, du schreibst keine Rechnung.",
  },
];

const klarstellungen = [
  {
    titel: "Du bist Vermittler, nicht Vertreter",
    text: "Du empfiehlst und stellst Kontakt her. Verträge schließen wir im eigenen Namen. Du hast keine Abschlussvollmacht und keine Inkassoberechtigung, damit auch keine Haftung für den laufenden Vertrag.",
  },
  {
    titel: "Keine Kaltakquise",
    text: "Unaufgeforderte Werbung per Mail, Telefon oder Messenger ist ausgeschlossen. Das Programm ist auf Empfehlung in bestehende Beziehungen ausgelegt, nicht auf Massenansprache.",
  },
  {
    titel: "Keine Kosten, keine Abnahme",
    text: "Die Teilnahme kostet nichts. Es gibt keine Mindestumsätze, keine Startgebühr und keine Pflicht, ein Produkt selbst zu kaufen.",
  },
  {
    titel: "Dein Vertragspartner",
    text: "Comms Connect GmbH, handelnd unter der Marke Smart Signals. Damit läuft alles über eine Gesellschaft, egal wie viele Produkte du empfiehlst.",
  },
];

const faqs = [
  {
    q: "Was kostet die Teilnahme?",
    a: "Nichts. Es gibt keine Startgebühr, keine Lizenz, kein Starterpaket und keine Pflicht, selbst ein Produkt zu kaufen. Wer dir so etwas verkaufen will, macht ein anderes Geschäft als wir.",
  },
  {
    q: "Wo stehen die Provisionen?",
    a: "Im Rahmenvertrag und in den Produkt-Anlagen dazu. Wir veröffentlichen keine Sätze, weil öffentliche Provisionsangaben den Produktpreis verwässern. Du bekommst die Konditionen vollständig, bevor du unterschreibst.",
  },
  {
    q: "Muss ich alle Produkte anbieten?",
    a: "Nein. Du empfiehlst, was zu deinem Kundenkreis passt. Der Rahmenvertrag deckt das Portfolio ab, verpflichtet dich aber zu keinem einzelnen Produkt.",
  },
  {
    q: "Brauche ich ein Gewerbe?",
    a: "Ja. Das Programm steht Unternehmern offen, Verbraucher können nicht teilnehmen. Abgerechnet wird per Gutschrift an deine Firma.",
  },
  {
    q: "Muss ich Kundengespräche oder Support übernehmen?",
    a: "Nein. Du stellst den Kontakt her, den Rest machen wir: Angebot, Vertrag, Einrichtung, Support und Rechnung.",
  },
  {
    q: "Ist das ein Strukturvertrieb mit Downline?",
    a: "Nein. Es gibt keine Ebenen, keine geworbenen Werber und keine Vergütung dafür, andere Partner anzuwerben. Vergütet wird ausschließlich der Kunde, den du bringst.",
  },
  {
    q: "Wie schnell kann ich anfangen?",
    a: "Sobald der Rahmenvertrag unterschrieben ist. Empfehlungslink, Unterlagen und der Zugang zum Partnerbereich kommen mit den Vertragsunterlagen.",
  },
];

function Check({ className = "text-accent" }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
      className={`shrink-0 ${className}`}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-widest text-brand">
      <span aria-hidden className="h-px w-6 bg-brand/40" />
      {children}
    </span>
  );
}

export default function HomePage() {
  const imProgramm = produkte.filter((p) => p.partnerprogramm === "aktiv");
  const beispiel = imProgramm.find((p) => p.slug === "belegify");
  // Der Kasten nennt die Software "bereits live", deshalb zählt hier auch der Produktstatus.
  const inVorbereitung = produkte.filter((p) => p.partnerprogramm === "geplant" && p.status === "live");

  return (
    <>
      <Navbar />
      <main className="bg-white text-text-primary overflow-x-hidden">

        <section aria-labelledby="partner-heading" className="px-5 pb-12 pt-28 sm:px-6 md:pb-20 md:pt-40">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="ss-rise">
              <p className="mb-4 font-semibold text-brand">Partnerprogramm für Berater und Freelancer</p>
              <h1 id="partner-heading" className="max-w-xl text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
                Welche Software hilft deinen Kunden weiter?
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-text-secondary sm:text-xl">
                Du kennst die Abläufe im Betrieb und empfiehlst eine passende App.
                Wir kümmern uns um Vertrag, Rechnung und Support. Wenn dein Kunde zahlt, bekommst du eine Provision.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
                <a href="#anmeldung" className="ss-cta inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-7 font-semibold text-white hover:bg-accent-hover">
                  Partner werden
                </a>
                <a href="#sortiment" className="inline-flex min-h-12 items-center font-semibold text-brand underline underline-offset-4 hover:text-brand-hover">
                  Sortiment ansehen
                </a>
              </div>
            </div>

            {beispiel && (
              <article aria-labelledby="empfehlung" className="ss-rise overflow-hidden rounded-2xl bg-brand-soft px-5 pt-5 sm:grid sm:grid-cols-[minmax(0,1fr)_14rem] sm:gap-x-6 sm:px-8 sm:pt-8">
                <div className="pb-6 sm:pb-8">
                <div className="flex items-center gap-3">
                  <Image src="/images/icons/belegify.png" alt="" width={44} height={44} priority />
                  <p className="text-sm font-semibold text-brand">Ein Beispiel mit {beispiel.name}</p>
                </div>
                <h2 id="empfehlung" className="mt-5 text-pretty text-2xl font-bold leading-tight tracking-tight">
                  Auf dem Bewirtungsbeleg fehlt der Anlass.
                </h2>
                <p className="mt-3 leading-relaxed text-text-secondary">
                  Jeden Monat fragt die Kanzlei beim Betrieb nach, wer beim Essen dabei war und worum es ging.
                </p>
                <div className="mt-5 border-t border-brand/25 pt-5">
                  <h3 className="font-semibold">Deine Empfehlung</h3>
                  <p className="mt-2 leading-relaxed text-text-secondary">
                    Zeig dem Betrieb, wie {beispiel.name} direkt nach dem Foto nach Anlass und Teilnehmern fragt. Bei Interesse gibst du deinen Empfehlungslink weiter.
                  </p>
                  <a href={beispiel.url} target="_blank" rel="noopener"
                    className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-brand underline underline-offset-4 hover:text-brand-hover">
                    {beispiel.name} ansehen
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M7 17 17 7M7 7h10v10" />
                    </svg>
                  </a>
                </div>
                </div>
                <div className="relative mx-auto h-[27rem] w-60 self-end overflow-hidden rounded-t-[1.75rem] border-x-[6px] border-t-[6px] border-text-primary bg-white sm:h-[25rem] sm:w-56">
                  <Image
                    src="/images/ansichten/belegify-bewirtungsbeleg.webp"
                    alt="Bewirtungsbeleg in Belegify mit Beispieldaten: Bewirtungsort, Betrag, Trinkgeld, Anlass und Teilnehmer"
                    width={640}
                    height={1256}
                    priority
                    sizes="240px"
                    className="w-full"
                  />
                </div>
              </article>
            )}
          </div>
          <dl className="mx-auto mt-10 grid max-w-6xl grid-cols-3 gap-3 border-t border-border pt-6 sm:mt-16 sm:gap-8">
            <div>
              <dt className="text-sm text-text-secondary">Produkte im Haus</dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight">{produkte.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-text-secondary">Aktive Programme</dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight">{imProgramm.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-text-secondary">Kosten für den Einstieg</dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight">0 €</dd>
            </div>
          </dl>
        </section>

        {/* WARUM */}
        <section className="px-4 sm:px-6 py-24 md:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="ss-reveal mb-12 max-w-2xl">
              <Eyebrow>Warum mit uns</Eyebrow>
              <h2 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
                Wer übernimmt welche Aufgabe?
              </h2>
              <p className="mt-3 text-text-secondary leading-relaxed">
                Du vermittelst Software aus unserem eigenen Haus. Bei Produktfragen erreichst du das Team, das die App entwickelt.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {argumente.map((a, i) => (
                <div
                  key={a.titel}
                  style={{ animationDelay: `${i * 70}ms` }}
                  className={
                    "ss-reveal ss-card rounded-2xl border border-border bg-white p-8 " +
                    (a.gross ? "md:col-span-2" : "")
                  }
                >
                  <h3
                    className={
                      a.gross
                        ? "text-xl sm:text-2xl font-bold tracking-tight"
                        : "text-base sm:text-lg font-semibold"
                    }
                  >
                    {a.titel}
                  </h3>
                  <p className="mt-3 text-text-secondary leading-relaxed">{a.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SORTIMENT */}
        <section id="sortiment" className="px-4 sm:px-6 py-24 md:py-28 bg-surface scroll-mt-24">
          <div className="mx-auto max-w-6xl">
            <div className="ss-reveal mb-12 max-w-2xl">
              <Eyebrow>Das Sortiment</Eyebrow>
              <h2 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
                Was du empfehlen kannst
              </h2>
              <p className="mt-3 text-text-secondary leading-relaxed">
                Für diese Produkte ist das Partnerprogramm aktiv. Wähle die Apps, die zu deinen Kunden passen.
              </p>
            </div>

            {/* Bild fuehrt die Karte: der Partner sieht sofort, was sein Kunde
                zu sehen bekommt. Echte Ansichten mit Beispieldaten auf der
                Markenflaeche, alle 960x600, damit sie als Serie wirken. */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {imProgramm.map((p, i) => (
                <a
                  key={p.slug}
                  href={p.url}
                  ping={produktPing(p.slug)}
                  target="_blank"
                  rel="noopener"
                  style={{ animationDelay: `${Math.min(i, 4) * 70}ms` }}
                  className="ss-reveal ss-card group flex flex-col overflow-hidden rounded-2xl border border-border bg-white"
                >
                  <div className="relative aspect-[16/10] border-b border-border bg-surface">
                    <Image
                      src={`/images/ansichten/${p.slug}.webp`}
                      alt={`Ansicht von ${p.name}`}
                      fill
                      sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="text-xs font-semibold uppercase tracking-widest text-brand">
                      {p.kategorie}
                    </span>
                    <h3 className="mt-2 text-lg font-bold tracking-tight">{p.name}</h3>
                    <p className="mt-2 text-sm text-text-secondary leading-relaxed">{p.claim}</p>
                    <dl className="mt-4 border-t border-border pt-4">
                      <dt className="text-[10px] font-semibold uppercase tracking-widest text-text-secondary">
                        Für wen
                      </dt>
                      <dd className="mt-1 text-sm text-text-secondary">{p.zielgruppe}</dd>
                    </dl>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand group-hover:text-brand-hover transition-colors">
                      {p.domain}
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </span>
                  </div>
                </a>
              ))}
              {inVorbereitung.length > 0 && (
                <div className="ss-reveal flex flex-col justify-center rounded-2xl border border-dashed border-border bg-white p-6 sm:p-8">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-text-secondary">
                    Partnerprogramm in Planung
                  </h3>
                  <p className="mt-3 text-text-secondary leading-relaxed">
                    Die Software für {inVorbereitung.map((p) => p.name).join(" und ")} ist bereits live.{" "}
                    {inVorbereitung.length === 1
                      ? "Dafür gibt es allerdings noch kein laufendes Partnerprogramm."
                      : "Für diese Produkte gibt es allerdings noch kein laufendes Partnerprogramm."}{" "}
                    Sobald es startet, kommt es als Anlage zu deinem bestehenden
                    Vertrag dazu.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ABLAUF */}
        <section className="px-4 sm:px-6 py-24 md:py-28">
          <div className="mx-auto max-w-4xl">
            <div className="ss-reveal mb-12">
              <Eyebrow>Ablauf</Eyebrow>
              <h2 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
                So läuft es ab
              </h2>
            </div>
            <div className="divide-y divide-border border-y border-border">
              {ablauf.map((schritt, i) => (
                <div
                  key={schritt.nummer}
                  style={{ animationDelay: `${i * 70}ms` }}
                  className="ss-reveal group flex flex-col sm:flex-row gap-4 sm:gap-10 py-8"
                >
                  <span className="text-3xl font-bold text-brand tabular-nums shrink-0 w-16">
                    {schritt.nummer}
                  </span>
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold mb-2">{schritt.titel}</h3>
                    <p className="text-text-secondary leading-relaxed">{schritt.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KLARTEXT */}
        <section className="relative overflow-hidden px-4 sm:px-6 py-24 bg-text-primary">
          <div
            aria-hidden
            className="ss-glow pointer-events-none absolute -bottom-40 -left-32 h-[520px] w-[520px] rounded-full opacity-40"
          />
          <div className="relative mx-auto max-w-4xl">
            <h2 className="ss-reveal text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Damit es keine Missverständnisse gibt
            </h2>
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {klarstellungen.map((k, i) => (
                <div
                  key={k.titel}
                  style={{ animationDelay: `${Math.min(i, 4) * 60}ms` }}
                  className="ss-reveal rounded-2xl border border-white/10 bg-white/5 p-6"
                >
                  <h3 className="flex items-start gap-2.5 text-base font-semibold text-white">
                    <Check className="mt-1 text-brand-on-dark" />
                    {k.titel}
                  </h3>
                  <p className="mt-2 text-sm text-text-muted-on-dark leading-relaxed">{k.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="px-4 sm:px-6 py-24 md:py-28 bg-surface">
          <div className="mx-auto max-w-3xl">
            <div className="ss-reveal mb-12 text-center">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Was Partner uns fragen
              </h2>
            </div>
            <div className="divide-y divide-border rounded-2xl border border-border bg-white px-6">
              {faqs.map((item) => (
                <details key={item.q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 text-base font-semibold">
                    {item.q}
                    <svg className="h-5 w-5 shrink-0 text-text-secondary transition-transform duration-200 group-open:rotate-45"
                      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </summary>
                  <p className="mt-3 text-text-secondary leading-relaxed">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ANMELDUNG */}
        <section id="anmeldung" className="relative overflow-hidden px-4 sm:px-6 py-24 md:py-32 scroll-mt-24">
          <div aria-hidden className="ss-grid pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-2xl">
            <Eyebrow>Anmeldung</Eyebrow>
            <h2 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
              Als Partner anmelden
            </h2>
            <p className="mt-3 text-text-secondary leading-relaxed">
              Wir melden uns mit dem Rahmenvertrag und den Konditionen. Die
              Teilnahme steht Unternehmern offen, Verbraucher können nicht
              teilnehmen.
            </p>
            <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 mt-8 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.3)]">
              <PartnerAnmeldung />
            </div>
            <p className="mt-8 text-sm text-text-secondary">
              Schon Partner?{" "}
              <TuerLink ziel="login" className="font-semibold text-brand hover:text-brand-hover transition-colors">
                Zum Partner-Login
              </TuerLink>
            </p>
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
