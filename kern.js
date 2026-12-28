// Reine Logik ohne Browser. Tage sind Texte der Form JJJJ-MM-TT, damit Zeitumstellungen keine Rolle spielen.
import { TABELLE, GRUPPEN, FAMILIEN, SUBSTRAT } from './arten.js';

export const ARTEN = ['giessen', 'duengen'];
export const VERB = { giessen: 'gießen', duengen: 'düngen' };
export const TITEL = { giessen: 'Gießen', duengen: 'Düngen' };
export const GIFT = {
  u: 'Gilt als ungiftig', l: 'Leicht giftig oder reizend', g: 'Giftig', s: 'Stark giftig',
  '?': 'Nicht bekannt, vorsichtshalber außer Reichweite stellen',
};

// ---------- Tage ----------
const zwei = (n) => String(n).padStart(2, '0');
export const tagVon = (d) => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
const alsUtc = (tag) => { const [j, m, t] = tag.split('-').map(Number); return Date.UTC(j, m - 1, t); };
export const plus = (tag, n) => new Date(alsUtc(tag) + n * 864e5).toISOString().slice(0, 10);
export const abstandTage = (von, bis) => Math.round((alsUtc(bis) - alsUtc(von)) / 864e5);
const monat = (tag) => Number(tag.slice(5, 7));

// ---------- Termine ----------
/** 0 = Hochsommer, 1 = tiefer Winter (Nordhalbkugel). */
export function winteranteil(m) {
  if (m >= 5 && m <= 8) return 0;
  if (m === 4 || m === 9) return 1 / 3;
  if (m === 3 || m === 10) return 2 / 3;
  return 1;
}

/** Nächster Termin ab dem tatsächlichen Erledigungstag, null = nie. */
export function naechsterTermin(art, erledigt, gruppe, standort) {
  const g = GRUPPEN[gruppe];
  if (art === 'duengen') return g.duengenTage ? inDuengezeit(plus(erledigt, g.duengenTage), g) : null;
  const [sommer, winter] = g[standort];
  let tag = erledigt;
  // Tagesweise aufsummieren: So wirkt ein Jahreszeitenwechsel auch mitten im Abstand.
  for (let fortschritt = 0, i = 0; fortschritt < 1 - 1e-9 && i < 400; i++) {
    fortschritt += 1 / (sommer + (winter - sommer) * winteranteil(monat(tag)));
    tag = plus(tag, 1);
  }
  return tag;
}

export function ersterTermin(art, heute, gegossen, gruppe, standort) {
  if (art === 'giessen') return gegossen ? naechsterTermin(art, heute, gruppe, standort) : heute;
  return GRUPPEN[gruppe].duengenTage ? inDuengezeit(plus(heute, 14), GRUPPEN[gruppe]) : null;
}

function inDuengezeit(tag, g) {
  while (monat(tag) < g.monate[0] || monat(tag) > g.monate[1]) {
    const [j, m] = tag.split('-').map(Number);
    tag = m === 12 ? `${j + 1}-01-01` : `${j}-${zwei(m + 1)}-01`;
  }
  return tag;
}

// ---------- Arten ----------
export const normal = (s) => (s || '').toLowerCase().replaceAll('×', 'x').replaceAll(' x ', ' ').trim().split(/\s+/).join(' ');

export const EINTRAEGE = TABELLE.trim().split('\n').map((zeile) => {
  const [namen, deutsch, gruppe, tiere, kinder, hinweis] = zeile.split('|').map((f) => f.trim());
  return { namen: namen.split(';').map((n) => n.trim()), deutsch, gruppe, tiere, kinder, hinweis };
});
const index = new Map(), deutschIndex = new Map(), gattungsbeispiel = new Map();
for (const e of EINTRAEGE) {
  deutschIndex.set(normal(e.deutsch), e);
  for (const n of e.namen.map(normal)) {
    if (!index.has(n)) index.set(n, e);
    const g = n.split(' ')[0];
    if (!gattungsbeispiel.has(g)) gattungsbeispiel.set(g, e);
  }
}

