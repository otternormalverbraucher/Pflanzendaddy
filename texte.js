// Sprüche der App. Giftigkeit, Fehler, Sicherung und Pflegeanweisungen bleiben bewusst sachlich.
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
/** Eigene Nachsätze je Theme. Fehlt eines, gelten die normalen Sprüche. */
const SATZ = { brat: { froh: ['alle sind hydrated', 'ab in den club.'], bestimmt: 'kurz gießen, dann club.', nervoes: 'äh. wer hat die gießkanne?', panisch: 'musik aus! licht an!' } };
export function blase(laune, durstig, hungrig, tag, thema) {
  const eigen = SATZ[thema]?.[laune];
  if (eigen) return laune === 'froh' ? eigen : [blase(laune, durstig, hungrig, tag)[0], eigen];
  if (laune === 'froh') return tagesspruch(ALLES_ERLEDIGT, tag);
  if (laune === 'panisch') return [durstig === 1 ? 'Hilfe! Deine Diva ist thirsty' : 'Hilfe! Alle sind thirsty', 'Das ist keine Übung!'];
  if (laune === 'nervoes') return [`${divas(durstig)} thirsty`, 'Ähm, Honey? Wo ist die Gießkanne?'];
  return durstig ? [`${divas(durstig)} thirsty`, 'Das regeln wir. Sofort.'] : [`${divas(hungrig)} hungry`, 'Dinner is calling.'];
}

/** Daddy im Urlaub. zurueck = der Rückkehrtag ist da. */
export function urlaubsblase(zurueck, bis, thema) {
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
export function mitteilungstext({ art, giessen, duengen }, name, zimmer) {
  const g = giessen.length, d = duengen.length, n = g + d, eine = giessen[0] || duengen[0], wo = zimmer(eine);
  const teil = (l, wort) => (l.length === 1 ? `${name(l[0])} ist ${wort}` : `${l.length} Divas sind ${wort}`);
  if (art === 'haupt') return [g && teil(giessen, 'thirsty'), d && teil(duengen, 'hungry')].filter(Boolean).join(', ');
  if (art === 'vorabend') return `Morgen ${n === 1 ? `braucht dich ${name(eine)}` : `brauchen dich ${n} Divas`}`;
  if (art === 'kanne') return g ? 'Nur kurz die Gießkanne füllen. Mehr nicht' : 'Nur kurz den Dünger rausstellen. Mehr nicht';
  if (art === 'eine') return `${n === 1 ? 'Es ist nur eine' : 'Fang mit einer an'}: ${name(eine)}${wo ? ` (${wo})` : ''}`;
  if (art === 'timer') return 'Timer auf 5 Minuten. Was du schaffst, zählt';
  return n === 1 ? `Letzte Runde: nur noch ${name(eine)}` : `Letzte Runde für ${n} Divas. Danach ist Ruhe`;
}
