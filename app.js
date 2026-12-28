import * as k from './kern.js';
import { GRUPPEN } from './arten.js';
import { ALLE_GEGOSSEN, GEGOSSEN, GEDUENGT, blase, spruch, urlaubsblase } from './texte.js';
import { THEMEN, gueltig, themaAnwenden } from './themen.js';
import { alsPdf, seiten, wo } from './liste.js';
import { cocktail, daddy, farbe, ic, party, pflanzenbild, rahmenbild, regen, RUHE, strobo, stroboAus, wachszweig } from './zeichnung.js';
import { lesen, schreiben } from './speicher.js';

// Datenbank, Sicherungskennung und Kopfzeile heißen intern weiter „pflanzendaddy“, damit keine Daten verloren gehen.
const NAME_KURZBEFEHL = 'Plant Daddy';
/** Erst einschalten, wenn kurzbefehl/Plant-Daddy.shortcut vorhanden und auf einem iPhone geprüft ist. */
const KURZBEFEHL_BEREIT = new URLSearchParams(location.search).has('kurzbefehl') || false;
const inhalt = document.getElementById('inhalt');
const leiste = document.getElementById('leiste');
const meldung = document.getElementById('meldung');
const installiert = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

/** daten: pflanzen, uhrzeit, gesendet (Stand der Erinnerungen), kurzbefehl (eingerichtet?), thema, strobo (an?), gefeiert (Tag), urlaub (von, bis, plan der verschickten Gießliste). Fotos liegen einzeln. */
let daten;
let schluessel = '';
let neu = null; // laufende Eingabe einer neuen Pflanze
let wartetAufRueckkehr = false;
let meldungsuhr, zeichenuhr;
let neueId = ''; // wächst einmal ins Bild
let entwurf = null; // Reisedaten, bevor der Urlaub eingeschaltet ist
let gezeichnet = null; // zuletzt gezeichnete Gießliste
let geht = null; // eben gelöscht, verlässt gerade den Laufsteg

const heute = () => k.tagVon(new Date());
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);
const sichern = () => schreiben({ daten });
const pflanzeVon = (id) => daten.pflanzen.find((p) => p.id === id);
const merkmal = () => k.stand(daten.pflanzen, daten.uhrzeit, daten.urlaub);
const aktuell = () => daten.gesendet === merkmal();
const phase = () => k.reisephase(daten.urlaub, heute());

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
const knopfFuer = (a) => `<button class="giess" data-tu="erledigt" data-id="${a.p.id}" data-art="${a.art}" aria-label="${h(k.pflanzenname(a.p))} ${k.VERB[a.art]}: erledigt">${ic(a.art === 'giessen' ? 'tropfen' : 'essen')}</button>`;