export function profil(art, gattung, familie) {
  const name = normal(art);
  const g = normal(gattung) || name.split(' ')[0];
  const genau = index.get(name) || deutschIndex.get(name);
  if (genau) return { ...genau, herkunft: 'Angaben für diese Art', stufe: 'art' };
  const ganz = index.get(`${g} *`);
  if (ganz) return { ...ganz, herkunft: 'Angaben für die Gattung', stufe: 'gattung' };
  const unbekannt = { deutsch: null, tiere: '?', kinder: '?', hinweis: '' };
  // Nur eine andere Art der Gattung ist bekannt: Pflege übernehmen, Giftigkeit ausdrücklich nicht.
  const beispiel = g && gattungsbeispiel.get(g);
  if (beispiel) return { ...unbekannt, gruppe: beispiel.gruppe, herkunft: 'Pflege nach einer verwandten Art', stufe: 'gattung' };
  const f = FAMILIEN[normal(familie)];
  if (f) return { ...unbekannt, gruppe: f, herkunft: 'Ungefähre Angaben anhand der Pflanzenfamilie', stufe: 'familie' };
  return { ...unbekannt, gruppe: 'tropisch', herkunft: 'Art nicht in der Liste, allgemeine Richtwerte', stufe: 'allgemein' };
}

/** Passende Erde: erst nach Gattung, sonst nach Pflegegruppe. Von Hand Eingetragenes kann auch der deutsche Name sein. */
export function substrat({ art, gattung, familie }) {
  const e = deutschIndex.get(normal(art)), g = normal(e ? e.namen[0] : gattung || art).split(' ')[0];
  return SUBSTRAT[g] || GRUPPEN[profil(art, gattung, familie).gruppe].substrat;
}

export function suche(text, limit = 8) {
  const s = normal(text);
  if (s.length < 2) return [];
  const namen = (e) => [e.deutsch, ...e.namen].map(normal);
  const rang = (e) => (namen(e).some((n) => n.startsWith(s)) ? 0 : 1);
  return EINTRAEGE.filter((e) => namen(e).some((n) => n.includes(s)))
    .sort((a, b) => rang(a) - rang(b) || a.deutsch.localeCompare(b.deutsch, 'de')).slice(0, limit);
}

// ---------- Aufgaben ----------
export const pflanzenname = (p) => p.spitzname || p.deutsch;

export function aufgabenAnlegen(p, heute, gegossen) {
  const { gruppe } = profil(p.art, p.gattung, p.familie);
  p.aufgaben = {};
  p.verlauf = gegossen ? [{ art: 'giessen', tag: heute }] : [];
  for (const art of ARTEN) {
    const faellig = ersterTermin(art, heute, gegossen, gruppe, p.standort);
    if (faellig) p.aufgaben[art] = { faellig, runde: 1, zuletzt: gegossen && art === 'giessen' ? heute : null };
  }
}

/** Die Runde zählt bei jedem Erledigen hoch. So kann ein alter Haken nie einen neueren Termin abhaken. */
export function erledigen(p, art, tag) {
  const a = p.aufgaben[art];
  p.verlauf.unshift({ art, tag });
  p.verlauf.length = Math.min(p.verlauf.length, 200);
  a.runde += 1;
  a.zuletzt = tag;
  a.faellig = naechsterTermin(art, tag, profil(p.art, p.gattung, p.familie).gruppe, p.standort);
}

export function rueckgaengig(p, art, vorher) {
  const i = p.verlauf.findIndex((v) => v.art === art);
  if (i >= 0) p.verlauf.splice(i, 1);
  p.aufgaben[art] = { ...vorher, runde: p.aufgaben[art].runde + 1 };
}

export function standortWechseln(p, standort) {
  p.standort = standort;
  const { gruppe } = profil(p.art, p.gattung, p.familie);
  for (const [art, a] of Object.entries(p.aufgaben)) if (a.zuletzt) a.faellig = naechsterTermin(art, a.zuletzt, gruppe, standort);
}

export const alleAufgaben = (pflanzen) => pflanzen
  .flatMap((p) => Object.entries(p.aufgaben).map(([art, a]) => ({ p, art, ...a })))
  .sort((a, b) => a.faellig.localeCompare(b.faellig) || pflanzenname(a.p).localeCompare(pflanzenname(b.p), 'de'));

// ---------- Durst ----------
export const dran = (pflanzen, heute, art) => pflanzen.filter((p) => p.aufgaben[art] && p.aufgaben[art].faellig <= heute);

