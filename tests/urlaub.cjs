// Mitgießen, Zimmer, Urlaub und Gießliste: node tests/urlaub.cjs [Ordner für Bildschirmfotos], THEMA=dunkel|brat
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.join(__dirname, '..'), ordner = process.argv[2], typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { let p = q.url.split('?')[0]; if (p === '/') p = '/index.html'; const f = path.join(wurzel, p); if (!f.startsWith(wurzel) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), fehler = [];
  const s = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE', timezoneId: 'Europe/Berlin', serviceWorkers: 'block' })).newPage(); s.setDefaultTimeout(6000);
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
  // Mitgießen: Vorschlag, alle auf einmal, gemeinsames Rückgängig
  await text('Gleich mitgießen?'); await text('Schmetterlingsorchidee ist morgen dran'); await foto('mitgiessen');
  await s.dblclick('text=Alle 3 gießen'); await s.locator('.l-froh').waitFor(); let d = await db('lies'); assert.deepEqual(d.pflanzen.map((x) => x.verlauf.length), [1, 1, 1, 0, 0]); assert.equal(await s.locator('.zusammen').count(), 0);
  await s.click('text=Ups, zurück'); await s.locator('.l-bestimmt').waitFor(); d = await db('lies'); assert.deepEqual(d.pflanzen.map((x) => x.verlauf.length), [0, 0, 0, 0, 0]);
  // Zimmer: alte Pflanze ohne Angabe ergänzen, neue Pflanze
  await s.goto(url + '#pflanze/ee'); await s.fill('#zimmer', 'Küche & Flur'); await s.click('#platz'); await s.waitForTimeout(200); await s.keyboard.type('Regal <oben>'); await s.locator('#platz').blur(); await text('Küche & Flur, Regal <oben>, drinnen'); await s.waitForTimeout(150); await s.reload(); await text('Küche & Flur, Regal <oben>, drinnen'); assert.equal(await s.inputValue('#platz'), 'Regal <oben>'); await s.locator('.paar').scrollIntoViewIfNeeded(); assert.ok(await s.evaluate(() => { const [a, b] = document.querySelectorAll('.paar input'); return a.getBoundingClientRect().top === b.getBoundingClientRect().top; }), 'eine Zeile'); await foto('zimmer');
  await s.fill('#zimmer', ''); assert.equal(await s.locator('.ortswahl button').count(), 5); await s.fill('#zimmer', 'Küche & Flur'); await s.locator('#zimmer').blur(); await s.waitForTimeout(150);
  await s.goto(url + '#neu'); await s.click('[data-tu=hand]'); await s.fill('#name', 'gumm'); await s.click('text=Gummibaum'); await s.fill('#zimmer', 'Diele'); await s.fill('#platz', 'Kommode'); await s.click('text=Draußen'); assert.equal(await s.locator('#zimmer').count(), 0); assert.equal(await s.inputValue('#platz'), 'Kommode'); await foto('neu-zimmer'); await s.click('[data-tu=anlegen]'); await text('Kommode, draußen');
  d = await db('lies'); assert.equal(d.pflanzen[0].ort, ''); assert.equal(d.pflanzen[0].platz, 'Kommode'); await setze({ pflanzen: d.pflanzen.slice(1) });
  // Urlaub planen
  await s.click('[aria-label=Urlaub]'); await text('Noch nichts geplant'); await s.click('text=Urlaub eintragen'); await s.fill('#reise-von', plus(t, 2)); await s.fill('#reise-bis', plus(t, 1)); await text('Die Rückkehr muss nach der Abreise liegen');
  await s.fill('#reise-bis', plus(t, 27)); await text('Auf gar keinen Fall'); await foto('reise', true);
  const inGruppe = (g) => s.locator(`.reise-${g} b`).allTextContents(); assert.ok((await inGruppe('hilfe')).includes('Fern')); assert.deepEqual(await inGruppe('locker'), ['Cher']);
  assert.equal(await s.locator('.wer b b').count(), 0);
  // Gießliste
  await s.click('text=Gießliste für deine Hilfe'); await s.locator('.blaetter img').first().waitFor(); await foto('liste');
  const lade = async (knopf, n) => { const l = []; const f = (x) => l.push(x); s.on('download', f); await s.click(knopf); for (let i = 0; i < 50 && l.length < n; i++) await s.waitForTimeout(60); s.off('download', f); assert.equal(l.length, n); return Promise.all(l.map((x) => x.path())); };
  const anzahl = await s.locator('.blaetter img').count(), jpgs = await lade('text=Per WhatsApp schicken', anzahl), [pdf] = await lade('text=Als PDF teilen', 1);
  for (const j of jpgs) assert.equal(fs.readFileSync(j).readUInt16BE(0), 0xffd8); const roh = fs.readFileSync(pdf); assert.ok(roh.subarray(0, 8).toString() === '%PDF-1.4' && roh.toString('latin1').includes(`/Count ${anzahl}`));
  if (ordner) { fs.copyFileSync(pdf, `${ordner}/liste.pdf`); }
  await s.evaluate(() => { window.geteilt = []; navigator.canShare = () => true; navigator.share = async (x) => { window.geteilt.push(x.files.map((f) => f.name + f.type)); }; });
  await s.click('text=Als PDF teilen'); assert.deepEqual(await s.evaluate(() => window.geteilt), [['Giessliste.pdfapplication/pdf']]);
  // Einschalten: Plan der verschickten Liste bleibt dabei
  await s.goBack(); await s.click('text=Urlaub speichern'); await text('Urlaub ist eingetragen'); await foto('eingetragen'); d = await db('lies'); assert.ok(d.urlaube[0].plan.length > 1 && d.urlaube[0].von === plus(t, 2)); await s.goto(url + '#heute'); await text('Urlaub ab');
  await s.reload(); await text('Urlaub ab');
  // Abreisetag
  const plan = (von) => [{ tag: plus(t, von + 6), ids: ['bb'] }, { tag: plus(t, von + 12), ids: ['aa', 'bb'] }];
  await setze({ pflanzen: basis(), urlaube: undefined, urlaub: { von: t, bis: plus(t, 16), plan: plan(0) } }); await text('Heute geht’s los!'); await foto('abreise'); await s.click('text=Alle 4 gießen'); await text('Alle sind bereit');
  d = await db('lies'); assert.equal(d.pflanzen[3].verlauf.length, 0, 'Kaktus bleibt trocken');
  // Unterwegs: nichts ist durstig, auch wenn Termine verstrichen sind
  const weg = basis().map((x) => ({ ...x, aufgaben: { giessen: { faellig: plus(t, -4), zuletzt: plus(t, -14), runde: 1 } } }));
  await setze({ pflanzen: weg, urlaube: [{ id: 'u5', name: 'Lissabon', von: plus(t, -14), bis: plus(t, 3) }] }); await s.locator('.l-urlaub .hut').waitFor(); assert.equal(await s.locator('.durst').count(), 0); await foto('weg');
  for (const w of [320, 720]) { await s.setViewportSize({ width: w, height: 800 }); await foto(`weg-${w}`); await s.goto(url + '#reise/u5'); await foto(`urlaub-${w}`); await s.goto(url + '#heute'); } await s.setViewportSize({ width: 390, height: 844 });
  await s.click('text=Ich bin schon wieder da'); await s.locator('.l-panisch').waitFor(); d = await db('lies'); assert.ok(d.urlaube[0].fertig && d.urlaube[0].bis === t);
  // Rückkehr mit Gießliste
  await setze({ pflanzen: weg, urlaube: [{ id: 'u6', name: '', von: plus(t, -14), bis: t, plan: plan(-14) }] }); await text('Hat deine Hilfe gegossen?'); await foto('zurueck'); await s.click('text=Ja, nach der Gießliste'); await text('Danke an deine Hilfe'); await s.waitForFunction(() => !document.querySelector('.l-urlaub'));
  d = await db('lies'); assert.equal(d.pflanzen[0].aufgaben.giessen.zuletzt, plus(t, -2)); assert.equal(d.pflanzen[1].verlauf.length, 2); assert.equal(d.pflanzen[3].verlauf.length, 0);
  // Ohne Reiseliste
  await setze({ urlaube: [{ id: 'u7', name: '', von: plus(t, -3), bis: plus(t, -1) }] }); await s.click('text=Alles klar'); await s.waitForFunction(() => !document.querySelector('.l-urlaub'));
  assert.deepEqual(fehler, []); console.log('Urlaub ok, Seiten:', anzahl); await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
