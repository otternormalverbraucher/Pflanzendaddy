// Theme „Brat“ samt Stroboskop: node tests/brat.cjs [Ordner für Bildschirmfotos]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.join(__dirname, '..'), ordner = process.argv[2], typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { let p = q.url.split('?')[0]; if (p === '/') p = '/index.html'; const f = path.join(wurzel, p); if (!f.startsWith(wurzel) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), fehler = [];
  const seite = async (mehr = {}) => { const s = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', ...mehr })).newPage(); s.setDefaultTimeout(5000); s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => m.type() === 'error' && fehler.push(m.text())); return s; };
  const s = await seite(); let nr = 0; const foto = async (n) => { if (ordner) await s.screenshot({ path: `${ordner}/${++nr}-${n}.png` }); };
  const beginn = async (x) => { await x.goto(url); await x.click('[data-tu=ohne-installation]'); await x.click('[data-tu=loslegen]'); await x.getByText('Hier stehen bald').waitFor(); };
  const pflanze = async (n) => { await s.goto(url + '#neu'); await s.click('[data-tu=hand]'); await s.fill('#name', 'gumm'); await s.click('text=Gummibaum'); await s.fill('#neu-spitzname', n); await s.click('[data-tu=anlegen]'); await s.locator('.waechst').waitFor(); };
  await beginn(s); await pflanze('Ada'); await pflanze('Bea');
  const thema = async (t) => { await s.goto(url + '#einstellungen'); await s.click(`label:has([value=${t}])`); await s.waitForFunction((x) => document.documentElement.dataset.thema === x, t); };
  await thema('brat'); assert.equal(await s.isChecked('#strobo'), false, 'Stroboskop muss anfangs aus sein'); await s.waitForTimeout(400); await foto('einstellungen');
  const giessen = async () => { await s.goto(url + '#heute'); await s.locator('.durst .giess').first().click(); };
  const zurueck = async () => { await s.click('text=Ups, zurück'); await s.locator('.durst').waitFor(); };
  // Aus: kein Blitz. Erste von zwei Pflanzen: auch später nie ein Blitz.
  await giessen(); await s.locator('.l-bestimmt').waitFor(); await giessen(); await s.locator('.l-froh').waitFor(); assert.equal(await s.locator('.licht').count(), 0); await s.waitForTimeout(400); await foto('froh'); await zurueck();
  await s.goto(url + '#einstellungen'); await s.check('#strobo'); await s.waitForTimeout(200); await s.reload(); await s.waitForFunction(() => document.getElementById('strobo')?.checked);
  // An: jedes Mal, wenn die letzte durstige Pflanze gegossen wurde, und nach zwei Sekunden vorbei
  const blitze = () => s.evaluate(() => new Promise((ok) => { const l = document.querySelector('.licht'), a = performance.now(); let n = 0, hell; const f = () => { if (!l.isConnected) return ok({ n, ms: performance.now() - a }); const x = +getComputedStyle(l).opacity < .4; if (x && hell === false) n++; hell = x; requestAnimationFrame(f); }; f(); }));
  await giessen(); await s.locator('.licht').waitFor({ state: 'attached' }); const m = await blitze(); assert.ok(m.ms > 1600 && m.ms < 2400 && m.n >= 12 && m.n <= 22, JSON.stringify(m));
  await zurueck(); await giessen(); await s.locator('.licht').waitFor({ state: 'attached' }); await s.mouse.click(100, 300); assert.equal(await s.locator('.licht').count(), 0, 'Tippen beendet');
  // Anderes Theme: kein Blitz
  await zurueck(); await thema('standard'); await giessen(); await s.locator('.l-froh').waitFor(); await s.waitForTimeout(200); assert.equal(await s.locator('.licht').count(), 0);
  assert.ok((await s.locator('.daddy image').first().getAttribute('href')).endsWith('koerper.png'));
  // „Bewegung reduzieren“
  const r = await seite({ reducedMotion: 'reduce' }); await beginn(r); await r.goto(url + '#einstellungen'); await r.click('label:has([value=brat])'); assert.ok(await r.locator('#strobo').isDisabled());
  assert.deepEqual(fehler, []); console.log('Brat ok', m); await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
