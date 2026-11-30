import type { NextConfig } from "next";

// Sicherheits-Header (Sicherheitswelle 5, 30.11.2026).
// CSP: Die Seiten sind statisch (Edge-Cache, siehe proxy.ts). Nonces gingen nur
// mit dynamischem Rendering je Anfrage; deshalb script-src 'self' 'unsafe-inline'
// mit fester Host-Liste. Fremd-Hosts nur fuer die einwilligungspflichtigen Tags
// aus src/lib/consent/tags.ts (laden erst nach Einwilligung) und Supabase
// (Login/Portal).
const supabase = (() => {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
    return u.protocol === "https:" ? `${u.origin} wss://${u.host}` : "";
  } catch {
    return "";
  }
})();
// Fail-closed: Ohne gueltige Supabase-URL fehlte der Host in connect-src und
// Login/Portal waeren blockiert. Ein Produktions-Build bricht dann ab, die
// laufende Produktion bleibt unveraendert.
if (process.env.VERCEL_ENV === "production" && !supabase) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL fehlt oder ist keine https-URL: CSP ohne Supabase-Host, Build abgebrochen.");
}

const GOOGLE_IMG =
  "https://*.google-analytics.com https://*.googletagmanager.com https://*.doubleclick.net https://*.google.com https://www.google.de https://www.googleadservices.com";
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://*.googletagmanager.com https://connect.facebook.net https://snap.licdn.com https://googleads.g.doubleclick.net https://www.googleadservices.com https://www.google.com",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${GOOGLE_IMG} https://www.facebook.com https://*.ads.linkedin.com https://pagead2.googlesyndication.com`,
  "font-src 'self' data:",
  `connect-src 'self' ${supabase} https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.doubleclick.net https://*.google.com https://www.google.de https://www.googleadservices.com https://pagead2.googlesyndication.com https://connect.facebook.net https://www.facebook.com https://*.ads.linkedin.com`,
  "frame-src 'self' https://td.doubleclick.net https://www.googletagmanager.com https://www.facebook.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
]
  .join("; ")
  .replace(/\s+/g, " ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }];
  },
  async redirects() {
    return [
      // Markenkonflikt aufgelöst: "5G Koffer" wird von Case Connect geführt.
      // Bündelt Ranking + Traffic auf die verkaufsfähige Seite (case-connect.de).
      {
        source: "/5g-koffer",
        destination: "https://case-connect.de",
        permanent: true,
      },
      // Markentrennung 2026-08-13: Smart Signals ist die Produktmarke der
      // Comms Connect GmbH und führt ausschließlich die eigenen Software-
      // Produkte. Das Telko-Geschäft (Mobilfunk-Brokerage) bleibt bei
      // Comms Connect. Bestehende Links und Rankings landen dort, statt
      // auf einer 404.
      {
        source: "/mobilfunkkosten",
        destination: "https://comms-connect.de",
        permanent: true,
      },
      // Das Partnerprogramm ist seit 2026-08-17 die Startseite selbst:
      // Smart Signals ist das Vertriebs-Aushängeschild für Freelancer, die die
      // Produkte vermitteln. Eine eigene /partner-Seite waere Doppelinhalt.
      {
        source: "/partner",
        destination: "/",
        permanent: true,
      },
      // Die alte Leistungsübersicht ist die neue Produktübersicht.
      {
        source: "/leistungen",
        destination: "/produkte",
        permanent: true,
      },
      // Karriere war reines Vertriebler-Recruiting und geht im
      // Partnerprogramm auf.
      {
        source: "/karriere",
        destination: "/partner",
        permanent: true,
      },
      // Die Wiesn-Aktion 2026 ist vorbei (Seite, Formular und Danke-Seite
      // entfernt). Alte Links aus Instagram und Mails landen auf der Startseite.
      // Bewusst nicht permanent: naechstes Jahr kann /wiesn wieder eine Aktion sein.
      { source: "/wiesn", destination: "/", permanent: false },
      { source: "/wiesn2026", destination: "/", permanent: false },
      { source: "/wiesn2026/:pfad*", destination: "/", permanent: false },
      { source: "/danke", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
