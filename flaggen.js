// Theme „Pride Daddy“: Flaggen und zu jeder eine erfundene Person. Neue Flagge: hier eintragen, mehr ist nicht nötig. Farbwerte abgeglichen mit hyfetch (presets.json).
// streifen von oben nach unten, gewichte für ungleiche Höhen, zeichen für Keil, Ring, Herz oder Pfote. farbe: Grundton des Themes, hell genug für dunkle Schrift.
const H = ['#ffe2c8', '#f3c6a0', '#d99f70', '#a86f47', '#7a4a2e', '#54301f'];
const REGENBOGEN = ['#e50000', '#ff8d00', '#ffee00', '#028121', '#004cff', '#770088'];
export const FLAGGEN = [
  { id: 'regenbogen', name: 'Regenbogen', farbe: '#ff9a3d', streifen: REGENBOGEN, wer: 'Sam', haut: H[4], frisur: 'afro', haar: '#2a1a14', shirt: '#fffdf8', dazu: ['ohrring'] },
  { id: 'progress', name: 'Progress', farbe: '#74d7ee', streifen: REGENBOGEN, zeichen: 'progress', wer: 'Noor', haut: H[2], frisur: 'tuch', haar: '#7a4bb0', shirt: '#ffd35c', dazu: [] },
  { id: 'schwul', name: 'Schwul', farbe: '#4cc9a8', streifen: ['#078d70', '#98e8c1', '#ffffff', '#7bade2', '#3d1a78'], wer: 'Timo', haut: H[0], frisur: 'tolle', haar: '#e0b24f', shirt: '#ff9db0', dazu: ['schnauzer'] },
  { id: 'lesbisch', name: 'Lesbisch', farbe: '#ff9b56', streifen: ['#d62800', '#ff9b56', '#ffffff', '#d462a6', '#a40062'], wer: 'Ayla', haut: H[2], frisur: 'lang', haar: '#2a1a14', shirt: '#6fbe78', dazu: ['ohrring'] },
  { id: 'bi', name: 'Bisexuell', farbe: '#d08bd6', streifen: ['#d60270', '#9b4f96', '#0038a8'], gewichte: [2, 1, 2], wer: 'Mika', haut: H[1], frisur: 'bob', haar: '#8c3f2b', shirt: '#ffd35c', dazu: ['brille'] },
  { id: 'pan', name: 'Pansexuell', farbe: '#ffd23a', streifen: ['#ff1c8d', '#ffd700', '#1ab3ff'], wer: 'Lou', haut: H[0], frisur: 'dutt', haar: '#ff6fb0', shirt: '#5fb0a6', dazu: ['sommersprossen'] },
  { id: 'trans', name: 'Trans', farbe: '#5ccbf5', streifen: ['#55cdfd', '#f6aab7', '#ffffff', '#f6aab7', '#55cdfd'], wer: 'Emilia', haut: H[1], frisur: 'wellen', haar: '#5a3423', shirt: '#fffdf8', dazu: ['ohrring'] },
  { id: 'nonbinaer', name: 'Nonbinär', farbe: '#bb8fe6', streifen: ['#fcf431', '#fcfcfc', '#9d59d2', '#282828'], wer: 'Kim', haut: H[1], frisur: 'undercut', haar: '#1d1a22', shirt: '#6fbe78', dazu: ['brille'] },
  { id: 'genderqueer', name: 'Genderqueer', farbe: '#b98ae0', streifen: ['#b57edc', '#ffffff', '#4a8123'], wer: 'Robin', haut: H[3], frisur: 'dreads', haar: '#2a1a14', shirt: '#ff9a3d', dazu: ['stoppeln'] },
  { id: 'genderfluid', name: 'Genderfluid', farbe: '#fe85ad', streifen: ['#fe76a2', '#ffffff', '#bf12d7', '#000000', '#303cbe'], wer: 'Juno', haut: H[5], frisur: 'iro', haar: '#22b8b0', shirt: '#ffd35c', dazu: ['ohrring'] },
  { id: 'agender', name: 'Agender', farbe: '#a9e573', streifen: ['#000000', '#bababa', '#ffffff', '#baf484', '#ffffff', '#bababa', '#000000'], wer: 'Nico', haut: H[0], frisur: 'muetze', haar: '#4a4f59', shirt: '#ff9db0', dazu: ['sommersprossen'] },
  { id: 'inter', name: 'Inter', farbe: '#ffd83a', streifen: ['#ffd800'], zeichen: 'ring', wer: 'Charlie', haut: H[3], frisur: 'kurz', haar: '#2a1a14', shirt: '#7bade2', dazu: ['flecken'] },
  { id: 'asexuell', name: 'Asexuell', farbe: '#c495d2', streifen: ['#000000', '#a4a4a4', '#ffffff', '#810081'], wer: 'Greta', haut: H[0], frisur: 'dutt', haar: '#c9ccd2', shirt: '#dd7448', dazu: ['brille'] },
  { id: 'aromantisch', name: 'Aromantisch', farbe: '#86cc72', streifen: ['#3ba740', '#a8d47a', '#ffffff', '#ababab', '#000000'], wer: 'Jin', haut: H[1], frisur: 'pony', haar: '#1d1a22', shirt: '#ffd35c', dazu: [] },
  { id: 'demi', name: 'Demisexuell', farbe: '#c7a6d1', streifen: ['#ffffff', '#6f0071', '#d3d3d3'], gewichte: [5, 2, 5], zeichen: 'keil', wer: 'Malik', haut: H[4], frisur: 'kurz', haar: '#1d1410', shirt: '#ff8d6b', dazu: ['bart', 'hoergeraet'] },
  { id: 'poly', name: 'Polysexuell', farbe: '#45d68c', streifen: ['#f714ba', '#01d66a', '#1594f6'], wer: 'Rosa', haut: H[2], frisur: 'locken', haar: '#6b2f1f', shirt: '#fffdf8', dazu: ['rolli'] },
  { id: 'omni', name: 'Omnisexuell', farbe: '#ff93cd', streifen: ['#fe9ace', '#ff53bf', '#200044', '#6760fe', '#8ea6ff'], wer: 'Zoe', haut: H[5], frisur: 'zoepfe', haar: '#2a1a14', shirt: '#ffd35c', dazu: [] },
  { id: 'abro', name: 'Abrosexuell', farbe: '#5fd6a3', streifen: ['#46d294', '#a3e9ca', '#ffffff', '#f78bb3', '#ee1766'], wer: 'Finn', haut: H[0], frisur: 'kurz', haar: '#d5642c', shirt: '#5f8df5', dazu: ['sommersprossen', 'rolli'] },
  { id: 'bear', name: 'Bear', farbe: '#e8974a', streifen: ['#623804', '#d56300', '#fedd63', '#fee6b8', '#ffffff', '#555555', '#000000'], zeichen: 'pfote', wer: 'Bruno', haut: H[1], frisur: 'glatze', haar: '#5a3423', shirt: '#c2413a', dazu: ['vollbart', 'breit'] },
  { id: 'leder', name: 'Leder', farbe: '#99a2ee', streifen: ['#000000', '#252580', '#000000', '#252580', '#ffffff', '#252580', '#000000', '#252580', '#000000'], zeichen: 'herz', wer: 'Marlon', haut: H[3], frisur: 'grau', haar: '#c9ccd2', shirt: '#23262c', dazu: ['bart'] },
];
export const flaggeGueltig = (id) => (FLAGGEN.some((f) => f.id === id) ? id : 'regenbogen');
export const flagge = (id) => FLAGGEN.find((f) => f.id === flaggeGueltig(id));
/** Streifen als [Farbe, Beginn, Höhe] zwischen 0 und 1. */
export function streifen(f) {
  const g = f.gewichte || f.streifen.map(() => 1), summe = g.reduce((a, b) => a + b); let y = 0;
  return f.streifen.map((farbe, i) => { const s = [farbe, y / summe, g[i] / summe]; y += g[i]; return s; });
}
const n = (x) => +x.toFixed(2), ZEICHEN = {
  progress: [['#000000', 38], ['#613915', 33], ['#74d7ee', 28], ['#ffafc8', 23], ['#ffffff', 18], ['#ffd800', 13]].map(([f, x]) => `<path d="M0 ${n(20 - x * 0.95 - 4)}V${n(20 + x * 0.95 + 4)}L${x} 20Z" fill="${f}"/>`).join('') + '<circle cx="5" cy="20" r="2.800" fill="none" stroke="#7902aa" stroke-width="1.500"/>',
  ring: '<circle cx="30" cy="20" r="9.800" fill="none" stroke="#7902aa" stroke-width="3.575"/>',
  keil: '<path d="M0 0L22 20L0 40Z" fill="#000"/>',
  herz: '<path d="M11 17C1 11 3 3 7.500 3C10 3 11 5.500 11 5.500C11 5.500 12 3 14.500 3C19 3 21 11 11 17Z" fill="#e2001a"/>',
  pfote: '<path d="M98.9 24.4c-5.7 0-11.5 1.3-16.3 4.4C61.2 42.6 91.1 48.3 96 51.1c4.7 2.7 22.4 22.9 29.7-8.4 2.2-9.7-12.2-18.3-26.8-18.3m45.4 11.2c-17.7 1.9-.8 43 23.6 44.4 16.5.9 28.9-39.3-23.6-44.4m-94.4 8.9C34.2 44 43.7 73.3 69 83.6c5.1 2.1 14.2-4.7 14.4-16 .1-4.2-7.1-22.2-33.5-23.1m61 17.7c-7.1-.1-14.6 3-22.8 11.5-28.9 30.3 13.8 35.5 10.6 51.9-9.7 48.5-.9 52.5 8.3 55.6 11.7 3.9 33.8-33.4 43.1-40.4 12.4-9.4 77.9-42.2 62.4-58.8-22.3-23.8-27 7.3-57.7-1-14.6-3.9-28.3-18.8-43.9-18.8M54.4 96.5c-2.8-.1-5.5.4-8.1 1.6-11.5 5.2 10.8 36.5 20.9 37.4 12.4 1.1 17.4-8.9 17.6-14.7.3-7.6-15.4-24-30.4-24.3m4 46.7c-4.5.1-8 1.2-9.6 3.3-4.1 6.2 21.6 30.4 28.7 32 6.5 1.5 12.6-13 11.4-18.7-2.2-10.4-19.2-16.7-30.5-16.6" fill="#000" transform="scale(.10084 .11204)"/>', // Original: Bear_Brotherhood_flag.svg, 595 mal 357
};
/** Flagge auf 60 mal 40. */
export const flaggenbild = (f) => `<svg x="0" y="0" width="60" height="40" viewBox="0 0 60 40" stroke="none">${streifen(f).map(([farbe, y, h]) => `<rect y="${n(y * 40)}" width="60" height="${n(h * 40 + 0.3)}" fill="${farbe}"/>`).join('')}${ZEICHEN[f.zeichen] || ''}</svg>`;

