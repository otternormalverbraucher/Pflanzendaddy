// „Frag Daddy“: der KI-Dienst hinter dem Chat. Wer den Anbieter wechselt, ändert nur diese Datei und connect-src in index.html.
import * as k from './kern.js';
import { GRUPPEN } from './arten.js';
import { mengentext, wo } from './liste.js';

export const DIENST = { name: 'Groq', land: 'in den USA', adresse: 'https://api.groq.com/openai/v1', konto: 'https://console.groq.com/keys', daten: 'https://console.groq.com/settings/data-controls', modell: 'qwen/qwen3.8-27b' };
/** So viele frühere Nachrichten gehen mit. Kostenlos sind 8.000 Wortteile pro Minute, ein Foto zählt etwa 2.000. */
const RUECKBLICK = 6;
const tagtext = (t) => new Date(`${t}T12:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

/** Was Daddy über eine Pflanze weiß. */
export function steckbrief(p, heute) {
  const a = p.pflege || {}, g = GRUPPEN[k.profil(p.art, p.gattung, p.familie).gruppe], z = [];
  z.push(`Name: ${k.pflanzenname(p)}`, `Art: ${p.deutsch} (${p.art})`, `Platz: ${wo(p)}`);
  for (const [was, { name, wahl }] of Object.entries(k.PFLEGE)) if (wahl[a[was]]) z.push(`${name}: ${wahl[a[was]][0]}`);
  for (const [was, [name]] of Object.entries(k.SCHALTER)) if (a[was]) z.push(name);
  z.push(`Empfohlenes Substrat: ${k.substrat(p)}`, `Lichtbedarf: ${g.licht}`, `Gießmenge laut App: ${mengentext(k.giessmenge(p, heute))}`, `Gießabstand laut App: zurzeit etwa ${k.takt(p, heute).tage} Tage`);
  for (const art of k.ARTEN) if (p.aufgaben[art]) z.push(`Nächstes Mal ${k.VERB[art]}: ${tagtext(p.aufgaben[art].faellig)}`);
  const v = (p.verlauf || []).slice(0, 6); if (v.length) z.push(`Zuletzt: ${v.map((x) => `${tagtext(x.tag)} ${x.art === 'giessen' ? 'gegossen' : 'gedüngt'}`).join(', ')}`);
  return z.join('\n');
}
const uebersicht = (pflanzen, heute) => pflanzen.slice(0, 30).map((p) => `- ${k.pflanzenname(p)}: ${p.deutsch}, ${wo(p)}, ${p.aufgaben.giessen.faellig <= heute ? 'heute gießen' : `gießen am ${tagtext(p.aufgaben.giessen.faellig)}`}`).join('\n');

const TON = { domtop: 'Du klingst streng und knapp, mit klaren Ansagen, aber nie abwertend.', puppy: 'Du klingst verspielt, ab und zu ein „Wuff“.', pride: 'Du klingst fröhlich, stolz und herzlich.', noel: 'Du klingst festlich und ein bisschen glamourös.', brat: 'Du klingst cool und lakonisch.' };
export function anweisung({ pflanze, pflanzen, heute, anrede, thema }) {
  return `Du bist „Daddy“, die Figur der Pflanzen-App Plant Daddy. Es gibt nur einen Daddy, und das bist du: Nenne die Person nie so. Die Pflanzen nennst du gern Divas. Du beantwortest Fragen zu Zimmer-, Balkon- und Gartenpflanzen.
Stil: Deutsch, per Du, locker, queer und warm. Sprich die Person höchstens einmal mit „${anrede}“ an. ${TON[thema] || ''} Der Inhalt bleibt sachlich richtig, nichts Anzügliches.
Regeln:
- Höchstens 90 Wörter. Erst die Antwort, dann höchstens vier kurze Schritte als nummerierte Liste.
- Kein Markdown außer Listen, keine Überschriften, keine Gedankenstriche, höchstens ein Emoji.
- Nenne die wahrscheinlichste Ursache. Bist du unsicher, sag es und nenne, woran man es erkennt. Erfinde nichts, auch keine Quellen.
- Halte dich bei Menge und Abstand an die Angaben der App, außer die Beschwerden sprechen klar dagegen.
- Du kannst in der App nichts ändern: keine Termine, keine Mengen. Behaupte das nie.
- Hat ein Mensch oder Tier etwas Giftiges gegessen: sofort Giftnotruf oder Tierarzt.
- Geht es nicht um Pflanzen, lenke freundlich zurück.
Heute ist ${tagtext(heute)}.
${pflanze ? `Es geht um diese Pflanze:\n${steckbrief(pflanze, heute)}` : pflanzen.length ? `Diese Pflanzen gibt es:\n${uebersicht(pflanzen, heute)}` : 'Bisher ist keine Pflanze eingetragen.'}`;
}

/** Nur das neueste Foto geht mit, das spart vom kostenlosen Kontingent. foto: volle Größe der aktuellen Frage. */
export function nachrichten(system, liste, foto) {
  const l = liste.slice(-RUECKBLICK - 1), neuestes = l.findLastIndex((n) => n.foto);
  while (l.length && l[0].von !== 'ich') l.shift();
  const start = liste.slice(-RUECKBLICK - 1).length - l.length;
  return [{ role: 'system', content: system }, ...l.map((n, i) => {
    if (n.von !== 'ich') return { role: 'assistant', content: n.text };
    if (!n.foto) return { role: 'user', content: n.text };
    if (i + start !== neuestes) return { role: 'user', content: `${n.text}\n(Mit einem früheren Foto)` };
    return { role: 'user', content: [{ type: 'text', text: n.text }, { type: 'image_url', image_url: { url: (i === l.length - 1 && foto) || n.foto } }] };
  })];
}

const FEHLER = {
  401: 'Groq lehnt den Schlüssel ab. Prüfe ihn unter „Mehr“.', 403: 'Groq erlaubt den Zugang gerade nicht. Schau in dein Konto bei Groq.',
  413: 'Das war zu viel auf einmal. Beginne einen neuen Chat oder nimm ein kleineres Foto.', tag: 'Das kostenlose Kontingent für heute ist aufgebraucht. Morgen geht es weiter.',
  429: 'Das ging zu schnell für das kostenlose Kontingent. Versuche es in einer Minute noch einmal.', netz: 'Keine Verbindung zu Groq. Prüfe dein Internet und versuche es noch einmal.', sonst: 'Groq ist gerade nicht erreichbar. Versuche es später noch einmal.',
};
async function rufen(schluessel, pfad, inhalt) {
  let r;
  try {
    r = await fetch(DIENST.adresse + pfad, { method: inhalt ? 'POST' : 'GET', headers: { authorization: `Bearer ${schluessel}`, ...(inhalt ? { 'content-type': 'application/json' } : {}) }, body: inhalt && JSON.stringify(inhalt), signal: AbortSignal.timeout(45000), referrerPolicy: 'no-referrer' });
  } catch { throw new Error(FEHLER.netz); }
  const antwort = await r.json().catch(() => ({}));
  if (r.ok) return antwort;
  const { code = '', message = '' } = antwort.error || {};
  const e = new Error(r.status === 429 && /per day|\((RPD|TPD)\)/i.test(message) ? FEHLER.tag : FEHLER[r.status] || FEHLER.sonst);
  e.modellWeg = r.status === 404 || /model_(not_found|decommissioned)/.test(code);
  throw e;
}
/** Wirft, wenn der Schlüssel nicht funktioniert. */
export async function pruefen(schluessel) { await rufen(schluessel, '/models'); }

/** Aus der Antwort wird schlichter Text: ohne Denkprotokoll, Sternchen, Überschriften und Gedankenstriche. */
export const sauber = (t) => String(t || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/\*\*|__|`/g, '').replace(/^#+\s*/gm, '').replace(/(\d)\s*[–—]\s*(?=\d)/g, '$1 bis ').replace(/\s+[–—]\s+/g, ', ').replace(/\n{3,}/g, '\n\n').trim();

export async function fragen(schluessel, messages) {
  const inhalt = { model: DIENST.modell, messages, max_completion_tokens: 700, temperature: 0.4, reasoning_effort: 'none' };
  let r;
  try { r = await rufen(schluessel, '/chat/completions', inhalt); } catch (e) {
    if (!e.modellWeg) throw e;
    // Groq tauscht Modelle alle paar Monate aus. Dann übernimmt der Nachfolger aus derselben Reihe, bis hier ein neues eingetragen ist.
    const { data = [] } = await rufen(schluessel, '/models'), neu = data.map((m) => m.id).filter((id) => /^qwen\//.test(id) && id !== DIENST.modell).sort().at(-1);
    if (!neu) throw new Error('Das KI-Modell gibt es bei Groq nicht mehr. Plant Daddy braucht dafür eine neue Fassung.');
    const { reasoning_effort: _, ...ohne } = inhalt;
    r = await rufen(schluessel, '/chat/completions', { ...ohne, model: neu });
  }
  const text = sauber(r.choices?.[0]?.message?.content);
  if (!text) throw new Error('Da kam leider keine Antwort. Stell die Frage noch einmal.');
  return text;
}

/** Absätze und Listen als HTML. h maskiert den Text. */
export function alsHtml(text, h) {
  let aus = '', art = '';
  const zu = () => { if (art) aus += `</${art}>`; art = ''; };
  for (const zeile of text.split('\n').map((z) => z.trim())) {
    const m = zeile.match(/^(?:(\d+)[.)]|[-*•])\s+(.+)$/), neu = m && (m[1] ? 'ol' : 'ul');
    if (!zeile) continue;
    if (!m) { zu(); aus += `<p>${h(zeile)}</p>`; continue; }
    if (neu !== art) { zu(); aus += `<${neu}>`; art = neu; }
    aus += `<li>${h(m[2])}</li>`;
  }
  zu(); return aus;
}
