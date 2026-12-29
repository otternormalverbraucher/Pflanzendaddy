// Neues Theme: hier eintragen und in stil.css einen Farbblock [data-thema="…"] ergänzen. Mehr ist nicht nötig.
export const THEMEN = [
  { id: 'standard', name: 'Standard', text: 'Creme, Pink und Terrakotta' },
  { id: 'dunkel', name: 'Dunkel', text: 'Dieselben Farben bei Nacht' },
  { id: 'noel', name: 'Christmas Diva', text: 'Rot, Gold und ganz viel Schnee' },
  { id: 'domtop', name: 'Dom-Top-Daddy', text: 'Lack, Leder und klare Ansagen' },
  { id: 'puppy', name: 'Puppy Modus', text: 'Maske, Halsband und viel Wuff' },
  { id: 'brat', name: 'Brat Summer', text: 'Grell, klein geschrieben, Sonnenbrille' },
];
export const gueltig = (id) => (THEMEN.some((t) => t.id === id) ? id : 'standard');
/** Farben der Puppymaske. Alle hell genug für dunkle Schrift. */
export const MASKEN = [['rot', 'Rot', '#f2595c'], ['orange', 'Orange', '#ff8a2a'], ['gelb', 'Gelb', '#ffd02e'], ['gruen', 'Grün', '#4cb963'], ['tuerkis', 'Türkis', '#22b8b0'], ['hellblau', 'Hellblau', '#6cc5f5'], ['blau', 'Blau', '#5f8df5'], ['lila', 'Lila', '#ae7bee'], ['pink', 'Pink', '#ff6fb0'], ['braun', 'Braun', '#c0875f'], ['grau', 'Grau', '#a3a8b0'], ['weiss', 'Weiß', '#ffffff']];
export const maskeGueltig = (id) => (MASKEN.some(([m]) => m === id) ? id : 'blau');
/** Mischt eine Farbe mit Weiß. */
const hell = (f, anteil) => `#${[1, 3, 5].map((i) => Math.round(255 - (255 - parseInt(f.slice(i, i + 2), 16)) * anteil).toString(16).padStart(2, '0')).join('')}`;
export function themaAnwenden(id, maske) {
  const f = MASKEN.find(([m]) => m === maskeGueltig(maske))[2], farben = [f, hell(f, 0.62), hell(f, 0.4), hell(f, 0.24)];
  document.documentElement.dataset.thema = gueltig(id);
  ['', '-held', '-hell', '-blass'].forEach((n, i) => document.documentElement.style.setProperty(`--maske${n}`, farben[i]));
  try { localStorage.setItem('thema', gueltig(id)); localStorage.setItem('maske', farben.join(' ')); } catch { /* nur für den schnellen Start */ }
}
