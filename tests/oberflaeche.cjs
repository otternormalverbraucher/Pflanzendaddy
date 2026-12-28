// Durchlauf im Browser: node tests/oberflaeche.cjs [Ordner für Bildschirmfotos]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.join(__dirname, '..'), ordner = process.argv[2];
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(wurzel, p); if (!f.startsWith(wurzel) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/?kurzbefehl`;
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'de-DE', timezoneId: 'Europe/Berlin', colorScheme: process.env.DUNKEL ? 'dark' : 'light', serviceWorkers: 'block' });
  const s = await c.newPage(); s.setDefaultTimeout(5000);
  const fehler = []; s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => m.type() === 'error' && !/shortcuts:|ERR_UNKNOWN_URL_SCHEME/.test(m.text()) && fehler.push(m.text()));
  let anfrage; await c.route('https://my-api.plantnet.org/**', async (r) => { anfrage = r.request(); await r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, json: { results: [
    { score: 0.873, species: { scientificNameWithoutAuthor: 'Monstera deliciosa', genus: { scientificNameWithoutAuthor: 'Monstera' }, family: { scientificNameWithoutAuthor: 'Araceae' }, commonNames: ['Fensterblatt'] } },
    { score: 0.004, species: { scientificNameWithoutAuthor: 'Rebutia minuscula', family: { scientificNameWithoutAuthor: 'Cactaceae' }, commonNames: ['<b>Böse</b>'] } }] } }); });
  await s.addInitScript(() => { window.zwischenablage = ''; Object.defineProperty(navigator, 'clipboard', { value: { readText: async () => window.zwischenablage } }); });
  let nr = 0; const foto = async (n) => { if (ordner) { await s.waitForTimeout(/regen|sashay|breite/.test(n) ? 0 : 380); await s.screenshot({ path: `${ordner}/${++nr}-${n}.png` }); }
    assert.ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n} läuft seitlich über`); };
  // Wasserstand bleibt ein schmaler Balken
  const balkenOk = async () => assert.ok(await s.evaluate(() => [...document.querySelectorAll('.balken')].every((b) => b.offsetHeight === 12 && b.firstChild.style.width)));
  const text = (t) => s.getByText(t).first().waitFor();

  await s.goto(url); await text('auf deinen Home-Bildschirm'); await foto('installieren');
  await s.click('[data-tu=ohne-installation]'); await s.fill('#start-schluessel', 'geheim'); await foto('start'); await s.click('[data-tu=loslegen]'); await text('Hier stehen bald'); assert.ok(await s.locator('.l-froh .g-froh').count()); await foto('leer');
  if (process.env.DUNKEL) { await s.goto(url + '#einstellungen'); await s.click('text=Dieselben Farben bei Nacht'); assert.ok(await s.locator('#strobokasten').isHidden()); await s.waitForFunction(() => document.documentElement.dataset.thema === 'dunkel'); await s.waitForTimeout(400); await foto('themen'); await s.reload(); await s.waitForFunction(() => document.querySelector('[name=thema][value=dunkel]')?.checked && document.documentElement.dataset.thema === 'dunkel'); await s.goto(url + '#heute'); }
  // Foto
  await s.click('text=Pflanze hinzufügen'); await foto('neu');
  await s.setInputFiles('#fotowahl', path.join(wurzel, 'bilder/plant-daddy-2-512.png')); await text('Who is she?');
  assert.ok(anfrage.url().includes('api-key=geheim') && anfrage.postDataBuffer().includes('name="organs"')); assert.equal(await s.locator('.treffer b b').count(), 0); await foto('treffer');
  await s.click('[data-tu=treffer] >> nth=0'); await s.fill('#neu-spitzname', 'Moni <3'); await foto('angaben'); await s.click('[data-tu=anlegen]');
  await s.waitForFunction(() => location.hash === '#pflanzen'); await text('Moni <3'); await s.goto(url + '#heute'); await text('Eine Diva ist thirsty'); await text('Heute gießen'); await text('Noch keine Mitteilungen'); await foto('heute');
  // Von Hand
  await s.goto(url + '#neu'); await s.click('[data-tu=hand]'); await s.fill('#name', 'gumm'); await s.click('text=Gummibaum'); await s.click('text=Draußen'); await s.click('text=Heute schon gegossen'); await s.click('[data-tu=anlegen]'); await s.locator('.waechst').waitFor();
  await s.goto(url + '#pflanzen'); await text('Gummibaum'); await foto('pflanzen');
  await s.waitForTimeout(900); await s.click('text=Moni <3'); await text('Giftnotruf'); await text('Aroid-Mix'); await s.locator('.gross').waitFor(); await foto('details'); await s.evaluate(() => scrollTo(0, 900)); await foto('details-unten');
  // Abhaken und Rückgängig
  await s.goto(url + '#heute'); await s.click('.durst .giess'); await s.waitForTimeout(350); await foto('regen'); await s.locator('.l-froh').waitFor(); await s.locator('.party').waitFor(); await s.waitForTimeout(600); await foto('erledigt'); assert.equal(await s.locator('.durst').count(), 0);
  await s.click('text=Ups, zurück'); await s.locator('.l-bestimmt').waitFor(); assert.equal(await s.locator('.durst li').count(), 1);
  // Doppelt tippen zählt nur einmal
  await s.dblclick('.durst .giess'); await s.locator('.l-froh').waitFor(); await s.click('text=Ups, zurück'); await s.locator('.l-bestimmt').waitFor();
  // Kurzbefehl: Haken kommt zurück, danach ist der Abgleich wieder fällig, dann ruhig
  await s.goto(url + '#kurzbefehl'); await foto('kurzbefehl');
  await s.click('[data-tu=eingerichtet]'); await text('Kurzbefehl gelaufen?'); await foto('rueckkehr');
  await s.reload(); await text('Kurzbefehl gelaufen?');
  await s.click('[data-tu=uebernehmen]'); await text('noch nicht durchgelaufen');
  const zeile = await s.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pflanzendaddy'); r.onsuccess = () => { const q = r.result.transaction('daten').objectStore('daten').get('daten'); q.onsuccess = () => { const p = q.result.pflanzen.find((x) => x.spitzname); ok(`pd-${p.id}-giessen-${p.aufgaben.giessen.runde}`); }; }; }));
  await s.evaluate((z) => { window.zwischenablage = `pflanzendaddy\n${z}|${new Date().toISOString()}`; }, zeile);
  await s.click('[data-tu=uebernehmen]'); await text('Ein Haken übernommen'); assert.equal(await s.locator('.durst').count(), 0); await text('Erinnerungen sind nicht aktuell');
  await s.click('[data-tu=abgleichen]'); await s.evaluate(() => { window.zwischenablage = 'pflanzendaddy'; }); await s.click('[data-tu=uebernehmen]'); await text('Alles abgeglichen'); assert.equal(await s.locator('.hinweis').count(), 0);
  // Sicherung und Wiederherstellung
  await s.goto(url + '#einstellungen'); await foto('einstellungen');
  const [d] = await Promise.all([s.waitForEvent('download'), s.click('[data-tu=sicherung]')]); const datei = await d.path(); const inhalt = fs.readFileSync(datei, 'utf8'); assert.ok(!inhalt.includes('geheim'), 'Schlüssel in Sicherung');
  s.on('dialog', (x) => x.accept());
  await s.goto(url + '#pflanzen'); await s.click('text=Moni <3'); await s.click('[data-tu=loeschen]'); await foto('loeschen'); await s.click('text=Shantay'); await s.waitForFunction(() => !document.querySelector('dialog')); assert.equal(await s.locator('.gross').count(), 1); await s.click('[data-tu=loeschen]'); await s.click('text=Sashay away'); await s.locator('.sashay').waitFor(); await s.waitForTimeout(500); await foto('sashay'); await s.waitForFunction(() => document.querySelectorAll('.gitter a:not(.dazu)').length === 1);
  await s.goto(url + '#einstellungen'); await s.setInputFiles('#wiederherstellen', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(inhalt) }); await text('Sicherung eingelesen'); assert.equal(await s.locator('.gitter a:not(.dazu)').count(), 2);
  if (process.env.DUNKEL) assert.equal(await s.evaluate(() => document.documentElement.dataset.thema), 'dunkel');
  await s.click('text=Moni <3'); await s.locator('.gross').waitFor();
  // Alle Pflanzen überfällig: Panik
  await s.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pflanzendaddy'); r.onsuccess = () => { const l = r.result.transaction('daten', 'readwrite').objectStore('daten'), q = l.get('daten'); q.onsuccess = () => { q.result.pflanzen.forEach((p) => { p.aufgaben.giessen.faellig = '2026-01-01'; }); l.put(q.result, 'daten').onsuccess = ok; }; }; }));
  await s.goto(url + '#heute'); await s.reload(); await s.locator('.l-panisch').waitFor(); await s.waitForTimeout(500); await foto('panik'); await s.goto(url + '#pflanzen'); await s.waitForTimeout(500); await balkenOk(); await foto('durstig');
  for (const w of [320, 720]) { await s.setViewportSize({ width: w, height: 800 }); for (const z of ['heute', 'pflanzen', 'einstellungen', 'neu']) { await s.goto(url + '#' + z); await s.waitForTimeout(360); await foto(`breite-${w}-${z}`); } }
  assert.deepEqual(fehler, []); console.log('Oberfläche ok'); await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
