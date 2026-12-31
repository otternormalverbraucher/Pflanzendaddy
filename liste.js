// Gießliste für die Urlaubshilfe: zeichnet A4-Seiten, die als Bilder oder gemeinsam als PDF geteilt werden. Alles entsteht auf dem iPhone.
import * as k from './kern.js';
import { GRUPPEN } from './arten.js';
import { farbe, pflanzenbild } from './zeichnung.js';

const B = 1240, H = 1754, R = 80, SPALTE = (B - 2 * R - 40) / 2;
const FETT = '"Courier Prime","Courier New",monospace', TEXT = '-apple-system,system-ui,sans-serif';
const alsDatum = (tag) => new Date(`${tag}T12:00`);
const lang = (tag) => alsDatum(tag).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const kurz = (tag) => alsDatum(tag).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
const zahl = (n) => n.toLocaleString('de-DE');
export const mengentext = (m) => (m.art === 'topf' ? `${m.wort}, ${m.tauchbad ? 'nimmt ' : ''}etwa ${zahl(m.von)} bis ${zahl(m.bis)} ml${m.tauchbad ? ' auf' : ''}` : m.wort);
export const wo = (p) => [k.zimmer(p), p.platz, p.standort === 'draussen' ? 'draußen' : 'drinnen'].filter(Boolean).join(', ');
const nachZimmer = (a, b) => (k.zimmer(a) || '\uffff').localeCompare(k.zimmer(b) || '\uffff', 'de') || (a.platz || '').localeCompare(b.platz || '', 'de') || k.pflanzenname(a).localeCompare(k.pflanzenname(b), 'de');

/** Aufeinanderfolgende Tage mit denselben Pflanzen werden ein Block, sonst wird die Liste im Sommer endlos. */
export function bloecke(plan) {
  const raus = [];
  for (const { tag, ids } of plan) {
    const l = raus.at(-1);
    if (l && k.plus(l.bis, 1) === tag && l.ids.join() === ids.join()) l.bis = tag; else raus.push({ von: tag, bis: tag, ids });
  }
  return raus;
}

const laden = (src) => new Promise((ok, fehler) => { const b = new Image(); b.onload = () => ok(b); b.onerror = () => fehler(new Error('Ein Pflanzenbild konnte nicht gelesen werden.')); b.src = src; });

