import * as k from './kern.js';
import { GRUPPEN } from './arten.js';
import { ANREDEN, anrede, ansprache, anredeGueltig, blase, hallo, losgehts, lob, probetext, rufnameSauber, huellentexte, mitteilungstext, spruch, sprueche, urlaubsblase } from './texte.js';
import { FLAGGEN, fahnenstange, flagge, flaggeGueltig, flaggenbild } from './flaggen.js';
import { MASKEN, THEMEN, gueltig, maskeGueltig, themaAnwenden } from './themen.js';
import { mengentext, alsPdf, seiten, wo } from './liste.js';
import { cocktail, daddy, farbe, ic, lichterkette, party, pflanzenbild, rahmenbild, regen, RUHE, strobo, stroboAus, wachszweig } from './zeichnung.js';
import * as ki from './ki.js';
import { lesen, schreiben as ablegen } from './speicher.js';
import { APK, GERAET, androidBrowser, huelle, huelleSichern, huelleTeilen, neuesteHuelle } from './geraet.js';

// Datenbank, Sicherungskennung und Kopfzeile heißen intern weiter „pflanzendaddy“, damit keine Daten verloren gehen.
const NAME_KURZBEFEHL = 'Plant Daddy';
/** Anklickbare Vorschau außerhalb der App: Einrichten und Aktualisieren werden nur gespielt. */
const VORSCHAU = 'vorschau' in document.documentElement.dataset;
const inhalt = document.getElementById('inhalt');
const leiste = document.getElementById('leiste');
const meldung = document.getElementById('meldung');
const installiert = Boolean(huelle) || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

/** daten: pflanzen, uhrzeit, mitteilung (giessen, duengen, adhs, aus), kurzbefehl (Mitteilungen eingerichtet?), antwortNr (letzte übernommene Antwort aus einer Android-Mitteilung), gesendet (zeilen, bis: was das iPhone kennt), unterwegs (ebenso, noch unbestätigt),
 * thema, strobo (an?), gefeiert (Tag), urlaube ({ id, von, bis, name, plan der verschickten Gießliste, fertig }). Fotos liegen einzeln. */
let daten;
let schluessel = '';
let erledigtOffen = ''; // Tag, an dem „Heute erledigt“ aufgeklappt wurde
let kiSchluessel = ''; // „Frag Daddy“ gibt es nur, wenn daten.ki an ist und dieser Schlüssel funktioniert hat
let chat = null; // offener Chat { id, liste: [{ von: 'ich' | 'daddy', text, foto }], text, foto (gewählt, noch nicht gesendet), laeuft, fehler }
let neu = null; // laufende Eingabe einer neuen Pflanze
let meldungsuhr, zeichenuhr;
let neueId = ''; // wächst einmal ins Bild
let entwurf = null; // neuer Urlaub, noch nicht gespeichert
let kalMonat = '', kalTag = '';
let gezeichnet = null; // zuletzt gezeichnete Gießliste
let huellenummer = 0; // veröffentlichte Android-App, 0 = keine
let geht = null; // eben gelöscht, verlässt gerade den Laufsteg

const heute = () => k.tagVon(new Date());
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);
const schreiben = async (werte) => { await ablegen(werte); if (werte.daten) planAbgeben(); };
const sichern = () => schreiben({ daten });
const pflanzeVon = (id) => daten.pflanzen.find((p) => p.id === id);
const einst = () => ({ giessen: true, duengen: true, adhs: 'aus', ...daten.mitteilung, uhrzeit: daten.uhrzeit });
const PROBE = () => `${k.MARKE} ${probetext(daten.thema)}`;
const huellenstatus = () => JSON.parse(huelle.status());
const mitteilungGewollt = () => daten.kurzbefehl && !daten.mitteilung?.aus;
const mitteilungAn = () => mitteilungGewollt() && (!huelle || huellenstatus().erlaubt);
const urlaube = () => daten.urlaube.filter((u) => !u.fertig);
/** Der laufende oder nächste Urlaub. Beendete zählen erst nach der Rückfrage nicht mehr. */
const urlaub = () => urlaube()[0];
const VORRAT = huelle ? 90 : 28;
const planen = () => k.mitteilungen(daten.pflanzen, einst(), new Date(), urlaube(), VORRAT);
const satz = (m) => mitteilungstext(m, k.pflanzenname, k.ortskurz, daten.thema);
const alsZeile = (m) => `${k.MARKE} ${satz(m).replace(/[|\r\n]+/g, ' ').trim()}|${m.zeit}`;
/** Android erinnert selbst und rechnet auch bei geschlossener App weiter. Dafür bekommt es nach jeder Änderung alle offenen Termine und,
 * je möglichem Tag des Erledigens, den Abstand zum nächsten Mal (Gießen wochenweise, das genügt und spart Zeit). Gegenstück: Plan.java */
const huellenworte = (p) => (k.tank(p) ? { giessen: 'Aufgefüllt', nur: 'Nur aufgefüllt', feucht: 'Noch voll' } : { giessen: 'Gegossen', nur: 'Nur gegossen', feucht: 'Noch feucht' });
function huellenpflanze(p, e) {
  const t = heute(), aufgaben = {}, m = k.giessmenge(p, t);
  for (const art of k.ARTEN) {
    const a = p.aufgaben[art]; if (!a?.faellig || !e[art]) continue;
    const schritt = art === 'giessen' ? 7 : 1, tage = [];
    for (let n = 0; n <= VORRAT; n += schritt) { const ab = k.plus(t, n), naechstes = k.naechster(p, art, ab); tage.push(naechstes ? k.abstandTage(ab, naechstes) : 0); }
    const vorab = urlaube().filter((u) => u.von >= t && a.faellig > u.von).map((u) => u.von), geplant = vorab.length ? k.vorausschau(p, art, t, k.plus(t, VORRAT), urlaube()) : [];
    aufgaben[art] = { faellig: a.faellig, zuletzt: a.zuletzt || '', schritt, tage, abreise: vorab.filter((tag) => geplant.includes(tag) && a.zuletzt !== tag) };
  }
  return { id: p.id, name: k.pflanzenname(p), menge: k.mengenwort(m), wo: k.ortskurz(p), worte: { ...huellenworte(p), duengen: 'Gedüngt' }, aufgaben };
}
function planAbgeben() {
  if (!huelle?.aufgaben) return;
  const e = einst();
  huelle.aufgaben(JSON.stringify({ stand: heute(), uhrzeit: e.uhrzeit, runden: k.zeitplan(e.uhrzeit, e.adhs), urlaube: urlaube().map(({ von, bis }) => ({ von, bis })), texte: huellentexte(daten.thema), pflanzen: mitteilungGewollt() ? daten.pflanzen.map((p) => huellenpflanze(p, e)) : [] }));
}
/** Übernimmt, was in Android-Mitteilungen angetippt wurde. Die Nummer wird mitgespeichert, damit nichts doppelt zählt. */
async function antwortenHolen() {
  const neue = JSON.parse(huelle.antworten()).filter((a) => a.nr > (daten.antwortNr || 0)), namen = new Set(); let feucht = '';
  for (const a of neue) {
    for (const art of k.ARTEN) for (const p of a[art].map(pflanzeVon).filter(Boolean)) {
      if (p.verlauf.some((v) => v.art === art && v.tag >= a.tag)) continue; // schon in der App abgehakt
      if (a.was === 'feucht') { k.rueckmeldung(p, 'feucht', a.tag); feucht = `Gemerkt. ${k.pflanzenname(p)} ist am ${datum(p.aufgaben.giessen.faellig)} wieder dran.`; } else { k.erledigen(p, art, a.tag); namen.add(k.pflanzenname(p)); }
    }
    daten.antwortNr = a.nr;
  }
  if (!neue.length) return false;
  await sichern(); huelle.verarbeitet(daten.antwortNr);
  const text = feucht || (namen.size ? `${aufzaehlen([...namen])}: übernommen aus der Mitteilung.` : '');
  if (text) setTimeout(() => sagen(text), 300);
  return true;
}
const zeilen = () => (mitteilungAn() ? planen().map(alsZeile) : []);
const aktuell = () => k.nochAktuell(daten.gesendet, zeilen(), new Date());
const phase = () => k.reisephase(urlaub(), heute());

function sagen(text, knopf, tu) {
  clearTimeout(meldungsuhr);
  meldung.innerHTML = `<span>${h(text)}</span>${knopf ? `<button>${h(knopf)}</button>` : ''}`;
  if (knopf) meldung.querySelector('button').onclick = () => { meldung.hidden = true; tu(); };
  meldung.hidden = false;
  meldungsuhr = setTimeout(() => { meldung.hidden = true; }, knopf ? 8000 : 5000);
}

/** Eigenes Fenster, weil das iPhone die Knöpfe seines Standardfensters fest vorgibt. Ergebnis: wirklich löschen? */
function abschied(name) {
  const d = document.createElement('dialog');
  d.setAttribute('aria-labelledby', 'abschied-titel');
  d.innerHTML = `<h2 id="abschied-titel">${h(name)} löschen?</h2><p>Foto und Verlauf sind danach weg.</p>
    <div class="stapel"><button class="zweit" value="bleib" autofocus>Shantay, you stay<small>Behalten</small></button><button class="gefahr" value="weg">Sashay away<small>Endgültig löschen</small></button></div>`;
  document.body.append(d);
  return new Promise((ok) => {
    d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) d.close(b.value); });
    d.addEventListener('close', () => { d.remove(); ok(d.returnValue === 'weg'); });
    d.showModal();
  });
}

// ---------- Bausteine ----------
const gruppe = (p) => k.profil(p.art, p.gattung, p.familie).gruppe;
const durstig = (p) => p.aufgaben.giessen.faellig <= heute();
const bild = (p) => (p.vorschau ? `<img class="foto ${durstig(p) ? 'blass' : ''}" src="${h(p.vorschau)}" alt="">` : pflanzenbild(gruppe(p), p.id, durstig(p)));
const ton = (p) => `ton-${farbe(p.id) % 4}`;
const balken = (p) => { const w = k.pegel(p, heute()); return `<span class="balken ${durstig(p) ? 'niedrig' : ''}" role="img" aria-label="Wasserstand ${w} Prozent"><i data-breite="${w}"></i></span>`; };
const ruecknahme = (p, art) => `<button class="doch" data-tu="ruecknahme" data-id="${p.id}" data-art="${art}" aria-label="${h(k.pflanzenname(p))}: ${art === 'giessen' ? 'Gießen' : 'Düngen'} rückgängig machen">Rückgängig</button>`;
const aufgabentitel = (p, art) => (art === 'giessen' && k.tank(p) ? 'Wasserstand' : k.TITEL[art]);
const verb = (p, art) => (art === 'giessen' && k.tank(p) ? 'Wasserstand prüfen' : k.VERB[art]);
const getan = (p, art) => (art === 'duengen' ? 'Gedüngt' : k.tank(p) ? 'Aufgefüllt' : 'Gegossen');
const meldeknopf = (p, was) => { const wort = { feucht: ['Noch feucht', 'Noch voll'], trocken: ['Schon trocken', 'Schon leer'] }[was][k.tank(p) ? 1 : 0]; return `<button class="doch" data-tu="rueckmeldung" data-id="${p.id}" data-was="${was}" aria-label="${h(k.pflanzenname(p))}: ${wort}">${wort}</button>`; };
const knopfFuer = (a) => `<button class="giess" data-tu="erledigt" data-id="${a.p.id}" data-art="${a.art}" aria-label="${h(k.pflanzenname(a.p))} ${verb(a.p, a.art)}: erledigt">${ic(a.art === 'giessen' ? 'tropfen' : 'essen')}</button>`;

