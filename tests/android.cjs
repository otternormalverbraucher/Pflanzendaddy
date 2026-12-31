// Android: Web-App mit nachgestellter Hülle, dazu die Startseite im Android-Browser. node tests/android.cjs [Ordner für Bilder]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.join(__dirname, '..'), ordner = process.argv[2], typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
let nummer = 0;
const server = http.createServer((q, r) => { let p = q.url.split('?')[0]; if (p === '/') p = '/index.html'; if (p === '/android/aktuell.json') return r.end(JSON.stringify({ nummer })); const f = path.join(wurzel, p); if (!f.startsWith(wurzel) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
const nachbau = () => {
  const m = JSON.parse(localStorage.getItem('huelle') || '{"erlaubt":false,"antworten":[]}'); window.m = Object.assign(m, { rufe: [], stuecke: {} });
  window.halte = () => localStorage.setItem('huelle', JSON.stringify({ erlaubt: m.erlaubt, antworten: m.antworten }));
  window.meldeAn = (detail) => dispatchEvent(new CustomEvent('plantdaddy', { detail }));
  window.PlantDaddyAndroid = { version: () => m.fassung || 1, aufgaben: (t) => { m.plan = JSON.parse(t); }, antworten: () => JSON.stringify(m.antworten), verarbeitet: (n) => { m.antworten = m.antworten.filter((a) => a.nr > n); halte(); }, status: () => JSON.stringify({ erlaubt: m.erlaubt, akkuFrei: false, updates: m.updates, naechste: m.plan?.pflanzen.length ? `${m.plan.stand} 23:59` : undefined }),
    erlaubnis: () => setTimeout(() => { m.erlaubt = !m.lehneAb; halte(); meldeAn('erlaubnis'); }, 20), probe: () => m.rufe.push('probe'), einstellungen: (w) => m.rufe.push(w), farbe: (...f) => { m.farbe = f; }, stueck: (n, b, a) => { m.stuecke[n] = (a ? '' : m.stuecke[n]) + b; return true; }, teilen: (n, t) => m.rufe.push(`${n} ${t}`), sichern: () => setTimeout(() => meldeAn('gesichert'), 20) };
};
(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), fehler = [];
  const UA = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36', art = { userAgent: UA, viewport: { width: 412, height: 860 }, locale: 'de-DE', timezoneId: 'Europe/Berlin', serviceWorkers: 'block' };
  const neu = async (huelle) => { const c = await b.newContext(art); if (huelle) await c.addInitScript(nachbau); const s = await c.newPage(); s.setDefaultTimeout(6000); s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => m.type() === 'error' && fehler.push(m.text())); return s; };
  let nr = 0; const foto = async (s, n) => { await s.waitForTimeout(350); if (ordner) await s.screenshot({ path: `${ordner}/a${++nr}-${n}.png`, fullPage: true }); assert.ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n); };
  // Im Browser: Hinweis auf die App, erst wenn es sie gibt
  let s = await neu(false); await s.goto(url); await s.getByText('noch nicht fertig').waitFor(); assert.equal(await s.locator('text=App laden').count(), 0);
  nummer = 1; await s.reload(); await s.locator('a:text("App laden")').waitFor(); assert.match(await s.locator('a:text("App laden")').getAttribute('href'), /releases\/latest\/download\/PlantDaddy\.apk$/); assert.equal(await s.getByText(/iPhone|Safari/).count(), 0); await foto(s, 'browser');
  // In der Hülle
  s = await neu(true); const m = (f) => s.evaluate(f), text = (t) => s.getByText(t).first().waitFor();
  await s.goto(url); await s.click('[data-tu=loslegen]'); await text('Hier stehen bald'); assert.match((await m(() => window.m.farbe))[0], /^#/); assert.match((await m(() => window.m.farbe))[1], /^#[0-9a-f]{6}$/);
  const { plus, tagVon } = await import('../kern.js'), t = tagVon(new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' })));
  const db = (x) => s.evaluate((x) => new Promise((ok) => { const r = indexedDB.open('pflanzendaddy'); r.onsuccess = () => { const l = r.result.transaction('daten', 'readwrite').objectStore('daten'), q = l.get('daten'); q.onsuccess = () => { if (!x) return ok(q.result); l.put(Object.assign(q.result, x), 'daten').onsuccess = () => ok(); }; }; }), x);
  const p = (id, name, bis) => ({ id, art: 'Monstera deliciosa', deutsch: 'Fensterblatt', gattung: '', familie: '', spitzname: name, ort: '', standort: 'drinnen', vorschau: '', verlauf: [], aufgaben: { giessen: { faellig: plus(t, bis), zuletzt: plus(t, bis - 12), runde: 1 }, duengen: { faellig: plus(t, 200), zuletzt: null, runde: 1 } } });
  await db({ pflanzen: [p('aa', 'Moni', 0), p('bb', 'Ute', 0), p('cc', 'Kim', 3)], uhrzeit: '09:00', gefeiert: t }); await s.goto(url + '#mitteilungen'); await s.reload(); await text('Noch aus'); assert.equal((await m(() => window.m.plan)).pflanzen.length, 0);
  // Abgelehnt, dann erlaubt
  await m(() => { window.m.lehneAb = true; }); await s.click('[data-tu=einschalten]'); await text('Von Android blockiert'); assert.deepEqual(await m(() => window.m.rufe), ['mitteilungen']);
  await m(() => { window.m.erlaubt = true; halte(); meldeAn('sichtbar'); }); await text('Mitteilungen sind an'); await foto(s, 'mitteilungen');
  let plan = await m(() => window.m.plan); assert.deepEqual([plan.stand, plan.uhrzeit, plan.runden], [t, '09:00', [['haupt', '09:00', 0]]]); const kim = plan.pflanzen.find((x) => x.id === 'cc'), g = kim.aufgaben.giessen;
  assert.deepEqual([kim.name, kim.worte.giessen, kim.worte.feucht, g.faellig, g.schritt, g.tage.length, g.abreise], ['Kim', 'Gegossen', 'Noch feucht', plus(t, 3), 7, 13, []]); assert.match(kim.menge, /^(Wenig|Mittel viel|Viel) Wasser$/); assert.ok(g.tage.every((n) => n > 2 && n < 40)); assert.equal(kim.aufgaben.duengen.tage.length, 91);
  await text('Kim ist thirsty'); await text('Noch feucht'); await text('ab sechs'); await s.locator('#m-duengen').uncheck(); await s.waitForFunction(() => !window.m.plan.pflanzen[0].aufgaben.duengen); await s.locator('#m-duengen').check();
  await s.click('label:has([name=adhs][value=stark])'); await s.waitForFunction(() => window.m.plan.runden.some(([a, , v]) => a === 'vorabend' && v === -1)); await text('hake ich nach'); await foto(s, 'stark'); await s.click('[data-tu=testen]'); await s.click('[data-tu=ton]'); await s.click('[data-tu=akku]'); assert.deepEqual((await m(() => window.m.rufe)).slice(-3), ['probe', 'ton', 'akku']);
  // Urlaub: Was bis zur Rückkehr nicht durchhält, ist am Abreisetag dran
  await db({ urlaube: [{ id: 'u', name: '', von: plus(t, 2), bis: plus(t, 30) }] }); await s.reload(); await s.waitForFunction(() => window.m.plan?.urlaube.length === 1); assert.deepEqual((await m(() => window.m.plan)).pflanzen[2].aufgaben.giessen.abreise, [plus(t, 2)]); await db({ urlaube: [] }); await s.reload(); await text('Mitteilungen sind an');
  // Antworten aus Mitteilungen: bei offener App und beim Start, nie doppelt
  await s.goto(url + '#heute'); await s.locator('.durst [data-karte=aa]').waitFor();
  await s.evaluate((x) => { window.m.antworten.push({ nr: 1, was: 'fertig', tag: x, giessen: ['aa', 'weg'], duengen: [] }); halte(); meldeAn('antwort'); meldeAn('sichtbar'); }, t);
  await text('übernommen aus der Mitteilung'); let d = await db(); assert.deepEqual(d.pflanzen[0].verlauf.map((v) => v.tag), [t]); assert.equal(d.antwortNr, 1); assert.ok((await m(() => window.m.plan)).pflanzen[0].aufgaben.giessen.faellig > t); await foto(s, 'uebernommen');
  await s.evaluate(([x, y]) => { window.m.antworten = [{ nr: 1, was: 'fertig', tag: y, giessen: ['bb'], duengen: [] }, { nr: 2, was: 'feucht', tag: y, giessen: ['bb'], duengen: [] }]; halte(); }, [t, t]);
  await s.reload(); await text('Gemerkt. Ute'); d = await db(); assert.equal(d.pflanzen[1].verlauf.length, 0); assert.ok(d.pflanzen[1].aufgaben.giessen.faellig > t); assert.equal((await m(() => window.m.antworten)).length, 0);
  // Sicherung und Texte
  await s.goto(url + '#einstellungen'); await text('Fassung 1'); assert.equal(await s.getByText(/iPhone|Home-Bildschirm/).count(), 0); await s.click('[data-tu=sicherung]'); await text(/Letzte Sicherung/); const inhalt = await m(() => Object.values(window.m.stuecke)[0]); assert.equal(JSON.parse(Buffer.from(inhalt, 'base64').toString()).pflanzendaddy, 1); await foto(s, 'mehr');
  await s.goto(url + '#mitteilungen'); await s.click('[data-tu=ausschalten]'); await text('Noch aus'); assert.equal((await m(() => window.m.plan)).pflanzen.length, 0);
  nummer = 2; await s.reload(); await text('neue Android-App');
  // Ab Fassung 4 aktualisiert sie sich selbst, nach einmaliger Erlaubnis
  await s.addInitScript(() => { window.m.fassung = 4; window.m.updates = localStorage.getItem('updates') === 'ja'; }); await s.goto(url + '#einstellungen'); await s.reload(); await text('können von selbst kommen'); await s.click('button:text("Automatische Updates erlauben")'); assert.equal((await m(() => window.m.rufe)).at(-1), 'updates');
  await m(() => { localStorage.setItem('updates', 'ja'); window.m.updates = true; meldeAn('sichtbar'); }); await text('Neue Fassungen kommen von selbst'); await foto(s, 'updates'); nummer = 9; await s.reload(); await text('Fassung 4'); await s.waitForTimeout(400); assert.equal(await s.getByText('neue Android-App').count(), 0);
  assert.deepEqual(fehler, []); await b.close(); server.close(); console.log('Android ok');
})().catch((e) => { console.error(e); process.exit(1); });
