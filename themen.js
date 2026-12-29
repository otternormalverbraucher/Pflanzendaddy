// Neues Theme: hier eintragen und in stil.css einen Farbblock [data-thema="…"] ergänzen. Mehr ist nicht nötig.
export const THEMEN = [
  { id: 'standard', name: 'Standard', text: 'Creme, Pink und Terrakotta' },
  { id: 'dunkel', name: 'Dunkel', text: 'Dieselben Farben bei Nacht' },
  { id: 'noel', name: 'Christmas Diva', text: 'Rot, Gold und ganz viel Schnee' },
  { id: 'domtop', name: 'Dom-Top-Daddy', text: 'Lack, Leder und klare Ansagen' },
  { id: 'brat', name: 'Brat', text: 'Grell, klein geschrieben, Sonnenbrille' },
];
export const gueltig = (id) => (THEMEN.some((t) => t.id === id) ? id : 'standard');
export function themaAnwenden(id) {
  document.documentElement.dataset.thema = gueltig(id);
  try { localStorage.setItem('thema', gueltig(id)); } catch { /* nur für den schnellen Start */ }
}