export async function seiten(pflanzen, u, plan) {
  // Die Liste sieht immer gleich aus, egal welches Theme eingestellt ist.
  const probe = document.createElement('div'); probe.dataset.thema = 'standard'; probe.hidden = true; document.body.append(probe);
  const stil = getComputedStyle(probe), f = (n) => stil.getPropertyValue(n).trim();
  const ton = [0, 1, 2, 3].map((i) => f(`--ton-${i}`)), F = { grund: f('--grund'), karte: f('--karte'), ink: f('--ink'), leise: f('--leise'), pink: f('--pink') };
  const zeichnung = (p) => pflanzenbild(k.profil(p.art, p.gattung, p.familie).gruppe, p.id).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" ').replace(/var\((--[\w-]+)\)/g, (_, n) => f(n));
  const quellen = pflanzen.map((p) => p.vorschau || `data:image/svg+xml,${encodeURIComponent(zeichnung(p))}`);
  probe.remove();
  await document.fonts?.load('700 40px "Courier Prime"').catch(() => {});
  const bilder = new Map(await Promise.all(pflanzen.map(async (p, i) => [p.id, await laden(quellen[i])])));

  const fertig = []; let c, x, y;
  const neueSeite = () => { c = document.createElement('canvas'); c.width = B; c.height = H; x = c.getContext('2d'); x.fillStyle = F.grund; x.fillRect(0, 0, B, H); x.textBaseline = 'top'; y = R; fertig.push(c); };
  const platz = (h) => { if (y + h > H - R) neueSeite(); };
  const zeilen = (text, breite, max = 99) => {
    const raus = []; let z = '';
    for (const wort of String(text).split(/\s+/)) {
      let w = wort;
      if (z && x.measureText(`${z} ${w}`).width > breite) { raus.push(z); z = ''; }
      while (x.measureText(w).width > breite) { let n = w.length - 1; while (n > 1 && x.measureText(`${w.slice(0, n)}-`).width > breite) n--; raus.push(`${w.slice(0, n)}-`); w = w.slice(n); }
      z = z ? `${z} ${w}` : w;
    }
    if (z) raus.push(z);
    if (raus.length > max) { raus.length = max; raus[max - 1] = `${raus[max - 1].replace(/-$/, '').slice(0, -1)}…`; }
    return raus;
  };
  const schreibe = (text, px, py, { art = TEXT, px: g = 28, dick = 400, ton: t = F.ink, breite = B - 2 * R, max } = {}) => {
    x.font = `${dick} ${g}px ${art}`; x.wordSpacing = art === FETT ? `${-g / 4}px` : '0px'; x.fillStyle = t;
    const l = zeilen(text, breite, max); l.forEach((z, i) => x.fillText(z, px, py + i * g * 1.28)); return l.length * g * 1.28;
  };
  /** Name in Zierschrift. Lange Wörter werden kleiner statt getrennt. */
  const name = (p, px, py, g, breite, max) => {
    const n = k.pflanzenname(p), passt = () => { x.font = `700 ${g}px ${FETT}`; x.wordSpacing = `${-g / 4}px`; return n.split(/\s+/).every((w) => x.measureText(w).width <= breite); };
    while (g > 22 && !passt()) g -= 1;
    return schreibe(n, px, py, { art: FETT, px: g, dick: 700, breite, max });
  };
  const bild = (p, px, py, s) => {
    const b = bilder.get(p.id), q = Math.min(b.width, b.height);
    x.save(); x.beginPath(); x.roundRect(px, py, s, s, 22); x.fillStyle = ton[farbe(p.id) % 4]; x.fill(); x.clip();
    x.drawImage(b, (b.width - q) / 2, (b.height - q) / 2, q, q, px, py, s, s); x.restore();
    x.beginPath(); x.roundRect(px, py, s, s, 22); x.lineWidth = 4; x.strokeStyle = F.ink; x.stroke();
  };
  const titel = (t, h) => { platz(h); y += 26; y += schreibe(t, R, y, { art: FETT, px: 44, dick: 700 }) + 18; };

  neueSeite();
  y += schreibe('Gießliste', R, y, { art: FETT, px: 96, dick: 700 });
  y += schreibe(`${kurz(u.von)} bis ${kurz(u.bis)}`, R, y, { px: 40, dick: 600 }) + 12;
  y += schreibe(`Danke fürs Gießen! Am ${kurz(u.von)} ${pflanzen.length === 1 ? 'wird diese Pflanze' : 'werden diese Pflanzen'} noch einmal gegossen. Danach gilt diese Liste.`, R, y, { px: 30, ton: F.leise }) + 10;

  for (const b of bloecke(plan)) {
    const wann = b.von === b.bis ? lang(b.von) : `Jeden Tag, ${kurz(b.von)} bis ${kurz(b.bis)}`;
    titel(wann, 290);
    const drin = pflanzen.filter((p) => b.ids.includes(p.id)).sort(nachZimmer);
    for (let i = 0; i < drin.length; i += 2) {
      if (y + 180 > H - R) { neueSeite(); titel(`${wann} (weiter)`, 290); }
      drin.slice(i, i + 2).forEach((p, s) => {
        const px = R + s * (SPALTE + 40), breite = SPALTE - 178;
        bild(p, px, y, 156);
        let py = y + 4;
        py += name(p, px + 178, py, 34, breite, 2);
        schreibe(wo(p), px + 178, py + 2, { px: 28, breite, max: 2 });
      });
      y += 180;
    }
  }
  const dran = pflanzen.filter((p) => plan.some((b) => b.ids.includes(p.id))).sort(nachZimmer);
  if (dran.length) titel(dran.length === 1 ? 'So mag sie es' : 'So mögen sie es', 280);
  for (const p of dran) {
    const g = GRUPPEN[k.profil(p.art, p.gattung, p.familie).gruppe];
    platz(260); bild(p, R, y, 130);
    let py = y;
    py += name(p, R + 156, py, 34, B - 2 * R - 156, 1);
    py += schreibe(p.spitzname ? `${p.deutsch}, ${wo(p)}` : wo(p), R + 156, py, { px: 26, ton: F.leise, breite: B - 2 * R - 156, max: 1 }) + 4;
    py += schreibe(k.tank(p) ? 'Topf mit Wassertank: Erst auffüllen, wenn die Anzeige auf Minimum steht.' : g.wasser + (p.standort === 'draussen' && !/Regen/.test(g.wasser) ? ' Nach starkem Regen auslassen.' : ''), R + 156, py, { px: 28, breite: B - 2 * R - 156, max: 3 });
    if (!k.tank(p)) py += schreibe(`${mengentext(k.giessmenge(p, u.von))}. ${k.giessart(p)[0]}.`, R + 156, py, { px: 28, dick: 600, breite: B - 2 * R - 156, max: 2 });
    y = Math.max(y + 130, py) + 26;
  }
  const nicht = pflanzen.filter((p) => !dran.includes(p)).sort(nachZimmer);
  if (nicht.length) {
    titel('Bitte nicht gießen', 290);
    y += schreibe(nicht.length === 1 ? 'Diese Pflanze kommt ohne aus. Zu viel Wasser schadet ihr.' : 'Diese Pflanzen kommen ohne aus. Zu viel Wasser schadet ihnen.', R, y, { px: 28 }) + 16;
    for (let i = 0; i < nicht.length; i += 2) {
      platz(130);
      nicht.slice(i, i + 2).forEach((p, s) => { const px = R + s * (SPALTE + 40); bild(p, px, y, 106); const n = name(p, px + 128, y + 6, 32, SPALTE - 128, 1); schreibe(wo(p), px + 128, y + 10 + n, { px: 26, breite: SPALTE - 128, max: 1 }); });
      y += 130;
    }
  }
  fertig.forEach((s, i) => { const z = s.getContext('2d'); z.font = `400 24px ${TEXT}`; z.fillStyle = F.leise; z.textBaseline = 'alphabetic'; z.fillText(`Seite ${i + 1} von ${fertig.length}`, R, H - 34); });
  return Promise.all(fertig.map((s) => new Promise((ok, fehler) => s.toBlob((b) => (b ? ok(b) : fehler(new Error('Die Liste konnte nicht gezeichnet werden.'))), 'image/jpeg', 0.88))));
}

