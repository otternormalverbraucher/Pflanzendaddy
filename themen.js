import { flagge } from './flaggen.js';
// Neues Theme: hier eintragen und in stil.css einen Farbblock [data-thema="…"] ergänzen. Mehr ist nicht nötig.
export const THEMEN = [
  { id: 'standard', name: 'Standard', text: 'Creme, Pink und Terrakotta' },
  { id: 'dunkel', name: 'Dunkel', text: 'Dieselben Farben bei Nacht' },
  { id: 'noel', name: 'Santa Daddy', text: 'Rot, Gold und ganz viel Schnee' },
  { id: 'domtop', name: 'Dom-Top-Daddy', text: 'Lack, Leder und klare Ansagen' },
  { id: 'puppy', name: 'Puppy Modus', text: 'Maske, Halsband und viel Wuff' },
  { id: 'brat', name: 'Brat Summer', text: 'Grell, klein geschrieben, Sonnenbrille' },
  { id: 'pride', name: 'Pride Daddy', text: 'Glitzer, Blumenkranz und 20 Flaggen' },
];
export const gueltig = (id) => (THEMEN.some((t) => t.id === id) ? id : 'standard');
/** Farben der Puppymaske. Alle hell genug für dunkle Schrift. */
export const MASKEN = [['rot', 'Rot', '#f2595c'], ['orange', 'Orange', '#ff8a2a'], ['gelb', 'Gelb', '#ffd02e'], ['gruen', 'Grün', '#4cb963'], ['tuerkis', 'Türkis', '#22b8b0'], ['hellblau', 'Hellblau', '#6cc5f5'], ['blau', 'Blau', '#5f8df5'], ['lila', 'Lila', '#ae7bee'], ['pink', 'Pink', '#ff6fb0'], ['braun', 'Braun', '#c0875f'], ['grau', 'Grau', '#a3a8b0'], ['weiss', 'Weiß', '#ffffff']];
export const maskeGueltig = (id) => (MASKEN.some(([m]) => m === id) ? id : 'blau');
/** Mischt eine Farbe mit Weiß. */
const hell = (f, anteil) => `#${[1, 3, 5].map((i) => Math.round(255 - (255 - parseInt(f.slice(i, i + 2), 16)) * anteil).toString(16).padStart(2, '0')).join('')}`;
export function themaAnwenden(id, maske, fahne) {
  const wurzel = document.documentElement, f = flagge(fahne), toene = (x) => [x, hell(x, 0.62), hell(x, 0.4), hell(x, 0.24)];
  wurzel.dataset.thema = gueltig(id); wurzel.dataset.flagge = f.id;
  try { localStorage.setItem('thema', gueltig(id)); } catch { /* nur für den schnellen Start */ }
  for (const [name, farben] of [['maske', toene(MASKEN.find(([m]) => m === maskeGueltig(maske))[2])], ['flagge', toene(f.farbe)]]) {
    ['', '-held', '-hell', '-blass'].forEach((n, i) => wurzel.style.setProperty(`--${name}${n}`, farben[i]));
    try { localStorage.setItem(name, farben.join(' ')); } catch { /* siehe oben */ }
  }
  wurzel.style.setProperty('--streifen', `linear-gradient(90deg,${(f.zeichen === 'ring' ? ['#ffd800', '#7902aa', '#ffd800'] : f.streifen).map((x, i, l) => `${x} ${100 * i / l.length}% ${100 * (i + 1) / l.length}%`).join(',')})`);
}