function wann(tag, art) {
  const n = k.abstandTage(heute(), tag), lust = art === 'duengen' ? 'hungry' : 'thirsty';
  if (n < -1) return `Seit ${-n} Tagen ${lust}, ${anrede(daten.thema)}`;
  if (n === -1) return `Seit gestern ${lust}, ${anrede(daten.thema)}`;
  if (n === 0) return 'Heute';
  if (n === 1) return 'Morgen';
  if (n < 7) return `In ${n} Tagen`;
  return datum(tag);
}
const datum = (tag) => new Date(`${tag}T12:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });

const wannKlasse = (a) => (a.faellig < heute() ? 'spaet' : '');
const karte = (a) => `<li data-karte="${a.p.id}"><a class="feld ${ton(a.p)}" href="#pflanze/${a.p.id}" tabindex="-1" aria-hidden="true">${bild(a.p)}</a><div class="werbox"><a class="wer" href="#pflanze/${a.p.id}"><b>${h(k.pflanzenname(a.p))}</b><span class="${wannKlasse(a)}">${a.faellig === heute() ? `Heute ${verb(a.p, a.art)}` : wann(a.faellig, a.art)}</span>${k.ortskurz(a.p) ? `<small>${h([k.zimmer(a.p), a.p.platz].filter(Boolean).join(', '))}</small>` : ''}${a.art === 'giessen' && !k.tank(a.p) ? `<small>${mengentext(k.giessmenge(a.p, heute()))}</small>` : ''}</a>${a.art === 'giessen' ? meldeknopf(a.p, 'feucht') : ''}</div>${knopfFuer(a)}</li>`;

const kopf = (titel, zurueck) => `${zurueck ? `<a class="zurueck" href="#${zurueck}">${ic('zurueck')}Zurück</a>` : ''}<h1>${h(titel)}</h1>`;
const seite = (html) => `<div class="inhalt frei">${html}</div>`;

function abgleichKasten() {
  if (huelle) return '';
  if (!daten.kurzbefehl) return '';
  if (daten.unterwegs) return `<div class="hinweis"><p><strong>Hat es geklappt?</strong></p><p>Kurzbefehle sollte „Fertig“ gemeldet haben.</p><div class="stapel"><button class="haupt" data-tu="geklappt">Ja, alles gut</button><button class="zweit" data-tu="abgleichen">Noch einmal versuchen</button></div></div>`;
  if (aktuell()) return '';
  const t = heute(), nun = new Date(), rest = daten.gesendet?.zeilen.some((z) => { const zeit = z.split('|')[1]; return zeit.startsWith(t) && new Date(zeit.replace(' ', 'T')) > nun; });
  // Alles erledigt, aber heute würde noch nachgehakt
  if (rest && !k.alleAufgaben(daten.pflanzen).some((a) => a.faellig <= t)) return `<div class="hinweis"><p><strong>Alles erledigt!</strong></p><p>Dein iPhone würde dich heute trotzdem noch erinnern.</p><div class="stapel"><button class="haupt" data-tu="abgleichen">${ic('glocke')}Für heute stoppen</button></div></div>`;
  return `<div class="hinweis"><p><strong>Deine Termine haben sich geändert</strong></p><p>Ein Tipp, und dein iPhone erinnert dich wieder richtig.</p><div class="stapel"><button class="haupt" data-tu="abgleichen">${ic('glocke')}Mitteilungen aktualisieren</button></div></div>`;
}

const aufzaehlen = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0]);
const allesKnopf = (p) => (p.length > 1 ? `<div class="stapel"><button class="haupt" data-tu="alleGiessen" data-ids="${p.map((x) => x.id)}">${ic('tropfen')}Alle ${p.length} gießen</button></div>` : '');
/** Vorschlag, mehrere Pflanzen auf einmal zu gießen: am Abreisetag alles Nötige, sonst was ohnehin gleich dran wäre. */
function zusammenKasten() {
  const t = heute(), dran = k.dran(daten.pflanzen, t, 'giessen');
  if (phase() === 'abreise') {
    const extra = k.vorReise(daten.pflanzen, urlaub(), t), alle = [...dran, ...extra];
    if (!alle.length) return '<div class="hinweis zusammen"><p><strong>Heute geht’s los!</strong></p><p>Alle sind bereit. Ab morgen macht Daddy Urlaub.</p></div>';
    return `<div class="hinweis zusammen"><p><strong>Heute geht’s los!</strong></p><p>Gieß vor der Abreise noch ${h(aufzaehlen(alle.map(k.pflanzenname)))}.</p>${allesKnopf(alle)}</div>`;
  }
  const mit = k.mitgiessen(daten.pflanzen, t);
  if (!mit.length) return '';
  const an = (tag, wort) => { const n = mit.filter((p) => p.aufgaben.giessen.faellig === tag).map(k.pflanzenname); return n.length ? `${aufzaehlen(n)} ${n.length > 1 ? 'sind' : 'ist'} ${wort} dran` : ''; };
  return `<div class="hinweis zusammen"><p><strong>Gleich mitgießen?</strong></p><p>${h([an(k.plus(t, 1), 'morgen'), an(k.plus(t, 2), 'übermorgen')].filter(Boolean).join(', '))}. Dann hast du alles in einem Rutsch.</p>${allesKnopf([...dran, ...mit])}</div>`;
}

// ---------- Urlaub ----------
let offen = 'neu'; // welcher Urlaub gerade bearbeitet wird
const reise = () => daten.urlaube.find((u) => u.id === offen) || (entwurf ??= { von: k.plus(heute(), 1), bis: k.plus(heute(), 15), name: '' });
const reisename = (u) => u.name || 'Urlaub';
const reiseOk = (u) => u.von && u.bis && u.bis > u.von && k.abstandTage(u.von, u.bis) <= 180;
const kollision = (u) => urlaube().find((x) => x.id !== u.id && k.ueberschneidet(x, u));
const pruefen = (u) => daten.pflanzen.map((p) => k.reisecheck(p, u.von, u.bis, heute()));
const plan = (u) => k.giessplan(pruefen(u).filter((c) => c.status !== 'locker').map((c) => c.p), u.von, u.bis);
const STUFEN = [
  ['hilfe', 'Auf gar keinen Fall', () => 'Die halten nicht durch. Hier muss jemand gießen.', 'spaet'],
  ['knapp', 'Wird knapp', (u) => `Schaffen es wahrscheinlich, wenn du sie am ${datum(u.von)} noch gießt.`, ''],
  ['locker', 'Überlebt ohne dich', () => 'Kommen ohne Gießen durch. Vor der Reise reichen die normalen Termine.', ''],
];
function reiseergebnis() {
  const u = reise();
  if (!u.von || !u.bis) return '<p class="tipp">Gib Abreise und Rückkehr ein.</p>';
  if (u.bis <= u.von) return '<div class="hinweis warnung"><p>Die Rückkehr muss nach der Abreise liegen.</p></div>';
  if (!reiseOk(u)) return '<div class="hinweis warnung"><p>Länger als 180 Tage kann die App nicht sinnvoll schätzen.</p></div>';
  const doppelt = kollision(u);
  if (doppelt) return `<div class="hinweis warnung"><p>Überschneidet sich mit „${h(reisename(doppelt))}“ (${spanne(doppelt)}).</p></div>`;
  const speichern = u.id ? '' : '<button class="haupt" data-tu="urlaubAn">Urlaub speichern</button>';
  if (!daten.pflanzen.length) return `<p class="tipp">Sobald du Pflanzen hast, siehst du hier, wer durchhält.</p><div class="stapel">${speichern}</div>`;
  const alle = pruefen(u), helfen = alle.some((c) => c.status !== 'locker');
  return `${STUFEN.map(([s, titel, satz, klasse]) => { const l = alle.filter((c) => c.status === s); return l.length ? `<h2>${titel}</h2><p>${satz(u)}</p><ul class="durst reise-${s}">${l.map((c) => `<li><span class="feld ${ton(c.p)}">${bild(c.p)}</span><a class="wer" href="#pflanze/${c.p.id}"><b>${h(k.pflanzenname(c.p))}</b><span class="${klasse}">Hält bis etwa ${datum(c.haelt)}</span><small>${h(wo(c.p))}</small></a></li>`).join('')}</ul>` : ''; }).join('')}
    <p class="tipp">Geschätzt nach Art, Jahreszeit und Standort. Topfgröße, Heizung und Hitze kennt die App nicht. Im Zweifel lieber jemanden bitten.</p>
    <div class="stapel">${speichern}${helfen ? `<a class="zweit" href="#giessliste/${u.id || 'neu'}">Gießliste für deine Hilfe</a>` : ''}</div>`;
}

const spanne = (u) => `${datum(u.von)} bis ${datum(u.bis)}${u.bis.slice(0, 4) !== heute().slice(0, 4) ? ` ${u.bis.slice(0, 4)}` : ''}`;
function urlaubsliste() {
  const l = daten.urlaube.filter((u) => !u.fertig || u.bis >= heute()), jahre = [...new Set(l.map((u) => u.von.slice(0, 4)))];
  return jahre.map((j) => `<h3>${j}</h3><ul class="reisen">${l.filter((u) => u.von.startsWith(j)).map((u) => { const n = k.abstandTage(heute(), u.von), ph = k.reisephase(u, heute()); return `<li><a href="#reise/${u.id}">${ic('koffer')}<span class="wer"><b>${h(reisename(u))}</b><span>${spanne(u)}</span></span><small>${ph === 'geplant' ? `in ${n === 1 ? 'einem Tag' : `${n} Tagen`}` : ph === 'zurueck' ? 'vorbei' : 'jetzt'}</small></a></li>`; }).join('')}</ul>`).join('') || '<p class="tipp">Noch nichts geplant. Du kannst auch schon die nächsten Jahre eintragen.</p>';
}

// ---------- Kalender ----------
const monatsname = (m, art = 'long') => new Date(`${m}-01T12:00`).toLocaleDateString('de-DE', { month: art, year: 'numeric' });
const monatPlus = (m, n) => { const [j, x] = m.split('-').map(Number), z = j * 12 + x - 1 + n; return `${Math.floor(z / 12)}-${String((z % 12) + 1).padStart(2, '0')}`; };
function monatsblatt() {
  const t = heute(), erster = `${kalMonat}-01`, letzter = k.plus(`${monatPlus(kalMonat, 1)}-01`, -1), vorn = (new Date(`${erster}T12:00`).getDay() + 6) % 7;
  const termine = k.kalender(daten.pflanzen, erster, letzter, t, urlaube()), tage = [];
  for (let d = erster; d <= letzter; d = k.plus(d, 1)) {
    const l = termine.get(d) || [], u = daten.urlaube.find((x) => d >= x.von && d <= x.bis), zahl = (art) => l.filter((x) => x.art === art).length;
    const sagt = [new Date(`${d}T12:00`).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }), d === t && 'heute', u && reisename(u), zahl('giessen') && `${zahl('giessen')}-mal gießen`, zahl('duengen') && `${zahl('duengen')}-mal düngen`].filter(Boolean).join(', ');
    tage.push(`<button data-tu="kalTag" data-tag="${d}" aria-label="${h(sagt)}" aria-pressed="${d === kalTag}" class="${d === t ? 'heute' : ''} ${u ? 'frei-tag' : ''} ${u?.von === d ? 'reise-von' : ''} ${u?.bis === d ? 'reise-bis' : ''} ${l.length && l.every((x) => x.erledigt) ? 'fertig' : ''}"><b>${Number(d.slice(8))}</b><span>${['giessen', 'duengen'].map((a) => (zahl(a) ? `<i class="${a}">${zahl(a) > 1 ? zahl(a) : ''}</i>` : '')).join('')}</span></button>`);
  }
  return { termine, html: `<div class="monatskopf"><button class="rund" data-tu="kalMonat" data-n="-1" aria-label="Voriger Monat">${ic('zurueck')}</button><h1>${monatsname(kalMonat)}</h1><button class="rund vor" data-tu="kalMonat" data-n="1" aria-label="Nächster Monat">${ic('zurueck')}</button></div>
    <div class="wochentage" aria-hidden="true">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((x) => `<span>${x}</span>`).join('')}</div>
    <div class="monat">${'<span></span>'.repeat(vorn)}${tage.join('')}</div>
    <p class="legende"><span><i class="giessen"></i>Gießen</span><span><i class="duengen"></i>Düngen</span><span><i class="urlaubston"></i>Urlaub</span></p>` };
}
function tagesblatt(termine) {
  const t = heute(), l = termine.get(kalTag) || [], u = daten.urlaube.find((x) => kalTag >= x.von && kalTag <= x.bis);
  const wannTag = kalTag === t ? 'Heute' : new Date(`${kalTag}T12:00`).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const leer = u && kalTag > u.von && kalTag < u.bis ? 'Alle Termine pausieren.' : kalTag < t ? 'Nichts eingetragen.' : `Nichts zu tun. Gönn dir, ${anrede(daten.thema)}.`;
  return `<h2>${wannTag}</h2>${u ? `<a class="hinweis reisezeile" href="#reise/${u.id}">${ic('koffer')}<span>${h(reisename(u))}: ${kalTag === u.von ? 'Abreise' : kalTag === u.bis ? 'Rückkehr' : `bis ${datum(u.bis)}`}</span></a>` : ''}
    ${l.length ? `<ul class="durst tagesliste">${l.map((x) => `<li><a class="feld ${ton(x.p)}" href="#pflanze/${x.p.id}" tabindex="-1" aria-hidden="true">${x.p.vorschau ? `<img class="foto" src="${h(x.p.vorschau)}" alt="">` : pflanzenbild(gruppe(x.p), x.p.id)}</a><a class="wer" href="#pflanze/${x.p.id}"><b>${h(k.pflanzenname(x.p))}</b><span>${x.erledigt ? getan(x.p, x.art) : aufgabentitel(x.p, x.art)}</span>${k.ortskurz(x.p) ? `<small>${h(k.ortskurz(x.p))}</small>` : ''}</a>${kalTag === t && !x.erledigt ? '' : `<span class="marke-art ${x.art}">${ic(x.erledigt ? 'haken' : x.art === 'giessen' ? 'tropfen' : 'essen')}</span>`}</li>`).join('')}</ul>${kalTag === t && l.some((x) => !x.erledigt) ? '<a class="zweit abstand" href="#heute">Auf „Heute“ abhaken</a>' : ''}` : `<p>${leer}</p>`}
    ${kalTag > t && l.length ? '<p class="tipp">Voraussichtlich. Die Termine zählen ab dem Tag, an dem du wirklich gießt.</p>' : ''}`;
}

// ---------- Mitteilungen ----------
const ZEITEN = [['08:00', 'Morgens'], ['12:00', 'Mittags'], ['18:00', 'Abends']];
const STUFE = [['aus', 'Einmal am Tag', 'Eine Mitteilung, dann ist Ruhe.'], ['sanft', 'Dranbleiben', 'Hakt zweimal nach, je mit einem kleinen nächsten Schritt.'], ['stark', 'Extra hartnäckig', 'Kündigt sich am Vorabend an und bleibt dran bis zur letzten Runde um 20 Uhr.']];
const uhr = (z) => `${Number(z.slice(0, 2))}:${z.slice(3)} Uhr`;
const tagWort = (tag) => { const n = k.abstandTage(heute(), tag); return n === 0 ? 'Heute' : n === 1 ? 'Morgen' : new Date(`${tag}T12:00`).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }); };
function mitteilungsstatus() {
  if (huelle && !mitteilungAn()) return `<div class="status">${ic('glocke')}<div><b>${mitteilungGewollt() ? 'Von Android blockiert' : 'Noch aus'}</b><span>${mitteilungGewollt() ? 'Erlaube Plant Daddy, dir Mitteilungen zu schicken.' : 'Dein Handy erinnert dich gerade nicht.'}</span></div></div><div class="stapel"><button class="haupt" data-tu="${mitteilungGewollt() ? 'freigeben' : 'einschalten'}">${mitteilungGewollt() ? 'Einstellungen öffnen' : 'Mitteilungen einschalten'}</button></div>`;
  if (!mitteilungAn()) return `<div class="status">${ic('glocke')}<div><b>Noch aus</b><span>Dein iPhone erinnert dich gerade nicht.</span></div></div><div class="stapel"><button class="haupt" data-tu="einschalten">Mitteilungen einschalten</button></div>${abgleichKasten()}`;
  const m = huelle ? (huellenstatus().naechste ? { zeit: huellenstatus().naechste } : null) : planen()[0];
  return `<div class="status an">${ic('glocke', true)}<div><b>Mitteilungen sind an</b><span>${m ? `Nächste: ${tagWort(m.zeit.slice(0, 10))}, ${uhr(m.zeit.slice(11))}` : 'Zurzeit steht nichts an.'}</span></div></div>${abgleichKasten()}`;
}
/** Android: eine Mitteilung je Pflanze, ab sechs gesammelt, mit denselben Knöpfen wie in Plan.java. */
function huellenvorschau(l) {
  const haupt = l.find((m) => m.art === 'haupt') || l[0], alle = [...new Set([...haupt.giessen, ...haupt.duengen])], t = huellentexte(daten.thema), satzMit = (x, p) => x.replace('{name}', k.pflanzenname(p)).replace('{n}', alle.length);
  const zettel = (titel, text, knoepfe) => `<div class="zettel"><span aria-hidden="true">🪴</span><p>${h(titel)}${text ? `<small>${h(text)}</small>` : ''}<span class="tasten" aria-hidden="true">${knoepfe.map((x) => `<i>${x}</i>`).join('')}</span></p></div>`;
  const spaet = l.find((m) => m.art === 'haupt')?.zeit.slice(11) >= '18:00' ? t.kMorgen : t.kSpaeter;
  const einzeln = (p) => { const g = haupt.giessen.includes(p), d = haupt.duengen.includes(p), w = huellenworte(p); return zettel(satzMit(g && d ? t.beides : g ? t.durst : t.hunger, p), g ? huellenpflanze(p, einst()).menge : '', g && d ? [t.kBeides, w.nur, spaet] : g ? [w.giessen, spaet, w.feucht] : ['Gedüngt', spaet]); };
  const vor = l.find((m) => m.art === 'vorabend'), nach = l.filter((m) => m.art !== 'haupt' && m.art !== 'vorabend');
  return `${vor ? `<p class="tipp">Am Vorabend um ${uhr(vor.zeit.slice(11))} kommt eine kurze Vorwarnung.</p>` : ''}<p class="tipp">${uhr(haupt.zeit.slice(11))}</p>${alle.length > 5 ? zettel(satzMit(haupt.giessen.length ? (haupt.duengen.length ? t.viele : t.vieleDurst) : t.vieleHunger, alle[0]), alle.map(k.pflanzenname).join(', '), [haupt.giessen.length ? (haupt.duengen.length ? t.kAlles : t.kAlleGegossen) : t.kAlleGeduengt, spaet, t.kEinzeln]) : alle.map(einzeln).join('')}
    <p class="tipp">${nach.length ? `Um ${aufzaehlen(nach.map((m) => uhr(m.zeit.slice(11)).replace(' Uhr', '')))} Uhr hake ich nach, aber nur für Pflanzen, die noch offen sind. ` : ''}Bis fünf Pflanzen bekommt jede ihre eigene Mitteilung, ab sechs gibt es eine gemeinsame. Ohne Antwort melde ich mich am nächsten Tag wieder.</p>`;
}
/** Zeigt den nächsten Tag mit Aufgaben so, wie er auf dem Sperrbildschirm ankommt. */
function mitteilungsvorschau() {
  const e = einst(), alle = k.mitteilungen(daten.pflanzen, e, new Date(`${heute()}T00:00`), urlaube(), 60), erster = alle.find((m) => m.fuer > heute()) || alle[0];
  if (!e.giessen && !e.duengen) return '<p class="tipp">Wähle oben aus, woran du erinnert werden möchtest.</p>';
  if (!erster) return '<p class="tipp">Sobald Termine anstehen, siehst du hier ein Beispiel.</p>';
  const l = alle.filter((m) => m.fuer === erster.fuer);
  if (huelle) return `<p>${tagWort(erster.fuer)} sieht das so aus:</p>${huellenvorschau(l)}`;
  return `<p>${tagWort(erster.fuer)} sieht das so aus:</p><ol class="banner">${l.map((m) => `<li><time>${m.art === 'vorabend' ? 'Vorabend, ' : ''}${uhr(m.zeit.slice(11))}</time><div><span aria-hidden="true">🪴</span><p><small>Erinnerungen</small>${h(satz(m))}</p></div></li>`).join('')}</ol>${l.length > 1 ? '<p class="tipp">Schon fertig? Dann stoppst du den Rest des Tages in der App mit einem Tipp. Nach 21 Uhr hakt nichts mehr nach.</p>' : ''}`;
}

const willkommen = `<section class="held l-froh willkommen"><b class="marke">plant daddy</b>${daddy()}</section>`;

// ---------- Ansichten ----------
const ansichten = {
  heute() {
    const ferien = phase();
    if (ferien === 'weg' || ferien === 'zurueck') {
      const u = urlaub(), zurueck = ferien === 'zurueck', [titel, satz] = urlaubsblase(zurueck, datum(u.bis), daten.thema);
      const plante = u.plan?.some((b) => b.tag <= heute());
      return `<section class="held l-urlaub"><div class="oben"><b class="marke">plant daddy</b>${obenknoepfe()}</div>${lichterkette()}
        <div class="szene"><div class="blase"><h1>${titel}</h1><p>${satz}</p></div>${cocktail}${daddy()}</div></section>
        <div class="inhalt">${abgleichKasten()}<div class="hinweis">${zurueck ? `<p><strong>${plante ? 'Hat deine Hilfe gegossen?' : 'Schön, dass du wieder da bist'}</strong></p><p>Fühl bei allen Pflanzen einmal die Erde. Danach gelten wieder die normalen Termine.</p>` : `<p><strong>Alle Termine pausieren</strong></p><p>Am ${datum(u.bis)} geht es weiter. Bis dahin erinnert dich hier nichts.</p>`}
        <div class="stapel">${plante ? '<button class="haupt" data-tu="hilfeWar">Ja, nach der Gießliste</button>' : ''}<button class="${zurueck && !plante ? 'haupt' : 'zweit'}" data-tu="urlaubAus">${plante ? 'Nein, niemand hat gegossen' : zurueck ? 'Alles klar' : 'Ich bin schon wieder da'}</button>${zurueck ? '' : '<a class="zweit" href="#reise/${u.id}">Urlaub ansehen</a>'}</div></div></div>`;
    }
    const alle = k.alleAufgaben(daten.pflanzen), t = heute(), l = k.laune(daten.pflanzen, t);
    const durst = alle.filter((a) => a.faellig <= t && a.art === 'giessen'), hunger = alle.filter((a) => a.faellig <= t && a.art === 'duengen');
    const spaeter = alle.filter((a) => a.faellig > t).slice(0, 12);
    const [titel, satz] = alle.length ? blase(l, durst.length, hunger.length, t, daten.thema) : [hallo(daten.thema), 'Ich bin Daddy. Hier stehen bald deine Aufgaben.'];
    const fertig = daten.pflanzen.flatMap((p) => k.ARTEN.filter((art) => k.letzter(p, art)?.tag === t).map((art) => ({ p, art })));
    const liste = (name, a) => (a.length ? `<h2>${name}</h2><ul class="durst">${a.map(karte).join('')}</ul>` : '');
    return `<section class="held l-${l}"><div class="oben"><b class="marke">plant daddy</b>${obenknoepfe()}</div>${lichterkette()}
      <div class="szene"><div class="blase"><h1>${titel}</h1><p>${satz}</p></div>${kiAn() ? `<a class="fragpille" href="#frag">${ic('sprechen')}Frag Daddy</a>` : ''}${fahne()}${daddy()}</div></section>
      <div class="inhalt">${abgleichKasten()}${alle.length ? '' : '<a class="haupt" href="#neu">Pflanze hinzufügen</a>'}${zusammenKasten()}${ferien === 'geplant' && k.abstandTage(t, urlaub().von) <= 30 ? `<a class="hinweis reisezeile" href="#reise/${urlaub().id}">${ic('koffer')}<span>${h(reisename(urlaub()))} ab ${datum(urlaub().von)}</span></a>` : ''}${liste('Thirsty', durst)}${liste('Hungry', hunger)}
      ${fertig.length ? `<details class="erledigt" ${erledigtOffen === t ? 'open' : ''}><summary>${ic('haken')}<b>${fertig.length} heute erledigt</b></summary><ul>${fertig.map(({ p, art }) => `<li><a href="#pflanze/${p.id}"><b>${h(k.pflanzenname(p))}</b><span>${h([getan(p, art), k.ortskurz(p)].filter(Boolean).join(', '))}</span></a>${ruecknahme(p, art)}</li>`).join('')}</ul></details>` : ''}
      ${spaeter.length ? `<h2>Demnächst</h2><ul class="bald">${spaeter.map((a) => `<li data-karte="${a.p.id}"><a href="#pflanze/${a.p.id}"><b>${h(k.pflanzenname(a.p))}</b><span>${aufgabentitel(a.p, a.art)}: ${h([wann(a.faellig, a.art), k.ortskurz(a.p)].filter(Boolean).join(', '))}</span></a>${knopfFuer(a)}</li>`).join('')}</ul>` : ''}</div>`;
  },

  pflanzen() {
    const p = geht ? [...daten.pflanzen, geht.p] : daten.pflanzen, art = k.SORTIERUNGEN.some(([id]) => id === daten.sortierung) ? daten.sortierung : 'durst';
    const dazu = `<li><a href="#neu" class="dazu">${ic('plus')}<span>Neue Diva</span></a></li>`;
    return seite(`<h1>Deine Divas</h1>${p.length ? '' : '<p>Noch keine Pflanzen. Fotografiere deine erste, um Pflegetipps und Termine zu bekommen.</p>'}
      ${p.length > 3 ? `<fieldset class="sortierung"><legend class="nurlaut">Sortieren nach</legend>${k.SORTIERUNGEN.map(([id, name]) => `<label><input type="radio" name="sortierung" value="${id}" ${id === art ? 'checked' : ''}><span>${name}</span></label>`).join('')}</fieldset>` : ''}
      ${k.sortiert(p, p.length > 3 ? art : 'durst').map(([titel, l]) => `${titel ? `<h2>${h(titel)}</h2>` : ''}<ul class="gitter">${l.map((x) => `<li class="${x.id === neueId ? 'waechst' : ''} ${x === geht?.p ? 'sashay' : ''}"><a class="${ton(x)}" href="#pflanze/${x.id}"><span class="buehne">${bild(x)}</span><b>${h(k.pflanzenname(x))}</b><span>${h(x.deutsch)}, ${h(wo(x))}</span>${balken(x)}<small>${durstig(x) ? 'Thirsty' : `Gießen: ${wann(x.aufgaben.giessen.faellig)}`}</small></a></li>`).join('')}${titel ? '' : dazu}</ul>`).join('')}${p.length > 3 && art === 'zimmer' ? `<ul class="gitter allein">${dazu}</ul>` : ''}`);
  },

  async pflanze(id) {
    const p = pflanzeVon(id);
    if (!p) return seite(`${kopf('Nicht gefunden', 'pflanzen')}<p>Diese Pflanze gibt es nicht mehr.</p>`);
    const foto = await lesen(`foto-${id}`);
    const profil = k.profil(p.art, p.gattung, p.familie), g = GRUPPEN[profil.gruppe];
    const tipp = (i, t, x) => `<li>${ic(i)}<b>${t}</b><span>${h(x)}</span></li>`;
    return `<div class="gross ${foto ? 'mitfoto' : ''} ${ton(p)}"><a class="rund" href="#pflanzen" aria-label="Zurück zu den Pflanzen">${ic('zurueck')}</a>
      ${foto ? `<img class="foto ${durstig(p) ? 'blass' : ''}" src="${h(foto)}" alt="Foto von ${h(k.pflanzenname(p))}">` : pflanzenbild(profil.gruppe, id, durstig(p))}<h1>${h(k.pflanzenname(p))}</h1></div>
      <div class="inhalt"><p class="arten"><b>${h(p.deutsch)}</b>${p.art !== p.deutsch ? `<br><i>${h(p.art)}</i>` : ''}<br><span id="wo">${h(wo(p))}</span></p>
      ${kiAn() ? `<a class="zeile fragzeile" href="#frag/${id}">${kopfbild()}<span class="wer"><b>Frag Daddy</b><small>Alles rund um ${h(k.pflanzenname(p))}</small></span></a>` : ''}
      ${standliste(p)}
      <h2>So gießt du</h2><div id="giessart">${giesskarte(p)}</div>
      <h2>So mag sie es</h2><ul class="kacheln">${tipp('sonne', 'Licht', g.licht)}${tipp('tropfen', 'Wasser', g.wasser + (p.standort === 'draussen' ? ' Hat es gründlich geregnet, einfach abhaken.' : ''))}${tipp('essen', 'Dünger', g.duenger)}${tipp('thermo', 'Temperatur', g.temperatur)}${tipp('topf', 'Substrat', k.substrat(p))}</ul>
      <p class="tipp">${profil.herkunft}. Richtwerte, die Erde fühlen ist immer besser.</p>
      <h2>Bearbeiten</h2><div class="stapel">
        <label class="feldname">Spitzname<input id="spitzname" data-id="${id}" value="${h(p.spitzname)}" placeholder="${h(p.deutsch)}" maxlength="60"></label>
        ${standortwahl(p.standort, id)}${ortsfelder(p)}
        <div><h3>Für genauere Termine</h3><div id="pflege">${pflegefelder(p, id)}</div></div>
        <button class="gefahr" data-tu="loeschen" data-id="${id}">Pflanze löschen</button></div>
      ${p.verlauf.length ? `<h2>Verlauf</h2><ul class="verlauf">${p.verlauf.slice(0, 10).map((v) => `<li><span>${getan(p, v.art)}</span><span>${datum(v.tag)}</span></li>`).join('')}</ul>` : ''}</div>`;
  },

  neu() {
    neu ??= { foto: null, treffer: null, fehler: '', sucht: false, hand: false, wahl: null, spitzname: '', ort: '', platz: '', standort: 'drinnen', pflege: {}, gegossen: false };
    const foto = neu.foto ? `<img class="neufoto" src="${neu.foto}" alt="Foto deiner Pflanze">` : '';
    if (neu.sucht) return seite(`<div class="mitte"><h1>Moment, ${anrede(daten.thema)}</h1>${wachszweig}<p role="status">Pflanze wird erkannt …</p></div>`);
    if (neu.wahl) return seite(`${kopf('Fast fertig', 'neu-abbrechen')}${foto || `<div class="neubild ton-0">${pflanzenbild(gruppe(neu.wahl))}</div>`}
      <p><b>${h(neu.wahl.deutsch)}</b>${neu.wahl.art !== neu.wahl.deutsch ? `<br><i>${h(neu.wahl.art)}</i>` : ''}</p>
      <div class="stapel"><label class="feldname">Spitzname (optional)<input id="neu-spitzname" value="${h(neu.spitzname)}" maxlength="60"></label>
      ${standortwahl(neu.standort)}<div id="orte">${ortsfelder(neu)}</div>
      <div><h3>Für genauere Termine (optional)</h3><div id="pflege">${pflegefelder({ ...neu.wahl, standort: neu.standort, pflege: neu.pflege })}</div></div>
      <label class="kasten">Heute schon gegossen<input type="checkbox" id="gegossen" ${neu.gegossen ? 'checked' : ''}></label>
      <button class="haupt" data-tu="anlegen">Yaaas, speichern!</button><button class="zweit" data-tu="andere">Andere Pflanze wählen</button></div>
      <p class="tipp">Die Termine richten sich automatisch nach Art, Standort und Jahreszeit.</p>`);
    const wahl = neu.treffer && !neu.hand;
    return seite(`${kopf(wahl ? 'Who is she?' : 'Neue Pflanze', 'neu-abbrechen')}
      ${neu.fehler ? `<div class="hinweis warnung"><p>${h(neu.fehler)}</p></div>` : ''}
      ${wahl ? `${foto}<ul class="treffer">${neu.treffer.map((t, i) => `<li><button data-tu="treffer" data-nr="${i}"><span class="feld ton-${i % 4}">${t.bild ? `<img class="foto" src="${h(t.bild)}" alt="">` : pflanzenbild(gruppe(t), String(i))}</span><span class="wer"><b>${h(t.deutsch)}</b><i>${h(t.art)}</i>${t.quelle ? `<small>Bild: ${h(t.quelle)}</small>` : ''}</span><strong>${t.prozent}</strong></button></li>`).join('')}</ul>
        <p class="tipp">Erkennung durch <a href="https://plantnet.org" target="_blank" rel="noopener">Pl@ntNet</a></p>` : ''}
      <div class="stapel"><label class="fotoknopf ${neu.foto ? '' : 'rahmen ton-0'}"><input type="file" id="fotowahl" accept="image/*">${neu.foto ? '' : rahmenbild}<span class="${neu.foto ? 'zweit' : 'haupt'}">${ic('kamera')}${neu.foto ? 'Anderes Foto' : 'Foto machen oder auswählen'}</span></label>
      ${neu.foto ? '' : '<p class="tipp">Am besten ein einzelnes Blatt oder eine Blüte, scharf und bei gutem Licht. Das Foto geht ohne Aufnahmeort zur Erkennung an Pl@ntNet.</p>'}
      ${neu.hand ? `<label class="feldname">Name der Pflanze<input id="name" autocomplete="off" autocorrect="off" placeholder="Zum Beispiel Monstera" value="${h(neu.text || '')}"></label><div id="vorschlaege">${vorschlaege(neu.text)}</div>`
        : `<button class="zweit" data-tu="hand">${neu.treffer ? 'Nope, not her. Von Hand eintragen' : 'Von Hand eintragen'}</button>`}</div>`);
  },

  'neu-abbrechen'() { neu = null; location.replace('#pflanzen'); return ''; },

  kalender() {
    kalTag ||= heute(); kalMonat ||= kalTag.slice(0, 7);
    const { termine, html } = monatsblatt();
    return seite(`${html}${kalTag.startsWith(kalMonat) ? tagesblatt(termine) : ''}${kalMonat !== heute().slice(0, 7) ? '<button class="zweit abstand" data-tu="kalHeute">Zurück zu heute</button>' : ''}
      <h2>Deine Urlaube</h2>${urlaubsliste()}<button class="haupt abstand" data-tu="urlaubNeu">${ic('koffer')}Urlaub eintragen</button>`);
  },

  urlaub() { return seite(`${kopf('Urlaube', 'heute')}${urlaubsliste()}<button class="haupt abstand" data-tu="urlaubNeu">${ic('koffer')}Urlaub eintragen</button>`); },

  reise(id) {
    offen = id;
    const u = reise(), t = heute(), ph = u.id ? k.reisephase(u, t) : null;
    if (id !== 'neu' && !u.id) return seite(`${kopf('Nicht gefunden', 'kalender')}<p>Diesen Urlaub gibt es nicht mehr.</p>`);
    return seite(`${kopf(u.id ? reisename(u) : 'Neuer Urlaub', 'kalender')}<p>${u.id ? 'Während du weg bist, pausieren alle Termine und Mitteilungen.' : 'Wann bist du weg? Du siehst sofort, wer ohne dich durchhält.'}</p>
      <div class="stapel"><label class="feldname">Name (optional)<input id="reise-name" value="${h(u.name)}" placeholder="Zum Beispiel Lissabon" maxlength="40"></label>
      <div class="paar"><label class="feldname">Abreise<input type="date" id="reise-von" value="${u.von}" min="${u.von < t ? u.von : t}" ${['weg', 'zurueck'].includes(ph) ? 'disabled' : ''}></label><label class="feldname">Rückkehr<input type="date" id="reise-bis" value="${u.bis}" min="${t}"></label></div></div>
      <div id="reiseergebnis">${reiseergebnis()}</div>${u.id ? `<div class="stapel abstand">${ph === 'weg' ? '<button class="zweit" data-tu="urlaubAus">Ich bin schon wieder da</button>' : ''}<button class="gefahr" data-tu="urlaubWeg" data-id="${u.id}">Urlaub löschen</button></div>` : ''}`);
  },

  async giessliste(id) {
    offen = id;
    const u = reise(), hin = `reise/${id}`, p = reiseOk(u) ? plan(u) : [];
    if (!p.length) return seite(`${kopf('Gießliste', hin)}<p>Für diese Reise muss niemand gießen.</p>`);
    const jpegs = await seiten(daten.pflanzen, u, p);
    // Fertig vorbereitet, denn das iPhone öffnet „Teilen“ nur unmittelbar nach dem Tippen.
    gezeichnet?.adressen.forEach((a) => URL.revokeObjectURL(a));
    gezeichnet = { u, plan: p, adressen: jpegs.map((j) => URL.createObjectURL(j)),
      bilder: jpegs.map((j, i) => new File([j], `Giessliste-${i + 1}.jpg`, { type: 'image/jpeg' })), pdf: [new File([await alsPdf(jpegs)], 'Giessliste.pdf', { type: 'application/pdf' })] };
    return seite(`${kopf('Gießliste', hin)}<p>Für deine Urlaubshilfe: wann, wer und wo.</p>
      <div class="stapel"><button class="haupt" data-tu="listeTeilen" data-form="bilder">Per WhatsApp schicken</button><button class="zweit" data-tu="listeTeilen" data-form="pdf">Als PDF teilen</button></div>
      <p class="tipp">Es öffnet sich „Teilen“. Für WhatsApp wählst du dort WhatsApp und die Person aus. Ändern sich deine Pflanzen oder Reisedaten, schick die Liste neu.</p>
      <div class="blaetter">${gezeichnet.adressen.map((a, i) => `<img src="${a}" width="1240" height="1754" alt="Gießliste, Seite ${i + 1} von ${jpegs.length}">`).join('')}</div>`);
  },

  einstellungen() {
    return seite(`<h1>Einstellungen</h1>
      <h2>Themes</h2><fieldset class="themen"><legend class="nurlaut">Theme auswählen</legend>${THEMEN.map((t) => `<label><input type="radio" name="thema" value="${t.id}" ${t.id === gueltig(daten.thema) ? 'checked' : ''}><span class="thema"><span class="probe" data-thema="${t.id}" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="wer"><b>${t.name}</b><small>${t.text}</small></span><span class="punkt">${ic('haken')}</span></span></label>`).join('')}</fieldset>
      <div id="strobokasten" class="ruhig" ${gueltig(daten.thema) === 'brat' ? '' : 'hidden'}><label class="kasten"><b>Stroboskop, wenn alle gegossen sind</b><input type="checkbox" id="strobo" ${daten.strobo ? 'checked' : ''} ${RUHE() ? 'disabled' : ''}></label>
        <p>${RUHE() ? `Auf diesem ${GERAET} ${huelle ? 'sind Animationen ausgeschaltet' : 'ist „Bewegung reduzieren“ eingeschaltet'}. Das Stroboskop bleibt deshalb aus.` : 'Achtung: 2 Sekunden lang zehn Lichtblitze pro Sekunde. Das kann bei lichtempfindlichen Menschen Anfälle auslösen, auch beim ersten Mal. Tippen beendet es sofort.'}</p></div>
      <fieldset id="maskenkasten" class="ruhig" ${gueltig(daten.thema) === 'puppy' ? '' : 'hidden'}><legend class="nurlaut">Farbe der Maske</legend><b aria-hidden="true">Farbe der Maske</b><div class="masken">${MASKEN.map(([id, name, f]) => `<label><input type="radio" name="maske" value="${id}" ${id === maskeGueltig(daten.maske) ? 'checked' : ''}><span><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="${f}" stroke="var(--strich)" stroke-width="2.500"/></svg>${name}</span></label>`).join('')}</div></fieldset>
      <fieldset id="flaggenkasten" class="ruhig" ${gueltig(daten.thema) === 'pride' ? '' : 'hidden'}><legend class="nurlaut">Deine Flagge</legend><b aria-hidden="true">Deine Flagge</b><div class="masken flaggen">${FLAGGEN.map((f) => `<label><input type="radio" name="flagge" value="${f.id}" ${f.id === flaggeGueltig(daten.flagge) ? 'checked' : ''}><span><svg viewBox="-1.500 -1.500 63 43" aria-hidden="true">${flaggenbild(f)}<rect width="60" height="40" fill="none" stroke="var(--strich)" stroke-width="2"/></svg>${f.name}</span></label>`).join('')}</div><p>Deine Wahl bleibt auf diesem ${GERAET} und in deiner Sicherung.</p></fieldset>
      <p class="tipp">Weitere Themes kommen später dazu.</p>
      <h2>So nennt dich Daddy</h2><fieldset><legend class="nurlaut">Anrede</legend><div class="zeiten">${ANREDEN.map((a) => `<label><input type="radio" name="anrede" value="${a.id}" ${a.id === daten.anrede ? 'checked' : ''}><span><b>${a.name}</b>${a.text}</span></label>`).join('')}</div></fieldset>
      <label class="feldname abstand" id="rufnamefeld" ${daten.anrede === 'name' ? '' : 'hidden'}>Dein Name<input id="rufname" value="${h(daten.rufname)}" maxlength="20" autocomplete="given-name"></label><p class="tipp" id="anredeprobe" role="status">${h(anredeprobe())}</p>
      <h2>Mitteilungen</h2><a class="zeile" href="#mitteilungen">${ic('glocke', mitteilungAn())}<span class="wer"><b>${mitteilungAn() ? 'An' : 'Aus'}</b><small>${mitteilungAn() ? `${uhr(daten.uhrzeit)}, ${STUFE.find(([s]) => s === einst().adhs)[1]}` : 'Tippen zum Einrichten'}</small></span></a>
      <h2>Fotoerkennung</h2><label class="feldname">Schlüssel von Pl@ntNet<input id="schluessel" type="password" autocomplete="off" value="${h(schluessel)}"></label>
      <p class="tipp">${schluessel ? `Gespeichert, nur auf diesem ${GERAET}.` : 'Kostenlos: Konto bei <a href="https://my.plantnet.org" target="_blank" rel="noopener">my.plantnet.org</a> anlegen, „API key“ kopieren und hier einsetzen.'}</p>
      <h2>Frag Daddy</h2><div class="ruhig"><label class="kasten"><b>KI nutzen</b><input type="checkbox" id="ki" ${kiAn() ? 'checked' : ''}></label><p>${kiAn() ? `Nur wenn du etwas fragst, gehen Frage, Chat, Foto, Anrede und Angaben zu deinen Pflanzen an ${ki.DIENST.name} ${ki.DIENST.land}. Sonst fließt nichts dorthin. Der Chat selbst liegt nur auf diesem ${GERAET} und steckt nicht in der Sicherung.` : 'Stell Daddy Fragen zu deinen Pflanzen, auch mit Foto. Kostenlos, du brauchst nur einmal ein eigenes Konto beim KI-Dienst.'}</p></div>
      ${kiAn() ? '<div class="stapel abstand"><a class="zweit" href="#ki">Schlüssel ändern</a><button class="zweit" data-tu="chatsLoeschen">Alle Chats löschen</button></div>' : ''}
      <h2>Sicherung</h2><p>Die Pflanzen liegen nur auf diesem ${GERAET}. Wird die App ${huelle ? 'deinstalliert' : 'vom Home-Bildschirm gelöscht'}, sind sie weg. Lege ab und zu eine Sicherung ${huelle ? 'ab, zum Beispiel in deiner Cloud' : 'in „Dateien“ ab'}.</p>
      <div class="stapel"><button class="zweit" data-tu="sicherung">Sicherung erstellen</button><label class="fotoknopf"><input type="file" id="wiederherstellen" accept=".json,application/json"><span class="zweit">Sicherung einlesen</span></label></div>
      <p class="tipp">${daten.sicherung ? `Letzte Sicherung: ${datum(daten.sicherung)}.` : 'Noch keine Sicherung.'}</p>${huelle ? `<h2>Updates</h2>${huelle.version() < 4 ? '' : huellenstatus().updates ? '<p>Neue Fassungen kommen von selbst, sobald du die App gerade nicht benutzt. Fragt Android doch einmal nach, tippe auf „Aktualisieren“.</p>' : '<p>Damit neue Fassungen von selbst kommen, braucht Plant Daddy einmal deine Erlaubnis. Schalte sie auf der nächsten Seite ein und geh dann zurück.</p><button class="zweit" data-tu="updates">Automatische Updates erlauben</button>'}<p class="tipp">Android-App, Fassung ${huelle.version()}</p>` : ''}`);
  },

  mitteilungen() {
    const e = einst(), fest = ZEITEN.some(([z]) => z === e.uhrzeit) && !daten.eigeneZeit;
    const schalter = (id, text, an) => `<label class="kasten"><b>${text}</b><input type="checkbox" id="${id}" ${an ? 'checked' : ''}></label>`;
    return seite(`${kopf('Mitteilungen', 'heute')}<div id="mstatus">${mitteilungsstatus()}</div>${huelle && mitteilungAn() ? `<button class="zweit abstand" data-tu="testen">${ic('glocke')}Testmitteilung schicken</button>` : ''}
      <h2>Wann?</h2><fieldset><legend class="nurlaut">Uhrzeit</legend><div class="zeiten">${ZEITEN.map(([z, n]) => `<label><input type="radio" name="zeit" value="${z}" ${fest && z === e.uhrzeit ? 'checked' : ''}><span><b>${n}</b>${Number(z.slice(0, 2))} Uhr</span></label>`).join('')}<label><input type="radio" name="zeit" value="eigen" ${fest ? '' : 'checked'}><span><b>Eigene</b>Zeit</span></label></div></fieldset>
      <label class="feldname abstand" id="eigenezeit" ${fest ? 'hidden' : ''}>Eigene Uhrzeit<input type="time" id="uhrzeit" value="${e.uhrzeit}" required></label>
      <h2>Woran?</h2><div class="ruhig">${schalter('m-giessen', 'Gießen', e.giessen)}${schalter('m-duengen', 'Düngen', e.duengen)}</div>
      <h2>ADHS-Modus</h2><p>Eine Mitteilung ist schnell weggewischt. Hier bleibt Daddy freundlich dran.</p><fieldset class="themen"><legend class="nurlaut">Wie oft erinnern?</legend>${STUFE.map(([s, n, x]) => `<label><input type="radio" name="adhs" value="${s}" ${s === e.adhs ? 'checked' : ''}><span class="thema"><span class="wer"><b>${n}</b><small>${x}</small></span><span class="punkt">${ic('haken')}</span></span></label>`).join('')}</fieldset>
      <h2>Vorschau</h2><div id="mvorschau">${mitteilungsvorschau()}</div>
      ${huelle && mitteilungAn() ? `<h2>Auf diesem Handy</h2><div class="stapel"><button class="zweit" data-tu="ton">Ton und Vibration</button>${huellenstatus().akkuFrei ? '' : '<button class="zweit" data-tu="akku">Akkusparen ausnehmen</button>'}</div>${huellenstatus().akkuFrei ? '' : '<p class="tipp">Manche Handys unterdrücken Mitteilungen, um Akku zu sparen. Die Ausnahme verhindert das.</p>'}` : ''}
      ${mitteilungAn() ? '<button class="zweit abstand" data-tu="ausschalten">Mitteilungen ausschalten</button>' : ''}`);
  },

  /** Der Kurzbefehl wird von Hand gebaut: Eine fertige Datei müsste ein Mac mit iCloud-Anmeldung signieren, GitHubs Macs können das nicht. */
  kurzbefehl() {
    const kopie = (text, name) => `<button class="zweit" data-tu="kopieren" data-text="${h(text)}">${name} kopieren</button>`, schritt = (titel, text, mehr = '') => `<li><b>${titel}</b><span>${text}</span>${mehr}</li>`;
    return seite(`${kopf('Einmal einrichten', 'mitteilungen')}<p>Du baust in Apples App „Kurzbefehle“ einen kleinen Helfer, der deine Termine in „Erinnerungen“ einträgt. Das dauert etwa zehn Minuten und ist nur einmal nötig.</p>
      <p class="tipp">Wechsle einfach zwischen den Apps hin und her. Je nach iOS heißt etwas leicht anders.</p>
      <h2>Helfer anlegen</h2><ol class="schritte">
      ${schritt('Neuer Kurzbefehl', 'Öffne „Kurzbefehle“ und tippe oben rechts auf +.')}
      ${schritt('Name', `Tippe oben auf den Namen, dann „Umbenennen“. Er muss genau „${NAME_KURZBEFEHL}“ heißen.`, kopie(NAME_KURZBEFEHL, 'Namen'))}</ol>
      <h2>Alte Erinnerungen aufräumen</h2><p>Die Bausteine findest du immer über „Aktionen suchen“ unten. Jeder neue kommt ans Ende.</p><ol class="schritte" start="3">
      ${schritt('„Erinnerungen suchen“', 'Hinzufügen, dann „Filter hinzufügen“. Stelle ein: Titel, enthält, 🪴.', kopie(k.MARKE, 'Pflanze'))}
      ${schritt('Kurz prüfen', 'Tippe unten auf ▶ und erlaube den Zugriff. Es darf jetzt keine Erinnerung gefunden werden. Tauchen welche auf, stimmt der Filter noch nicht.')}
      ${schritt('„Erinnerungen entfernen“', 'Erst hinzufügen, wenn der Filter stimmt. Sonst löscht der Helfer auch deine anderen Erinnerungen.')}</ol>
      <h2>Neue Termine lesen</h2><ol class="schritte" start="6">
      ${schritt('„Text abgleichen“', 'Ins Feld für das Muster kommt der kopierte Code. Als Text wählst du die Variable „Kurzbefehleingabe“.', kopie(`${k.MARKE}.*`, 'Code'))}
      ${schritt('„Mit jedem wiederholen“', 'Dort sollte „Übereinstimmungen“ stehen. Die nächsten fünf Bausteine müssen zwischen „Wiederholen“ und „Wiederholen beenden“ liegen. Zieh sie sonst dorthin.')}
      ${schritt('„Text teilen“', 'Als Text „Wiederholungsobjekt“ wählen. Statt „Neue Zeilen“ nimmst du „Eigene“ und setzt den Strich ein.', kopie('|', 'Strich'))}
      ${schritt('„Objekt aus Liste abrufen“', 'Auf „Letztes Objekt“ stellen. Das ist der Zeitpunkt.')}
      ${schritt('„Daten aus Eingabe abrufen“', 'So stehen lassen. Gemeint sind Kalenderdaten.')}
      ${schritt('Noch einmal „Objekt aus Liste abrufen“', '„Erstes Objekt“ lassen, aber als Liste „Geteilter Text“ wählen: Variable antippen, „Variable auswählen“, dann das Ergebnis von „Text teilen“.')}
      ${schritt('„Neue Erinnerung hinzufügen“', 'Als Titel das letzte „Objekt aus Liste“. Tippe auf „Kein Hinweis“, wähle „Hinweis“ und setze als Uhrzeit die Variable „Daten“ ein.')}</ol>
      <h2>Ausprobieren</h2><p>Speichere mit „Fertig“ und komm hierher zurück. Der Probelauf schickt dir eine Mitteilung in zwei Minuten. Fragt dein iPhone nach Erlaubnis, wähle „Immer erlauben“.</p>
      <div class="stapel"><button class="zweit" data-tu="probelauf">${ic('glocke')}Probelauf starten</button><button class="haupt" data-tu="eingerichtet">Kam an, jetzt einschalten</button></div>
      <p class="tipp">Nichts gekommen? Schau in „Erinnerungen“, ob dort „${h(PROBE())}“ steht und zu welcher Uhrzeit.</p>`);
  },

  /** Einrichtung des KI-Dienstes. Eingeschaltet wird erst, wenn der Schlüssel funktioniert. */
  ki() {
    return seite(`${kopf('Frag Daddy einrichten', 'einstellungen')}<p>Die Antworten kommen von ${ki.DIENST.name}, einem KI-Dienst ${ki.DIENST.land}. Er ist kostenlos, zurzeit für etwa 100 Fragen am Tag. Eine Kreditkarte brauchst du nicht.</p>
      <ol class="schritte"><li><b>Konto anlegen</b><span>Groq mit Q, wie Queen. Nicht Grok mit K, das ist die KI von Elon Musk. Und den lassen wir nicht mal an unsere Kakteen.</span><a class="zweit" href="${ki.DIENST.konto}" target="_blank" rel="noopener">Groq öffnen</a></li>
      <li><b>Schlüssel erstellen</b><span>Tippe dort auf „Create API Key“ und nenne ihn „Plant Daddy“. Fragt Groq nach einem Ablaufdatum, wähle keines. Kopiere den Schlüssel gleich, er wird nur einmal gezeigt.</span></li>
      <li><b>Speicherung abschalten</b><span>Freiwillig, aber sinnvoll: Schalte bei Groq „Zero Data Retention“ ein. Sonst kann Groq Fragen bis zu 30 Tage aufbewahren.</span><a class="zweit" href="${ki.DIENST.daten}" target="_blank" rel="noopener">Datenschutz bei Groq</a></li>
      <li><b>Schlüssel einsetzen</b><label class="feldname"><span class="nurlaut">Schlüssel von Groq</span><input id="ki-schluessel" type="password" autocomplete="off" placeholder="gsk_…" value="${h(kiSchluessel)}"></label></li></ol>
      <div class="hinweis"><p><strong>Nur für Frag Daddy</strong></p><p>Plant Daddy nutzt Groq ausschließlich für diesen Chat. Erst wenn du eine Frage abschickst, gehen sie, der bisherige Chat, dein Foto, deine Anrede und die Angaben zu deinen Pflanzen dorthin. Sonst fließen keine Daten an Groq. Schreib trotzdem nichts Privates hinein.</p></div>
      <p id="ki-status" class="tipp" role="status"></p><div class="stapel"><button class="haupt" data-tu="kiEinschalten">Prüfen und einschalten</button>${kiSchluessel ? '<button class="gefahr" data-tu="kiEntfernen">Schlüssel entfernen</button>' : ''}</div>`);
  },

  async frag(id = '') {
    const p = id && pflanzeVon(id);
    if (!kiAn()) return ansichten.ki();
    if (id && !p) return ansichten.pflanze(id);
    if (chat?.id !== id) { const liste = (await lesen(`chat-${id}`)) || []; if (chat?.id !== id) chat = { id, liste, text: '', foto: null, laeuft: false, fehler: '' }; }
    const name = p && h(k.pflanzenname(p)), letzte = chat.liste.findLastIndex((n) => n.von === 'daddy');
    const ideen = p ? ['Wie geht es ihr auf dem Foto?', 'Steht sie hier hell genug?', 'Wann soll ich sie umtopfen?', 'Was bedeuten gelbe Blätter?'] : ['Welche Diva braucht mehr Licht?', 'Muss ich im Winter weniger gießen?', 'Kleine Fliegen in der Erde, was tun?', 'Welche Pflanze passt ins dunkle Bad?'];
    return `<div class="chat"><div class="chatkopf"><a class="rund" href="#${p ? `pflanze/${id}` : 'heute'}" aria-label="Zurück">${ic('zurueck')}</a><h1 class="wer"><b>Frag Daddy</b><small>${p ? `Es geht um ${name}` : 'Alles rund um deine Pflanzen'}</small></h1>${chat.liste.length && !chat.laeuft ? '<button class="chatneu" data-tu="chatNeu">Neu</button>' : ''}</div>
      ${chat.liste.length ? `<div class="chatverlauf">${chat.liste.map((n, i) => (n.von === 'ich' ? `<div class="ich"><span class="nurlaut">Du:</span>${n.foto ? `<img src="${h(n.foto)}" alt="Dein Foto">` : ''}${h(n.text)}</div>` : `<div class="er">${i === letzte && !chat.laeuft ? kopfbild() : ''}<div><span class="nurlaut">Daddy:</span>${ki.alsHtml(n.text, h)}</div></div>`)).join('')}
        ${chat.laeuft ? `<div class="er denkt" role="status">${kopfbild()}<div><span class="nurlaut">Daddy denkt nach</span><i></i><i></i><i></i></div></div>` : ''}</div>`
    : `<div class="chatleer">${kopfbild('gross-kopf')}<h2>Was gibt’s, ${h(anrede(daten.thema))}?</h2><p>${p ? `Ich kenne Standort, Pflege und Termine von ${name}.` : 'Frag mich alles über deine Pflanzen.'}</p>${ideen.map((x, i) => `<button class="zweit" data-tu="chatIdee" data-foto="${p && !i ? 1 : ''}" data-text="${h(x)}">${h(x)}</button>`).join('')}</div>`}
      <div class="chatfuss">${chat.fehler ? `<p class="chatfehler" role="alert">${h(chat.fehler)}</p>` : ''}${chat.foto ? `<div class="chatfoto"><img src="${h(chat.foto.klein)}" alt="Gewähltes Foto"><button class="rund" data-tu="chatFotoWeg" aria-label="Foto entfernen">${ic('weg')}</button></div>` : ''}
        <div class="eingabe"><label class="rund"><input type="file" id="chatfoto" accept="image/*" aria-label="Foto anhängen">${ic('kamera')}</label><textarea id="chattext" rows="1" maxlength="600" enterkeyhint="send" placeholder="Deine Frage" aria-label="Deine Frage">${h(chat.text)}</textarea><button class="rund senden" data-tu="chatSenden" aria-label="Senden" ${chat.laeuft ? 'disabled' : ''}>${ic('senden')}</button></div>
        <p>Die KI kann sich irren. Termine ändert sie nie.</p></div></div>`;
  },

  start() {
    if (androidBrowser && !daten.ohneInstallation) return `${willkommen}<div class="inhalt frei">
      <h1>Plant Daddy für dein Handy</h1>${huellenummer ? `<p class="leise">Kostenlos und ohne Play Store. Android fragt deshalb einmal nach.</p>
      <ol><li>Tippe auf „App laden“ und öffne danach die Datei.</li><li>Erlaube deinem Browser das Installieren, wenn Android danach fragt.</li><li>Tippe auf „Installieren“ und dann auf „Öffnen“.</li></ol>
      <a class="haupt" href="${APK}">App laden</a><p></p>` : '<p class="leise">Die Android-App ist noch nicht fertig. Schau bald wieder vorbei.</p>'}
      <button class="zweit" data-tu="ohne-installation">Nur kurz hier im Browser ansehen</button></div>`;
    if (!installiert && !daten.ohneInstallation) return `${willkommen}<div class="inhalt frei">
      <h1>Plant Daddy auf deinen Home-Bildschirm</h1><p class="leise">So bleiben deine Pflanzen gespeichert, und die App öffnet sich wie jede andere.</p>
      <ol><li>Tippe in Safari auf das Teilen-Symbol. Je nach iOS steckt es hinter den drei Punkten.</li><li>Wähle „Zum Home-Bildschirm“ und dann „Hinzufügen“.</li><li>Öffne Plant Daddy ab jetzt über das neue Symbol.</li></ol>
      <button class="zweit" data-tu="ohne-installation">Nur kurz hier im Browser ansehen</button></div>`;
    return `${willkommen}<div class="inhalt frei">
      <h1>Deine Pflanzen, rechtzeitig versorgt</h1><p class="leise">Foto machen, Pflanze bestätigen, fertig. Um die Termine kümmert sich Plant Daddy.</p>
      <div class="stapel"><label class="feldname">Schlüssel von Pl@ntNet für die Fotoerkennung<input id="start-schluessel" type="password" autocomplete="off"></label>
      <small>Kostenlos: Konto bei <a href="https://my.plantnet.org" target="_blank" rel="noopener">my.plantnet.org</a> anlegen, „API key“ kopieren und hier einsetzen. Das geht auch später in den Einstellungen.</small>
      <button class="haupt" data-tu="loslegen">${losgehts()}</button></div></div>`;
  },
};

const kiAn = () => Boolean(daten.ki && kiSchluessel);
/** Daddys Gesicht im Kreis, im Look des Themes. */
const kopfbild = (art = '') => `<span class="kopfbild l-froh ${art}" aria-hidden="true">${daddy().replace(/viewBox="[^"]*"/, 'viewBox="215 45 330 330"')}</span>`;
const CHATLAENGE = 40;
const alleChats = () => Object.fromEntries(['', ...daten.pflanzen.map((p) => p.id)].map((id) => [`chat-${id}`, undefined]));
async function chatFoto(datei) {
  const c = chat, b = await alsBild(datei);
  c.foto = { gross: verkleinern(b, 1024).toDataURL('image/jpeg', 0.8), klein: verkleinern(b, 480).toDataURL('image/jpeg', 0.75) };
  if (chat === c) await zeigen();
}
async function chatSenden() {
  const c = chat, foto = c.foto, text = c.text.trim() || (foto ? 'Was fällt dir auf diesem Foto auf?' : '');
  if (!text || c.laeuft) return;
  const p = c.id && pflanzeVon(c.id), frage = { von: 'ich', text, ...(foto ? { foto: foto.klein } : {}) }, da = () => chat === c && location.hash === `#frag${c.id ? `/${c.id}` : ''}`;
  c.liste.push(frage); Object.assign(c, { text: '', foto: null, fehler: '', laeuft: true });
  await zeigen();
  try {
    const system = ki.anweisung({ pflanze: p, pflanzen: daten.pflanzen, heute: heute(), anrede: anrede(daten.thema), thema: gueltig(daten.thema) });
    const antwort = await ki.fragen(kiSchluessel, ki.nachrichten(system, c.liste, foto?.gross));
    c.liste.push({ von: 'daddy', text: antwort });
    c.liste.splice(0, Math.max(0, c.liste.length - CHATLAENGE));
    if (!c.id || pflanzeVon(c.id)) await schreiben({ [`chat-${c.id}`]: c.liste });
  } catch (e) {
    // Die Frage kommt zurück ins Feld, damit nichts neu getippt werden muss.
    const i = c.liste.indexOf(frage); if (c.liste.at(-1) === frage) { c.liste.splice(i, 1); Object.assign(c, { text: c.text || text, foto: c.foto || foto }); }
    c.fehler = e.message;
  }
  c.laeuft = false;
  if (da()) await zeigen();
}
/** Theme samt Maskenfarbe oder Flagge. */
const aussehen = () => themaAnwenden(daten.thema, daten.maske, daten.flagge);
const fahne = () => (gueltig(daten.thema) === 'pride' ? fahnenstange(flagge(daten.flagge)) : '');
const anredeprobe = () => `Zum Beispiel: „${hallo(daten.thema)}“`;
const obenknoepfe = () => `<div class="rechts"><a href="#mitteilungen" class="rund ${mitteilungAn() ? 'an' : ''}" aria-label="Mitteilungen, ${mitteilungAn() ? 'an' : 'aus'}">${ic('glocke')}</a><a href="#urlaub" class="rund ${['abreise', 'weg', 'zurueck'].includes(phase()) ? 'an' : ''}" aria-label="Urlaub">${ic('koffer')}</a></div>`;
/** Zimmer und genauer Ort darin. Gespeichert als „ort“ (Zimmer) und „platz“ (Ort), damit ältere Einträge gültig bleiben.
 * Schon benutzte Angaben werden vorgeschlagen, damit sie überall gleich heißen. Bewusst ohne <datalist>: Android zeichnet dessen Liste selbst, teils durchsichtig und über dem Formular. */
const ortsfeld = (id, feld, titel, beispiel, p) => `<label class="feldname">${titel}<input id="${id}" data-id="${p.id || ''}" data-ortsfeld="${feld}" value="${h(p[feld])}" placeholder="${beispiel}" maxlength="60" autocomplete="off"></label>`;
/** Vorschläge stehen im Textfluss unter den Feldern und können deshalb nichts überdecken. Beim Antippen alle, beim Tippen nur passende. */
function ortswahl(f, getippt) {
  const feld = f.dataset.ortsfeld, standort = f.dataset.id ? pflanzeVon(f.dataset.id).standort : neu.standort, klein = (x) => x.toLocaleLowerCase('de'), wert = klein(f.value.trim());
  const alle = [...new Set(daten.pflanzen.filter((x) => feld === 'ort' || x.standort === standort).map((x) => x[feld]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de'));
  const l = alle.filter((x) => klein(x) !== wert && (!getippt || klein(x).includes(wert))), kasten = document.getElementById('ortswahl');
  kasten.innerHTML = l.map((x) => `<button type="button" data-tu="ortWaehlen" data-feld="${f.id}" data-wert="${h(x)}">${h(x)}</button>`).join(''); kasten.hidden = !l.length; kasten.setAttribute('aria-label', `Vorschläge für ${feld === 'ort' ? 'Zimmer' : 'Ort'}`);
}
const ortskasten = '<div id="ortswahl" class="ortswahl" role="group" hidden></div>';
/** Draußen genügt der Ort. */
const ortsfelder = (p) => p.standort === 'draussen' ? ortsfeld('platz', 'platz', 'Ort', 'Balkon', p) + ortskasten : `<div class="paar">${ortsfeld('zimmer', 'ort', 'Zimmer', 'Wohnzimmer', p)}${ortsfeld('platz', 'platz', 'Ort', 'Fensterbank', p)}</div>${ortskasten}`;
const standliste = (p) => `<ul class="stand">${k.alleAufgaben([p]).map((a) => `<li><div><b>${aufgabentitel(p, a.art)}</b><span class="${wannKlasse(a)}">${wann(a.faellig, a.art)}</span>${a.art === 'giessen' ? balken(p) : ''}</div>${knopfFuer(a)}${k.letzter(p, a.art) ? `<p>Zuletzt ${a.zuletzt === heute() ? 'heute' : `am ${datum(a.zuletzt)}`}${ruecknahme(p, a.art)}</p>` : ''}${a.art === 'giessen' && a.zuletzt !== heute() ? `<p>${k.tank(p) ? 'Anzeige' : 'Erde'}<span>${a.faellig <= heute() ? meldeknopf(p, 'feucht') : ''}${meldeknopf(p, 'trocken')}</span></p>` : ''}</li>`).join('')}</ul>`;

/** Angaben, die das Gießen beeinflussen. Eine Zeile je Angabe, alle freiwillig. Was gerade nichts bewirkt, bleibt weg. */
function pflegefelder(p, id = '') {
  const a = p.pflege || {}, tank = k.tank(p);
  const auswahl = Object.entries(k.PFLEGE).filter(([was]) => !tank || ['licht', 'topf'].includes(was)).map(([was, { name, wahl }]) => `<label class="zeilenwahl"><span>${name}</span><select data-pflege="${was}" data-id="${id}"><option value="">Weiß nicht</option>${Object.entries(wahl).map(([w, [text]]) => `<option value="${w}" ${a[was] === w ? 'selected' : ''}>${text}</option>`).join('')}</select></label>`);
  const schalter = Object.entries(k.SCHALTER).filter(([, x]) => x[2] === p.standort).map(([was, [name]]) => `<label class="zeilenwahl"><span>${name}</span><input type="checkbox" data-pflege="${was}" data-id="${id}" ${a[was] ? 'checked' : ''}></label>`);
  auswahl.splice(1, 0, ...schalter);
  return `<div class="ruhig">${auswahl.join('')}</div><p class="tipp" role="status">${pflegehinweis(p)}</p>`;
}
const breiten = () => { for (const b of inhalt.querySelectorAll('[data-breite]')) b.style.width = `${b.dataset.breite}%`; };
function giesskarte(p) {
  const m = k.giessmenge(p, heute()), [wie, erklaerung] = k.giessart(p);
  const dazu = m.art !== 'topf' ? '' : !m.geschaetzt && m.tauchbad ? 'So viel saugt der Ballen im Tauchbad ungefähr auf.' : m.geschaetzt ? 'Gerechnet für einen mittleren Topf. Gib unten die Topfgröße an, dann passt es besser.' : 'Richtwert für deinen Topf. Hör auf, sobald unten Wasser herausläuft.';
  return `<div class="ruhig giesskarte"><div><small>Menge</small><b>${mengentext(m)}</b>${dazu ? `<span>${m.geschaetzt || p.pflege?.topf !== 'ohne' ? dazu : 'Richtwert für deinen Topf. Lieber etwas weniger.'}</span>` : ''}</div><div><small>Wie</small><b>${wie}</b><span>${erklaerung}</span></div></div>`;
}
const takttext = (n) => (n === 1 ? 'jeden Tag' : `alle ${n} Tage`);
function pflegehinweis(p) {
  const t = k.takt(p, heute());
  if (k.tank(p)) return `Fülle erst nach, wenn die Anzeige auf Minimum steht. ${t.trocken ? 'Diese Pflanze mag es trocken: Lass den Tank danach ruhig noch ein bis zwei Wochen leer.' : t.feucht ? 'Diese Pflanze mag es feucht: Lass den Tank nicht länger leer stehen.' : 'Ein paar Tage mit leerem Tank tun den Wurzeln gut.'} ${t.erfahrung ? `Du füllst etwa ${takttext(t.tage)} auf, danach richtet sich die Erinnerung.` : `Zum Start erinnere ich dich ${takttext(t.tage)} ans Nachsehen, später nach deinen eigenen Auffülltagen.`}`;
  return `Zurzeit etwa ${takttext(t.tage)} gießen${t.tage === t.ohne ? '' : `, der Richtwert wäre ${takttext(t.ohne)}`}.${Math.abs(t.lern - 1) >= 0.05 ? ` Aus deinen Rückmeldungen gelernt: Sie trocknet ${t.lern > 1 ? 'langsamer' : 'schneller'} als gedacht.` : ''}${p.pflege?.topf === 'ohne' ? ' Ohne Abflussloch staut sich Wasser leicht: Gieß nur wenig auf einmal.' : ''}`;
}

const standortwahl = (wert, id = '') => `<fieldset><legend>Standort</legend><div class="wahl">${['drinnen', 'draussen'].map((s) => `<label><input type="radio" name="standort" data-id="${id}" value="${s}" ${s === wert ? 'checked' : ''}><span>${s === 'drinnen' ? 'Drinnen' : 'Draußen'}</span></label>`).join('')}</div></fieldset>`;

function vorschlaege(text) {
  const eigene = (text || '').trim();
  const zeilen = k.suche(eigene).map((e) => ({ art: e.namen[0].replace(' *', ''), deutsch: e.deutsch }));
  return zeilen.length || eigene.length > 1 ? `<div class="vorschlaege">${zeilen.map((z) => `<button data-tu="vorschlag" data-art="${h(z.art)}" data-deutsch="${h(z.deutsch)}"><b>${h(z.deutsch)}</b><i>${h(z.art)}</i></button>`).join('')}
    ${eigene.length > 1 ? `<button data-tu="vorschlag" data-art="${h(eigene)}" data-deutsch="${h(eigene)}">„${h(eigene)}“ so übernehmen</button>` : ''}</div>` : '';
}

let letzteAdresse = null;
async function zeigen() {
  const [name, id] = (location.hash.slice(1) || 'heute').split('/');
  const ziel = daten.gestartet ? (ansichten[name] && name !== 'start' ? name : 'heute') : 'start';
  const html = await ansichten[ziel](id);
  if (!html) return;
  clearTimeout(zeichenuhr);
  const gleich = letzteAdresse === location.hash, alt = gleich && inhalt.querySelector('.held');
  inhalt.innerHTML = html;
  breiten();
  // Daddy bleibt beim Neuzeichnen derselbe, damit Gesicht und Blätter weich von einer Laune in die nächste wechseln.
  const held = inhalt.querySelector('.held');
  if (alt && held) {
    const laune = held.className;
    held.className = alt.className;
    held.querySelector('.daddy').replaceWith(alt.querySelector('.daddy'));
    held.getBoundingClientRect(); void getComputedStyle(held.querySelector('.b1')).transform;
    held.className = laune;
  }
  leiste.hidden = !daten.gestartet || ziel === 'frag' && kiAn();
  document.body.classList.toggle('mitleiste', !leiste.hidden);
  for (const a of leiste.children) {
    const hier = a.hash === `#${({ pflanze: 'pflanzen', urlaub: 'kalender', reise: 'kalender', giessliste: 'kalender', ki: 'einstellungen', mitteilungen: 'einstellungen', kurzbefehl: 'einstellungen' })[ziel] || ziel}`;
    hier ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  }
  randfarbe();
  if (!gleich) { inhalt.classList.remove('rein'); void inhalt.offsetWidth; inhalt.classList.add('rein'); scrollTo(0, 0); letzteAdresse = location.hash; }
  if (inhalt.querySelector('.chatverlauf')) scrollTo(0, document.documentElement.scrollHeight);
}
const rgb = (f) => (f.match(/[\d.]+/g) || [251, 241, 223]).slice(0, 3).map(Number);
const hex = (f) => `#${rgb(f).map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`, dunkelheit = (f) => { const [r, g, b] = rgb(f); return 1 - (0.3 * r + 0.59 * g + 0.11 * b) / 255; };
/** Färbt den Rand oben um die Uhr passend zur Seite. */
function randfarbe() {
  const held = inhalt.querySelector('.held, .chatkopf'), laune = held && ([...held.classList].find((c) => c.startsWith('l-')) || 'l-froh').slice(2);
  document.getElementById('randfarbe').content = getComputedStyle(document.documentElement).getPropertyValue(held ? `--held-${laune}` : '--grund').trim();
  if (huelle) { const s = getComputedStyle(leiste), unten = leiste.hidden ? getComputedStyle(document.body).backgroundColor : s.backgroundColor; huelle.farbe(document.getElementById('randfarbe').content, hex(unten), dunkelheit(unten) < 0.5); }
}
const gehe = (z) => { if (location.hash === `#${z}`) return zeigen(); location.hash = z; };

// ---------- Fotos und Erkennung ----------
const alsBild = (datei) => new Promise((ok, fehler) => {
  const url = URL.createObjectURL(datei), b = new Image();
  b.onload = () => { URL.revokeObjectURL(url); ok(b); };
  b.onerror = () => { URL.revokeObjectURL(url); fehler(new Error('Das Foto konnte nicht gelesen werden.')); };
  b.src = url;
});
/** Neu gezeichnet enthält das Bild weder Aufnahmeort noch andere Fotodaten. */
function verkleinern(b, kante) {
  const f = Math.min(1, kante / Math.max(b.naturalWidth, b.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(b.naturalWidth * f)); c.height = Math.max(1, Math.round(b.naturalHeight * f));
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  return c;
}

async function fotoVerarbeiten(datei) {
  const lauf = neu;
  Object.assign(lauf, { treffer: null, fehler: '', sucht: true, hand: false, wahl: null });
  try {
    const b = await alsBild(datei), c = verkleinern(b, 1280);
    lauf.foto = c.toDataURL('image/jpeg', 0.82);
    lauf.vorschau = verkleinern(b, 360).toDataURL('image/jpeg', 0.75);
    if (neu === lauf) zeigen();
    lauf.treffer = await erkennen(await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.85)));
  } catch (e) { lauf.fehler = e.message; lauf.hand = true; }
  lauf.sucht = false;
  if (neu === lauf && location.hash === '#neu') zeigen();
}

async function erkennen(jpeg) {
  if (!schluessel) throw new Error('Für die Fotoerkennung fehlt noch der Schlüssel von Pl@ntNet. Trage ihn in den Einstellungen ein oder gib die Pflanze von Hand ein.');
  const formular = new FormData();
  formular.append('organs', 'auto');
  formular.append('images', jpeg, 'pflanze.jpg');
  const frage = new URLSearchParams({ lang: 'de', 'nb-results': '5', 'include-related-images': 'true', 'api-key': schluessel });
  let antwort;
  try { antwort = await fetch(`https://my-api.plantnet.org/v2/identify/all?${frage}`, { method: 'POST', body: formular, signal: AbortSignal.timeout(40000) }); } catch {
    throw new Error('Keine Verbindung zu Pl@ntNet. Prüfe dein Internet oder gib die Pflanze von Hand ein. Klappt es nie, muss bei Pl@ntNet eventuell die Adresse dieser App erlaubt werden.');
  }
  const texte = { 401: 'Pl@ntNet lehnt den Schlüssel ab. Prüfe ihn in den Einstellungen.', 403: 'Pl@ntNet erlaubt den Schlüssel hier nicht. Gib bei my.plantnet.org die Adresse dieser App frei.', 404: 'Keine passende Pflanze gefunden. Versuche ein schärferes Foto von Blatt oder Blüte.', 429: 'Das kostenlose Tageskontingent ist aufgebraucht. Morgen geht es weiter.' };
  if (!antwort.ok) throw new Error(texte[antwort.status] || 'Pl@ntNet ist gerade nicht erreichbar. Versuche es später noch einmal.');
  const { results = [] } = await antwort.json();
  if (!results.length) throw new Error(texte[404]);
  return results.slice(0, 5).map(({ score, species: s, images }) => {
    const art = s.scientificNameWithoutAuthor, profil = k.profil(art);
    return {
      art, deutsch: (profil.stufe === 'art' && profil.deutsch) || s.commonNames?.[0] || profil.deutsch || art,
      gattung: s.genus?.scientificNameWithoutAuthor || '', familie: s.family?.scientificNameWithoutAuthor || '',
      prozent: score < 0.01 ? 'unter 1\u00a0%' : `${Math.round(score * 100)}\u00a0%`, bild: images?.[0]?.url?.s || '', quelle: images?.[0]?.citation || '',
    };
  });
}

// ---------- Handlungen ----------
/** Hakt eine oder mehrere Pflanzen auf einmal ab, mit gemeinsamem Rückgängig. */
async function abhaken(pflanzen, art) {
  const knoepfe = pflanzen.map((p) => inhalt.querySelector(`.giess[data-id="${p.id}"][data-art=${art}]`)).filter(Boolean);
  knoepfe.forEach((b) => b.classList.add('voll')); // sofort, damit doppeltes Tippen nicht doppelt zählt
  const vorher = pflanzen.map((p) => ({ ...p.aufgaben[art] })), warDran = vorher.some((v) => v.faellig <= heute());
  const zurueck = () => pflanzen.forEach((p, i) => { if (pflanzeVon(p.id)) k.rueckgaengig(p, art, vorher[i]); });
  pflanzen.forEach((p) => k.erledigen(p, art, heute()));
  try { await sichern(); } catch (e) { zurueck(); zeigen(); throw e; }
  // Gespeichert ist es schon, ab hier nur noch Bewegung.
  const adresse = location.hash;
  for (const b of knoepfe) { b.innerHTML = ic('haken'); const karte = b.closest('[data-karte]'); regen(karte ? karte.querySelector('.feld') : inhalt.querySelector('.gross'), art); }
  const worte = sprueche(daten.thema);
  sagen(pflanzen.length > 1 ? spruch(worte.alle, pflanzen.length) : spruch(art === 'giessen' ? worte.gegossen : worte.geduengt, k.pflanzenname(pflanzen[0])), 'Ups, zurück', async () => { zurueck(); await sichern(); zeigen(); });
  const fertig = async () => {
    if (location.hash !== adresse) return;
    await zeigen();
    const t = heute();
    if (daten.strobo && gueltig(daten.thema) === 'brat' && art === 'giessen' && warDran && !k.dran(daten.pflanzen, t, 'giessen').length) return strobo();
    if (/^(#heute)?$/.test(adresse) && daten.gefeiert !== t && warDran && k.laune(daten.pflanzen, t) === 'froh') { daten.gefeiert = t; party(lob(daten.thema)); await sichern(); }
  };
  clearTimeout(zeichenuhr);
  zeichenuhr = setTimeout(() => { inhalt.querySelectorAll('.durst .voll').forEach((b) => b.closest('li').classList.add('fort')); zeichenuhr = setTimeout(abgefangen(fertig), RUHE() ? 0 : 380); }, RUHE() ? 150 : 1200);
}

const starteKurzbefehl = (l) => { location.href = `shortcuts://run-shortcut?name=${encodeURIComponent(NAME_KURZBEFEHL)}&input=text&text=${encodeURIComponent(l.join('\n') || 'leer')}`; };
const tun = {
  erledigt({ id, art }, knopf) { return knopf.classList.contains('voll') ? undefined : abhaken([pflanzeVon(id)], art); },
  async rueckmeldung({ id, was }, knopf) {
    if (knopf.disabled) return;
    knopf.disabled = true;
    const p = pflanzeVon(id), alt = { aufgabe: { ...p.aufgaben.giessen }, lern: p.lern };
    const zurueck = () => { p.aufgaben.giessen = alt.aufgabe; if (alt.lern) p.lern = alt.lern; else delete p.lern; };
    k.rueckmeldung(p, was, heute());
    try { await sichern(); } catch (e) { zurueck(); zeigen(); throw e; }
    await zeigen();
    const n = k.abstandTage(heute(), p.aufgaben.giessen.faellig);
    sagen(was === 'feucht' ? `Gemerkt. ${k.pflanzenname(p)} ist ${n === 1 ? 'morgen' : `in ${n} Tagen`} wieder dran.` : `Gemerkt. ${k.pflanzenname(p)} ist jetzt dran und kommt künftig früher.`, 'Ups, zurück', async () => { if (pflanzeVon(id) !== p) return; zurueck(); await sichern(); zeigen(); });
  },
  ortWaehlen({ feld, wert }) {
    const f = document.getElementById(feld); f.value = wert;
    for (const art of ['input', 'change']) f.dispatchEvent(new Event(art, { bubbles: true }));
    document.getElementById('ortswahl').hidden = true; f.blur();
  },
  async ruecknahme({ id, art }, knopf) {
    if (knopf.disabled) return;
    knopf.disabled = true; clearTimeout(zeichenuhr);
    const p = pflanzeVon(id), alt = { aufgabe: { ...p.aufgaben[art] }, verlauf: [...p.verlauf] };
    const zurueck = () => { p.aufgaben[art] = alt.aufgabe; p.verlauf = alt.verlauf; };
    if (!k.zuruecknehmen(p, art, heute())) return zeigen();
    try { await sichern(); } catch (e) { zurueck(); zeigen(); throw e; }
    await zeigen();
    sagen(`${k.pflanzenname(p)}: ${art === 'giessen' ? 'Gießen' : 'Düngen'} zurückgenommen.`, art === 'giessen' ? 'Doch gegossen' : 'Doch gedüngt', async () => { if (pflanzeVon(id) !== p) return; zurueck(); await sichern(); zeigen(); });
  },
  async alleGiessen({ ids }, knopf) {
    if (knopf.disabled) return;
    knopf.disabled = true;
    // Eben einzeln abgehakte Pflanzen nicht noch einmal gießen
    const schon = new Set([...inhalt.querySelectorAll('.giess.voll[data-art=giessen]')].map((b) => b.dataset.id));
    const offen = ids.split(',').filter((id) => !schon.has(id)).map(pflanzeVon).filter(Boolean);
    if (offen.length) await abhaken(offen, 'giessen');
  },
  async urlaubAn() {
    const u = reise();
    if (!reiseOk(u) || kollision(u)) return;
    daten.urlaube.push({ ...u, name: (u.name || '').trim(), id: `u${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}` }); ordnen();
    entwurf = null; await sichern();
    kalTag = u.von; kalMonat = u.von.slice(0, 7);
    sagen(`Urlaub ist eingetragen. Gönn dir, ${anrede(daten.thema)}!`); gehe('kalender');
  },
  /** Vom laufenden oder beendeten Urlaub zurück. Der Eintrag bleibt im Kalender. */
  async urlaubAus() { const u = urlaub(); if (u.bis > heute()) u.bis = heute() > u.von ? heute() : k.plus(u.von, 1); u.fertig = true; await sichern(); gehe('heute'); },
  async urlaubWeg({ id }) { const alt = daten.urlaube; daten.urlaube = alt.filter((u) => u.id !== id); await sichern(); gehe('kalender'); sagen('Urlaub gelöscht.', 'Ups, zurück', async () => { daten.urlaube = alt; await sichern(); zeigen(); }); },
  urlaubNeu() {
    const t = heute(), von = /^#kalender/.test(location.hash) && kalTag > t ? kalTag : k.plus(t, 1);
    entwurf = { von, bis: k.plus(von, 14), name: '' }; gehe('reise/neu');
  },
  async hilfeWar() { k.hilfeEintragen(daten.pflanzen, urlaub().plan, heute()); await tun.urlaubAus(); sagen('Eingetragen. Danke an deine Hilfe!'); },
  kalTag({ tag }) { kalTag = tag; return zeigen().then(() => inhalt.querySelector(`[data-tag="${tag}"]`)?.focus({ preventScroll: true })); },
  kalMonat({ n }) { kalMonat = monatPlus(kalMonat, Number(n)); kalTag = kalMonat === heute().slice(0, 7) ? heute() : `${kalMonat}-01`; return zeigen().then(() => inhalt.querySelector(`[data-tu=kalMonat][data-n="${n}"]`)?.focus({ preventScroll: true })); },
  kalHeute() { kalTag = heute(); kalMonat = kalTag.slice(0, 7); return zeigen().then(() => scrollTo(0, 0)); },
  async listeTeilen({ form }) {
    const g = gezeichnet;
    if (!await teilen(g[form])) return;
    g.u.plan = g.plan; if (g.u.id) await sichern();
  },
  hand() { neu.hand = true; zeigen().then(() => document.getElementById('name')?.focus()); },
  treffer({ nr }) { neu.wahl = neu.treffer[nr]; zeigen().then(() => scrollTo(0, 0)); },
  vorschlag({ art, deutsch }) { neu.wahl = { art, deutsch, gattung: '', familie: '' }; zeigen().then(() => scrollTo(0, 0)); },
  andere() { neu.wahl = null; zeigen(); },
  async anlegen(_, knopf) {
    knopf.disabled = true;
    const { wahl } = neu, id = [...crypto.getRandomValues(new Uint8Array(5))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const p = { id, art: wahl.art, deutsch: wahl.deutsch, gattung: wahl.gattung, familie: wahl.familie, spitzname: neu.spitzname.trim(), ort: neu.standort === 'draussen' ? '' : neu.ort.trim(), platz: neu.platz.trim(), standort: neu.standort, pflege: neu.pflege, vorschau: neu.vorschau || '' };
    k.aufgabenAnlegen(p, heute(), neu.gegossen);
    daten.pflanzen.unshift(p);
    try { await schreiben({ daten, ...(neu.foto ? { [`foto-${id}`]: neu.foto } : {}) }); } catch (e) { daten.pflanzen.shift(); knopf.disabled = false; throw e; }
    neu = null; neueId = id; setTimeout(() => { neueId = ''; }, 1500); gehe('pflanzen');
  },
  async loeschen({ id }) {
    const p = pflanzeVon(id);
    if (!await abschied(k.pflanzenname(p))) return;
    const platz = daten.pflanzen.indexOf(p);
    daten.pflanzen = daten.pflanzen.filter((x) => x.id !== id);
    await schreiben({ daten, [`foto-${id}`]: undefined, [`chat-${id}`]: undefined });
    if (chat?.id === id) chat = null;
    if (!RUHE()) { geht = { p }; setTimeout(abgefangen(async () => { geht = null; if (location.hash === '#pflanzen') await zeigen(); }), 1400); }
    gehe('pflanzen');
  },
  async loslegen() {
    schluessel = document.getElementById('start-schluessel').value.trim();
    daten.gestartet = true;
    await schreiben({ daten, schluessel });
    navigator.storage?.persist?.();
    gehe('heute');
  },
  async 'ohne-installation'() { daten.ohneInstallation = true; await sichern(); zeigen(); },
  async einschalten() {
    if (huelle) { daten.kurzbefehl = true; daten.mitteilung = { ...daten.mitteilung, aus: false }; await sichern(); huelle.erlaubnis(); return; }
    if (!daten.kurzbefehl) return gehe('kurzbefehl');
    daten.mitteilung = { ...daten.mitteilung, aus: false }; await sichern(); return tun.abgleichen();
  },
  freigeben() { huelle.einstellungen('mitteilungen'); },
  ton() { huelle.einstellungen('ton'); },
  updates() { huelle.einstellungen('updates'); },
  akku() { huelle.einstellungen('akku'); },
  /** Kommt nach dem Einschalten von selbst. Bis Fassung 2 der Android-App dauert sie zehn Sekunden, danach ist sie sofort da. */
  testen(davor) { huelle.probe(); sagen(`${typeof davor === 'string' ? davor : ''}${huelle.version() > 2 ? 'Die Testmitteilung ist da. Schau oben in die Leiste.' : 'In etwa zehn Sekunden kommt eine Testmitteilung.'}`); },
  async ausschalten() { daten.mitteilung = { ...daten.mitteilung, aus: true }; await sichern(); if (huelle) return zeigen(); return tun.abgleichen(); },
  probelauf() {
    const z = new Date(Date.now() + 2 * 60000), zwei = (n) => String(n).padStart(2, '0');
    if (VORSCHAU) return sagen('In der Vorschau passiert hier nichts.');
    starteKurzbefehl([`${PROBE()}|${k.tagVon(z)} ${zwei(z.getHours())}:${zwei(z.getMinutes())}`]);
  },
  async kopieren({ text }) { try { await navigator.clipboard.writeText(text); sagen('Kopiert. Jetzt in „Kurzbefehle“ einsetzen.'); } catch { sagen(`Kopieren ging nicht. Bitte abtippen: ${text}`); } },
  async eingerichtet() { daten.kurzbefehl = true; daten.mitteilung = { ...daten.mitteilung, aus: false }; await sichern(); gehe('mitteilungen'); return tun.abgleichen(); },
  /** Der Kurzbefehl löscht alle bisherigen 🪴-Erinnerungen und legt je Zeile „Titel|Zeitpunkt“ eine neue an. */
  async abgleichen() {
    const l = zeilen();
    daten.unterwegs = { zeilen: l, bis: k.plus(heute(), VORRAT) };
    if (VORSCHAU) return tun.geklappt();
    await sichern(); await zeigen();
    starteKurzbefehl(l);
  },
  async geklappt() { daten.gesendet = daten.unterwegs; delete daten.unterwegs; await sichern(); await zeigen(); sagen(mitteilungAn() ? 'Dein iPhone ist auf dem neuesten Stand.' : 'Mitteilungen sind aus.'); },
  async kiEinschalten(_, knopf) {
    const feld = document.getElementById('ki-schluessel'), status = document.getElementById('ki-status'), wert = feld.value.trim();
    if (!wert) { status.textContent = 'Setz zuerst deinen Schlüssel ein.'; feld.focus(); return; }
    knopf.disabled = true; status.textContent = 'Schlüssel wird geprüft …';
    try { await ki.pruefen(wert); } catch (e) { knopf.disabled = false; status.textContent = e.message.replace(' Prüfe ihn unter „Mehr“.', ' Kopiere ihn noch einmal vollständig.'); return; }
    kiSchluessel = wert; daten.ki = true;
    await schreiben({ daten, kiSchluessel }); gehe('frag');
  },
  async kiEntfernen() { kiSchluessel = ''; daten.ki = false; await schreiben({ daten, kiSchluessel: undefined }); gehe('einstellungen'); sagen('Schlüssel entfernt. Die KI ist aus.'); },
  async chatsLoeschen() {
    const alt = {}; for (const n of Object.keys(alleChats())) alt[n] = await lesen(n);
    await schreiben(alleChats()); chat = null;
    sagen('Alle Chats gelöscht.', 'Ups, zurück', async () => { chat = null; await schreiben(alt); });
  },
  async chatNeu() {
    const alt = chat; if (alt.laeuft) return;
    await schreiben({ [`chat-${alt.id}`]: undefined }); chat = null; await zeigen();
    sagen('Neuer Chat.', 'Ups, zurück', async () => { await schreiben({ [`chat-${alt.id}`]: alt.liste }); chat = null; await zeigen(); });
  },
  chatIdee({ text, foto }) { chat.text = text; if (foto && !chat.foto) { document.getElementById('chattext').value = text; document.getElementById('chatfoto').click(); return; } return chatSenden(); },
  chatFotoWeg() { chat.foto = null; return zeigen(); },
  chatSenden,
  async sicherung() {
    const fotos = {};
    for (const p of daten.pflanzen) fotos[p.id] = await lesen(`foto-${p.id}`);
    const datei = new File([JSON.stringify({ pflanzendaddy: 1, daten, fotos })], `Plant-Daddy-${heute()}.json`, { type: 'application/json' });
    if (!await (huelle ? huelleSichern(datei) : teilen([datei]))) return;
    daten.sicherung = heute(); await sichern(); zeigen();
  },
};

/** Öffnet „Teilen“, sonst lädt es die Dateien herunter. false = abgebrochen. */
async function teilen(files) {
  if (huelle) return huelleTeilen(files);
  if (navigator.canShare?.({ files })) {
    try { await navigator.share({ files }); } catch (e) { if (e.name === 'AbortError') return false; throw e; }
  } else for (const f of files) {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  return true;
}

const ordnen = () => daten.urlaube.sort((a, b) => a.von.localeCompare(b.von));

async function wiederherstellen(datei) {
  let s;
  try { s = JSON.parse(await datei.text()); } catch { /* unten gemeldet */ }
  const bildOk = (b) => !b || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b);
  const ok = s?.pflanzendaddy === 1 && Array.isArray(s.daten?.pflanzen) && s.daten.pflanzen.every((p) => /^[a-z0-9]+$/.test(p.id) && typeof p.art === 'string' && typeof p.deutsch === 'string'
    && p.aufgaben && Array.isArray(p.verlauf) && ['drinnen', 'draussen'].includes(p.standort) && bildOk(p.vorschau) && bildOk(s.fotos?.[p.id]));
  if (!ok) return sagen('Diese Datei ist keine Sicherung von Plant Daddy.');
  if (daten.pflanzen.length && !confirm(`Deine ${daten.pflanzen.length} Pflanzen hier durch die ${s.daten.pflanzen.length} aus der Sicherung ersetzen?`)) return;
  const weg = { ...alleChats(), ...Object.fromEntries(daten.pflanzen.map((p) => [`foto-${p.id}`, undefined])) };
  chat = null;
  const fotos = Object.fromEntries(s.daten.pflanzen.filter((p) => s.fotos?.[p.id]).map((p) => [`foto-${p.id}`, s.fotos[p.id]]));
  daten = { ...daten, pflanzen: s.daten.pflanzen, uhrzeit: /^\d\d:\d\d$/.test(s.daten.uhrzeit) ? s.daten.uhrzeit : daten.uhrzeit, thema: gueltig(s.daten.thema), gesendet: null, unterwegs: undefined, urlaube: [] };
  const tag = /^\d{4}-\d\d-\d\d$/, alteUrlaube = s.daten.urlaube || (s.daten.urlaub ? [s.daten.urlaub] : []);
  if (Array.isArray(alteUrlaube)) daten.urlaube = alteUrlaube.filter((u) => u && tag.test(u.von) && tag.test(u.bis) && reiseOk(u)).map((u, i) => ({ id: `s${i}`, von: u.von, bis: u.bis, name: String(u.name || '').slice(0, 40), fertig: Boolean(u.fertig) }));
  const m = s.daten.mitteilung;
  if (m) daten.mitteilung = { ...daten.mitteilung, giessen: m.giessen !== false, duengen: m.duengen !== false, adhs: k.ADHS[m.adhs] ? m.adhs : 'aus' };
  daten.orteNeu = s.daten.orteNeu === true; k.orteOrdnen(daten);
  daten.pflanzen.forEach(k.pflegeSauber);
  ordnen();
  daten.maske = maskeGueltig(s.daten.maske); daten.flagge = flaggeGueltig(s.daten.flagge); daten.anrede = anredeGueltig(s.daten.anrede) || daten.anrede; daten.rufname = rufnameSauber(s.daten.rufname || daten.rufname);
  ansprache(daten.anrede, daten.rufname); aussehen();
  await schreiben({ ...weg, ...fotos, daten });
  gehe('pflanzen'); sagen('Sicherung eingelesen.');
}

// ---------- Ereignisse ----------
const abgefangen = (f) => async (...x) => { try { await f(...x); } catch (e) { console.error(e); sagen(`Das hat nicht geklappt: ${e.message}`); } };

document.addEventListener('click', abgefangen(async (e) => {
  const knopf = e.target.closest('[data-tu]');
  if (knopf) await tun[knopf.dataset.tu](knopf.dataset, knopf);
}));
inhalt.addEventListener('input', (e) => {
  const { id, value } = e.target;
  if (id === 'chattext') chat.text = value;
  if (id === 'neu-spitzname') neu.spitzname = value;
  if (e.target.dataset.ortsfeld) ortswahl(e.target, true);
  if (id === 'zimmer' && !e.target.dataset.id) neu.ort = value;
  if (id === 'platz' && !e.target.dataset.id) neu.platz = value;
  if (id === 'reise-name' && !reise().id) entwurf.name = value;
  if (id === 'name') { neu.text = value; document.getElementById('vorschlaege').innerHTML = vorschlaege(value); }
});
inhalt.addEventListener('focusin', (e) => { if (e.target.dataset.ortsfeld) ortswahl(e.target); });
// Ein Tipp auf einen Vorschlag soll dem Feld nicht erst die Tastatur wegnehmen, sonst verrutscht der Knopf unter dem Finger.
inhalt.addEventListener('pointerdown', (e) => { if (e.target.closest('.ortswahl')) e.preventDefault(); });
inhalt.addEventListener('mousedown', (e) => { if (e.target.closest('.ortswahl')) e.preventDefault(); });
// Solange die Tastatur offen ist, verschwindet die Menüleiste. Auf Android säße sie sonst auf der Tastatur und verdeckte das Formular.
const tippfeld = (x) => x?.matches?.('textarea,input:not([type=radio],[type=checkbox],[type=file],[type=date],[type=time])');
let volleHoehe = 0, breite = 0;
function tastatur() {
  const v = window.visualViewport, hoehe = v ? v.height * v.scale : innerHeight;
  if (breite !== innerWidth) { breite = innerWidth; volleHoehe = 0; }
  volleHoehe = Math.max(volleHoehe, hoehe);
  const offen = tippfeld(document.activeElement) && hoehe < volleHoehe - 120, neuOffen = offen && !document.body.classList.contains('tastatur');
  document.body.classList.toggle('tastatur', Boolean(offen));
  if (neuOffen && document.activeElement.dataset.ortsfeld) document.getElementById('ortswahl')?.scrollIntoView({ block: 'nearest' });
}
tastatur(); (window.visualViewport || window).addEventListener('resize', tastatur); addEventListener('focusin', tastatur); addEventListener('focusout', () => setTimeout(tastatur));
// Aufgeklappt bleibt „Heute erledigt“ nur bis morgen
inhalt.addEventListener('toggle', (e) => { if (e.target.matches('.erledigt')) erledigtOffen = e.target.open ? heute() : ''; }, true);
inhalt.addEventListener('keydown', abgefangen(async (e) => { if (e.target.id === 'chattext' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); await chatSenden(); } }));
inhalt.addEventListener('change', abgefangen(async (e) => {
  const f = e.target;
  if (f.id === 'chatfoto' && f.files[0]) return chatFoto(f.files[0]);
  if (f.id === 'ki') {
    if (f.checked && !kiSchluessel) { f.checked = false; return gehe('ki'); }
    daten.ki = f.checked; await sichern(); const y = scrollY; await zeigen(); scrollTo(0, y); return;
  }
  if (f.id === 'fotowahl' && f.files[0]) return fotoVerarbeiten(f.files[0]);
  if (f.id === 'wiederherstellen' && f.files[0]) { await wiederherstellen(f.files[0]); f.value = ''; return; }
  if (f.name === 'thema') { daten.thema = gueltig(f.value); document.getElementById('anredeprobe').textContent = anredeprobe(); aussehen(); randfarbe(); document.getElementById('strobokasten').hidden = daten.thema !== 'brat'; document.getElementById('maskenkasten').hidden = daten.thema !== 'puppy'; document.getElementById('flaggenkasten').hidden = daten.thema !== 'pride'; await sichern(); return; }
  if (f.name === 'sortierung') { daten.sortierung = f.value; await sichern(); await zeigen(); inhalt.querySelector('[name=sortierung]:checked')?.focus(); return; }
  if (f.name === 'flagge') { daten.flagge = flaggeGueltig(f.value); aussehen(); randfarbe(); await sichern(); return; }
  if (f.name === 'maske') { daten.maske = maskeGueltig(f.value); aussehen(); randfarbe(); await sichern(); return; }
  if (f.name === 'anrede' || f.id === 'rufname') {
    if (f.id === 'rufname') f.value = daten.rufname = rufnameSauber(f.value); else { daten.anrede = f.value; document.getElementById('rufnamefeld').hidden = f.value !== 'name'; }
    ansprache(daten.anrede, daten.rufname); document.getElementById('anredeprobe').textContent = anredeprobe(); await sichern(); return;
  }
  if (f.id === 'strobo') { daten.strobo = f.checked; await sichern(); return; }
  if (f.id === 'gegossen') neu.gegossen = f.checked;
  if (f.name === 'zeit' || f.name === 'adhs' || f.id === 'uhrzeit' || f.id === 'm-giessen' || f.id === 'm-duengen') {
    if (f.name === 'zeit') { daten.eigeneZeit = f.value === 'eigen'; if (f.value !== 'eigen') daten.uhrzeit = f.value; document.getElementById('eigenezeit').hidden = f.value !== 'eigen'; document.getElementById('uhrzeit').value = daten.uhrzeit; }
    if (f.id === 'uhrzeit' && f.value) daten.uhrzeit = f.value;
    if (f.name === 'adhs') daten.mitteilung = { ...daten.mitteilung, adhs: f.value };
    if (f.id.startsWith('m-')) daten.mitteilung = { ...daten.mitteilung, [f.id.slice(2)]: f.checked };
    meldung.hidden = true;
    // Nur Status und Vorschau erneuern, damit das bediente Feld in der Hand bleibt.
    document.getElementById('mstatus').innerHTML = mitteilungsstatus(); document.getElementById('mvorschau').innerHTML = mitteilungsvorschau();
    await sichern(); return;
  }
  if (f.id === 'reise-name') { const u = reise(); if (u.id) { u.name = f.value.trim(); inhalt.querySelector('h1').textContent = reisename(u); await sichern(); } return; }
  if (f.id === 'schluessel') { schluessel = f.value.trim(); await schreiben({ schluessel }); sagen('Schlüssel gespeichert.'); }
  if (f.id === 'spitzname') { pflanzeVon(f.dataset.id).spitzname = f.value.trim(); await sichern(); zeigen(); }
  if ((f.id === 'zimmer' || f.id === 'platz') && f.dataset.id) {
    // Nicht neu zeichnen, sonst verliert das eben angetippte Nachbarfeld die Tastatur.
    const p = pflanzeVon(f.dataset.id);
    p[f.id === 'zimmer' ? 'ort' : 'platz'] = f.value.trim();
    document.getElementById('wo').textContent = wo(p);
    await sichern();
  }
  if (f.id === 'reise-von' || f.id === 'reise-bis') {
    // Neues Objekt: Eine schon verschickte Gießliste passt dann nicht mehr.
    const alt = reise(), u = { id: alt.id, name: alt.name, von: document.getElementById('reise-von').value, bis: document.getElementById('reise-bis').value };
    if (!alt.id) entwurf = u;
    else if (reiseOk(u) && !kollision(u)) { daten.urlaube = daten.urlaube.map((x) => (x.id === u.id ? u : x)); ordnen(); await sichern(); }
    else return sagen('Diese Daten passen nicht. Dein bisheriger Urlaub bleibt gespeichert.');
    document.getElementById('reiseergebnis').innerHTML = reiseergebnis();
    return;
  }
  if (f.dataset.pflege) {
    const { pflege: was, id } = f.dataset, p = id ? pflanzeVon(id) : { ...neu.wahl, standort: neu.standort, pflege: neu.pflege }, a = { ...p.pflege, [was]: f.type === 'checkbox' ? f.checked : f.value };
    if (!a[was]) delete a[was];
    if (id) { k.pflegeAendern(p, { pflege: a }, heute()); inhalt.querySelector('.stand').outerHTML = standliste(p); document.getElementById('giessart').innerHTML = giesskarte(p); breiten(); } else p.pflege = neu.pflege = a;
    // Der Topf blendet andere Zeilen aus, sonst genügt der Hinweis darunter.
    const block = document.getElementById('pflege');
    if (was === 'topf') { block.innerHTML = pflegefelder(p, id); block.querySelector('[data-pflege=topf]').focus({ preventScroll: true }); } else block.querySelector('.tipp').textContent = pflegehinweis(p);
    if (id) await sichern();
    return;
  }
  if (f.name === 'standort') {
    if (!f.dataset.id) { neu.standort = f.value; document.getElementById('orte').innerHTML = ortsfelder(neu); document.getElementById('pflege').innerHTML = pflegefelder({ ...neu.wahl, standort: neu.standort, pflege: neu.pflege }); }
    else { k.pflegeAendern(pflanzeVon(f.dataset.id), { standort: f.value }, heute()); await sichern(); zeigen(); }
  }
}));
addEventListener('hashchange', abgefangen(zeigen));
addEventListener('hashchange', stroboAus);
document.addEventListener('visibilitychange', stroboAus);
let gezeigterTag = heute();
if (huelle) addEventListener('plantdaddy', abgefangen(async ({ detail }) => {
  if (!daten || !['antwort', 'sichtbar', 'erlaubnis', 'heute'].includes(detail)) return;
  const neues = await antwortenHolen();
  if (!neues && detail === 'sichtbar') planAbgeben(); // Vorrat auffrischen
  if (detail === 'heute' && !neu) return gehe('heute');
  if (neu || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  if (neues && /^(#heute|#kalender|#pflanze.*)?$/.test(location.hash)) return zeigen();
  if (location.hash === '#einstellungen' && detail === 'sichtbar' && huelle.version() > 3) { if (huellenstatus().updates) meldung.hidden = true; await zeigen(); }
  if (location.hash === '#mitteilungen') { await zeigen(); if (detail === 'erlaubnis' && mitteilungGewollt()) mitteilungAn() ? tun.testen('Läuft. ') : huelle.einstellungen('mitteilungen'); }
}));
document.addEventListener('visibilitychange', () => {
  // Über Nacht offen geblieben: „Heute“ neu berechnen. Offene Eingaben bleiben unberührt.
  if (!document.hidden && gezeigterTag !== heute()) { gezeigterTag = heute(); if (/^(#heute)?$/.test(location.hash)) zeigen(); }
});

try {
  daten = (await lesen('daten')) || { pflanzen: [], uhrzeit: '09:00', kurzbefehl: false, gestartet: false };
  if (!daten.urlaube) { daten.urlaube = daten.urlaub ? [{ id: 'u1', name: '', ...daten.urlaub }] : []; delete daten.urlaub; } // bis Dezember 2026 gab es nur einen
  k.orteOrdnen(daten);
  daten.anrede = anredeGueltig(daten.anrede);
  if (!daten.gesendet?.zeilen) daten.gesendet = null;
  schluessel = (await lesen('schluessel')) || ''; kiSchluessel = (await lesen('kiSchluessel')) || '';
  ansprache(daten.anrede, daten.rufname); aussehen();
  if (huelle && !await antwortenHolen()) planAbgeben();
  if (androidBrowser) huellenummer = await neuesteHuelle();
  await zeigen();
  const vonSelbst = huelle && huelle.version() > 3 && huellenstatus().updates;
  if (huelle && huelle.version() > 3 && !vonSelbst && daten.gestartet && !daten.updateGefragt) { daten.updateGefragt = true; await sichern(); sagen('Neue Fassungen können von selbst kommen.', 'Erlauben', () => tun.updates()); }
  else if (huelle && !vonSelbst && await neuesteHuelle() > huelle.version()) sagen('Es gibt eine neue Android-App.', 'Laden', () => { location.href = APK; });
} catch (e) {
  inhalt.innerHTML = `<div class="inhalt frei"><h1>Speicher nicht lesbar</h1><p>Schließe die App und öffne sie noch einmal. Lösche sie nicht, deine Pflanzen sind noch gespeichert.</p><p><small>${h(e?.message)}</small></p></div>`;
}

// ---------- Updates ----------
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker;
  let warVersorgt = Boolean(sw.controller), neueFassung = false;
  const frei = () => !neu && !chat?.laeuft && !chat?.text && !chat?.foto && !document.querySelector('dialog, .licht') && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
  sw.addEventListener('controllerchange', () => {
    if (!warVersorgt) { warVersorgt = true; return; } // allererster Start, nichts Neues
    neueFassung = true;
    // Kurz nach dem Öffnen unbemerkt wechseln, sonst fragen, damit nichts unter den Fingern verschwindet.
    if (performance.now() < 8000 && frei()) location.reload();
    else sagen('Eine neue Version ist da.', 'Laden', () => location.reload());
  });
  sw.register('sw.js', { updateViaCache: 'none' }).then((r) => {
    // Das iPhone holt die App oft nur aus dem Hintergrund, ohne sie neu zu laden: auch dann nachsehen.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      if (neueFassung && frei()) location.reload(); else r.update().catch(() => {});
    });
  }).catch(() => {});
}