function wann(tag, art) {
  const n = k.abstandTage(heute(), tag), lust = art === 'duengen' ? 'hungry' : 'thirsty';
  if (n < -1) return `Seit ${-n} Tagen ${lust}, Honey`;
  if (n === -1) return `Seit gestern ${lust}, Honey`;
  if (n === 0) return 'Heute';
  if (n === 1) return 'Morgen';
  if (n < 7) return `In ${n} Tagen`;
  return datum(tag);
}
const datum = (tag) => new Date(`${tag}T12:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });

const wannKlasse = (a) => (a.faellig < heute() ? 'spaet' : '');
const karte = (a) => `<li data-karte="${a.p.id}"><a class="feld ${ton(a.p)}" href="#pflanze/${a.p.id}" tabindex="-1" aria-hidden="true">${bild(a.p)}</a><a class="wer" href="#pflanze/${a.p.id}"><b>${h(k.pflanzenname(a.p))}</b><span class="${wannKlasse(a)}">${a.faellig === heute() ? `Heute ${k.VERB[a.art]}` : wann(a.faellig, a.art)}</span>${a.p.ort || a.p.platz ? `<small>${h([a.p.ort, a.p.platz].filter(Boolean).join(', '))}</small>` : ''}</a>${knopfFuer(a)}</li>`;

const kopf = (titel, zurueck) => `${zurueck ? `<a class="zurueck" href="#${zurueck}">${ic('zurueck')}Zurück</a>` : ''}<h1>${h(titel)}</h1>`;
const seite = (html) => `<div class="inhalt frei">${html}</div>`;

function abgleichKasten() {
  if (!daten.pflanzen.length && !daten.gesendet) return '';
  if (!daten.kurzbefehl) return !KURZBEFEHL_BEREIT ? '' : `<div class="hinweis"><p><strong>Noch keine Mitteilungen</strong></p><p>Damit dein iPhone dich ans Gießen erinnert, richte einmal den Kurzbefehl ein.</p><div class="stapel"><a class="haupt" href="#kurzbefehl">Mitteilungen einrichten</a></div></div>`;
  if (wartetAufRueckkehr) return `<div class="hinweis"><p><strong>Kurzbefehl gelaufen?</strong></p><p>Übernimm jetzt, was du in „Erinnerungen“ abgehakt hast. Tippe danach auf „Einsetzen“.</p><div class="stapel"><button class="haupt" data-tu="uebernehmen">Haken übernehmen</button><button class="zweit" data-tu="abgleichen">Kurzbefehl noch einmal starten</button></div></div>`;
  if (!aktuell()) return `<div class="hinweis"><p><strong>Erinnerungen sind nicht aktuell</strong></p><p>Gleiche ab, damit die Mitteilungen zu deinen Terminen passen.</p><div class="stapel"><button class="haupt" data-tu="abgleichen">Jetzt abgleichen</button></div></div>`;
  return '';
}

const aufzaehlen = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0]);
const allesKnopf = (p) => (p.length > 1 ? `<div class="stapel"><button class="haupt" data-tu="alleGiessen" data-ids="${p.map((x) => x.id)}">${ic('tropfen')}Alle ${p.length} gießen</button></div>` : '');
/** Vorschlag, mehrere Pflanzen auf einmal zu gießen: am Abreisetag alles Nötige, sonst was ohnehin gleich dran wäre. */
function zusammenKasten() {
  const t = heute(), dran = k.dran(daten.pflanzen, t, 'giessen');
  if (phase() === 'abreise') {
    const extra = k.vorReise(daten.pflanzen, daten.urlaub, t), alle = [...dran, ...extra];
    if (!alle.length) return '<div class="hinweis zusammen"><p><strong>Heute geht’s los!</strong></p><p>Alle sind bereit. Ab morgen macht Daddy Urlaub.</p></div>';
    return `<div class="hinweis zusammen"><p><strong>Heute geht’s los!</strong></p><p>Gieß vor der Abreise noch ${h(aufzaehlen(alle.map(k.pflanzenname)))}.</p>${allesKnopf(alle)}</div>`;
  }
  const mit = k.mitgiessen(daten.pflanzen, t);
  if (!mit.length) return '';
  const an = (tag, wort) => { const n = mit.filter((p) => p.aufgaben.giessen.faellig === tag).map(k.pflanzenname); return n.length ? `${aufzaehlen(n)} ${n.length > 1 ? 'sind' : 'ist'} ${wort} dran` : ''; };
  return `<div class="hinweis zusammen"><p><strong>Gleich mitgießen?</strong></p><p>${h([an(k.plus(t, 1), 'morgen'), an(k.plus(t, 2), 'übermorgen')].filter(Boolean).join(', '))}. Dann hast du alles in einem Rutsch.</p>${allesKnopf([...dran, ...mit])}</div>`;
}

// ---------- Urlaub ----------
const reise = () => daten.urlaub || (entwurf ??= { von: k.plus(heute(), 1), bis: k.plus(heute(), 15) });
const reiseOk = (u) => u.von && u.bis && u.bis > u.von && k.abstandTage(u.von, u.bis) <= 180;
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
  if (!daten.pflanzen.length) return '<p class="tipp">Füge zuerst deine Pflanzen hinzu.</p>';
  const alle = pruefen(u), helfen = alle.some((c) => c.status !== 'locker');
  return `${STUFEN.map(([s, titel, satz, klasse]) => { const l = alle.filter((c) => c.status === s); return l.length ? `<h2>${titel}</h2><p>${satz(u)}</p><ul class="durst reise-${s}">${l.map((c) => `<li><span class="feld ${ton(c.p)}">${bild(c.p)}</span><a class="wer" href="#pflanze/${c.p.id}"><b>${h(k.pflanzenname(c.p))}</b><span class="${klasse}">Hält bis etwa ${datum(c.haelt)}</span><small>${h(wo(c.p))}</small></a></li>`).join('')}</ul>` : ''; }).join('')}
    <p class="tipp">Geschätzt nach Art, Jahreszeit und Standort. Topfgröße, Heizung und Hitze kennt die App nicht. Im Zweifel lieber jemanden bitten.</p>
    <div class="stapel">${daten.urlaub ? '' : '<button class="haupt" data-tu="urlaubAn">Urlaub einschalten</button>'}${helfen ? '<a class="zweit" href="#giessliste">Gießliste für deine Hilfe</a>' : ''}${daten.urlaub ? `<button class="zweit" data-tu="urlaubAus">${['geplant', 'abreise'].includes(phase()) ? 'Urlaub absagen' : 'Ich bin wieder da'}</button>` : ''}</div>`;
}

const willkommen = `<section class="held l-froh willkommen"><b class="marke">plant daddy</b>${daddy()}</section>`;

// ---------- Ansichten ----------
const ansichten = {
  heute() {
    const ferien = phase();
    if (ferien === 'weg' || ferien === 'zurueck') {
      const u = daten.urlaub, zurueck = ferien === 'zurueck', [titel, satz] = urlaubsblase(zurueck, datum(u.bis), daten.thema);
      const plante = u.plan?.some((b) => b.tag <= heute());
      return `<section class="held l-urlaub"><div class="oben"><b class="marke">plant daddy</b>${obenknoepfe()}</div>
        <div class="szene"><div class="blase"><h1>${titel}</h1><p>${satz}</p></div>${cocktail}${daddy()}</div></section>
        <div class="inhalt">${abgleichKasten()}<div class="hinweis">${zurueck ? `<p><strong>${plante ? 'Hat deine Hilfe gegossen?' : 'Schön, dass du wieder da bist'}</strong></p><p>Fühl bei allen Pflanzen einmal die Erde. Danach gelten wieder die normalen Termine.</p>` : `<p><strong>Alle Termine pausieren</strong></p><p>Am ${datum(u.bis)} geht es weiter. Bis dahin erinnert dich hier nichts.</p>`}
        <div class="stapel">${plante ? '<button class="haupt" data-tu="hilfeWar">Ja, nach der Gießliste</button>' : ''}<button class="${zurueck && !plante ? 'haupt' : 'zweit'}" data-tu="urlaubAus">${plante ? 'Nein, niemand hat gegossen' : zurueck ? 'Alles klar' : 'Ich bin schon wieder da'}</button>${zurueck ? '' : '<a class="zweit" href="#urlaub">Urlaub ansehen</a>'}</div></div></div>`;
    }
    const alle = k.alleAufgaben(daten.pflanzen), t = heute(), l = k.laune(daten.pflanzen, t);
    const durst = alle.filter((a) => a.faellig <= t && a.art === 'giessen'), hunger = alle.filter((a) => a.faellig <= t && a.art === 'duengen');
    const spaeter = alle.filter((a) => a.faellig > t).slice(0, 12);
    const [titel, satz] = alle.length ? blase(l, durst.length, hunger.length, t, daten.thema) : ['Hey, Daddy!', 'Hier stehen bald deine Aufgaben.'];
    const liste = (name, a) => (a.length ? `<h2>${name}</h2><ul class="durst">${a.map(karte).join('')}</ul>` : '');
    return `<section class="held l-${l}"><div class="oben"><b class="marke">plant daddy</b>${obenknoepfe()}</div>
      <div class="szene"><div class="blase"><h1>${titel}</h1><p>${satz}</p></div>${daddy()}</div></section>
      <div class="inhalt">${abgleichKasten()}${alle.length ? '' : '<a class="haupt" href="#neu">Pflanze hinzufügen</a>'}${zusammenKasten()}${ferien === 'geplant' ? `<a class="hinweis reisezeile" href="#urlaub">${ic('koffer')}<span>Urlaub ab ${datum(daten.urlaub.von)}</span></a>` : ''}${liste('Thirsty', durst)}${liste('Hungry', hunger)}
      ${spaeter.length ? `<h2>Demnächst</h2><ul class="bald">${spaeter.map((a) => `<li data-karte="${a.p.id}"><a href="#pflanze/${a.p.id}"><b>${h(k.pflanzenname(a.p))}</b><span>${k.TITEL[a.art]}: ${wann(a.faellig, a.art)}</span></a>${knopfFuer(a)}</li>`).join('')}</ul>` : ''}</div>`;
  },

  pflanzen() {
    const p = [...daten.pflanzen];
    if (geht) p.splice(geht.platz, 0, geht.p);
    return seite(`<h1>Deine Divas</h1>${p.length ? '' : '<p>Noch keine Pflanzen. Fotografiere deine erste, um Pflegetipps und Termine zu bekommen.</p>'}
      <ul class="gitter">${p.map((x) => `<li class="${x.id === neueId ? 'waechst' : ''} ${x === geht?.p ? 'sashay' : ''}"><a class="${ton(x)}" href="#pflanze/${x.id}"><span class="buehne">${bild(x)}</span><b>${h(k.pflanzenname(x))}</b><span>${h(x.deutsch)}, ${h(wo(x))}</span>${balken(x)}<small>${durstig(x) ? 'Thirsty' : `Gießen: ${wann(x.aufgaben.giessen.faellig)}`}</small></a></li>`).join('')}
      <li><a href="#neu" class="dazu">${ic('plus')}<span>Neue Diva</span></a></li></ul>`);
  },

  async pflanze(id) {
    const p = pflanzeVon(id);
    if (!p) return seite(`${kopf('Nicht gefunden', 'pflanzen')}<p>Diese Pflanze gibt es nicht mehr.</p>`);
    const foto = await lesen(`foto-${id}`);
    const profil = k.profil(p.art, p.gattung, p.familie), g = GRUPPEN[profil.gruppe];
    const tipp = (i, t, x) => `<li>${ic(i)}<b>${t}</b><span>${h(x)}</span></li>`;
    const gift = (t, x) => `<div><small>${t}</small>${h(x)}</div>`;
    return `<div class="gross ${foto ? 'mitfoto' : ''} ${ton(p)}"><a class="rund" href="#pflanzen" aria-label="Zurück zu den Pflanzen">${ic('zurueck')}</a>
      ${foto ? `<img class="foto ${durstig(p) ? 'blass' : ''}" src="${h(foto)}" alt="Foto von ${h(k.pflanzenname(p))}">` : pflanzenbild(profil.gruppe, id, durstig(p))}<h1>${h(k.pflanzenname(p))}</h1></div>
      <div class="inhalt"><p class="arten"><b>${h(p.deutsch)}</b>${p.art !== p.deutsch ? `<br><i>${h(p.art)}</i>` : ''}<br><span id="wo">${h(wo(p))}</span></p>
      <ul class="stand">${k.alleAufgaben([p]).map((a) => `<li><div><b>${k.TITEL[a.art]}</b><span class="${wannKlasse(a)}">${wann(a.faellig, a.art)}</span>${a.art === 'giessen' ? balken(p) : ''}</div>${knopfFuer(a)}</li>`).join('')}</ul>
      <h2>So mag sie es</h2><ul class="kacheln">${tipp('sonne', 'Licht', g.licht)}${tipp('tropfen', 'Wasser', g.wasser + (p.standort === 'draussen' ? ' Hat es gründlich geregnet, einfach abhaken.' : ''))}${tipp('essen', 'Dünger', g.duenger)}${tipp('thermo', 'Temperatur', g.temperatur)}${tipp('topf', 'Substrat', k.substrat(p))}</ul>
      <p class="tipp">${profil.herkunft}. Richtwerte, die Erde fühlen ist immer besser.</p>
      <h2>Giftigkeit</h2><div class="ruhig">${gift('Haustiere', k.GIFT[profil.tiere])}${gift('Kinder', k.GIFT[profil.kinder])}${profil.hinweis ? gift('Hinweis', profil.hinweis) : ''}<a href="tel:03019240">Giftnotruf anrufen: 030 19240</a></div>
      <p class="tipp">Richtwerte, nicht mit einer Giftdatenbank abgeglichen. Halte Pflanzen im Zweifel von Kindern und Tieren fern. Im Notfall sofort den Giftnotruf, 112 oder die Tierarztpraxis anrufen.</p>
      <h2>Bearbeiten</h2><div class="stapel">
        <label class="feldname">Spitzname<input id="spitzname" data-id="${id}" value="${h(p.spitzname)}" placeholder="${h(p.deutsch)}" maxlength="60"></label>
        ${ortsfelder(p)}${standortwahl(p.standort, id)}
        <button class="gefahr" data-tu="loeschen" data-id="${id}">Pflanze löschen</button></div>
      ${p.verlauf.length ? `<h2>Verlauf</h2><ul class="verlauf">${p.verlauf.slice(0, 10).map((v) => `<li><span>${k.TITEL[v.art]}</span><span>${datum(v.tag)}</span></li>`).join('')}</ul>` : ''}</div>`;
  },

  neu() {
    neu ??= { foto: null, treffer: null, fehler: '', sucht: false, hand: false, wahl: null, spitzname: '', ort: '', platz: '', standort: 'drinnen', gegossen: false };
    const foto = neu.foto ? `<img class="neufoto" src="${neu.foto}" alt="Foto deiner Pflanze">` : '';
    if (neu.sucht) return seite(`<div class="mitte"><h1>Moment, Honey</h1>${wachszweig}<p role="status">Pflanze wird erkannt …</p></div>`);
    if (neu.wahl) return seite(`${kopf('Fast fertig', 'neu-abbrechen')}${foto || `<div class="neubild ton-0">${pflanzenbild(gruppe(neu.wahl))}</div>`}
      <p><b>${h(neu.wahl.deutsch)}</b>${neu.wahl.art !== neu.wahl.deutsch ? `<br><i>${h(neu.wahl.art)}</i>` : ''}</p>
      <div class="stapel"><label class="feldname">Spitzname (optional)<input id="neu-spitzname" value="${h(neu.spitzname)}" maxlength="60"></label>
      ${ortsfelder(neu)}${standortwahl(neu.standort)}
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

  urlaub() {
    const u = reise(), t = heute();
    return seite(`${kopf('Urlaub', 'heute')}<p>${daten.urlaub ? 'Urlaub ist eingeschaltet. Während du weg bist, pausieren alle Termine.' : 'Wann bist du weg? Du siehst sofort, wer ohne dich durchhält.'}</p>
      <div class="paar"><label class="feldname">Abreise<input type="date" id="reise-von" value="${u.von}" min="${u.von < t ? u.von : t}" ${['weg', 'zurueck'].includes(phase()) ? 'disabled' : ''}></label><label class="feldname">Rückkehr<input type="date" id="reise-bis" value="${u.bis}" min="${t}"></label></div>
      <div id="reiseergebnis">${reiseergebnis()}</div>`);
  },

  async giessliste() {
    const u = reise(), p = reiseOk(u) ? plan(u) : [];
    if (!p.length) return seite(`${kopf('Gießliste', 'urlaub')}<p>Für diese Reise muss niemand gießen.</p>`);
    const jpegs = await seiten(daten.pflanzen, u, p);
    // Fertig vorbereitet, denn das iPhone öffnet „Teilen“ nur unmittelbar nach dem Tippen.
    gezeichnet?.adressen.forEach((a) => URL.revokeObjectURL(a));
    gezeichnet = { u, plan: p, adressen: jpegs.map((j) => URL.createObjectURL(j)),
      bilder: jpegs.map((j, i) => new File([j], `Giessliste-${i + 1}.jpg`, { type: 'image/jpeg' })), pdf: [new File([await alsPdf(jpegs)], 'Giessliste.pdf', { type: 'application/pdf' })] };
    return seite(`${kopf('Gießliste', 'urlaub')}<p>Für deine Urlaubshilfe: wann, wer und in welchem Zimmer.</p>
      <div class="stapel"><button class="haupt" data-tu="listeTeilen" data-form="bilder">Per WhatsApp schicken</button><button class="zweit" data-tu="listeTeilen" data-form="pdf">Als PDF teilen</button></div>
      <p class="tipp">Es öffnet sich „Teilen“. Für WhatsApp wählst du dort WhatsApp und die Person aus. Ändern sich deine Pflanzen oder Reisedaten, schick die Liste neu.</p>
      <div class="blaetter">${gezeichnet.adressen.map((a, i) => `<img src="${a}" width="1240" height="1754" alt="Gießliste, Seite ${i + 1} von ${jpegs.length}">`).join('')}</div>`);
  },

  einstellungen() {
    return seite(`${kopf('Einstellungen', 'heute')}
      <h2>Themes</h2><fieldset class="themen"><legend class="nurlaut">Theme auswählen</legend>${THEMEN.map((t) => `<label><input type="radio" name="thema" value="${t.id}" ${t.id === gueltig(daten.thema) ? 'checked' : ''}><span class="thema"><span class="probe" data-thema="${t.id}" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="wer"><b>${t.name}</b><small>${t.text}</small></span><span class="punkt">${ic('haken')}</span></span></label>`).join('')}</fieldset>
      <div id="strobokasten" class="ruhig" ${gueltig(daten.thema) === 'brat' ? '' : 'hidden'}><label class="kasten"><b>Stroboskop, wenn alle gegossen sind</b><input type="checkbox" id="strobo" ${daten.strobo ? 'checked' : ''} ${RUHE() ? 'disabled' : ''}></label>
        <p>${RUHE() ? 'Auf diesem iPhone ist „Bewegung reduzieren“ eingeschaltet. Das Stroboskop bleibt deshalb aus.' : 'Achtung: 3 Sekunden lang zehn Lichtblitze pro Sekunde. Das kann bei lichtempfindlichen Menschen Anfälle auslösen, auch beim ersten Mal. Tippen beendet es sofort.'}</p></div>
      <p class="tipp">Weitere Themes kommen später dazu.</p>
      <h2>Mitteilungen</h2><div class="stapel"><label class="feldname">Uhrzeit<input type="time" id="uhrzeit" value="${daten.uhrzeit}" required></label>
        ${daten.kurzbefehl ? '<button class="zweit" data-tu="abgleichen">Jetzt abgleichen</button>' : ''}<a class="zweit" href="#kurzbefehl">Mitteilungen ${daten.kurzbefehl ? 'noch einmal ' : ''}einrichten</a></div>
      <h2>Fotoerkennung</h2><label class="feldname">Schlüssel von Pl@ntNet<input id="schluessel" type="password" autocomplete="off" value="${h(schluessel)}"></label>
      <p class="tipp">${schluessel ? 'Gespeichert, nur auf diesem iPhone.' : 'Kostenlos: Konto bei <a href="https://my.plantnet.org" target="_blank" rel="noopener">my.plantnet.org</a> anlegen, „API key“ kopieren und hier einsetzen.'}</p>
      <h2>Sicherung</h2><p>Die Pflanzen liegen nur auf diesem iPhone. Wird die App vom Home-Bildschirm gelöscht, sind sie weg. Lege ab und zu eine Sicherung in „Dateien“ ab.</p>
      <div class="stapel"><button class="zweit" data-tu="sicherung">Sicherung erstellen</button><label class="fotoknopf"><input type="file" id="wiederherstellen" accept=".json,application/json"><span class="zweit">Sicherung einlesen</span></label></div>
      <p class="tipp">${daten.sicherung ? `Letzte Sicherung: ${datum(daten.sicherung)}.` : 'Noch keine Sicherung.'}</p>`);
  },

  kurzbefehl() {
    if (!KURZBEFEHL_BEREIT) return seite(`${kopf('Mitteilungen einrichten', 'heute')}<p>Der Kurzbefehl für Mitteilungen ist noch in Arbeit. Bis dahin zeigt dir „Heute“, was ansteht.</p>`);
    return seite(`${kopf('Mitteilungen einrichten', 'heute')}
      <p>Eine Web-App kann sich nicht selbst melden. Ein Kurzbefehl trägt deine Termine deshalb in Apples „Erinnerungen“ ein, und die melden sich dann.</p>
      <ol><li><a class="zweit" href="kurzbefehl/Plant-Daddy.shortcut" download>Kurzbefehl laden</a>Danach „Kurzbefehl hinzufügen“ wählen. Der Name muss „${NAME_KURZBEFEHL}“ bleiben.</li>
      <li>Komm hierher zurück und tippe auf „Fertig, jetzt testen“.</li><li>Fragt das iPhone nach Erlaubnis, wähle immer „Immer erlauben“.</li></ol>
      <button class="haupt" data-tu="eingerichtet">Fertig, jetzt testen</button>`);
  },

  start() {
    if (!installiert && !daten.ohneInstallation) return `${willkommen}<div class="inhalt frei">
      <h1>Plant Daddy auf deinen Home-Bildschirm</h1><p class="leise">So bleiben deine Pflanzen gespeichert, und die App öffnet sich wie jede andere.</p>
      <ol><li>Tippe in Safari auf das Teilen-Symbol. Je nach iOS steckt es hinter den drei Punkten.</li><li>Wähle „Zum Home-Bildschirm“ und dann „Hinzufügen“.</li><li>Öffne Plant Daddy ab jetzt über das neue Symbol.</li></ol>
      <button class="zweit" data-tu="ohne-installation">Nur kurz hier im Browser ansehen</button></div>`;
    return `${willkommen}<div class="inhalt frei">
      <h1>Deine Pflanzen, rechtzeitig versorgt</h1><p class="leise">Foto machen, Pflanze bestätigen, fertig. Um die Termine kümmert sich Plant Daddy.</p>
      <div class="stapel"><label class="feldname">Schlüssel von Pl@ntNet für die Fotoerkennung<input id="start-schluessel" type="password" autocomplete="off"></label>
      <small>Kostenlos: Konto bei <a href="https://my.plantnet.org" target="_blank" rel="noopener">my.plantnet.org</a> anlegen, „API key“ kopieren und hier einsetzen. Das geht auch später in den Einstellungen.</small>
      <button class="haupt" data-tu="loslegen">Let’s go, Diva!</button></div></div>`;
  },
};

