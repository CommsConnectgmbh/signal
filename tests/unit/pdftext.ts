import { constants, inflateSync } from "node:zlib";

/**
 * Liest den sichtbaren Text aus den Flyer-PDFs, ohne zusätzliche Abhängigkeit.
 * Reicht für PDFs aus Chrome (Skia): Die Schriften tragen eigene Glyphnummern
 * mit ein oder zwei Byte, erst die ToUnicode-Tabelle je Schrift macht daraus
 * Buchstaben.
 */
type Schrift = { stellen: number; zeichen: Map<number, string> };

export function pdfText(pdf: Buffer): string {
  const objekte = new Map<string, { kopf: string; strom: string }>();
  for (const m of pdf.toString("latin1").matchAll(/(?:^|[\r\n])(\d+) 0 obj\b([\s\S]*?)endobj/g)) {
    const s = /^([\s\S]*?)stream\r?\n([\s\S]*?)endstream/.exec(m[2]);
    const kopf = s?.[1] ?? m[2];
    let strom = s?.[2] ?? "";
    if (s && kopf.includes("/FlateDecode") && !/\/Image|\/Length1/.test(kopf)) {
      strom = inflateSync(Buffer.from(strom, "latin1"), { finishFlush: constants.Z_SYNC_FLUSH }).toString("latin1");
    }
    objekte.set(m[1], { kopf, strom });
  }

  const schriften = new Map<string, Schrift>();
  for (const { kopf } of objekte.values()) {
    for (const m of kopf.matchAll(/\/(F\d+) (\d+) 0 R/g)) {
      const verweis = /\/ToUnicode (\d+) 0 R/.exec(objekte.get(m[2])?.kopf ?? "")?.[1];
      schriften.set(m[1], schrift(objekte.get(verweis ?? "")?.strom ?? ""));
    }
  }

  let text = "";
  for (const { strom } of objekte.values()) {
    if (!/\bBT\b/.test(strom)) continue;
    let aktiv: Schrift | undefined;
    for (const t of strom.matchAll(/\/(F\d+) [\d.]+ Tf|<([0-9A-Fa-f]+)>|\(((?:\\[\s\S]|[^\\)])*)\)|\bET\b/g)) {
      if (t[1]) aktiv = schriften.get(t[1]);
      else if (t[0] === "ET") text += " ";
      else if (aktiv) {
        const hex = t[2] ?? Buffer.from(klartext(t[3]), "latin1").toString("hex");
        for (let i = 0; i < hex.length; i += aktiv.stellen) {
          text += aktiv.zeichen.get(parseInt(hex.slice(i, i + aktiv.stellen), 16)) ?? "";
        }
      }
    }
  }
  return text.normalize("NFKC").replace(/\s+/g, " ");
}

function schrift(cmap: string): Schrift {
  const zeichen = new Map<number, string>();
  let stellen = 4;
  const setze = (von: string, bis: string, ziel: string) => {
    stellen = von.length;
    const einheiten = (ziel.match(/.{4}/g) ?? []).map((h) => parseInt(h, 16));
    const letzte = einheiten.pop() ?? 0;
    for (let c = parseInt(von, 16), i = 0; c <= parseInt(bis, 16); c++, i++) {
      zeichen.set(c, String.fromCharCode(...einheiten, letzte + i));
    }
  };
  for (const b of cmap.matchAll(/beginbfchar([\s\S]*?)endbfchar/g))
    for (const z of b[1].matchAll(/<(\w+)>\s*<(\w+)>/g)) setze(z[1], z[1], z[2]);
  for (const b of cmap.matchAll(/beginbfrange([\s\S]*?)endbfrange/g))
    for (const z of b[1].matchAll(/<(\w+)>\s*<(\w+)>\s*<(\w+)>/g)) setze(z[1], z[2], z[3]);
  return { stellen, zeichen };
}

function klartext(s: string): string {
  const kurz: Record<string, string> = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };
  return s.replace(/\\([0-7]{1,3}|[\s\S])/g, (_, z: string) => (/^[0-7]/.test(z) ? String.fromCharCode(parseInt(z, 8)) : (kurz[z] ?? z)));
}
