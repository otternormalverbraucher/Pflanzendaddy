// Update unter den Bedingungen von GitHub Pages (Dateien gelten zehn Minuten als frisch): node tests/update.cjs [alter Commit]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), assert = require('assert');
const jetzt = path.join(__dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pd-')), alt = path.join(tmp, 'alt'), neuer = path.join(tmp, 'neuer');
fs.mkdirSync(alt); execFileSync('tar', ['x', '-C', alt], { input: execFileSync('git', ['-C', jetzt, 'archive', process.argv[2] || 'cfc423b'], { maxBuffer: 1e9 }) });
fs.cpSync(jetzt, neuer, { recursive: true, filter: (f) => !/\.git$|node_modules/.test(f) });
for (const [f, a, b] of [['texte.js', 'export const GEGOSSEN', "document.documentElement.dataset.probe = 'neuer';\nexport const GEGOSSEN"], ['sw.js', /pflanzendaddy-\d+/, 'pflanzendaddy-999']]) fs.writeFileSync(path.join(neuer, f), fs.readFileSync(path.join(neuer, f), 'utf8').replace(a, b));
const anzahl = fs.readFileSync(path.join(jetzt, 'sw.js'), 'utf8').match(/DATEIEN = \[(.*?)\]/)[1].split(',').length;
const lager = fs.readFileSync(path.join(jetzt, 'sw.js'), 'utf8').match(/pflanzendaddy-\d+/)[0];
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
let w = alt; const server = http.createServer((q, r) => { let p = q.url.split('?')[0]; if (p === '/') p = '/index.html'; const f = path.join(w, p); if (!f.startsWith(w) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain', 'cache-control': 'max-age=600' }); r.end(fs.readFileSync(f)); });
let seite;
(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 } }), fehler = [];
  const oeffnen = async () => { const s = seite = await c.newPage(); s.setDefaultTimeout(8000); s.on('pageerror', (e) => fehler.push(e.message)); await s.goto(url); return s; };
  // Selbst wiederholt gefragt: waitForFunction wartet bei asynchronen Prüfungen nicht zuverlässig.
  const lagerIst = async (s, n) => { for (let i = 0; i < 80; i++) { if (await s.evaluate(async ([n, anzahl]) => { const l = await caches.keys(); return navigator.serviceWorker.controller?.state === 'activated' && l.length === 1 && l[0] === n && (await (await caches.open(n)).keys()).length >= anzahl; }, [n, anzahl]).catch(() => false)) return; await s.waitForTimeout(100); } throw new Error(`Fassung ${n} wird nicht aktiv`); };
  let s = await oeffnen(); await s.click('[data-tu=ohne-installation]'); await s.click('[data-tu=loslegen]'); await s.getByText('Hier stehen bald').waitFor();
  await s.goto(url + '#neu'); await s.click('[data-tu=hand]'); await s.fill('#name', 'gumm'); await s.click('text=Gummibaum'); await s.fill('#neu-spitzname', 'Alte Dame'); await s.click('[data-tu=anlegen]'); await s.getByText('Alte Dame').first().waitFor(); await s.waitForTimeout(500); await s.close();
  // Alte Fassung mit dem Fehler: spätestens beim zweiten Öffnen aktuell
  w = jetzt; s = await oeffnen(); await lagerIst(s, lager); await s.close(); s = await oeffnen(); await s.locator('[aria-label=Urlaub]').waitFor(); await s.getByText('Alte Dame').first().waitFor(); console.log('Von alt auf jetzt: ok, Pflanze noch da'); await s.waitForTimeout(500);
  // Während die App offen ist, erscheint eine neuere Fassung: Hinweis, Eingaben bleiben
  await s.goto(url + '#pflanzen'); await s.getByText('Alte Dame').click(); await s.locator('#platz').waitFor(); await s.waitForTimeout(8000); w = neuer; await s.fill('#platz', 'Regal');
  await s.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await s.getByText('Eine neue Version ist da').waitFor(); assert.equal(await s.inputValue('#platz'), 'Regal'); await s.close();
  s = await oeffnen(); await s.waitForFunction(() => document.documentElement.dataset.probe === 'neuer'); console.log('Nächstes Update: sofort beim Öffnen da'); await lagerIst(s, 'pflanzendaddy-999'); await s.close();
  // Neuere Fassung schon beim ersten Öffnen, ganz ohne offene App
  fs.appendFileSync(path.join(neuer, 'kern.js'), "\ndocument.documentElement.dataset.probe2 = 'ja';\n"); s = await oeffnen(); await s.waitForFunction(() => document.documentElement.dataset.probe2 === 'ja', null, { timeout: 3000 }); console.log('Update beim ersten Öffnen: ok');
  await s.waitForTimeout(500); server.close(); server.closeAllConnections(); await s.reload(); await s.getByText('Alte Dame').first().waitFor(); assert.ok(await s.evaluate(async () => (await fetch('bilder/daddy-kopf.png')).ok)); console.log('Offline: ok');
  assert.deepEqual(fehler, []); await b.close(); fs.rmSync(tmp, { recursive: true });
})().catch(async (e) => { console.error(e, await seite?.evaluate(async () => ({ text: document.body.innerText.slice(0, 200), adresse: location.hash, zustand: navigator.serviceWorker.controller?.state, lager: await caches.keys(), ms: performance.now() }))); process.exit(1); });
