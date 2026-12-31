// Reine Logik ohne Browser. Tage sind Texte der Form JJJJ-MM-TT, damit Zeitumstellungen keine Rolle spielen.
import { TABELLE, GRUPPEN, FAMILIEN, SUBSTRAT, WASSERANTEIL, GIESSART, GIESSART_GRUPPE } from './arten.js';

export const ARTEN = ['giessen', 'duengen'];
export const VERB = { giessen: 'gießen', duengen: 'düngen' };
export const TITEL = { giessen: 'Gießen', duengen: 'Düngen' };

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
export function naechsterTermin(art, erledigt, gruppe, standort, faktor = () => 1) {
  const g = GRUPPEN[gruppe];
  if (art === 'duengen') return g.duengenTage ? inDuengezeit(plus(erledigt, g.duengenTage), g) : null;
  const [sommer, winter] = g[standort];
  let tag = erledigt;
  // Tagesweise aufsummieren: So wirkt ein Jahreszeitenwechsel auch mitten im Abstand.
  for (let fortschritt = 0, i = 0; fortschritt < 1 - 1e-9 && i < 400; i++) {
    fortschritt += 1 / ((sommer + (winter - sommer) * winteranteil(monat(tag))) * faktor(monat(tag)));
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
  const [namen, deutsch, gruppe] = zeile.split('|').map((f) => f.trim());
  return { namen: namen.split(';').map((n) => n.trim()), deutsch, gruppe };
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
  const unbekannt = { deutsch: null };
  // Nur eine andere Art der Gattung ist bekannt: Pflege übernehmen.
  const beispiel = g && gattungsbeispiel.get(g);
  if (beispiel) return { ...unbekannt, gruppe: beispiel.gruppe, herkunft: 'Pflege nach einer verwandten Art', stufe: 'gattung' };
  const f = FAMILIEN[normal(familie)];
  if (f) return { ...unbekannt, gruppe: f, herkunft: 'Ungefähre Angaben anhand der Pflanzenfamilie', stufe: 'familie' };
  return { ...unbekannt, gruppe: 'tropisch', herkunft: 'Art nicht in der Liste, allgemeine Richtwerte', stufe: 'allgemein' };
}

/** Passende Erde: erst nach Gattung, sonst nach Pflegegruppe. Von Hand Eingetragenes kann auch der deutsche Name sein. */
const gattungVon = ({ art, gattung }) => { const e = deutschIndex.get(normal(art)); return normal(e ? e.namen[0] : gattung || art).split(' ')[0]; };
export function substrat({ art, gattung, familie }) {
  const g = gattungVon({ art, gattung });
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

// ---------- Eigene Angaben ----------
/** Was man je Pflanze angeben kann. Zahlen: Einfluss auf den Gießabstand, unter 1 heißt öfter. Vorsichtige Schätzwerte. */
export const PFLEGE = {
  licht: { name: 'Licht', wahl: { sonnig: ['Sonnig', 0.75], hell: ['Hell', 1], halbschattig: ['Halbschattig', 1.15], schattig: ['Schattig', 1.3] } },
  topf: { name: 'Topf', wahl: { loch: ['Mit Abflussloch', 1], ohne: ['Ohne Abflussloch', 1.1], selbst: ['Selbstbewässernd', 1] } },
  material: { name: 'Topfmaterial', wahl: { ton: ['Ton, unglasiert', 0.8], dicht: ['Kunststoff, Keramik', 1] } },
  groesse: { name: 'Topfgröße', wahl: { klein: ['Klein, bis 12 cm', 0.8], mittel: ['Mittel', 1], gross: ['Groß, 20 bis 27 cm', 1.25], xl: ['Sehr groß, 28 bis 35 cm', 1.35], xxl: ['Riesig, ab 36 cm', 1.45] } },
  substrat: { name: 'Substrat', wahl: { erde: ['Normale Erde', 1], luftig: ['Luftig, mit Rinde', 0.85], mineralisch: ['Mineralisch', 0.8] } },
};
export const SCHALTER = { wind: ['Windig', 0.8, 'draussen'], heizung: ['Heizung in der Nähe', 0.8, 'drinnen'] };
/** Die Richtwerte einer Gruppe gelten schon für ihren Lieblingsplatz: Ein Kaktus in der Sonne braucht nicht mehr Wasser als dort angegeben. */
const SONNE = ['kaktus', 'sukkulente', 'kraeuterMediterran', 'kuebel', 'balkon', 'gemuese', 'karnivore'];
const TROCKEN = ['kaktus', 'sukkulente', 'trocken'], FEUCHT = ['farn', 'feucht', 'karnivore', 'moorbeet', 'kraeuterFrisch'];
const ERWARTET = { licht: (g) => (SONNE.includes(g) ? 'sonnig' : 'hell'), substrat: (g) => (g === 'orchidee' ? 'luftig' : ['kaktus', 'sukkulente'].includes(g) ? 'mineralisch' : 'erde') };
const grenze = (x, von, bis) => Math.min(bis, Math.max(von, x));
export const tank = (p) => p.pflege?.topf === 'selbst';
const gruppeVon = (p) => profil(p.art, p.gattung, p.familie).gruppe;
const gelernt = (p) => (Number.isFinite(p.lern?.faktor) ? grenze(p.lern.faktor, 0.5, 2) : 1);

/** Einfluss der eigenen Angaben in einem Monat. Alle zusammen höchstens halb so lang oder doppelt so lang. */
export function pflegefaktor(p, m) {
  const g = gruppeVon(p), a = p.pflege || {}, winter = winteranteil(m); let f = 1;
  for (const [was, { wahl }] of Object.entries(PFLEGE)) {
    if (!Object.hasOwn(wahl, a[was] || '')) continue;
    const x = wahl[a[was]][1] / (wahl[ERWARTET[was]?.(g)]?.[1] ?? 1);
    f *= was === 'licht' ? 1 + (x - 1) * (1 - winter / 2) : x; // Wintersonne ist schwach
  }
  if (a.wind && p.standort === 'draussen') f *= SCHALTER.wind[1];
  if (a.heizung && p.standort === 'drinnen' && (m >= 10 || m <= 3)) f *= SCHALTER.heizung[1];
  return grenze(f, 0.5, 2);
}
/** Tage bis zum Nachsehen beim selbstbewässernden Topf. Nach drei Auffülltagen zählt nur noch die eigene Erfahrung. */
export function tanktage(p, tag) {
  const voll = [...new Set(p.verlauf?.filter((v) => v.art === 'giessen' && v.tag >= (p.tankSeit || '')).map((v) => v.tag))].sort().reverse();
  const l = voll.slice(1, 6).map((t, i) => abstandTage(t, voll[i])).sort((a, b) => a - b);
  if (l.length > 1) return { tage: grenze(Math.round((l[(l.length - 1) >> 1] + l[l.length >> 1]) / 2), 2, 60), erfahrung: true };
  return { tage: grenze(2 * abstandTage(tag, naechsterTermin('giessen', tag, gruppeVon(p), p.standort, (m) => pflegefaktor(p, m))), 7, 28), erfahrung: false };
}
/** Nächster Termin einer Pflanze mit allem, was über sie bekannt ist. */
export function naechster(p, art, tag, lern = gelernt(p)) {
  if (art !== 'giessen') return naechsterTermin(art, tag, gruppeVon(p), p.standort);
  return tank(p) ? plus(tag, tanktage(p, tag).tage) : naechsterTermin(art, tag, gruppeVon(p), p.standort, (m) => pflegefaktor(p, m) * lern);
}
export function takt(p, heute) {
  const mit = abstandTage(heute, naechster(p, 'giessen', heute));
  return { tage: mit, ohne: abstandTage(heute, naechsterTermin('giessen', heute, gruppeVon(p), p.standort)), lern: gelernt(p), trocken: TROCKEN.includes(gruppeVon(p)), feucht: FEUCHT.includes(gruppeVon(p)), ...(tank(p) ? { erfahrung: tanktage(p, heute).erfahrung } : {}) };
}
/** „feucht“ schiebt den fälligen Termin, „trocken“ zieht ihn auf heute. Beides verändert den Abstand dieser Pflanze, aber nur zur Hälfte, damit ein Ausreißer wenig anrichtet. */
export function rueckmeldung(p, was, heute) {
  const a = p.aufgaben.giessen, her = a.zuletzt ? abstandTage(a.zuletzt, heute) : 0, vor = p.lern?.vor ?? gelernt(p); let faktor = gelernt(p);
  const schub = Math.max(1, Math.ceil(abstandTage(heute, naechster(p, 'giessen', heute)) * 0.2));
  if (her > 0 && !tank(p)) {
    const normal = abstandTage(a.zuletzt, naechster(p, 'giessen', a.zuletzt, 1)), geplant = abstandTage(a.zuletzt, naechster(p, 'giessen', a.zuletzt));
    const echt = was === 'feucht' ? her + schub : Math.min(her, geplant * 0.85), neu = vor + (echt / normal - vor) / 2;
    faktor = grenze(was === 'feucht' ? Math.max(faktor, neu) : Math.min(faktor, neu), 0.5, 2);
  }
  p.lern = { faktor, vor, ...(was === 'feucht' ? { feuchtAm: heute } : {}) };
  a.faellig = was === 'feucht' ? plus(heute, schub) : a.faellig < heute ? a.faellig : heute;
}
/** Nach geänderten Angaben neu rechnen. Gelerntes galt für die alten Bedingungen und beginnt von vorn. */
export function pflegeAendern(p, neu, heute) {
  const war = tank(p);
  Object.assign(p, neu); delete p.lern;
  if (tank(p) && !war) p.tankSeit = heute; else if (!tank(p)) delete p.tankSeit;
  for (const [art, a] of Object.entries(p.aufgaben)) if (a.zuletzt) a.faellig = naechster(p, art, a.zuletzt);
}
/** Lässt aus einer fremden Sicherung nur bekannte Angaben durch. */
/** Draußen gibt es kein Zimmer, nur den Ort. Das Zimmer bleibt gespeichert, falls die Pflanze wieder hereinkommt. */
export const zimmer = (p) => (p.standort === 'draussen' ? '' : p.ort || '');
/** Kurze Ortsangabe für Karten und Mitteilungen. */
/** Reihenfolgen der Pflanzenübersicht. Nichts wird ausgeblendet. */
export const SORTIERUNGEN = [['durst', 'Durst'], ['zimmer', 'Zimmer'], ['name', 'A bis Z']];
/** Liefert Gruppen [Überschrift, Pflanzen]. Nur „Zimmer“ hat Überschriften, Draußen und ohne Zimmer stehen am Ende. */
export function sortiert(pflanzen, art) {
  const abc = (a, b) => a.localeCompare(b, 'de', { sensitivity: 'base', numeric: true });
  const nachName = (a, b) => abc(pflanzenname(a), pflanzenname(b)) || abc(ortskurz(a), ortskurz(b)), nachDurst = (a, b) => (a.aufgaben.giessen.faellig < b.aufgaben.giessen.faellig ? -1 : a.aufgaben.giessen.faellig > b.aufgaben.giessen.faellig ? 1 : nachName(a, b));
  if (art === 'name') return [['', [...pflanzen].sort(nachName)]];
  if (art !== 'zimmer') return [['', [...pflanzen].sort(nachDurst)]];
  const gruppen = new Map();
  for (const p of [...pflanzen].sort(nachDurst)) {
    const raum = zimmer(p).trim(), id = p.standort === 'draussen' ? '2' : raum ? `0${raum.toLocaleLowerCase('de')}` : '1';
    if (!gruppen.has(id)) gruppen.set(id, [id === '2' ? 'Draußen' : raum || 'Ohne Zimmer', []]);
    gruppen.get(id)[1].push(p);
  }
  return [...gruppen].sort(([a, [x]], [b, [y]]) => (a[0] === b[0] ? abc(x, y) : a[0] === '0' ? -1 : b[0] === '0' ? 1 : b[0] - a[0])).map(([, g]) => g);
}
export const ortskurz = (p) => zimmer(p) || p.platz || '';
/** Bis Dezember 2026 gab es auch draußen ein Zimmer. Einmalig in den Ort übernehmen, damit nichts verschwindet. */
export function orteOrdnen(d) {
  if (d.orteNeu) return;
  for (const p of d.pflanzen) if (p.standort === 'draussen' && p.ort) { p.platz = [p.ort, p.platz].filter(Boolean).join(', '); p.ort = ''; }
  d.orteNeu = true;
}
export function pflegeSauber(p) {
  const a = p.pflege || {}, gut = {};
  for (const [was, { wahl }] of Object.entries(PFLEGE)) if (typeof a[was] === 'string' && Object.hasOwn(wahl, a[was])) gut[was] = a[was];
  for (const was of Object.keys(SCHALTER)) if (a[was] === true) gut[was] = true;
  p.pflege = gut;
  const f = p.lern?.faktor; if (Number.isFinite(f)) p.lern = { faktor: grenze(f, 0.5, 2), vor: grenze(f, 0.5, 2) }; else delete p.lern;
  if (!/^\d{4}-\d\d-\d\d$/.test(p.tankSeit)) delete p.tankSeit;
}

// ---------- Wassermenge ----------
/** Rechenwert in ml je Topfgröße, bewusst unter dem echten Volumen: Eine normale Zimmerpflanze landet im Sommer bei etwa 50 bis 100, 150 bis 250, 300 bis 500, 400 bis 650 und 500 bis 800 ml. Ohne Angabe gilt ein mittlerer Topf. */
const VOLUMEN = { klein: 440, mittel: 1180, gross: 2350, xl: 3090, xxl: 3820 };
const runden = (ml) => { const s = ml < 100 ? 10 : ml < 400 ? 25 : ml < 1000 ? 50 : 100; return Math.max(10, Math.round(ml / s) * s); };
/** Richtwert für einmal Gießen: { wort, von, bis } in ml. Bei Tank, Beet und Tillandsien gibt es keine ml, dann steht der Grund in „art“. */
export function giessmenge(p, heute) {
  const g = gruppeVon(p), a = p.pflege || {};
  if (tank(p)) return { art: 'tank', wort: 'Bis zur Markierung Maximum' };
  if (gattungVon(p) === 'tillandsia') return { art: 'luft', wort: 'Nur rundum befeuchten' };
  if (p.standort === 'draussen' && ['staude', 'gehoelz', 'zwiebel', 'moorbeet'].includes(g) && !a.topf && !a.material && !a.groesse) return { art: 'beet', wort: 'Im Beet etwa 10 bis 15 Liter je m²' };
  if (g === 'karnivore' && gattungVon(p) !== 'nepenthes' && a.topf !== 'ohne') return { art: 'stand', wort: winteranteil(monat(heute)) > 0.5 ? 'Wenig, nur feucht halten' : '1 bis 2 cm hoch im Untersetzer' };
  let anteil = WASSERANTEIL[g] * (1 - 0.2 * winteranteil(monat(heute)));
  if (a.topf === 'ohne') anteil *= 0.6; // Überschuss kann nicht ablaufen
  if (a.material === 'ton') anteil *= 1.1; // die Topfwand saugt mit
  if (a.substrat === 'luftig' || a.substrat === 'mineralisch') anteil *= ERWARTET.substrat(g) === a.substrat ? 1 : 0.85; // speichert weniger
  const ml = anteil * (VOLUMEN[a.groesse] || VOLUMEN.mittel);
  return { art: 'topf', wort: anteil < 0.115 ? 'Wenig' : anteil < 0.175 ? 'Mittel' : 'Viel', von: runden(ml * 0.75), bis: runden(ml * 1.25), tauchbad: giessart(p)[0] === 'Tauchbad', geschaetzt: !Object.hasOwn(VOLUMEN, a.groesse || '') };
}
/** Kurzform ohne ml für Mitteilungen. Die Wörter gelten im Verhältnis zum Topf. */
export const mengenwort = (m) => ({ tank: 'Tank auffüllen', luft: 'Nur befeuchten', beet: 'Viel Wasser', stand: m.wort.startsWith('Wenig') ? 'Wenig Wasser' : 'Wasser in den Untersetzer' })[m.art] || { Wenig: 'Wenig Wasser', Mittel: 'Mittel viel Wasser', Viel: 'Viel Wasser' }[m.wort];
/** [Kurzform, Erklärung] */
export function giessart(p) {
  if (tank(p)) return ['In den Wassertank', 'Den Einfüllstutzen nutzen. In den ersten Wochen nach dem Umtopfen zusätzlich von oben gießen, bis die Wurzeln das Wasser erreichen.'];
  const art = GIESSART[gattungVon(p)] || GIESSART_GRUPPE[gruppeVon(p)] || GIESSART_GRUPPE.allgemein;
  if (p.pflege?.topf !== 'ohne' || art[0].startsWith('Besprühen')) return art;
  return ['Schluckweise auf die Erde', `Ohne Abflussloch kann nichts ablaufen: Gieß in kleinen Portionen${['Von unten', 'Tauchbad'].includes(art[0]) ? ' am Topfrand, Blätter und Herz bleiben trocken' : ''} und warte, bis alles eingezogen ist.`];
}

// ---------- Aufgaben ----------
export const pflanzenname = (p) => p.spitzname || p.deutsch;

export function aufgabenAnlegen(p, heute, gegossen) {
  const { gruppe } = profil(p.art, p.gattung, p.familie);
  p.aufgaben = {};
  if (tank(p)) p.tankSeit = heute;
  p.verlauf = gegossen ? [{ art: 'giessen', tag: heute }] : [];
  for (const art of ARTEN) {
    const faellig = art === 'giessen' && gegossen ? naechster(p, art, heute) : ersterTermin(art, heute, gegossen, gruppe, p.standort);
    if (faellig) p.aufgaben[art] = { faellig, runde: 1, zuletzt: gegossen && art === 'giessen' ? heute : null };
  }
}

/** Die Runde zählt bei jedem Erledigen hoch. So kann ein alter Haken nie einen neueren Termin abhaken. */
export function erledigen(p, art, tag) {
  const a = p.aufgaben[art];
  p.verlauf.unshift({ art, tag, vorher: a.faellig });
  p.verlauf.length = Math.min(p.verlauf.length, 200);
  a.runde += 1;
  a.zuletzt = tag;
  if (art === 'giessen' && p.lern) p.lern = { faktor: gelernt(p), vor: gelernt(p) };
  a.faellig = naechster(p, art, tag);
}

export function rueckgaengig(p, art, vorher) {
  const i = p.verlauf.findIndex((v) => v.art === art);
  if (i >= 0) p.verlauf.splice(i, 1);
  p.aufgaben[art] = { ...vorher, runde: p.aufgaben[art].runde + 1 };
}

/** Der jüngste Eintrag im Verlauf, sofern der aktuelle Termin auf ihm beruht. */
export const letzter = (p, art) => { const v = p.verlauf.find((x) => x.art === art); return v && p.aufgaben[art]?.zuletzt === v.tag ? v : null; };
/** Nimmt das letzte Gießen oder Düngen zurück, egal wie lange es her ist. Der Termin zählt dann wieder ab dem Mal davor. */
export function zuruecknehmen(p, art, heute) {
  const v = letzter(p, art);
  if (!v) return false;
  p.verlauf.splice(p.verlauf.indexOf(v), 1);
  const davor = p.verlauf.find((x) => x.art === art)?.tag || null;
  // Ohne ein Mal davor gilt der alte Termin. Einträge von vor Januar 2027 kennen ihn nicht, dann ist die Pflanze heute dran.
  const faellig = davor ? naechster(p, art, davor) : v.vorher || heute;
  p.aufgaben[art] = { faellig, zuletzt: davor, runde: p.aufgaben[art].runde + 1 };
  return true;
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
const nachGiessen = (p, tag) => naechster(p, 'giessen', tag);
/** Pflanzen, die sich heute gleich mitgießen lassen. Nur wenn ohnehin eine dran ist. */
export function mitgiessen(pflanzen, heute) {
  if (!dran(pflanzen, heute, 'giessen').length) return [];
  return pflanzen.filter((p) => {
    const a = p.aufgaben.giessen, tage = abstandTage(heute, a.faellig);
    return tage > 0 && a.zuletzt !== heute && p.lern?.feuchtAm !== heute && bald(tage, a.zuletzt ? abstandTage(a.zuletzt, a.faellig) : abstandTage(heute, nachGiessen(p, heute)));
  });
}

// ---------- Urlaub ----------
/** So weit darf der Gießtermin überschritten werden, als Anteil des Abstands. Geschätzt und bewusst vorsichtig. */
const PUFFER = { kaktus: 1, sukkulente: 1, trocken: 1, tropisch: 0.5, palme: 0.5, orchidee: 0.5, bromelie: 0.5, zwiebel: 0.5, kraeuterMediterran: 0.5, gehoelz: 0.5, staude: 0.5 };
const spaeter = (a, b) => (a > b ? a : b);
function pufferTage(p, tag) {
  const { gruppe, stufe } = profil(p.art, p.gattung, p.familie);
  return ['familie', 'allgemein'].includes(stufe) ? 0 : Math.floor(abstandTage(tag, nachGiessen(p, tag)) * (PUFFER[gruppe] ?? 0.25));
}
/** locker: übersteht die Reise ohne Zutun. knapp: nur, wenn am Abreisetag gegossen wird. hilfe: jemand muss gießen. */
export function reisecheck(p, von, bis, heute) {
  const frisch = nachGiessen(p, von);
  // Bis zur Abreise wird normal weitergegossen.
  let naechster = spaeter(p.aufgaben.giessen.faellig, heute < von ? heute : von);
  while (naechster <= von) naechster = nachGiessen(p, naechster);
  const puffer = pufferTage(p, von);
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
  const ganz = a.zuletzt ? abstandTage(von, a.faellig) : abstandTage(heute, nachGiessen(p, heute));
  return Math.max(4, Math.min(100, Math.round((rest / Math.max(1, ganz)) * 100)));
}

// ---------- Vorausschau ----------
export const ueberschneidet = (a, b) => a.von < b.bis && b.von < a.bis;
/** Termine einer Pflanze bis zum Tag „ende“, angenommen, alles wird pünktlich erledigt.
 * Im Urlaub gibt es keine: Sie rücken auf die Rückkehr, und was nicht durchhält, wird am Abreisetag gegossen. */
export function vorausschau(p, art, heute, ende, urlaube = []) {
  const a = p.aufgaben[art], tage = [];
  if (!a) return tage;
  const danach = (t) => naechster(p, art, t);
  let tag = spaeter(a.faellig, heute), zuletzt = a.zuletzt || '';
  while (tag && tag <= ende) {
    const u = urlaube.find((x) => tag > x.von && tag < x.bis);
    if (u) {
      if (art === 'giessen' && u.von >= heute && zuletzt !== u.von && plus(tag, pufferTage(p, u.von)) < u.bis) {
        tage.push(u.von); zuletzt = u.von;
        tag = spaeter(danach(u.von), u.bis);
      } else tag = u.bis;
      continue;
    }
    tage.push(tag); zuletzt = tag; tag = danach(tag);
  }
  return tage;
}
/** Alles für den Kalender: Tag -> Aufgaben. Vergangenes kommt aus dem Verlauf. */
export function kalender(pflanzen, von, bis, heute, urlaube = []) {
  const tage = new Map(), dazu = (tag, x) => { if (tag < von || tag > bis) return; if (!tage.has(tag)) tage.set(tag, []); tage.get(tag).push(x); };
  for (const p of pflanzen) {
    for (const v of p.verlauf) dazu(v.tag, { p, art: v.art, erledigt: true });
    if (bis >= heute) for (const art of ARTEN) for (const tag of vorausschau(p, art, heute, bis, urlaube)) dazu(tag, { p, art, erledigt: false });
  }
  for (const l of tage.values()) l.sort((a, b) => ARTEN.indexOf(b.art) < ARTEN.indexOf(a.art) ? 1 : ARTEN.indexOf(b.art) > ARTEN.indexOf(a.art) ? -1 : pflanzenname(a.p).localeCompare(pflanzenname(b.p), 'de'));
  return tage;
}

// ---------- Mitteilungen ----------
/** Minuten nach der Hauptzeit. „vorabend“ und „letzte“ haben feste Uhrzeiten. Nach 21 Uhr hakt nichts mehr nach. */
export const ADHS = {
  aus: [['haupt', 0]],
  sanft: [['haupt', 0], ['kanne', 30], ['eine', 120]],
  stark: [['vorabend', '19:00'], ['haupt', 0], ['kanne', 15], ['eine', 60], ['timer', 180], ['letzte', '20:00']],
};
const minuten = (z) => Number(z.slice(0, 2)) * 60 + Number(z.slice(3)), alsZeit = (m) => `${zwei(Math.floor(m / 60))}:${zwei(m % 60)}`;
/** Uhrzeiten eines Tages: [Art, Uhrzeit, Tagesversatz] */
export function zeitplan(uhrzeit, adhs) {
  const start = minuten(uhrzeit), plan = []; let letzte = -1;
  for (const [art, wann] of ADHS[adhs] || ADHS.aus) {
    if (art === 'vorabend') { plan.push([art, wann, -1]); continue; }
    const m = typeof wann === 'number' ? start + wann : minuten(wann);
    if (art !== 'haupt' && (m > 21 * 60 || m < letzte + 15)) continue;
    plan.push([art, alsZeit(m), 0]); letzte = m;
  }
  return plan;
}
export const MARKE = '🪴';
/** Alle Mitteilungen der nächsten Tage, höchstens eine je Uhrzeit: { art, fuer, zeit, giessen, duengen } */
export function mitteilungen(pflanzen, e, jetzt, urlaube = [], tage = 28) {
  const heute = tagVon(jetzt), nun = `${heute} ${zwei(jetzt.getHours())}:${zwei(jetzt.getMinutes())}`, raus = [];
  for (const [tag, liste] of kalender(pflanzen, heute, plus(heute, tage), heute, urlaube)) {
    const offen = liste.filter((x) => !x.erledigt), giessen = e.giessen ? offen.filter((x) => x.art === 'giessen').map((x) => x.p) : [], duengen = e.duengen ? offen.filter((x) => x.art === 'duengen').map((x) => x.p) : [];
    if (!giessen.length && !duengen.length) continue;
    for (const [art, uhr, versatz] of zeitplan(e.uhrzeit, e.adhs)) {
      const am = plus(tag, versatz), zeit = `${am} ${uhr}`;
      if (zeit > nun && !urlaube.some((u) => am > u.von && am < u.bis)) raus.push({ art, fuer: tag, zeit, giessen, duengen });
    }
  }
  return raus.sort((a, b) => a.zeit.localeCompare(b.zeit));
}
/** Stimmt das, was das iPhone schon kennt, noch mit dem aktuellen Plan überein? Vergangenes zählt nicht. */
export function nochAktuell(gesendet, zeilen, jetzt) {
  const nun = `${tagVon(jetzt)} ${zwei(jetzt.getHours())}:${zwei(jetzt.getMinutes())}`, zeit = (z) => z.split('|')[1];
  if (!gesendet) return !zeilen.length;
  if (zeilen.length && abstandTage(tagVon(jetzt), gesendet.bis) < 7) return false; // Vorrat geht zur Neige
  return gesendet.zeilen.filter((z) => zeit(z) > nun).join('\n') === zeilen.filter((z) => zeit(z).slice(0, 10) <= gesendet.bis).join('\n');
}
