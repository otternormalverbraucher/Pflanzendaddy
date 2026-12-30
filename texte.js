// Sprüche der App. Fehler, Sicherung und Pflegeanweisungen bleiben bewusst sachlich.
/** Es gibt nur einen Daddy: die Figur. Die Pflanzen sind immer Divas. So heißt du. du: Anrede, lob und kurz: Theme „Dom-Top-Daddy“. */
export const ANREDEN = [
  { id: 'king', name: 'King', text: 'männlich', du: 'King', lob: 'Good Boy', kurz: 'Boy' },
  { id: 'queen', name: 'Queen', text: 'weiblich', du: 'Queen', lob: 'Good Girl', kurz: 'Girl' },
  { id: 'icon', name: 'Icon', text: 'nonbinär', du: 'Icon', lob: 'Good Babe', kurz: 'Babe' },
  { id: 'name', name: 'Name', text: 'deiner' },
];
const HONEY = { id: '', du: 'Honey', lob: 'Good Job', kurz: 'Honey' }; // noch nichts gewählt oder kein Name eingetragen
/** Bis Dezember 2026 hießen King und Queen noch Daddy und Diva, auch in alten Sicherungen. */
export const anredeGueltig = (id) => { const neu = { daddy: 'king', diva: 'queen' }[id] || id; return ANREDEN.some((a) => a.id === neu) ? neu : ''; };
/** Der Name landet in Seiten, Mitteilungen und im Kurzbefehl, deshalb ohne Sonderzeichen, die dort etwas bedeuten. */
export const rufnameSauber = (n) => String(n || '').replace(/'/g, '’').replace(/[<>&"`|{}$\\\r\n]/g, '').trim().slice(0, 20);
let wer = HONEY;
export function ansprache(id, name) {
  const n = rufnameSauber(name), a = anredeGueltig(id);
  wer = a === 'name' ? (n ? { id: a, du: n, lob: `Good Job, ${n}`, kurz: n } : { ...HONEY, id: a }) : ANREDEN.find((x) => x.id === a) || HONEY;
}
let freund = 'Sam';
/** Name der Person zur Flagge, nur im Theme „Pride Daddy“. */
export const freundIst = (name) => { freund = name; };
export const lob = (thema) => (thema === 'pride' ? 'Proud!' : thema === 'puppy' ? 'Good Pup' : wer.lob);
export const probetext = (thema) => `Hi ${anrede(thema)}, es klappt`;
export const losgehts = () => (wer.id === 'name' ? 'Let’s go!' : `Let’s go, ${wer.du}!`);
export const hallo = (thema) => `Hey, ${anrede(thema)}!`;
export const GEGOSSEN = [
  (n) => `Yaaas! ${n} ist hydrated`,
  (n) => `${n} sagt: Danke, ${wer.du}`,
  (n) => `Werk! ${n} hatte ihren Drink`,
  (n) => `Hydration check: ${n} serviert wieder`,
];
export const ALLE_GEGOSSEN = [
  (n) => `Yaaas! ${n} Divas auf einmal hydrated`,
  (n) => `Eine Runde für alle: ${n} Divas versorgt`,
];
export const GEDUENGT = [
  (n) => `${n} ist bereit für ihren Glow-up`,
  (n) => `Dinner is served, ${n}`,
  (n) => `${n} hat gegessen, und zwar alles`,
  (n) => `Extra Nährstoffe, extra Drama: ${n}`,
];
/** Überschrift und Nachsatz in Daddys Sprechblase. Er spricht als „ich“, nur bei Dom-Top-Daddy auch als „Daddy“. */
export const allesErledigt = () => [
  ['Slay! Alle sind versorgt', `Jetzt bist du dran, ${wer.du}.`],
  [`Zehn von zehn, ${wer.du}`, 'Alle sind versorgt.'],
  ['Niemand ist thirsty', 'Iconic.'],
  [`Alle Divas sind versorgt`, `Du kannst dich hinlegen, ${wer.du}.`],
];
const divas = (n) => (n === 1 ? `Eine Diva ist` : `${['', '', 'Zwei', 'Drei', 'Vier', 'Fünf'][n] || n} Divas sind`);
/** Countdown fürs ganze Jahr, denn nach Weihnachten ist vor Weihnachten. */
export function bisHeiligabend(tag) {
  const [j, m, t] = tag.split('-').map(Number);
  if (m === 12 && (t === 25 || t === 26)) return `Frohe Weihnachten, ${wer.du}.`;
  const n = Math.round((Date.UTC(m === 12 && t > 24 ? j + 1 : j, 11, 24) - Date.UTC(j, m - 1, t)) / 864e5);
  return n === 0 ? `Heute ist Heiligabend, ${wer.du}!` : n === 1 ? 'Morgen ist Heiligabend!' : `Nur noch ${n} Tage bis Heiligabend.`;
}
/** Eigene Nachsätze je Theme. Fehlt eines, gelten die normalen Sprüche. */
const SATZ = { noel: { froh: ['Sleigh! Alle sind versorgt', bisHeiligabend], bestimmt: 'Erst gießen, dann Geschenke.', nervoes: 'Ich friere. Wo ist die Gießkanne?', panisch: 'Weihnachten ist in Gefahr!' }, brat: { froh: ['alle sind hydrated', 'ab in den club.'], bestimmt: 'kurz gießen, dann club.', nervoes: 'äh. wer hat die gießkanne?', panisch: 'musik aus! licht an!' } };
/** Theme „Dom-Top-Daddy“: Befehlston, aber nie ein Vorwurf. Und wer liefert, wird gelobt. */
const domlob = () => [[`${wer.lob}.`, 'Alle versorgt. Genau so will ich das sehen.'], ['Brav.', 'Alle versorgt. Daddy ist zufrieden.'], ['So ist es recht.', `Alle versorgt. ${wer.lob}.`]];
const DOM = {
  gegossen: [(n) => `${wer.lob}. ${n} ist versorgt`, (n) => `${n} hat getrunken. Brav`, (n) => `Sauber gemacht. ${n} ist zufrieden, Daddy auch`],
  alle: [(n) => `${n} auf einmal. ${wer.lob}`, (n) => `Alle ${n} versorgt. So gefällt mir das`],
  geduengt: [(n) => `${n} hat gegessen. ${wer.lob}`, (n) => `Gut gefüttert. ${n} wird stark`],
};
/** Theme „Puppy Modus“: Daddy und du seid ein Rudel. */
const PUPPY = {
  gegossen: [(n) => `${n} ist versorgt. Fein gemacht!`, (n) => `Wuff! ${n} hatte ihren Drink`],
  alle: [(n) => `Wuff! ${n} Divas versorgt. Fein gemacht!`],
  geduengt: [(n) => `Leckerli für ${n}`],
};
function wuff(laune, durstig, hungrig) {
  if (laune === 'froh') return ['Good Pup!', 'Alle sind versorgt. Zeit zum Spielen.'];
  if (laune === 'panisch') return ['Wuff! Wuff! Wuff!', durstig === 1 ? `Deine Diva ist thirsty!` : 'Alle sind thirsty!'];
  if (laune === 'nervoes') return ['*schnüffel*', 'Hier riecht es nach trockener Erde.'];
  return durstig ? [`Wuff! ${divas(durstig)} thirsty`, 'Los, wir holen die Gießkanne!'] : [`Wuff! ${divas(hungrig)} hungry`, 'Zeit für ein Leckerli.'];
}
/** Theme „Pride Daddy“ */
const PRIDE = {
  gegossen: [(n) => `${n} strahlt in allen Farben`, (n) => `${freund} jubelt: ${n} ist hydrated`, (n) => `Love is love, und ${n} liebt Wasser`],
  alle: [(n) => `${n} Divas versorgt. ${freund} schwenkt die Flagge!`],
  geduengt: [(n) => `Glow-up mit Glitzer: ${n}`, (n) => `${n} ist satt und sehr proud`],
};
function parade(laune, durstig, hungrig, tag) {
  if (laune === 'froh') return tagesspruch([['Alle versorgt, alle proud', `${freund} schwenkt schon die Flagge.`], ['Volle Pracht!', `Ab zur Parade, ${wer.du}.`], ['So geht Liebe', `${freund} und ich sind stolz auf dich.`]], tag);
  if (laune === 'panisch') return ['Parade, stopp!', durstig === 1 ? 'Eine Diva ist thirsty!' : 'Alle sind thirsty!'];
  if (laune === 'nervoes') return [`${divas(durstig)} thirsty`, `${freund} sucht schon die Kanne.`];
  return durstig ? [`${divas(durstig)} thirsty`, 'Erst gießen, dann Parade.'] : [`${divas(hungrig)} hungry`, 'Erst Dinner, dann Parade.'];
}
export const anrede = (thema) => (thema === 'domtop' ? wer.kurz : wer.du);
export const sprueche = (thema) => (thema === 'domtop' ? DOM : thema === 'puppy' ? PUPPY : thema === 'pride' ? PRIDE : { gegossen: GEGOSSEN, alle: ALLE_GEGOSSEN, geduengt: GEDUENGT });
function befehl(laune, durstig, hungrig, tag) {
  if (laune === 'froh') return tagesspruch(domlob(), tag);
  const n = durstig || hungrig, zahl = ['', 'Eine', 'Zwei', 'Drei', 'Vier', 'Fünf'][n] || n;
  if (laune === 'panisch') return ['Antreten. Sofort.', `${zahl} ${n === 1 ? 'hat' : 'haben'} Durst. Hol die Gießkanne.`];
  if (laune === 'nervoes') return ['Ich warte.', `${zahl} ${n === 1 ? 'hat' : 'haben'} Durst. Beweg dich.`];
  return [durstig ? 'Gießen. Jetzt.' : 'Düngen. Jetzt.', `${zahl} ${n === 1 ? 'wartet' : 'warten'}. Daddy fragt nicht zweimal.`];
}
export function blase(laune, durstig, hungrig, tag, thema) {
  if (thema === 'domtop') return befehl(laune, durstig, hungrig, tag);
  if (thema === 'puppy') return wuff(laune, durstig, hungrig);
  if (thema === 'pride') return parade(laune, durstig, hungrig, tag);
  const eigen = SATZ[thema]?.[laune];
  if (eigen) return laune === 'froh' ? [eigen[0], typeof eigen[1] === 'function' ? eigen[1](tag) : eigen[1]] : [blase(laune, durstig, hungrig, tag)[0], eigen];
  if (laune === 'froh') return tagesspruch(allesErledigt(), tag);
  if (laune === 'panisch') return [durstig === 1 ? `Hilfe! Deine Diva ist thirsty` : 'Hilfe! Alle sind thirsty', 'Das ist keine Übung!'];
  if (laune === 'nervoes') return [`${divas(durstig)} thirsty`, `Ähm, ${wer.du}? Wo ist die Gießkanne?`];
  return durstig ? [`${divas(durstig)} thirsty`, 'Das regeln wir. Sofort.'] : [`${divas(hungrig)} hungry`, 'Dinner is calling.'];
}

/** Daddy im Urlaub. zurueck = der Rückkehrtag ist da. */
export function urlaubsblase(zurueck, bis, thema) {
  if (thema === 'domtop') return zurueck ? ['Da bist du ja.', 'Schauen wir nach den Pflanzen.'] : ['Rührt euch.', `Bis ${bis} hat auch Daddy frei.`];
  if (thema === 'puppy') return zurueck ? ['Wuff! Da bist du ja', `Schauen wir nach den Divas.`] : ['Pfoten hoch', `Bis ${bis} wird nur gechillt.`];
  if (thema === 'noel') return zurueck ? ['Zurück im Schnee', `Schauen wir nach den Divas.`] : ['Ich taue auf', `Bis ${bis} wird nur gechillt.`];
  if (zurueck) return thema === 'brat' ? ['zurück aus dem club', 'wer lebt noch?'] : [`Welcome back, ${wer.du}!`, `Schauen wir nach den Divas.`];
  return thema === 'brat' ? ['ich bin offline', `bis ${bis}.`] : ['Ich mache Urlaub', `Bis ${bis} wird nur gechillt.`];
}

let letzter;
/** Zufällig, aber nie zweimal derselbe Spruch hintereinander. */
export function spruch(liste, name) {
  const auswahl = liste.length > 1 ? liste.filter((s) => s !== letzter) : liste;
  letzter = auswahl[Math.floor(Math.random() * auswahl.length)];
  return letzter(name);
}
/** Wechselt täglich, damit der Text beim Neuzeichnen nicht springt. */
export const tagesspruch = (liste, tag) => liste[Math.floor(Date.parse(tag) / 864e5) % liste.length];

/** Text einer Mitteilung. Beim Nachhaken immer nur ein kleiner nächster Schritt, nie ein Vorwurf. */
export function mitteilungstext({ art, giessen, duengen }, name, zimmer, thema) {
  const g = giessen.length, d = duengen.length, n = g + d, eine = giessen[0] || duengen[0], wo = zimmer(eine);
  if (thema === 'domtop') {
    const hat = (l, was) => (l.length === 1 ? `${name(l[0])} hat ${was}` : `${l.length} Pflanzen haben ${was}`), t = huellentexte(thema);
    if (art === 'haupt') return `${[g && hat(giessen, 'Durst'), d && hat(duengen, 'Hunger')].filter(Boolean).join(', ')}. Kümmer dich`;
    const vorlage = art === 'vorabend' ? (n === 1 ? t.vorabend : t.vorabendViele) : art === 'kanne' ? (g ? t.kanne : t.duenger) : art === 'eine' ? t.eine : art === 'timer' ? t.timer : t.letzte;
    return vorlage.replace('{name}', name(eine)).replace('{n}', n);
  }
  const teil = (l, wort) => (l.length === 1 ? `${name(l[0])} ist ${wort}` : `${l.length} Divas sind ${wort}`);
  if (art === 'haupt') return [g && teil(giessen, 'thirsty'), d && teil(duengen, 'hungry')].filter(Boolean).join(', ');
  if (art === 'vorabend') return `Morgen ${n === 1 ? `braucht dich ${name(eine)}` : `brauchen dich ${n} Divas`}`;
  if (art === 'kanne') return g ? 'Nur kurz die Gießkanne füllen. Mehr nicht' : 'Nur kurz den Dünger rausstellen. Mehr nicht';
  if (art === 'eine') return `${n === 1 ? 'Es ist nur eine' : 'Fang mit einer an'}: ${name(eine)}${wo ? ` (${wo})` : ''}`;
  if (art === 'timer') return 'Timer auf 5 Minuten. Was du schaffst, zählt';
  return n === 1 ? `Letzte Runde: nur noch ${name(eine)}` : `Letzte Runde für ${n} Divas. Danach ist Ruhe`;
}

/** Vorlagen für die Android-Mitteilungen. {name} und {n} setzt Plan.java ein, deshalb gelten neue Texte ohne neue APK. k… sind Knöpfe, Android zeigt höchstens drei. */
const standardtexte = () => ({
  durst: '{name} ist thirsty', hunger: '{name} ist hungry', beides: '{name} ist thirsty und hungry',
  vieleDurst: `{n} Divas sind thirsty`, vieleHunger: `{n} Divas sind hungry`, viele: `{n} Divas brauchen dich`, nurDuengen: 'nur düngen',
  vorabend: 'Morgen braucht dich {name}', vorabendViele: `Morgen brauchen dich {n} Divas`,
  kanne: 'Nur kurz die Gießkanne füllen. Mehr nicht', duenger: 'Nur kurz den Dünger rausstellen. Mehr nicht', nurEine: 'Es ist nur eine', eine: 'Fang mit {name} an', timer: 'Timer auf 5 Minuten. Was du schaffst, zählt', letzte: 'Letzte Runde für heute',
  fertig: '{name} ist versorgt. Slay!', fertigViele: 'Alle {n} sind versorgt. Slay!', feucht: '{name} meldet sich {wann} wieder', spaeter: '{name} meldet sich {wann} wieder', spaeterViele: 'Ich melde mich {wann} wieder',
  auffrischen: 'Schau mal wieder rein', auffrischenText: 'Öffne Plant Daddy einmal, dann kann ich genauer weiterplanen.',
  kBeides: 'Beides erledigt', kAlles: 'Alles erledigt', kAlleGegossen: 'Alle gegossen', kAlleGeduengt: 'Alle gedüngt', kSpaeter: 'In 3 Std.', kMorgen: 'Morgen früh', kEinzeln: 'Einzeln zeigen', kZurueck: 'Rückgängig',
  probe: probetext(), probeText: 'So melden sich ab jetzt deine Pflanzen.',
});
const domtexte = () => ({
  durst: '{name} hat Durst. Kümmer dich', hunger: '{name} hat Hunger. Kümmer dich', beides: '{name} hat Durst und Hunger. Kümmer dich',
  vieleDurst: '{n} Pflanzen haben Durst. Kümmer dich', vieleHunger: '{n} Pflanzen haben Hunger. Kümmer dich', viele: '{n} Pflanzen warten. Kümmer dich',
  vorabend: 'Morgen ist {name} dran. Sei bereit', vorabendViele: 'Morgen sind {n} Pflanzen dran. Sei bereit',
  kanne: 'Gießkanne füllen. Nur das. Los', duenger: 'Dünger rausstellen. Nur das. Los', nurEine: 'Es ist nur eine. Das schaffst du', eine: 'Fang mit {name} an. Los', timer: 'Timer auf 5 Minuten. Los', letzte: 'Letzte Runde. Danach hast du frei',
  fertig: `{name} ist versorgt. ${wer.lob}`, fertigViele: `Alle {n} versorgt. ${wer.lob}`, feucht: '{name} darf warten. Ich melde mich {wann}', spaeter: '{name} darf warten. Ich melde mich {wann}', spaeterViele: 'Ich melde mich {wann}. Sei bereit',
  auffrischen: 'Zeig dich mal wieder', probe: probetext('domtop'),
});
export const huellentexte = (thema) => (thema === 'domtop' ? { ...standardtexte(), ...domtexte() } : standardtexte());