/** Daddys Laune. Eine einzelne Pflanze löst erst nach zwei Tagen Verspätung Panik aus, sonst wäre es immer sofort so weit. */
export function laune(pflanzen, heute) {
  const n = dran(pflanzen, heute, 'giessen').length;
  if (!n) return dran(pflanzen, heute, 'duengen').length ? 'bestimmt' : 'froh';
  if (n === pflanzen.length && (n > 1 || abstandTage(pflanzen[0].aufgaben.giessen.faellig, heute) >= 2)) return 'panisch';
  return n > 1 && n * 2 >= pflanzen.length ? 'nervoes' : 'bestimmt';
}

// ---------- Zusammen gießen ----------
/** Morgen Fälliges schadet heute keiner Pflanze. Übermorgen zählt nur bei Abständen ab zehn Tagen. */
const bald = (tage, abstand) => tage <= 1 || (tage === 2 && abstand >= 10);
const nachGiessen = (p, tag) => naechsterTermin('giessen', tag, profil(p.art, p.gattung, p.familie).gruppe, p.standort);
/** Pflanzen, die sich heute gleich mitgießen lassen. Nur wenn ohnehin eine dran ist. */
export function mitgiessen(pflanzen, heute) {
  if (!dran(pflanzen, heute, 'giessen').length) return [];
  return pflanzen.filter((p) => {
    const a = p.aufgaben.giessen, tage = abstandTage(heute, a.faellig);
    return tage > 0 && a.zuletzt !== heute && bald(tage, a.zuletzt ? abstandTage(a.zuletzt, a.faellig) : abstandTage(heute, nachGiessen(p, heute)));
  });
}

// ---------- Urlaub ----------
/** So weit darf der Gießtermin überschritten werden, als Anteil des Abstands. Geschätzt und bewusst vorsichtig. */
const PUFFER = { kaktus: 1, sukkulente: 1, trocken: 1, tropisch: 0.5, palme: 0.5, orchidee: 0.5, bromelie: 0.5, zwiebel: 0.5, kraeuterMediterran: 0.5, gehoelz: 0.5, staude: 0.5 };
const spaeter = (a, b) => (a > b ? a : b);
/** locker: übersteht die Reise ohne Zutun. knapp: nur, wenn am Abreisetag gegossen wird. hilfe: jemand muss gießen. */
export function reisecheck(p, von, bis, heute) {
  const { gruppe, stufe } = profil(p.art, p.gattung, p.familie), frisch = nachGiessen(p, von);
  // Bis zur Abreise wird normal weitergegossen.
  let naechster = spaeter(p.aufgaben.giessen.faellig, heute < von ? heute : von);
  while (naechster <= von) naechster = nachGiessen(p, naechster);
  const puffer = ['familie', 'allgemein'].includes(stufe) ? 0 : Math.floor(abstandTage(von, frisch) * (PUFFER[gruppe] ?? 0.25));
  const ohne = plus(naechster, puffer), mit = plus(spaeter(frisch, naechster), puffer);
  const status = bis <= ohne ? 'locker' : bis <= mit ? 'knapp' : 'hilfe';
  return { p, status, haelt: status === 'locker' ? ohne : mit };
}
/** Gießtage für die Urlaubshilfe, zusammengelegt wie bei „Mitgießen“. Am Abreisetag wurde gegossen, am Rückkehrtag gießt man selbst. */
export function giessplan(pflanzen, von, bis) {
  const offen = pflanzen.map((p) => ({ p, zuletzt: von, naechster: nachGiessen(p, von) })), plan = [];
  for (;;) {
    const tag = offen.map((o) => o.naechster).sort()[0];
    if (!tag || tag >= bis) return plan;
    const jetzt = offen.filter((o) => o.naechster < bis && bald(abstandTage(tag, o.naechster), abstandTage(o.zuletzt, o.naechster)));
    plan.push({ tag, ids: jetzt.map((o) => o.p.id) });
    for (const o of jetzt) { o.zuletzt = tag; o.naechster = nachGiessen(o.p, tag); }
  }
}
/** Was am Abreisetag zusätzlich gegossen werden sollte. */
export const vorReise = (pflanzen, u, heute) => pflanzen.filter((p) => p.aufgaben.giessen.faellig > u.von && p.aufgaben.giessen.zuletzt !== u.von && reisecheck(p, u.von, u.bis, heute).status !== 'locker');
/** null, geplant, abreise, weg oder zurueck */
export function reisephase(u, heute) {
  if (!u) return null;
  return heute < u.von ? 'geplant' : heute === u.von ? 'abreise' : heute < u.bis ? 'weg' : 'zurueck';
}
/** Trägt nach, was die Urlaubshilfe laut Plan gegossen hat. */
export function hilfeEintragen(pflanzen, plan, heute) {
  for (const { tag, ids } of plan) if (tag <= heute) for (const p of pflanzen) if (ids.includes(p.id) && (p.aufgaben.giessen.zuletzt || '') < tag) erledigen(p, 'giessen', tag);
}

