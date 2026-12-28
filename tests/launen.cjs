// Alle Launen eines Themes als Bilder: node tests/launen.cjs <Ordner> [Theme]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.join(__dirname, '..'), [, , ordner, thema = 'noel'] = process.argv, typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(wurzel, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((ok) => server.listen(0, ok)); const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), fehler = [];
  const s = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE', serviceWorkers: 'block' })).newPage(); s.setDefaultTimeout(6000); s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  await s.goto(url); await s.click('[data-tu=ohne-installation]'); await s.click('[data-tu=loslegen]'); await s.getByText('Hier stehen bald').waitFor();
  const { plus, tagVon } = await import('../kern.js'), t = tagVon(new Date());
  const setze = async (tage, mehr = {}) => { const pflanzen = tage.map((n, i) => ({ id: 'abcde'[i], art: ['Monstera deliciosa', 'Mammillaria', 'Phalaenopsis amabilis', 'Nephrolepis exaltata', 'Calathea'][i], deutsch: ['Fensterblatt', 'Warzenkaktus', 'Schmetterlingsorchidee', 'Schwertfarn', 'Korbmarante'][i], gattung: '', familie: '', spitzname: ['Moni', 'Cher', '', 'Fern', ''][i], ort: 'Bad', standort: 'drinnen', vorschau: '', verlauf: [], aufgaben: { giessen: { faellig: plus(t, n), zuletzt: plus(t, -9), runde: 1 } } }));
    await s.evaluate((x) => new Promise((ok) => { const r = indexedDB.open('pflanzendaddy'); r.onsuccess = () => { const l = r.result.transaction('daten', 'readwrite').objectStore('daten'), q = l.get('daten'); q.onsuccess = () => { l.put({ ...q.result, urlaube: [], ...x }, 'daten').onsuccess = () => ok(); }; }; }), { pflanzen, thema, ...mehr }); await s.goto(url + '#heute'); await s.reload(); await s.locator('.daddy').waitFor(); };
  const foto = async (n) => { await s.waitForTimeout(450); assert.ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n); if (ordner) await s.screenshot({ path: `${ordner}/${n}.png` }); };
  for (const [n, tage] of [['froh', [3, 4, 5]], ['bestimmt', [0, 4, 5, 5, 5]], ['nervoes', [-2, -2, 0, 5, 5]], ['panisch', [-3, -3, -3]]]) { await setze(tage); assert.equal(await s.locator(`.l-${n}`).count(), 1, `${n}: ${await s.locator('.held').getAttribute('class')}`); await foto(n); }
  await setze([3, 4], { urlaube: [{ id: 'u', name: '', von: plus(t, -2), bis: plus(t, 5) }] }); await foto('urlaub');
  await setze([0, 4, 5]); await s.click('.durst .giess'); await s.locator('.party').waitFor(); await s.waitForTimeout(900); await foto('party');
  await s.goto(url + '#pflanzen'); await foto('pflanzen'); await s.goto(url + '#pflanze/a'); await foto('pflanze'); await s.goto(url + '#kalender'); await foto('kalender'); await s.goto(url + '#einstellungen'); await foto('einstellungen');
  await s.setViewportSize({ width: 320, height: 700 }); await setze([0, 4, 5]); await foto('schmal');
  assert.deepEqual(fehler, []); console.log('Launen ok:', thema); await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
