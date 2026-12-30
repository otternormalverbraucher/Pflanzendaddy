// Theme „Pride Daddy“: die Flaggen. Neue Flagge: hier eintragen, mehr ist nicht nötig. Farben, Höhen und Zeichen stammen aus den Originaldateien bei Wikimedia Commons.
// streifen von oben nach unten, gewichte für ungleiche Höhen, zeichen für Keil, Ring, Herz oder Pfote. farbe: Grundton des Themes, hell genug für dunkle Schrift.
const REGENBOGEN = ['#e50000', '#ff8d00', '#ffee00', '#028121', '#004cff', '#770088'];
export const FLAGGEN = [
  { id: 'regenbogen', name: 'Regenbogen', farbe: '#ff9a3d', streifen: REGENBOGEN },
  { id: 'progress', name: 'Progress', farbe: '#74d7ee', streifen: ['#e22016', '#f28917', '#efe524', '#78b82a', '#2c58a4', '#6d2380'], zeichen: 'progress' },
  { id: 'schwul', name: 'Schwul', farbe: '#4cc9a8', streifen: ['#078d70', '#26ceaa', '#99e8c2', '#ffffff', '#7bade3', '#5049cb', '#3e1a78'] },
  { id: 'lesbisch', name: 'Lesbisch', farbe: '#ff9b56', streifen: ['#d52d00', '#ff9a56', '#ffffff', '#d362a4', '#a30262'] },
  { id: 'bi', name: 'Bisexuell', farbe: '#d08bd6', streifen: ['#d60270', '#9b4f96', '#0038a8'], gewichte: [2, 1, 2] },
  { id: 'pan', name: 'Pansexuell', farbe: '#ffd23a', streifen: ['#ff218c', '#ffd800', '#21b1ff'] },
  { id: 'trans', name: 'Trans', farbe: '#5ccbf5', streifen: ['#5bcefa', '#f5a9b8', '#ffffff', '#f5a9b8', '#5bcefa'] },
  { id: 'nonbinaer', name: 'Nonbinär', farbe: '#bb8fe6', streifen: ['#fff433', '#ffffff', '#9b59d0', '#2d2d2d'] },
  { id: 'genderqueer', name: 'Genderqueer', farbe: '#b98ae0', streifen: ['#b57edc', '#ffffff', '#4a8123'] },
  { id: 'genderfluid', name: 'Genderfluid', farbe: '#fe85ad', streifen: ['#ff75a2', '#ffffff', '#be18d6', '#000000', '#333ebd'] },
  { id: 'agender', name: 'Agender', farbe: '#a9e573', streifen: ['#000000', '#b9b9b9', '#ffffff', '#b8f483', '#ffffff', '#b9b9b9', '#000000'] },
  { id: 'inter', name: 'Inter', farbe: '#ffd83a', streifen: ['#ffd800'], zeichen: 'ring' },
  { id: 'asexuell', name: 'Asexuell', farbe: '#c495d2', streifen: ['#000000', '#a3a3a3', '#ffffff', '#800080'] },
  { id: 'aromantisch', name: 'Aromantisch', farbe: '#86cc72', streifen: ['#3da542', '#a7d379', '#ffffff', '#a9a9a9', '#000000'] },
  { id: 'demi', name: 'Demisexuell', farbe: '#c7a6d1', streifen: ['#ffffff', '#6e0070', '#d2d2d2'], gewichte: [5, 2, 5], zeichen: 'keil' },
  { id: 'poly', name: 'Polysexuell', farbe: '#45d68c', streifen: ['#f61cb9', '#07d569', '#1c92f6'] },
  { id: 'omni', name: 'Omnisexuell', farbe: '#ff93cd', streifen: ['#ff9bcd', '#ff53be', '#250046', '#675fff', '#8ca5ff'] },
  { id: 'abro', name: 'Abrosexuell', farbe: '#5fd6a3', streifen: ['#65c286', '#b4e4cc', '#ffffff', '#e796b7', '#d9446e'] },
  { id: 'bear', name: 'Bear', farbe: '#e8974a', streifen: ['#623804', '#d56300', '#fedd63', '#fee6b8', '#ffffff', '#555555', '#000000'], zeichen: 'pfote' },
  { id: 'leder', name: 'Leder', farbe: '#99a2ee', streifen: ['#000000', '#2a2a7f', '#000000', '#2a2a7f', '#ffffff', '#2a2a7f', '#000000', '#2a2a7f', '#000000'], zeichen: 'herz' },
];
export const flaggeGueltig = (id) => (FLAGGEN.some((f) => f.id === id) ? id : 'regenbogen');
export const flagge = (id) => FLAGGEN.find((f) => f.id === flaggeGueltig(id));
/** Streifen als [Farbe, Beginn, Höhe] zwischen 0 und 1. */
export function streifen(f) {
  const g = f.gewichte || f.streifen.map(() => 1), summe = g.reduce((a, b) => a + b); let y = 0;
  return f.streifen.map((farbe, i) => { const s = [farbe, y / summe, g[i] / summe]; y += g[i]; return s; });
}
const n = (x) => +x.toFixed(2), ZEICHEN = {
  // Original: Intersex-inclusive_pride_flag.svg, 1200 mal 762
  progress: '<g transform="scale(.05 .052493)"><path d="M315 0H0v762h315l353-381Z"/><path fill="#945516" d="M241 0H0v762h241l353-381Z"/><path fill="#7bcce5" d="M168 0H0v762h168l353-381Z"/><path fill="#f4aec8" d="M95 0H0v762h95l353-381Z"/><path fill="#fff" d="M0 0v762h22l352-381L22 0Z"/><path fill="#fdd817" d="M0 706L301 381L0 55Z"/></g><circle cx="5.550" cy="20" r="4" fill="none" stroke="#66338b" stroke-width=".950"/>',
  ring: '<circle cx="30" cy="20" r="9.800" fill="none" stroke="#7902aa" stroke-width="3.575"/>',
  keil: '<path d="M0 0L22.950 20L0 40Z" fill="#000"/>',
  herz: '<path d="M58 17C52 7 42 0 30 0 13 0 0 13 0 30c0 33 18 38 58 76 40-38 58-43 58-76 0-17-13-30-30-30-12 0-22 7-28 17z" fill="#e70039" stroke="#000" stroke-width=".25" transform="scale(2.2222) rotate(-38 6.888 .156) scale(.0663 .0674)"/>', // Original: Leather,_Latex,_and_BDSM_pride_-_Light.svg, 27 mal 18
  pfote: '<path d="M98.9 24.4c-5.7 0-11.5 1.3-16.3 4.4C61.2 42.6 91.1 48.3 96 51.1c4.7 2.7 22.4 22.9 29.7-8.4 2.2-9.7-12.2-18.3-26.8-18.3m45.4 11.2c-17.7 1.9-.8 43 23.6 44.4 16.5.9 28.9-39.3-23.6-44.4m-94.4 8.9C34.2 44 43.7 73.3 69 83.6c5.1 2.1 14.2-4.7 14.4-16 .1-4.2-7.1-22.2-33.5-23.1m61 17.7c-7.1-.1-14.6 3-22.8 11.5-28.9 30.3 13.8 35.5 10.6 51.9-9.7 48.5-.9 52.5 8.3 55.6 11.7 3.9 33.8-33.4 43.1-40.4 12.4-9.4 77.9-42.2 62.4-58.8-22.3-23.8-27 7.3-57.7-1-14.6-3.9-28.3-18.8-43.9-18.8M54.4 96.5c-2.8-.1-5.5.4-8.1 1.6-11.5 5.2 10.8 36.5 20.9 37.4 12.4 1.1 17.4-8.9 17.6-14.7.3-7.6-15.4-24-30.4-24.3m4 46.7c-4.5.1-8 1.2-9.6 3.3-4.1 6.2 21.6 30.4 28.7 32 6.5 1.5 12.6-13 11.4-18.7-2.2-10.4-19.2-16.7-30.5-16.6" fill="#000" transform="scale(.1008)"/>', // Original: Bear_Brotherhood_flag.svg, 595 mal 357
};
/** Flagge auf 60 mal 40. */
export const flaggenbild = (f) => `<svg x="0" y="0" width="60" height="40" viewBox="0 0 60 40" stroke="none">${streifen(f).map(([farbe, y, h]) => `<rect y="${n(y * 40)}" width="60" height="${n(h * 40 + 0.3)}" fill="${farbe}"/>`).join('')}${ZEICHEN[f.zeichen] || ''}</svg>`;

/** Fahne am Stab, steht links neben Daddy. */
export const fahnenstange = (f) => `<svg class="fahne" viewBox="0 0 172 190" aria-hidden="true"><g class="tuch" stroke="var(--strich)" stroke-linejoin="round" stroke-linecap="round"><path d="M8 6V188" stroke-width="9"/><path d="M8 7V188" stroke="#e0b777" stroke-width="3.500"/><g transform="translate(12 10) scale(2.600)">${flaggenbild(f)}</g><rect x="12" y="10" width="156" height="104" fill="none" stroke-width="3.500"/></g></svg>`;
