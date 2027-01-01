// Prüft die echte App auf einem Android-Gerät oder Emulator, das an adb hängt: node android/geraetetest.cjs <app-debug.apk> [Ordner für Bilder] [neuere app-debug.apk für den Updatetest]
const { execFileSync } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.join(__dirname, '..'), [, , apk, ordner, neuApk] = process.argv, PAKET = 'io.github.otternormalverbraucher.plantdaddy', FENSTER = `${PAKET}/.Hauptfenster`;
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1e8 }).trim(), sh = (b) => adb('shell', b), pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
let nummer = 0;
const server = http.createServer((q, r) => { let p = q.url.split('?')[0]; if (p === '/android/aktuell.json') return r.end(JSON.stringify({ nummer })); if (p === '/neu.apk') return r.end(fs.readFileSync(neuApk)); if (p === '/') p = '/index.html'; const f = path.join(wurzel, p); if (!f.startsWith(wurzel) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
const bis = async (was, tu, sekunden = 30) => { const ende = Date.now() + sekunden * 1000; let letzter; while (Date.now() < ende) { try { const x = await tu(); if (x) return x; } catch (e) { letzter = e; } await pause(500); } throw new Error(`Nicht eingetreten: ${was} ${letzter?.message || ''}`); };
const schritt = (t) => console.log('✓', t);
let bild = 0; const foto = (n) => { if (ordner) fs.writeFileSync(`${ordner}/${++bild}-${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 })); };
async function js(code) {
  const pid = sh(`pidof ${PAKET}`); adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
  const seite = (await (await fetch('http://localhost:9333/json')).json()).find((x) => x.type === 'page'), ws = new WebSocket(seite.webSocketDebuggerUrl);
  await new Promise((ok, f) => { ws.onopen = ok; ws.onerror = () => f(new Error('Keine Verbindung')); });
  const antwort = await new Promise((ok, f) => { setTimeout(() => f(new Error('Zeit um')), 10000); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id === 1) ok(d); }; ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: code, awaitPromise: true, returnByValue: true, userGesture: true } })); });
  ws.close(); if (antwort.error || antwort.result.exceptionDetails) throw new Error(JSON.stringify(antwort.error || antwort.result.exceptionDetails).slice(0, 400));
  return antwort.result.result.value;
}
const seite = (t, s) => bis(`Text „${t}“ in der App`, () => js(`document.body.innerText.includes(${JSON.stringify(t)})`), s);
const daten = (neu) => js(`new Promise((ok) => { const r = indexedDB.open('pflanzendaddy'); r.onsuccess = () => { const l = r.result.transaction('daten', 'readwrite').objectStore('daten'), q = l.get('daten'); q.onsuccess = () => { const n = ${JSON.stringify(neu || null)}; if (!n) return ok(q.result); l.put(Object.assign(q.result, n), 'daten').onsuccess = () => ok(1); }; }; })`);
const baum = () => { sh('uiautomator dump /sdcard/b.xml'); return sh('cat /sdcard/b.xml'); };
const suche = (t) => { const m = [...baum().matchAll(/<node [^>]*>/g)].map((x) => x[0]).find((x) => new RegExp(`(text|content-desc)="${t}"`, 'i').test(x)); return m && m.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number); };
const tippe = async (t) => { const [a, b, c, d] = await bis(`Knopf „${t}“`, () => suche(t), 25); sh(`input tap ${(a + c) >> 1} ${(b + d) >> 1}`); };
const mitteilungen = () => sh(`dumpsys notification --noredact`).split('NotificationRecord').filter((x) => x.includes(`pkg=${PAKET}`));
const starte = () => sh(`am start -n ${FENSTER} -a android.intent.action.MAIN -c android.intent.category.LAUNCHER`);
const uhr = (min) => { const [d, z, s] = sh('date "+%Y-%m-%d %H:%M %S"').split(' '), t = new Date(`${d}T${z}:00Z`); t.setUTCMinutes(t.getUTCMinutes() + min + (Number(s) > 40 ? 1 : 0)); return t.toISOString().slice(0, 16).split('T'); };
const plus = (tag, n) => new Date(Date.parse(tag) + n * 864e5).toISOString().slice(0, 10);

(async () => {
  await new Promise((ok) => server.listen(8123, ok)); adb('reverse', 'tcp:8123', 'tcp:8123');
  const t = uhr(0)[0], p = (id, name, bisTag) => ({ id, art: 'Monstera deliciosa', deutsch: 'Fensterblatt', gattung: '', familie: '', spitzname: name, ort: 'Bad', standort: 'drinnen', vorschau: '', verlauf: [], aufgaben: { giessen: { faellig: plus(t, bisTag), zuletzt: plus(t, bisTag - 12), runde: 1 }, duengen: { faellig: plus(t, 200), zuletzt: null, runde: 1 } } });
  sh('settings put global hide_error_dialogs 1'); sh('am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS'); // Der Startbildschirm des Emulators hängt manchmal, sein Fenster läge sonst über der App
  adb('install', '-r', apk); starte(); await seite('Pl@ntNet', 60); foto('start'); schritt('App startet');
  await js(`document.querySelector('[data-tu=loslegen]').click()`); await seite('Hier stehen bald'); foto('heute');
  await daten({ pflanzen: [p('aa', 'Moni', 0)] }); await js(`location.hash = '#mitteilungen'`); await js('location.reload()'); await seite('Noch aus');
  await js(`document.querySelector('[data-tu=einschalten]').click()`); await tippe('(Allow|Zulassen|Erlauben)'); await seite('Mitteilungen sind an'); foto('mitteilungen'); schritt('Erlaubnis abgefragt und erkannt');
  await bis('Testmitteilung', () => mitteilungen().some((x) => x.includes('es klappt')), 5); sh('cmd statusbar expand-notifications'); await pause(1500); foto('test'); await tippe('(Clear all|Alle löschen)'); await bis('Weggewischt', () => !mitteilungen().length); sh('cmd statusbar collapse'); await pause(1000); schritt('Testmitteilung kommt sofort nach dem Einschalten');
  // Klingelt mit beendeter App
  const stelle = async (minuten) => { const z = uhr(minuten)[1]; await js(`(() => { const r = document.querySelector('[name=zeit][value=eigen]'), u = document.getElementById('uhrzeit'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); u.value = '${z}'; u.dispatchEvent(new Event('change', { bubbles: true })); })()`); await bis('Wecker gestellt', () => sh('dumpsys alarm').includes('klingeln')); sh('input keyevent HOME'); await pause(1500); sh(`am kill ${PAKET}`); return z; };
  await stelle(1); assert.equal(mitteilungen().length, 0); await bis('Mitteilung erscheint', () => mitteilungen().some((x) => x.includes('Moni ist thirsty')), 130); schritt('Mitteilung kommt pünktlich, obwohl die App zu ist');
  sh('cmd statusbar expand-notifications'); await pause(1500); foto('leiste'); await tippe('(Gegossen)'); await bis('Bestätigung', () => mitteilungen().some((x) => x.includes('Moni ist versorgt'))); await pause(1200); foto('bestaetigung'); await tippe('(Rückgängig)'); await bis('Wieder da', () => mitteilungen().some((x) => x.includes('Moni ist thirsty'))); schritt('„Rückgängig“ holt sie zurück'); await tippe('(Gegossen)'); await bis('Verschwindet von selbst', () => !mitteilungen().length, 40); assert.equal(sh(`dumpsys activity activities`).includes(`mResumedActivity: ActivityRecord{`) && sh('dumpsys activity activities').match(/ResumedActivity.*/)[0].includes(PAKET), false); schritt('„Gegossen“ in der Mitteilung, App bleibt zu');
  sh('cmd statusbar collapse'); starte(); await bis('App bereit', () => js(`Boolean(document.querySelector('#inhalt h1'))`)); await js(`location.hash = '#heute'`); await seite('heute erledigt'); let d = await daten(); assert.deepEqual(d.pflanzen[0].verlauf.map((v) => [v.art, v.tag]), [['giessen', t]]); assert.equal(d.antwortNr, 2); foto('uebernommen'); schritt('App übernimmt das Gießen');
  // Mehrere Pflanzen: einzeln, später, noch feucht, alles ohne App
  await daten({ pflanzen: [p('bb', 'Ute', 0), p('cc', 'Kim', 0), p('dd', 'Bea', 0)] }); await js(`location.hash = '#mitteilungen'`); await js('location.reload()'); await seite('Mitteilungen sind an');
  await stelle(1); await bis('Mitteilung erscheint', () => mitteilungen().some((x) => x.includes('Ute ist thirsty')), 130); sh('cmd statusbar expand-notifications'); await bis('Drei einzelne', () => ['Ute', 'Kim', 'Bea'].every((n) => mitteilungen().some((x) => x.includes(`${n} ist thirsty`)))); await pause(1500); foto('drei'); schritt('Drei Pflanzen, drei Mitteilungen');
  // Knöpfe über ihre eigentlichen Aufträge auslösen: Zusammengeklappte Gruppen sehen je nach Android anders aus
  const druecke = (was, id, arten = '') => { sh(`su 0 am broadcast -n ${PAKET}/.Wecker -a knopf -d 'pflege://knopf/${was}/${id}?${arten}'`); };
  druecke('feucht', 'bb'); await bis('Ute verschoben', () => mitteilungen().some((x) => /Ute meldet sich (in \d+ Tagen|morgen) wieder/.test(x))); druecke('spaeter', 'cc'); await bis('Kim später', () => mitteilungen().some((x) => /Kim meldet sich (um|morgen um) \d+:\d+ Uhr wieder/.test(x))); foto('knoepfe');
  await bis('Nur Bea bleibt', () => { const m = mitteilungen(); return !m.some((x) => /Ute|Kim/.test(x)) && m.some((x) => x.includes('Bea ist thirsty')); }, 40); schritt('„Noch feucht“ und „In 3 Std.“ ohne App');
  sh('cmd statusbar collapse'); starte(); await bis('Termin verschoben', async () => (await daten()).pflanzen[0].aufgaben.giessen.faellig > t, 40); d = await daten(); assert.equal(d.pflanzen[1].aufgaben.giessen.faellig, t); schritt('App übernimmt „Noch feucht“');
  // Sechs Pflanzen: eine Sammelmitteilung
  await daten({ pflanzen: ['Ada', 'Bo', 'Cy', 'Di', 'Ed', 'Flo'].map((n) => p(n.toLowerCase(), n, 0)) }); await js(`location.hash = '#mitteilungen'`); await js('location.reload()'); await seite('Mitteilungen sind an'); await stelle(1);
  await bis('Sammelmitteilung', () => mitteilungen().some((x) => x.includes('6 Divas sind thirsty')), 130); sh('cmd statusbar expand-notifications'); await pause(1500); foto('sammel'); await tippe('(Alle gegossen)'); await bis('Alle versorgt', () => mitteilungen().some((x) => x.includes('Alle 6 sind versorgt'))); sh('cmd statusbar collapse'); starte();
  await bis('Alle übernommen', async () => (await daten()).pflanzen.every((x) => x.verlauf.length === 1), 40); schritt('Sechs Pflanzen, eine Mitteilung, „Alle gegossen“');
  // Vorschläge für Zimmer und Ort mit echter Tastatur: antippen, noch einmal antippen, Tastatur zu, wieder antippen. Nichts darf sich überdecken.
  {
    sh('settings put secure show_ime_with_hard_keyboard 1'); const d = (await daten()).pflanzen; ['', 'Badezimmer', 'Küche', 'Schlafzimmer', 'Wohnzimmer', 'Flur'].forEach((ort, i) => { d[i].ort = ort; d[i].platz = i ? 'Regal' : ''; }); await daten({ pflanzen: d }); await js(`location.hash = '#pflanze/ada'`); await js('location.reload()'); await bis('Zimmerfeld', () => js(`Boolean(document.getElementById('zimmer'))`)); await pause(1500);
    const tippFeld = async (wahl) => { await js(`(() => { const e = document.querySelector('${wahl}'), r = e.getBoundingClientRect(); if (!e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) e.scrollIntoView({ block: 'center' }); })()`); await pause(400); const r = await js(`(() => { const r = document.querySelector('${wahl}').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, devicePixelRatio]; })()`), w = baum().match(/class="android\.webkit\.WebView"[^>]*bounds="\[(\d+),(\d+)\]/); sh(`input tap ${Math.round(Number(w[1]) + r[0] * r[2])} ${Math.round(Number(w[2]) + r[1] * r[2])}`); await pause(1500); };
    const lage = () => js(`(() => { const k = document.getElementById('ortswahl').getBoundingClientRect(), f = document.getElementById('zimmer').getBoundingClientRect(), l = [...document.querySelectorAll('.ortswahl button')]; return { feld: document.activeElement.id, tastatur: document.body.classList.contains('tastatur'), leiste: document.getElementById('leiste').checkVisibility(), zahl: l.length, frei: k.top >= f.bottom && l.every((e) => { const r = e.getBoundingClientRect(); return r.bottom > innerHeight || e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }), ganz: k.bottom <= innerHeight + 1, fremd: document.querySelectorAll('datalist,[list]').length }; })()`);
    const auf = { feld: 'zimmer', tastatur: true, leiste: false, zahl: 5, frei: true, ganz: true, fremd: 0 };
    await tippFeld('#zimmer'); await bis('Tastatur offen', async () => (await lage()).tastatur, 20); foto('zimmer-1'); assert.deepEqual(await lage(), auf);
    await tippFeld('#zimmer'); foto('zimmer-2'); assert.deepEqual(await lage(), auf);
    sh('input keyevent 4'); await bis('Tastatur zu', async () => !(await lage()).tastatur, 20); await pause(800); foto('zimmer-3'); let x = await lage(); assert.ok(x.leiste && x.frei && x.zahl === 5, JSON.stringify(x));
    await tippFeld('#zimmer'); await bis('Tastatur wieder offen', async () => (await lage()).tastatur, 20); foto('zimmer-4'); assert.deepEqual(await lage(), auf);
    await tippFeld('.ortswahl [data-wert="Küche"]'); await bis('Zimmer gespeichert', async () => (await daten()).pflanzen[0].ort === 'Küche', 15); await bis('Leiste wieder da', async () => (await lage()).leiste, 15); foto('zimmer-5');
    await tippFeld('#platz'); await bis('Vorschlag für Ort', () => js(`document.querySelector('.ortswahl button').textContent === 'Regal'`)); foto('ort'); await tippFeld('.ortswahl button'); await bis('Ort gespeichert', async () => (await daten()).pflanzen[0].platz === 'Regal', 15);
    await js(`document.querySelector('[data-pflege=licht]').scrollIntoView({ block: 'center' })`); await tippFeld('[data-pflege=licht]'); foto('auswahl'); sh('input keyevent 4'); await pause(800); schritt('Zimmer und Ort: Vorschläge überdecken nichts, Menüleiste weicht der Tastatur');
  }
  // Nach einem Neustart steht der Wecker wieder
  await bis('Wecker', () => sh('dumpsys alarm').includes('klingeln')); adb('reboot'); await pause(5000); adb('wait-for-device'); await bis('Gerät fertig', () => sh('getprop sys.boot_completed') === '1', 150); sh('input keyevent 82');
  await bis('Wecker nach Neustart', () => sh('dumpsys alarm').includes('klingeln'), 90); schritt('Wecker überlebt den Neustart');
  // Eine neue Fassung kommt von selbst, ohne einen einzigen Tipp
  if (neuApk) {
    const fassung = () => Number(sh(`dumpsys package ${PAKET}`).match(/versionCode=(\d+)/)[1]), job = () => { try { sh(`cmd jobscheduler run -f ${PAKET} 1`); } catch (e) { console.log(String(e.message).slice(0, 200)); } };
    adb('reverse', 'tcp:8123', 'tcp:8123'); const vorher = fassung(); assert.ok(vorher < 99); nummer = 99;
    starte(); await seite('Ada', 60); assert.equal(await js('JSON.parse(PlantDaddyAndroid.status()).updates'), false); await js(`location.hash = '#einstellungen'`); await seite('Automatische Updates erlauben'); await js(`document.querySelector('[data-tu=updates]').click()`); await pause(3000); foto('erlauben');
    sh(`appops set ${PAKET} REQUEST_INSTALL_PACKAGES allow`); await pause(1000); starte(); await bis('Erlaubnis erkannt', () => js('JSON.parse(PlantDaddyAndroid.status()).updates'), 40);
    job(); await pause(8000); assert.equal(fassung(), vorher); schritt('Kein Update, solange die App offen ist');
    sh('input keyevent HOME'); await pause(1500); try { sh(`su 0 kill -9 $(pidof ${PAKET})`); } catch { /* schon beendet */ } await pause(1500);
    job(); await bis('Neue Fassung installiert', () => fassung() === 99, 60); await bis('Wecker nach Update', () => sh('dumpsys alarm').includes('klingeln'), 30); assert.equal((await (async () => { starte(); await seite('Ada', 60); return daten(); })()).pflanzen.length, 6); assert.equal(await js('PlantDaddyAndroid.version()'), 99); schritt('Neue Fassung installiert sich von selbst, Pflanzen und Wecker bleiben');
  }
  // Ohne Internet
  adb('reverse', '--remove-all'); server.close(); server.closeAllConnections(); starte(); await bis('App bereit', () => js(`Boolean(document.querySelector('#inhalt h1'))`), 60); await js(`location.hash = '#pflanzen'`); await seite('Ada'); foto('offline'); schritt('Läuft ohne Internet');
  console.log('Gerätetest ok'); process.exit(0);
})().catch(async (e) => { console.log('Seite:', await js(`location.hash + ' ' + document.body.innerText.slice(0, 600)`).catch(String)); try { foto('fehler'); console.log(adb('logcat', '-d', '-t', '80', '*:E')); } catch { /* Gerät weg */ } console.error(e); console.log(`::error::${String(e.message).replace(/\s+/g, ' ').slice(0, 400)}`); process.exit(1); });
