// Alles bleibt im Browserspeicher dieses iPhones.
const oeffnen = () => new Promise((ok, fehler) => {
  const r = indexedDB.open('pflanzendaddy', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('daten'); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => fehler(r.error);
});
let db;
async function zugriff(modus, tu) {
  db ??= await oeffnen();
  let t;
  try { t = db.transaction('daten', modus); } catch { db = await oeffnen(); t = db.transaction('daten', modus); } // iOS trennt nach langer Pause
  return new Promise((ok, fehler) => {
    const r = tu(t.objectStore('daten'));
    t.oncomplete = () => ok(r?.result);
    t.onerror = t.onabort = () => fehler(t.error);
  });
}
export const lesen = (name) => zugriff('readonly', (s) => s.get(name));
/** Schreibt mehrere Werte gemeinsam oder gar nicht. undefined löscht. */
export const schreiben = (werte) => zugriff('readwrite', (s) => {
  for (const [name, wert] of Object.entries(werte)) wert === undefined ? s.delete(name) : s.put(wert, name);
});