const obenknoepfe = () => `<div class="rechts"><a href="#urlaub" class="rund ${daten.urlaub ? 'an' : ''}" aria-label="Urlaub${daten.urlaub ? ', eingeschaltet' : ''}">${ic('koffer')}</a><a href="#einstellungen" class="rund" aria-label="Einstellungen">${ic('rad')}</a></div>`;
/** Zimmer und genauer Ort darin. Gespeichert als „ort“ (Zimmer) und „platz“ (Ort), damit ältere Einträge gültig bleiben.
 * Schon benutzte Angaben werden vorgeschlagen, damit sie überall gleich heißen. */
const ortsfeld = (id, feld, titel, beispiel, p) => `<label class="feldname">${titel}<input id="${id}" data-id="${p.id || ''}" list="${id}liste" value="${h(p[feld])}" placeholder="${beispiel}" maxlength="60" autocomplete="off"></label><datalist id="${id}liste">${[...new Set(daten.pflanzen.map((x) => x[feld]).filter(Boolean))].sort().map((o) => `<option value="${h(o)}">`).join('')}</datalist>`;
const ortsfelder = (p) => `<div class="paar">${ortsfeld('zimmer', 'ort', 'Zimmer', 'Wohnzimmer', p)}${ortsfeld('platz', 'platz', 'Ort', 'Fensterbank', p)}</div>`;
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
  for (const b of inhalt.querySelectorAll('[data-breite]')) b.style.width = `${b.dataset.breite}%`;
  // Daddy bleibt beim Neuzeichnen derselbe, damit Gesicht und Blätter weich von einer Laune in die nächste wechseln.
  const held = inhalt.querySelector('.held');
  if (alt && held) {
    const laune = held.className;
    held.className = alt.className;
    held.querySelector('.daddy').replaceWith(alt.querySelector('.daddy'));
    held.getBoundingClientRect(); void getComputedStyle(held.querySelector('.b1')).transform;
    held.className = laune;
  }
  leiste.hidden = !daten.gestartet;
  document.body.classList.toggle('mitleiste', daten.gestartet);
  for (const a of leiste.children) {
    const hier = a.hash === `#${ziel}` || (a.hash === '#pflanzen' && ziel === 'pflanze');
    hier ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  }
  randfarbe();
  if (!gleich) { inhalt.classList.remove('rein'); void inhalt.offsetWidth; inhalt.classList.add('rein'); scrollTo(0, 0); letzteAdresse = location.hash; }
}
/** Färbt den Rand oben um die Uhr passend zur Seite. */
function randfarbe() {
  const held = inhalt.querySelector('.held'), laune = held && [...held.classList].find((c) => c.startsWith('l-')).slice(2);
  document.getElementById('randfarbe').content = getComputedStyle(document.documentElement).getPropertyValue(held ? `--held-${laune}` : '--grund').trim();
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
  sagen(pflanzen.length > 1 ? spruch(ALLE_GEGOSSEN, pflanzen.length) : spruch(art === 'giessen' ? GEGOSSEN : GEDUENGT, k.pflanzenname(pflanzen[0])), 'Ups, zurück', async () => { zurueck(); await sichern(); zeigen(); });
  const fertig = async () => {
    if (location.hash !== adresse) return;
    await zeigen();
    const t = heute();
    if (daten.strobo && gueltig(daten.thema) === 'brat' && art === 'giessen' && warDran && !k.dran(daten.pflanzen, t, 'giessen').length) return strobo();
    if (/^(#heute)?$/.test(adresse) && daten.gefeiert !== t && warDran && k.laune(daten.pflanzen, t) === 'froh') { daten.gefeiert = t; party(); await sichern(); }
  };
  clearTimeout(zeichenuhr);
  zeichenuhr = setTimeout(() => { inhalt.querySelectorAll('.durst .voll').forEach((b) => b.closest('li').classList.add('fort')); zeichenuhr = setTimeout(abgefangen(fertig), RUHE() ? 0 : 380); }, RUHE() ? 150 : 1200);
}

const tun = {
  erledigt({ id, art }, knopf) { return knopf.classList.contains('voll') ? undefined : abhaken([pflanzeVon(id)], art); },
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
    if (!reiseOk(u)) return;
    daten.urlaub = u; entwurf = null; await sichern();
    sagen('Urlaub ist eingeschaltet. Gönn dir, Honey!'); gehe('heute');
  },
  async urlaubAus() { delete daten.urlaub; entwurf = null; await sichern(); gehe('heute'); },
  async hilfeWar() { k.hilfeEintragen(daten.pflanzen, daten.urlaub.plan, heute()); await tun.urlaubAus(); sagen('Eingetragen. Danke an deine Hilfe!'); },
  async listeTeilen({ form }) {
    const g = gezeichnet;
    if (!await teilen(g[form])) return;
    g.u.plan = g.plan; if (daten.urlaub === g.u) await sichern();
  },
  hand() { neu.hand = true; zeigen().then(() => document.getElementById('name')?.focus()); },
  treffer({ nr }) { neu.wahl = neu.treffer[nr]; zeigen().then(() => scrollTo(0, 0)); },
  vorschlag({ art, deutsch }) { neu.wahl = { art, deutsch, gattung: '', familie: '' }; zeigen().then(() => scrollTo(0, 0)); },
  andere() { neu.wahl = null; zeigen(); },
  async anlegen(_, knopf) {
    knopf.disabled = true;
    const { wahl } = neu, id = [...crypto.getRandomValues(new Uint8Array(5))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const p = { id, art: wahl.art, deutsch: wahl.deutsch, gattung: wahl.gattung, familie: wahl.familie, spitzname: neu.spitzname.trim(), ort: neu.ort.trim(), platz: neu.platz.trim(), standort: neu.standort, vorschau: neu.vorschau || '' };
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
    await schreiben({ daten, [`foto-${id}`]: undefined });
    if (!RUHE()) { geht = { p, platz }; setTimeout(abgefangen(async () => { geht = null; if (location.hash === '#pflanzen') await zeigen(); }), 1400); }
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
  async eingerichtet() { daten.kurzbefehl = true; await sichern(); gehe('heute'); tun.abgleichen(); },
  async abgleichen() {
    daten.unterwegs = merkmal();
    wartetAufRueckkehr = true;
    await sichern(); zeigen();
    const text = k.sendetext(daten.pflanzen, daten.uhrzeit, new Date(), daten.urlaub);
    location.href = `shortcuts://run-shortcut?name=${encodeURIComponent(NAME_KURZBEFEHL)}&input=text&text=${encodeURIComponent(text || 'leer')}`;
  },
  async uebernehmen() {
    let text;
    try { text = await navigator.clipboard.readText(); } catch { return sagen('Bitte tippe nach „Haken übernehmen“ auf „Einsetzen“.'); }
    const haken = k.hakenLesen(text);
    if (!haken) return sagen('Der Kurzbefehl ist noch nicht durchgelaufen. Starte ihn noch einmal.');
    // Erst die Rückmeldung des Kurzbefehls beweist, dass die Erinnerungen wirklich geschrieben wurden.
    daten.gesendet = daten.unterwegs;
    const n = k.hakenAnwenden(daten.pflanzen, haken, heute());
    wartetAufRueckkehr = false;
    await sichern(); zeigen();
    sagen(n ? `${n === 1 ? 'Ein Haken' : `${n} Haken`} übernommen. Gleiche noch einmal ab, damit die neuen Termine eingetragen werden.` : 'Alles abgeglichen.');
  },
  async sicherung() {
    const fotos = {};
    for (const p of daten.pflanzen) fotos[p.id] = await lesen(`foto-${p.id}`);
    const datei = new File([JSON.stringify({ pflanzendaddy: 1, daten, fotos })], `Plant-Daddy-${heute()}.json`, { type: 'application/json' });
    if (!await teilen([datei])) return;
    daten.sicherung = heute(); await sichern(); zeigen();
  },
};

/** Öffnet „Teilen“, sonst lädt es die Dateien herunter. false = abgebrochen. */
async function teilen(files) {
  if (navigator.canShare?.({ files })) {
    try { await navigator.share({ files }); } catch (e) { if (e.name === 'AbortError') return false; throw e; }
  } else for (const f of files) {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  return true;
}

async function wiederherstellen(datei) {
  let s;
  try { s = JSON.parse(await datei.text()); } catch { /* unten gemeldet */ }
  const bildOk = (b) => !b || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b);
  const ok = s?.pflanzendaddy === 1 && Array.isArray(s.daten?.pflanzen) && s.daten.pflanzen.every((p) => /^[a-z0-9]+$/.test(p.id) && typeof p.art === 'string' && typeof p.deutsch === 'string'
    && p.aufgaben && Array.isArray(p.verlauf) && ['drinnen', 'draussen'].includes(p.standort) && bildOk(p.vorschau) && bildOk(s.fotos?.[p.id]));
  if (!ok) return sagen('Diese Datei ist keine Sicherung von Plant Daddy.');
  if (daten.pflanzen.length && !confirm(`Deine ${daten.pflanzen.length} Pflanzen hier durch die ${s.daten.pflanzen.length} aus der Sicherung ersetzen?`)) return;
  const weg = Object.fromEntries(daten.pflanzen.map((p) => [`foto-${p.id}`, undefined]));
  const fotos = Object.fromEntries(s.daten.pflanzen.filter((p) => s.fotos?.[p.id]).map((p) => [`foto-${p.id}`, s.fotos[p.id]]));
  daten = { ...daten, pflanzen: s.daten.pflanzen, uhrzeit: /^\d\d:\d\d$/.test(s.daten.uhrzeit) ? s.daten.uhrzeit : daten.uhrzeit, thema: gueltig(s.daten.thema), gesendet: '', urlaub: undefined };
  const r = s.daten.urlaub, tag = /^\d{4}-\d\d-\d\d$/;
  if (r && tag.test(r.von) && tag.test(r.bis) && reiseOk(r)) daten.urlaub = { von: r.von, bis: r.bis };
  themaAnwenden(daten.thema);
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
  if (id === 'neu-spitzname') neu.spitzname = value;
  if (id === 'zimmer' && !e.target.dataset.id) neu.ort = value;
  if (id === 'platz' && !e.target.dataset.id) neu.platz = value;
  if (id === 'name') { neu.text = value; document.getElementById('vorschlaege').innerHTML = vorschlaege(value); }
});
inhalt.addEventListener('change', abgefangen(async (e) => {
  const f = e.target;
  if (f.id === 'fotowahl' && f.files[0]) return fotoVerarbeiten(f.files[0]);
  if (f.id === 'wiederherstellen' && f.files[0]) { await wiederherstellen(f.files[0]); f.value = ''; return; }
  if (f.name === 'thema') { daten.thema = gueltig(f.value); themaAnwenden(daten.thema); randfarbe(); document.getElementById('strobokasten').hidden = daten.thema !== 'brat'; await sichern(); return; }
  if (f.id === 'strobo') { daten.strobo = f.checked; await sichern(); return; }
  if (f.id === 'gegossen') neu.gegossen = f.checked;
  if (f.id === 'uhrzeit' && f.value) { daten.uhrzeit = f.value; await sichern(); }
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
    const u = { von: document.getElementById('reise-von').value, bis: document.getElementById('reise-bis').value };
    if (!daten.urlaub) entwurf = u;
    else if (reiseOk(u)) { daten.urlaub = u; await sichern(); }
    else return sagen('Diese Daten passen nicht. Dein bisheriger Urlaub bleibt gespeichert.');
    document.getElementById('reiseergebnis').innerHTML = reiseergebnis();
    return;
  }
  if (f.name === 'standort') {
    if (!f.dataset.id) neu.standort = f.value;
    else { k.standortWechseln(pflanzeVon(f.dataset.id), f.value); await sichern(); zeigen(); }
  }
}));
addEventListener('hashchange', abgefangen(zeigen));
addEventListener('hashchange', stroboAus);
document.addEventListener('visibilitychange', stroboAus);
let gezeigterTag = heute();
document.addEventListener('visibilitychange', () => {
  // Über Nacht offen geblieben: „Heute“ neu berechnen. Offene Eingaben bleiben unberührt.
  if (!document.hidden && gezeigterTag !== heute()) { gezeigterTag = heute(); if (/^(#heute)?$/.test(location.hash)) zeigen(); }
});

try {
  daten = (await lesen('daten')) || { pflanzen: [], uhrzeit: '09:00', gesendet: '', kurzbefehl: false, gestartet: false };
  schluessel = (await lesen('schluessel')) || '';
  // iOS kann die App beenden, während der Kurzbefehl läuft: Die Rückfrage danach trotzdem zeigen.
  wartetAufRueckkehr = Boolean(daten.unterwegs) && daten.unterwegs !== daten.gesendet;
  themaAnwenden(daten.thema);
  await zeigen();
} catch (e) {
  inhalt.innerHTML = `<div class="inhalt frei"><h1>Speicher nicht lesbar</h1><p>Schließe die App und öffne sie noch einmal. Lösche sie nicht, deine Pflanzen sind noch gespeichert.</p><p><small>${h(e?.message)}</small></p></div>`;
}

// ---------- Updates ----------
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker;
  let warVersorgt = Boolean(sw.controller), neueFassung = false;
  const frei = () => !neu && !document.querySelector('dialog, .licht') && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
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
