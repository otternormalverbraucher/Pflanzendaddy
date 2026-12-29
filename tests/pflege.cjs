// Angaben je Pflanze und Rückmeldungen: node tests/pflege.cjs [Ordner für Bildschirmfotos], THEMA=dunkel|brat|noel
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
  const pflanze = async (id) => (await db('lies')).pflanzen.find((x) => x.id === id), was = (w) => s.locator(`[data-pflege=${w}]`), hinweis = () => s.locator('#pflege .tipp').textContent();
  // Heute: noch feucht verschiebt, rückgängig stellt wieder her
  await s.reload(); await foto('heute'); await s.click('[data-karte=aa] [data-was=feucht]'); await text('Gemerkt. Moni'); let p1 = await pflanze('aa'); assert.ok(p1.aufgaben.giessen.faellig > t && p1.lern.faktor > 1); await foto('gemerkt');
  await s.click('text=Ups, zurück'); await s.locator('[data-karte=aa] [data-was=feucht]').waitFor(); p1 = await pflanze('aa'); assert.equal(p1.aufgaben.giessen.faellig, t); assert.equal(p1.lern, undefined);
  // Pflanzenseite: Angaben wirken sofort, ohne die Seite neu aufzubauen
  await s.goto(url + '#pflanze/ee'); await was('licht').waitFor(); const vorher = (await pflanze('ee')).aufgaben.giessen.faellig; await foto('pflanze', true);
  const karte = () => s.locator('#giessart').innerText(); assert.match(await karte(), /mittleren Topf/); const mlvor = await karte(); await was('groesse').selectOption('klein'); await s.waitForFunction((x) => document.getElementById('giessart').innerText !== x, mlvor); assert.match(await karte(), /ml/); await was('groesse').selectOption('');
  await was('licht').selectOption('schattig'); await s.waitForFunction(() => /Richtwert/.test(document.querySelector('#pflege .tipp').textContent)); await was('groesse').selectOption('gross'); await was('heizung').check(); await was('heizung').uncheck(); await s.waitForTimeout(100);
  let e = await pflanze('ee'); assert.deepEqual(e.pflege, { licht: 'schattig', groesse: 'gross' }); assert.ok(e.aufgaben.giessen.faellig > vorher); assert.ok(await s.evaluate(() => [...document.querySelectorAll('.balken i')].every((b) => b.style.width)));
  await was('topf').selectOption('ohne'); assert.match(await hinweis(), /staut/); assert.match(await karte(), /Schluckweise/); await foto('angaben', true);
  await s.click('[data-was=trocken]'); await text('ist jetzt dran'); e = await pflanze('ee'); assert.equal(e.aufgaben.giessen.faellig, t); assert.ok(e.lern.faktor < 1); await s.goto(url + '#heute'); await s.locator('[data-karte=ee] .giess[data-art=giessen]').waitFor(); await s.goto(url + '#pflanze/ee'); await was('topf').waitFor(); assert.match(await hinweis(), /schneller/);
  await was('topf').selectOption('selbst'); await s.locator('.stand >> text=Wasserstand').waitFor(); assert.equal(await was('substrat').count(), 0); assert.match(await hinweis(), /Minimum/); await s.waitForTimeout(100); e = await pflanze('ee'); assert.equal(e.tankSeit, t); assert.equal(e.lern, undefined); await foto('tank', true);
  await s.reload(); await was('topf').waitFor(); assert.equal(await was('topf').inputValue(), 'selbst');
  // Beim Anlegen ist alles schon da
  await s.goto(url + '#neu'); await s.click('[data-tu=hand]'); await s.fill('#name', 'gumm'); await s.click('text=Gummibaum'); await was('wind').waitFor({ state: 'detached' }); await s.click('text=Draußen'); await was('wind').check(); await was('licht').selectOption('sonnig'); await was('topf').selectOption('loch'); await was('material').selectOption('ton'); await s.fill('#neu-spitzname', 'Gummi'); assert.ok(await was('wind').isChecked()); await foto('neu', true); await s.check('#gegossen'); await s.click('[data-tu=anlegen]'); await text('Gummi');
  const g = (await db('lies')).pflanzen[0]; assert.deepEqual(g.pflege, { wind: true, licht: 'sonnig', topf: 'loch', material: 'ton' }); assert.ok(g.aufgaben.giessen.faellig > t);
  await s.setViewportSize({ width: 320, height: 700 }); for (const z of ['heute', 'pflanze/ee', `pflanze/${g.id}`]) { await s.goto(url + '#' + z); await s.reload(); await s.locator('.rund').first().waitFor(); await foto(`schmal-${z.slice(0, 5)}`, true); }
  assert.deepEqual(fehler, []); console.log('Pflege ok'); await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
