// Anrede und Puppy-Farbe in den Einstellungen: node tests/anrede.cjs [Ordner für Bildschirmfotos]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.join(__dirname, '..'), ordner = process.argv[2], typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(wurzel, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((ok) => server.listen(0, ok)); const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), fehler = [];
  const s = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE', serviceWorkers: 'block' })).newPage(); s.setDefaultTimeout(6000); s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  const text = (t) => s.getByText(t).first().waitFor(), foto = async (n) => { await s.waitForTimeout(400); assert.ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n); if (ordner) await s.screenshot({ path: `${ordner}/${n}.png`, fullPage: true }); };
  const art = (id) => s.click(`label:has([name=anrede][value=${id}])`), maske = () => s.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--held-bestimmt').trim());
  await s.goto(url); await s.click('[data-tu=ohne-installation]'); await text('Let’s go, Daddy!'); await s.click('[data-tu=loslegen]'); await text('Hey, Daddy!');
  await s.goto(url + '#einstellungen'); assert.ok(await s.locator('#rufname').isHidden()); await art('diva'); await text('„Hey, Diva!“'); await s.goto(url + '#pflanzen'); await text('Deine Girls'); await text('Neues Girl'); await s.reload(); await text('Deine Girls');
  await s.goto(url + '#einstellungen'); await art('name'); await s.fill('#rufname', 'Alex <3'); await s.locator('#rufname').blur(); await text('„Hey, Alex 3!“'); await s.fill('#rufname', 'Alex'); await s.locator('#rufname').blur(); await text('„Hey, Alex!“'); await foto('anrede'); await s.goto(url + '#heute'); await s.reload(); await text('Hey, Alex!');
  // Maskenfarbe nur im Puppy Modus, bleibt nach dem Neuladen und kommt schon vor dem ersten Zeichnen
  await s.goto(url + '#einstellungen'); assert.ok(await s.locator('#maskenkasten').isHidden()); await s.click('label:has([value=puppy])'); assert.equal(await s.locator('[name=maske]').count(), 12); const blau = await maske(); assert.match(blau, /^#[0-9a-f]{6}$/); await foto('puppy');
  await s.click('label:has([name=maske][value=lila])'); const lila = await maske(); assert.notEqual(lila, blau); await s.goto(url + '#heute'); await s.reload(); await s.locator('.maske').waitFor(); assert.equal(await maske(), lila); assert.equal(await s.getAttribute('#randfarbe', 'content'), await s.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--held-froh').trim()));
  await s.goto(url + '#einstellungen'); await s.click('label:has([value=standard])'); assert.ok(await s.locator('#maskenkasten').isHidden()); assert.equal(await s.locator('.maske').count(), 0);
  assert.deepEqual(fehler, []); console.log('Anrede ok'); await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