/** Kleinstes gültiges PDF: je A4-Seite ein JPEG. */
export async function alsPdf(jpegs, breite = B, hoehe = H) {
  const teile = [], stellen = []; let laenge = 0;
  const dazu = (t) => { const b = typeof t === 'string' ? new TextEncoder().encode(t) : t; teile.push(b); laenge += b.length; };
  const objekt = (nr, ...inhalt) => { stellen[nr] = laenge; dazu(`${nr} 0 obj\n`); inhalt.forEach(dazu); dazu('\nendobj\n'); };
  dazu('%PDF-1.4\n%\u00e4\u00f6\u00fc\n');
  objekt(1, '<</Type/Catalog/Pages 2 0 R/Lang(de-DE)>>');
  objekt(2, `<</Type/Pages/Count ${jpegs.length}/Kids[${jpegs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  for (const [i, j] of jpegs.entries()) {
    const n = 3 + i * 3, roh = new Uint8Array(await j.arrayBuffer()), zeichne = 'q 595.28 0 0 841.89 0 0 cm /B Do Q';
    objekt(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</B ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`);
    objekt(n + 1, `<</Type/XObject/Subtype/Image/Width ${breite}/Height ${hoehe}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${roh.length}>>\nstream\n`, roh, '\nendstream');
    objekt(n + 2, `<</Length ${zeichne.length}>>\nstream\n${zeichne}\nendstream`);
  }
  const start = laenge;
  dazu(`xref\n0 ${stellen.length}\n0000000000 65535 f \n${stellen.slice(1).map((s) => `${String(s).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${stellen.length}/Root 1 0 R>>\nstartxref\n${start}\n%%EOF`);
  return new Blob(teile, { type: 'application/pdf' });
}