const I = 'var(--strich)';
// Frisuren: [hinter dem Kopf, vor dem Kopf]. Der Kopf sitzt bei 62/62 und ist 52 breit.
const FRISUR = {
  afro: ['<circle cx="62" cy="48" r="39"/>', '<path d="M36 56C36 34 48 30 62 32C76 30 88 34 88 56C82 42 72 42 62 43C52 42 42 42 36 56Z"/>'],
  tuch: ['<path d="M30 62C28 34 44 20 62 20C80 20 96 34 94 62C94 82 102 98 98 110H26C22 98 30 82 30 62Z"/>', '<path d="M33 62C32 38 44 26 62 26C80 26 92 38 91 62C91 82 80 98 62 98C44 98 33 82 33 62ZM40 60C40 78 50 88 62 88C74 88 84 78 84 60C84 48 74 44 62 44C50 44 40 48 40 60Z" fill-rule="evenodd"/>'],
  tolle: ['', '<path d="M35 58C30 40 38 22 58 24C70 12 94 22 90 58C88 46 82 42 74 42C62 46 50 42 44 40C38 44 37 50 35 58Z"/>'],
  lang: ['<path d="M34 50C32 26 46 20 62 20C78 20 92 26 90 50C90 76 96 96 100 112H24C28 96 34 76 34 50Z"/>', '<path d="M35 60C34 36 46 28 62 28C78 28 90 36 89 60C84 48 74 42 60 36C52 46 42 48 35 60Z"/>'],
  bob: ['<path d="M30 60C28 32 44 22 62 22C80 22 96 32 94 60L96 86H28Z"/>', '<path d="M35 62C34 38 46 28 62 28C78 28 90 38 89 62C86 52 80 48 78 46C64 50 46 48 40 46C37 50 36 56 35 62Z"/>'],
  dutt: ['<circle cx="62" cy="16" r="14"/>', '<path d="M35 58C34 36 46 27 62 27C78 27 90 36 89 58C82 46 74 42 62 42C50 42 42 46 35 58Z"/>'],
  wellen: ['<path d="M34 46C36 24 50 18 64 20C80 18 94 30 92 48C100 56 92 66 98 74C106 84 98 96 104 110H22C26 98 18 88 26 78C32 68 26 58 34 46Z"/>', '<path d="M35 60C34 38 44 28 60 28C80 27 91 38 89 60C86 46 76 44 70 34C64 44 44 44 35 60Z"/>'],
  undercut: ['', '<path d="M38 48C34 26 54 16 72 22C88 26 94 40 90 56C82 54 74 50 70 42C60 46 48 48 38 48Z"/>'],
  dreads: ['<path d="M32 50C30 26 46 18 62 18C78 18 94 26 92 50L98 92Q92 98 88 92L86 60H38L36 92Q32 98 26 92Z"/>', '<path d="M35 58C34 36 46 26 62 26C78 26 90 36 89 58L80 44L72 52L62 41L52 52L44 44Z"/>'],
  iro: ['<path d="M46 40L42 16L52 22L56 6L64 18L74 6L76 22L86 18L78 42Z"/>', '<path d="M47 38Q62 28 77 38L70 44Q62 40 54 44Z"/>'],
  muetze: ['', '<path d="M34 50C32 24 46 16 62 16C78 16 92 24 90 50Z"/><rect x="31" y="42" width="62" height="13" rx="6"/>'],
  kurz: ['', '<path d="M35 56C32 34 44 25 62 25C80 25 92 34 89 56C86 46 82 42 78 40H46C40 43 38 48 35 56Z"/>'],
  pony: ['', '<path d="M34 62C30 36 42 24 62 24C82 24 94 36 90 62L84 50L78 54L72 48L64 54L56 48L48 54L42 50Z"/>'],
  locken: ['<g><circle cx="38" cy="52" r="13"/><circle cx="34" cy="70" r="12"/><circle cx="86" cy="52" r="13"/><circle cx="90" cy="70" r="12"/><circle cx="36" cy="86" r="11"/><circle cx="88" cy="86" r="11"/></g>', '<g><circle cx="42" cy="38" r="11"/><circle cx="82" cy="38" r="11"/><circle cx="55" cy="31" r="12"/><circle cx="70" cy="31" r="12"/></g>'],
  zoepfe: ['<path d="M34 54Q18 60 24 76Q16 86 24 100Q32 104 34 96Q40 84 34 76Q42 64 40 56ZM90 54Q106 60 100 76Q108 86 100 100Q92 104 90 96Q84 84 90 76Q82 64 84 56Z"/>', '<path d="M35 58C34 36 46 26 62 26C78 26 90 36 89 58C84 48 76 44 62 34C48 44 40 48 35 58Z"/>'],
  glatze: ['', ''],
  grau: ['', '<path d="M35 58C30 40 40 26 60 26C80 24 94 38 89 58C88 50 84 46 80 44C66 44 54 40 46 40C40 46 37 50 35 58Z"/>'],
};
const DAZU = {
  brille: `<g fill="#fff" fill-opacity=".35"><circle cx="51" cy="61" r="9"/><circle cx="73" cy="61" r="9"/></g><path d="M60 60H64" fill="none"/>`,
  sommersprossen: '<g fill="#a8562c" stroke="none"><circle cx="46" cy="71" r="1.300"/><circle cx="50" cy="73" r="1.300"/><circle cx="42" cy="68" r="1.300"/><circle cx="78" cy="71" r="1.300"/><circle cx="74" cy="73" r="1.300"/><circle cx="82" cy="68" r="1.300"/></g>',
  ohrring: '<circle cx="35" cy="75" r="3.500" fill="#ffd35c" stroke-width="2"/>',
  hoergeraet: '<path d="M89 56Q97 56 95 66Q93 72 89 70" fill="none" stroke="#5f8df5" stroke-width="4"/>',
  flecken: '<path d="M70 46Q82 44 85 56Q80 62 74 56Q68 54 70 46ZM42 74Q50 74 50 82Q46 84 42 80Z" fill="#f3c6a0" stroke="none"/>',
};
const bart = (f, d) => `<path d="${d}" fill="${f}"/>`;
/** Die Person zur Flagge auf 200 mal 140, mit schwenkender Fahne. */
export function begleitung(f, klasse = 'freund') {
  const hat = (x) => f.dazu.includes(x), [hinten, vorn] = FRISUR[f.frisur], b = hat('breit') ? 6 : 0;
  return `<svg class="${klasse}" viewBox="0 0 200 140" aria-hidden="true"><g class="person" stroke="${I}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">
    ${hat('rolli') ? '<path d="M18 104H8M106 104H116" fill="none" stroke-width="7"/><rect x="16" y="98" width="92" height="50" rx="8" fill="#4a4f59"/>' : ''}<g fill="${f.haar}">${hinten}</g>
    <g class="fahne"><path d="M124 6V112" fill="none" stroke-width="6"/><path d="M124 8V110" fill="none" stroke="#e0b777" stroke-width="2.500"/><g class="tuch"><g transform="translate(126 8) scale(1.15)">${flaggenbild(f)}<rect width="60" height="40" fill="none" stroke-width="3"/></g></g></g>
    <path d="M${84 + b} 112Q104 116 120 96" fill="none" stroke-width="19"/><path d="M${84 + b} 112Q104 116 120 96" fill="none" stroke="${f.shirt}" stroke-width="12"/>
    <path d="M${22 - b} 146C${20 - b} 112 36 102 50 100H74C88 102 ${104 + b} 112 ${102 + b} 146Z" fill="${f.shirt}"/><path d="M52 86V102Q62 112 72 102V86Z" fill="${f.haut}"/>
    <circle cx="122" cy="92" r="8.500" fill="${f.haut}"/>
    ${f.frisur === 'tuch' ? '' : `<circle cx="35" cy="64" r="6" fill="${f.haut}"/><circle cx="89" cy="64" r="6" fill="${f.haut}"/>`}<path d="M36 58C36 40 46 32 62 32C78 32 88 40 88 58C88 80 76 94 62 94C48 94 36 80 36 58Z" fill="${f.haut}"/>
    ${hat('flecken') ? DAZU.flecken : ''}${hat('stoppeln') ? '<path d="M39 72C42 86 52 92 62 92C72 92 82 86 85 72C78 78 72 74 62 74C52 74 46 78 39 72Z" fill="#000" fill-opacity=".22" stroke="none"/>' : ''}
    ${hat('vollbart') ? bart(f.haar, 'M36 60C34 88 46 104 62 104C78 104 90 88 88 60C84 72 76 72 62 71C48 72 40 72 36 60Z') : hat('bart') ? bart(f.haar, 'M37 66C38 86 50 97 62 97C74 97 86 86 87 66C82 76 74 73 62 73C50 73 42 76 37 66Z') : ''}
    <g fill="${f.haar}">${vorn}</g>${hat('schnauzer') ? bart(f.haar, 'M62 71C56 67 48 70 46 75C52 78 58 78 62 75C66 78 72 78 78 75C76 70 68 67 62 71Z') : ''}
    <g stroke="none" fill="#ff7fa6" opacity=".6"><circle cx="45" cy="70" r="4.500"/><circle cx="79" cy="70" r="4.500"/></g>
    <g fill="none"><path d="M47 62Q51 56 55 62M69 62Q73 56 77 62M46 52Q51 49 55 51M69 51Q73 49 78 52"/></g>${hat('brille') ? DAZU.brille : ''}${hat('sommersprossen') ? DAZU.sommersprossen : ''}${hat('ohrring') ? DAZU.ohrring : ''}${hat('hoergeraet') ? DAZU.hoergeraet : ''}
    <path class="lacht" d="M52 77Q62 80 72 77Q70 88 62 88Q54 88 52 77Z" fill="#fff"/><ellipse class="staunt" cx="62" cy="82" rx="5" ry="6" fill="#5a1f24"/></g></svg>`;
}
