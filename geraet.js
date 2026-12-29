// Auf Android steckt die Web-App in einer Hülle (Ordner android), die echte Mitteilungen kann. Alles Gerätespezifische fragt hier nach.
/** Verbindung zur Android-Hülle, sonst undefined. Methoden: siehe Bruecke in Hauptfenster.java */
export const huelle = window.PlantDaddyAndroid;
/** Android, aber nur im Browser geöffnet */
export const androidBrowser = !huelle && /Android/.test(navigator.userAgent);
export const GERAET = huelle || androidBrowser ? 'Handy' : 'iPhone';
export const APK = 'https://github.com/otternormalverbraucher/Pflanzendaddy/releases/latest/download/PlantDaddy.apk';

/** Nummer der veröffentlichten Android-App, 0 = noch keine oder nicht erreichbar. */
export const neuesteHuelle = () => fetch('android/aktuell.json').then((r) => r.json()).then((x) => Number(x.nummer) || 0).catch(() => 0);

/** Wartet auf eine der genannten Nachrichten der Hülle. */
const nachricht = (...welche) => new Promise((ok) => {
  const hoeren = (e) => { if (!welche.includes(e.detail)) return; removeEventListener('plantdaddy', hoeren); ok(e.detail); };
  addEventListener('plantdaddy', hoeren);
});
async function uebergeben(datei) {
  const bytes = new Uint8Array(await datei.arrayBuffer()), STUECK = 0x8000 * 9; // durch 3 teilbar, damit Base64 sich aneinanderhängen lässt
  for (let i = 0; i === 0 || i < bytes.length; i += STUECK) {
    let s = ''; for (let j = i; j < Math.min(i + STUECK, bytes.length); j += 0x8000) s += String.fromCharCode(...bytes.subarray(j, Math.min(j + 0x8000, i + STUECK)));
    if (!huelle.stueck(datei.name, btoa(s), i === 0)) throw new Error('Auf dem Handy ist zu wenig Platz frei.');
  }
}
export async function huelleTeilen(files) { for (const f of files) await uebergeben(f); huelle.teilen(JSON.stringify(files.map((f) => f.name)), files[0].type); return true; }
export async function huelleSichern(datei) { await uebergeben(datei); const antwort = nachricht('gesichert', 'abgebrochen'); huelle.sichern(datei.name); return (await antwort) === 'gesichert'; }
