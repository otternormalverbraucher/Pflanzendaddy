// Sprüche der App. Fehler, Sicherung und Pflegeanweisungen bleiben bewusst sachlich.
export const GEGOSSEN = [
  (n) => `Yaaas! ${n} ist hydrated`,
  (n) => `${n} sagt: Danke, Daddy`,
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
/** Überschrift und Nachsatz in Daddys Sprechblase. */
export const ALLES_ERLEDIGT = [
  ['Slay! Alle sind versorgt', 'Jetzt bist du dran, Queen.'],
  ['Zehn von zehn, Daddy', 'Alle sind versorgt.'],
  ['Niemand ist thirsty', 'Iconic.'],
  ['Alle Divas sind versorgt', 'Du kannst dich hinlegen, Honey.'],
];
const ZAHL = ['', 'Eine Diva ist', 'Zwei Divas sind', 'Drei Divas sind', 'Vier Divas sind', 'Fünf Divas sind'];
const divas = (n) => ZAHL[n] || `${n} Divas sind`;
/** Countdown fürs ganze Jahr, denn nach Weihnachten ist vor Weihnachten. */
export function bisHeiligabend(tag) {
  const [j, m, t] = tag.split('-').map(Number);
  if (m === 12 && (t === 25 || t === 26)) return 'Frohe Weihnachten, Honey.';
  const n = Math.round((Date.UTC(m === 12 && t > 24 ? j + 1 : j, 11, 24) - Date.UTC(j, m - 1, t)) / 864e5);
  return n === 0 ? 'Heute ist Heiligabend, Honey!' : n === 1 ? 'Morgen ist Heiligabend!' : `Nur noch ${n} Tage bis Heiligabend.`;
}
/** Eigene Nachsätze je Theme. Fehlt eines, gelten die normalen Sprüche. */
const SATZ = { noel: { froh: ['Sleigh! Alle sind versorgt', bisHeiligabend], bestimmt: 'Erst gießen, dann Geschenke.', nervoes: 'Daddy friert. Wo ist die Gießkanne?', panisch: 'Weihnachten ist in Gefahr!' }, brat: { froh: ['alle sind hydrated', 'ab in den club.'], bestimmt: 'kurz gießen, dann club.', nervoes: 'äh. wer hat die gießkanne?', panisch: 'musik aus! licht an!' } };
/** Theme „Dom-Top-Daddy“: Befehlston, aber nie ein Vorwurf. Und wer liefert, ist ein Good Boy. */
const LOB = [['Good Boy.', 'Alle versorgt. Genau so will ich das sehen.'], ['Brav.', 'Alle versorgt. Daddy ist zufrieden.'], ['So ist es recht.', 'Alle versorgt. Good Boy.']];
const DOM = {
  gegossen: [(n) => `Good Boy. ${n} ist versorgt`, (n) => `${n} hat getrunken. Brav`, (n) => `Sauber gemacht. ${n} ist zufrieden, Daddy auch`],
  alle: [(n) => `${n} auf einmal. Good Boy`, (n) => `Alle ${n} versorgt. So gefällt mir das`],
  geduengt: [(n) => `${n} hat gegessen. Good Boy`, (n) => `Gut gefüttert. ${n} wird stark`],
};
export const anrede = (thema) => (thema === 'domtop' ? 'Boy' : 'Honey');
export const sprueche = (thema) => (thema === 'domtop' ? DOM : { gegossen: GEGOSSEN, alle: ALLE_GEGOSSEN, geduengt: GEDUENGT });
function befehl(laune, durstig, hungrig, tag) {
  if (laune === 'froh') return tagesspruch(LOB, tag);
  const n = durstig || hungrig, zahl = ['', 'Eine', 'Zwei', 'Drei', 'Vier', 'Fünf'][n] || n;
  if (laune === 'panisch') return ['Antreten. Sofort.', `${zahl} ${n === 1 ? 'hat' : 'haben'} Durst. Hol die Gießkanne.`];
  if (laune === 'nervoes') return ['Ich warte.', `${zahl} ${n === 1 ? 'hat' : 'haben'} Durst. Beweg dich.`];
  return [durstig ? 'Gießen. Jetzt.' : 'Düngen. Jetzt.', `${zahl} ${n === 1 ? 'wartet' : 'warten'}. Daddy fragt nicht zweimal.`];
}
export function blase(laune, durstig, hungrig, tag, thema) {
  if (thema === 'domtop') return befehl(laune, durstig, hungrig, tag);
  const eigen = SATZ[thema]?.[laune];
  if (eigen) return laune === 'froh' ? [eigen[0], typeof eigen[1] === 'function' ? eigen[1](tag) : eigen[1]] : [blase(laune, durstig, hungrig, tag)[0], eigen];
  if (laune === 'froh') return tagesspruch(ALLES_ERLEDIGT, tag);
  if (laune === 'panisch') return [durstig === 1 ? 'Hilfe! Deine Diva ist thirsty' : 'Hilfe! Alle sind thirsty', 'Das ist keine Übung!'];
  if (laune === 'nervoes') return [`${divas(durstig)} thirsty`, 'Ähm, Honey? Wo ist die Gießkanne?'];
  return durstig ? [`${divas(durstig)} thirsty`, 'Das regeln wir. Sofort.'] : [`${divas(hungrig)} hungry`, 'Dinner is calling.'];
}

/** Daddy im Urlaub. zurueck = der Rückkehrtag ist da. */
export function urlaubsblase(zurueck, bis, thema) {
  if (thema === 'domtop') return zurueck ? ['Da bist du ja.', 'Schauen wir nach den Pflanzen.'] : ['Rührt euch.', `Bis ${bis} hat auch Daddy frei.`];
  if (thema === 'noel') return zurueck ? ['Zurück im Schnee', 'Schauen wir nach den Divas.'] : ['Daddy taut auf', `Bis ${bis} wird nur gechillt.`];
  if (zurueck) return thema === 'brat' ? ['zurück aus dem club', 'wer lebt noch?'] : ['Welcome back, Honey!', 'Schauen wir nach den Divas.'];
  return thema === 'brat' ? ['daddy ist offline', `bis ${bis}.`] : ['Daddy macht Urlaub', `Bis ${bis} wird nur gechillt.`];
}

let letzter;
/** Zufällig, aber nie zweimal derselbe Spruch hintereinander. */
export function spruch(liste, name) {
  const auswahl = liste.filter((s) => s !== letzter);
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
const HUELLENTEXTE = {
  durst: '{name} ist thirsty', hunger: '{name} ist hungry', beides: '{name} ist thirsty und hungry',
  vieleDurst: '{n} Divas sind thirsty', vieleHunger: '{n} Divas sind hungry', viele: '{n} Divas brauchen dich', nurDuengen: 'nur düngen',
  vorabend: 'Morgen braucht dich {name}', vorabendViele: 'Morgen brauchen dich {n} Divas',
  kanne: 'Nur kurz die Gießkanne füllen. Mehr nicht', duenger: 'Nur kurz den Dünger rausstellen. Mehr nicht', nurEine: 'Es ist nur eine', eine: 'Fang mit {name} an', timer: 'Timer auf 5 Minuten. Was du schaffst, zählt', letzte: 'Letzte Runde für heute',
  fertig: '{name} ist versorgt. Slay!', fertigViele: 'Alle {n} sind versorgt. Slay!', feucht: '{name} meldet sich {wann} wieder', spaeter: '{name} meldet sich {wann} wieder', spaeterViele: 'Ich melde mich {wann} wieder',
  auffrischen: 'Schau mal wieder rein', auffrischenText: 'Öffne Plant Daddy einmal, dann kann ich genauer weiterplanen.',
  kBeides: 'Beides erledigt', kAlles: 'Alles erledigt', kAlleGegossen: 'Alle gegossen', kAlleGeduengt: 'Alle gedüngt', kSpaeter: 'In 3 Std.', kMorgen: 'Morgen früh', kEinzeln: 'Einzeln zeigen', kZurueck: 'Rückgängig',
};
const DOMTEXTE = {
  durst: '{name} hat Durst. Kümmer dich', hunger: '{name} hat Hunger. Kümmer dich', beides: '{name} hat Durst und Hunger. Kümmer dich',
  vieleDurst: '{n} Pflanzen haben Durst. Kümmer dich', vieleHunger: '{n} Pflanzen haben Hunger. Kümmer dich', viele: '{n} Pflanzen warten. Kümmer dich',
  vorabend: 'Morgen ist {name} dran. Sei bereit', vorabendViele: 'Morgen sind {n} Pflanzen dran. Sei bereit',
  kanne: 'Gießkanne füllen. Nur das. Los', duenger: 'Dünger rausstellen. Nur das. Los', nurEine: 'Es ist nur eine. Das schaffst du', eine: 'Fang mit {name} an. Los', timer: 'Timer auf 5 Minuten. Los', letzte: 'Letzte Runde. Danach hast du frei',
  fertig: '{name} ist versorgt. Good Boy', fertigViele: 'Alle {n} versorgt. Good Boy', feucht: '{name} darf warten. Ich melde mich {wann}', spaeter: '{name} darf warten. Ich melde mich {wann}', spaeterViele: 'Ich melde mich {wann}. Sei bereit',
  auffrischen: 'Zeig dich mal wieder',
};
export const huellentexte = (thema) => (thema === 'domtop' ? { ...HUELLENTEXTE, ...DOMTEXTE } : HUELLENTEXTE);
