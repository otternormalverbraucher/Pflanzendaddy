// Kalender, mehrere Urlaube, Mitteilungen: node tests/kalender.cjs [Ordner für Bildschirmfotos], THEMA=dunkel|brat
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.join(__dirname, '..'), ordner = process.argv[2], typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { let p = q.url.split('?')[0]; if (p === '/') p = '/index.html'; const f = path.join(wurzel, p); if (!f.startsWith(wurzel) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), fehler = [];
  const s = await (await b.newContext({ permissions: ['clipboard-read', 'clipboard-write'],  viewport: { width: 390, height: 844 }, locale: 'de-DE', timezoneId: 'Europe/Berlin', serviceWorkers: 'block' })).newPage(); s.setDefaultTimeout(6000);
  s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  let nr = 0; const foto = async (n, ganz = false) => { await s.waitForTimeout(400); if (ordner) await s.screenshot({ path: `${ordner}/${++nr}-${n}.png`, fullPage: ganz }); assert.ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n} läuft seitlich über`); };
  const text = (t) => s.getByText(t).first().waitFor();
  const { plus, tagVon } = await import('../kern.js'), t = tagVon(new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' })));
  const db = (tu, x) => s.evaluate(([tu, x]) => new Promise((ok) => { const r = indexedDB.open('pflanzendaddy'); r.onsuccess = () => { const l = r.result.transaction('daten', 'readwrite').objectStore('daten'), q = l.get('daten'); q.onsuccess = () => { const d = q.result; if (tu === 'lies') return ok(d); Object.assign(d, x); l.put(d, 'daten').onsuccess = () => ok(); }; }; }), [tu, x]);
  const setze = async (x) => { await db('setze', x); await s.goto(url + '#heute'); await s.reload(); };
  await s.goto(url); await s.click('[data-tu=ohne-installation]'); await s.click('[data-tu=loslegen]'); await text('Hier stehen bald');
  const jpeg = await s.evaluate(() => { const c = document.createElement('canvas'); c.width = 270; c.height = 360; const x = c.getContext('2d'); x.fillStyle = '#486'; x.fillRect(0, 0, 270, 360); x.fillStyle = '#fc6'; x.fillRect(90, 120, 90, 90); return c.toDataURL('image/jpeg'); });
  const p = (id, art, deutsch, spitzname, ort, bis, seit, mehr = {}) => ({ id, art, deutsch, gattung: '', familie: '', spitzname, ort, standort: 'drinnen', vorschau: '', verlauf: [], aufgaben: { giessen: { faellig: plus(t, bis), zuletzt: plus(t, seit), runde: 1 }, duengen: { faellig: plus(t, 90), zuletzt: null, runde: 1 } }, ...mehr });
  const basis = () => [p('aa', 'Monstera deliciosa', 'Fensterblatt', 'Moni', 'Wohnzimmer', 0, -12), p('bb', 'Nephrolepis exaltata', 'Schwertfarn', 'Fern', 'Bad', 0, -6, { vorschau: jpeg }), p('cc', 'Phalaenopsis amabilis', 'Schmetterlingsorchidee', '', 'Schlafzimmer <b>', 1, -11), p('dd', 'Mammillaria', 'Warzenkaktus', 'Cher', 'Büro', 30, -15), { ...p('ee', 'Calathea', 'Korbmarante', 'Calla', '', 5, -2), ort: undefined }];
  await setze({ pflanzen: basis(), thema: process.env.THEMA || 'standard', gefeiert: t });
  const wahl = (n, w) => s.click(`label:has([name=${n}][value="${w}"])`);
  // Je Pflanze zurücknehmen, auch wenn die Meldung längst weg ist oder die App neu geöffnet wurde
  const termin = async (id) => (await db('lies')).pflanzen.find((p) => p.id === id).aufgaben.giessen, dran = await s.locator('.durst .giess[data-art=giessen]').first().getAttribute('data-id'), davor = await termin(dran);
  await s.click(`.durst .giess[data-id="${dran}"]`); await text('1 heute erledigt'); assert.equal(await s.locator('[data-tu=ruecknahme]:visible').count(), 0); await s.reload(); await text('1 heute erledigt'); await foto('erledigt-zu'); await s.click('.erledigt summary'); await s.locator('[data-tu=ruecknahme]').scrollIntoViewIfNeeded(); await foto('heute-erledigt'); assert.notEqual((await termin(dran)).faellig, davor.faellig);
  await s.click('[data-tu=ruecknahme]'); await text('zurückgenommen'); assert.equal((await termin(dran)).faellig, davor.faellig); assert.equal(await s.locator('[data-tu=ruecknahme]').count(), 0); await s.click('text=Doch gegossen'); await s.locator('[data-tu=ruecknahme]').waitFor();
  await s.goto(url + '#pflanze/' + dran); await text('Zuletzt heute'); await foto('pflanze'); await s.click('[data-tu=ruecknahme]'); await text('zurückgenommen'); assert.equal((await termin(dran)).faellig, davor.faellig); await s.goto(url + '#heute'); await s.reload(); await s.locator('.durst').first().waitFor();
  // Kalender: heute gewählt, Aufgaben von heute, Zukunft nur Vorschau
  await s.click('#leiste a[href="#kalender"]'); await s.locator('.monat .heute[aria-pressed=true]').waitFor(); assert.equal(await s.locator('.tagesliste li').count(), 2); await foto('kalender'); assert.equal(await s.locator('#leiste [aria-current]').getAttribute('href'), '#kalender');
  await s.click('[aria-label="Nächster Monat"]'); assert.ok(await s.locator('.monat i').count() > 5); await s.locator('.monat button:has(i)').first().click(); await text('Voraussichtlich'); await foto('naechster-monat'); await s.click('text=Zurück zu heute'); await s.locator('.monat .heute').waitFor();
  // Zwei Urlaube, einer im übernächsten Jahr, Überschneidung wird abgelehnt
  const eintragen = async (name, von, bis) => { await s.click('text=Urlaub eintragen'); await s.fill('#reise-name', name); await s.fill('#reise-von', von); await s.fill('#reise-bis', bis); };
  await eintragen('Lissabon <3', plus(t, 5), plus(t, 26)); await foto('neuer-urlaub'); await s.click('text=Urlaub speichern'); await s.locator('.frei-tag').first().waitFor(); await foto('urlaub-im-kalender');
  await eintragen('Doppelt', plus(t, 20), plus(t, 30)); await text('Überschneidet sich mit „Lissabon <3“'); assert.equal(await s.locator('text=Urlaub speichern').count(), 0); await s.goto(url + '#kalender');
  const j = Number(t.slice(0, 4)) + 2; await eintragen('Japan', `${j}-04-01`, `${j}-04-20`); await s.click('text=Urlaub speichern'); await text(`April ${j}`); assert.equal(await s.locator('.frei-tag').count(), 20); await s.locator('.reisen').last().scrollIntoViewIfNeeded(); await foto('urlaube'); assert.equal(await s.locator('.reisen li').count(), 2);
  await s.click('text=Japan'); await s.fill('#reise-name', 'Tokio'); await s.locator('#reise-name').blur(); await s.waitForFunction(() => document.querySelector('h1').textContent === 'Tokio'); await s.click('text=Urlaub löschen'); await text('Urlaub gelöscht'); await s.click('text=Ups, zurück'); await text('Tokio');
  let d = await db('lies'); assert.deepEqual(d.urlaube.map((u) => u.name), ['Lissabon <3', 'Tokio']);
  // Mitteilungen
  await s.goto(url + '#heute'); await s.click('[aria-label="Mitteilungen, aus"]'); await foto('mitteilungen-aus', true); await wahl('zeit', '08:00'); await wahl('adhs', 'sanft'); assert.equal(await s.locator('.banner li').count(), 3);
  await wahl('adhs', 'stark'); assert.equal(await s.locator('.banner li').count(), 6); await wahl('zeit', 'eigen'); await s.fill('#uhrzeit', '18:30'); await text('18:30 Uhr'); await wahl('zeit', '18:00'); assert.ok(await s.locator('#eigenezeit').isHidden());
  d = await db('lies'); assert.equal(d.uhrzeit, '18:00'); assert.equal(d.mitteilung.adhs, 'stark');
  await s.click('text=Mitteilungen einschalten'); await foto('einrichten', true); await s.locator('[data-tu=kopieren]').nth(2).click(); assert.equal(await s.evaluate(() => navigator.clipboard.readText()), '🪴.*'); await text('Kopiert.'); await s.click('text=Probelauf starten'); assert.equal((await db('lies')).kurzbefehl, false); await s.click('text=Kam an, jetzt einschalten'); await s.click('text=Ja, alles gut'); await text('Mitteilungen sind an'); await wahl('zeit', '08:00'); await text('Deine Termine haben sich geändert'); await foto('mitteilungen-an', true);
  await s.uncheck('#m-giessen'); await s.uncheck('#m-duengen'); await text('Wähle oben aus'); await s.check('#m-giessen');
  // Was das iPhone bekommt: eine Zeile je Mitteilung, nie doppelt
  const link = s.waitForRequest((r) => r.url().startsWith('shortcuts:'), { timeout: 1500 }).catch(() => null); await s.click('text=Mitteilungen aktualisieren'); await link; d = await db('lies'); const z = d.unterwegs.zeilen; assert.ok(z.length > 3 && z.every((x) => /^🪴 [^|]+\|\d{4}-\d\d-\d\d \d\d:\d\d$/.test(x)), z[0]); assert.equal(new Set(z.map((x) => x.split('|')[1])).size, z.length);
  await s.click('text=Ja, alles gut'); await s.click('text=Mitteilungen ausschalten'); await text('Noch aus'); await text('Hat es geklappt?'); assert.deepEqual((await db('lies')).unterwegs.zeilen, []);
  await s.goto(url + '#einstellungen'); await foto('mehr');
  for (const w of [320, 720]) { await s.setViewportSize({ width: w, height: 800 }); for (const z of ['kalender', 'mitteilungen', 'heute']) { await s.goto(url + '#' + z); await foto(`${z}-${w}`); } }
  assert.deepEqual(fehler.filter((x) => !/shortcuts:|ERR_UNKNOWN_URL_SCHEME/.test(x)), []); console.log('Kalender ok'); await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