/** Wasserstand in Prozent: voll nach dem Gießen, fast leer am Termin. */
export function pegel(p, heute) {
  const a = p.aufgaben.giessen, rest = abstandTage(heute, a.faellig);
  if (rest <= 0) return 4;
  const von = a.zuletzt || heute;
  const ganz = a.zuletzt ? abstandTage(von, a.faellig) : abstandTage(heute, naechsterTermin('giessen', heute, profil(p.art, p.gattung, p.familie).gruppe, p.standort));
  return Math.max(4, Math.min(100, Math.round((rest / Math.max(1, ganz)) * 100)));
}

// ---------- Austausch mit „Erinnerungen“ über den Kurzbefehl ----------
export const MARKE = '🪴';
export const KOPF = 'pflanzendaddy';

/** Eine Zeile je Termin: Titel|Zeitpunkt|Kennung. Überfälliges wird zur nächsten passenden Uhrzeit gemeldet.
 * Im Urlaub bleibt es still: Termine rücken auf den Tag der Rückkehr oder, wo nötig, auf den Abreisetag vor. */
export function sendetext(pflanzen, uhrzeit, jetzt, urlaub) {
  const heute = tagVon(jetzt);
  const frueh = `${zwei(jetzt.getHours())}:${zwei(jetzt.getMinutes())}` < uhrzeit ? heute : plus(heute, 1);
  const vorher = urlaub && frueh <= urlaub.von ? vorReise(pflanzen, urlaub, heute) : [];
  const wann = (a) => {
    const tag = spaeter(a.faellig, frueh);
    if (!urlaub || tag <= urlaub.von) return tag;
    if (a.art === 'giessen' && vorher.includes(a.p)) return urlaub.von;
    return spaeter(tag, urlaub.bis);
  };
  return alleAufgaben(pflanzen).map((a) => {
    const name = pflanzenname(a.p).replace(/[|\r\n]+/g, ' ').trim();
    return `${MARKE} ${name} ${VERB[a.art]}|${wann(a)} ${uhrzeit}|pd-${a.p.id}-${a.art}-${a.runde}`;
  }).join('\n');
}

/** Merkmal des gesendeten Stands. Ändert es sich, sind die Erinnerungen nicht mehr aktuell. */
export const stand = (pflanzen, uhrzeit, urlaub) =>
  uhrzeit + (urlaub ? `${urlaub.von}${urlaub.bis}` : '') + alleAufgaben(pflanzen).map((a) => `${a.p.id}${pflanzenname(a.p)}${a.art}${a.runde}${a.faellig}`).join();

/** Liest abgehakte Kennungen samt Datum. null = der Text stammt nicht vom Kurzbefehl. */
export function hakenLesen(text) {
  const zeilen = (text || '').trim().split(/\r?\n/);
  if (zeilen[0].trim().toLowerCase() !== KOPF) return null;
  return zeilen.slice(1).flatMap((z) => {
    const m = z.match(/pd-([a-z0-9]+)-(giessen|duengen)-(\d+)/);
    if (!m) return [];
    const d = z.match(/(\d{4}-\d{2}-\d{2})/);
    return [{ id: m[1], art: m[2], runde: Number(m[3]), tag: d ? d[1] : null }];
  });
}

/** Übernimmt Haken der jeweils aktuellen Runde und gibt deren Anzahl zurück. Mehrfaches Einfügen schadet nicht. */
export function hakenAnwenden(pflanzen, haken, heute) {
  let anzahl = 0;
  for (const h of haken) {
    const p = pflanzen.find((x) => x.id === h.id);
    if (!p?.aufgaben[h.art] || p.aufgaben[h.art].runde !== h.runde) continue;
    erledigen(p, h.art, h.tag && h.tag <= heute ? h.tag : heute);
    anzahl++;
  }
  return anzahl;
}
