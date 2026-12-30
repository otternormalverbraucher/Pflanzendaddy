// Frag Daddy: Einschalten, Schlüssel prüfen, fragen, Fehler, Löschen. Die Antworten sind gespielt: node tests/frag.cjs [Ordner] [Theme]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.join(__dirname, '..'), ordner = process.argv[2], thema = process.argv[3] || 'standard', typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(wurzel, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((ok) => server.listen(0, ok)); const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), fehler = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: ordner ? 2 : 1, locale: 'de-DE', serviceWorkers: 'block' }), s = await c.newPage(); s.setDefaultTimeout(6000);
  s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => m.type() === 'error' && !/status of (401|429)/.test(m.text()) && fehler.push(m.text()));
  let rufe = [], naechste = null, warten = 0;
  await c.route('https://api.groq.com/**', async (r) => {
    const q = r.request(), kopf = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: kopf });
    rufe.push({ url: q.url(), schluessel: q.headers().authorization, inhalt: q.postDataJSON?.() }); if (warten) await new Promise((ok) => setTimeout(ok, warten));
    if (q.headers().authorization !== 'Bearer gsk_gut') return r.fulfill({ status: 401, headers: kopf, json: { error: { code: 'invalid_api_key' } } });
    if (q.url().endsWith('/models')) return r.fulfill({ status: 200, headers: kopf, json: { data: [] } });
    if (naechste) { const n = naechste; naechste = null; return r.fulfill({ headers: kopf, ...n }); }
    return r.fulfill({ status: 200, headers: kopf, json: { choices: [{ message: { content: 'Oh, Honey, **Moni** hat es wohl etwas zu nass.\n\n1. Steck den Finger 3 cm tief in die Erde.\n2. Ist sie noch feucht, warte mit dem Gießen.\n3. Kipp Wasser im Übertopf weg.\n\nEin einzelnes gelbes Blatt unten ist normal <b>.' } }] } });
  });
  const text = (t) => s.getByText(t).first().waitFor(), weg = async (q) => assert.equal(await s.locator(q).count(), 0, q), foto = async (n) => { await s.waitForTimeout(400); assert.ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n} zu breit`); if (ordner) await s.screenshot({ path: `${ordner}/frag-${n}.png` }); };
  await s.goto(url); await s.click('[data-tu=ohne-installation]'); await s.click('[data-tu=loslegen]'); await text('Hier stehen bald');
  const { plus, tagVon } = await import(`${wurzel}/kern.js`), t = tagVon(new Date());
  await s.evaluate(([thema, x]) => new Promise((ok) => { const r = indexedDB.open('pflanzendaddy'); r.onsuccess = () => { const l = r.result.transaction('daten', 'readwrite').objectStore('daten'), q = l.get('daten'); q.onsuccess = () => { l.put({ ...q.result, thema, pflanzen: x }, 'daten').onsuccess = () => ok(); }; }; }), [thema, [['aa', 'Moni', 0], ['bb', 'Cher', 4]].map(([id, n, d]) => ({ id, art: 'Monstera deliciosa', deutsch: 'Fensterblatt', gattung: 'Monstera', familie: 'Araceae', spitzname: n, ort: 'Bad', standort: 'drinnen', vorschau: '', verlauf: [], aufgaben: { giessen: { faellig: plus(t, d), zuletzt: plus(t, -9), runde: 1 } } }))]);
  // Aus: nichts davon zu sehen
  await s.goto(url + '#heute'); await s.reload(); await s.locator('.daddy').waitFor(); await weg('.fragpille'); await s.goto(url + '#pflanze/aa'); await s.locator('.stand').waitFor(); await weg('.fragzeile'); await s.goto(url + '#frag'); await text('Frag Daddy einrichten');
  // Einschalten führt zur Einrichtung, ein falscher Schlüssel schaltet nichts ein
  await s.goto(url + '#einstellungen'); await s.click('.kasten:has(#ki)'); await text('Frag Daddy einrichten'); await foto('einrichten'); await s.click('[data-tu=kiEinschalten]'); await text('Setz zuerst deinen Schlüssel ein.'); assert.equal(rufe.length, 0);
  await s.fill('#ki-schluessel', 'gsk_falsch'); await s.click('[data-tu=kiEinschalten]'); await text('lehnt den Schlüssel ab'); await s.goto(url + '#heute'); await s.locator('.daddy').waitFor(); await weg('.fragpille');
  await s.goto(url + '#ki'); await s.fill('#ki-schluessel', ' gsk_gut '); await s.click('[data-tu=kiEinschalten]'); await text('Was gibt’s,'); assert.ok(await s.locator('#leiste').isHidden()); await foto('leer');
  // Überall sichtbar und nichts verdeckt
  await s.goto(url + '#heute'); await s.reload(); await s.locator('.fragpille').waitFor(); assert.ok(await s.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return r('.blase').bottom <= r('.fragpille').top; }), 'Knopf verdeckt Sprechblase'); await foto('heute');
  await s.goto(url + '#pflanze/aa'); await s.locator('.fragzeile').scrollIntoViewIfNeeded(); await foto('pflanze'); await s.click('.fragzeile'); await text('Es geht um Moni');
  // Frage mit Foto
  await s.setInputFiles('#chatfoto', `${wurzel}/bilder/plant-daddy-3-512.png`); await s.locator('.chatfoto').waitFor(); await s.fill('#chattext', 'Warum bekommt Moni gelbe Blätter?'); await foto('eingabe'); warten = 500; await s.click('.senden'); await s.locator('.denkt').waitFor(); await foto('denkt'); assert.ok(await s.locator('.senden').isDisabled()); await text('Ist sie noch feucht'); warten = 0; await weg('.er b'); await foto('antwort');
  let l = rufe.at(-1).inhalt; assert.equal(l.messages.at(-1).content[0].text, 'Warum bekommt Moni gelbe Blätter?'); assert.match(l.messages.at(-1).content[1].image_url.url, /^data:image\/jpeg;base64,/); assert.match(l.messages[0].content, /Platz: Bad/); assert.ok(!JSON.stringify(l).includes('gsk_'));
  // Folgefrage mit Eingabetaste, bleibt nach dem Neuladen
  await s.fill('#chattext', 'Und jetzt?'); await s.press('#chattext', 'Enter'); await s.waitForFunction(() => document.querySelectorAll('.er:not(.denkt)').length === 2); await s.reload(); await text('Und jetzt?'); assert.equal(await s.locator('.ich').count(), 2);
  assert.ok(await s.evaluate(() => document.querySelector('.chatfuss').getBoundingClientRect().bottom <= innerHeight + 1 && document.querySelector('.chatkopf').getBoundingClientRect().top >= -1), 'Kopf und Eingabe bleiben stehen');
  // Fehler: Die Frage bleibt im Feld
  naechste = { status: 429, json: { error: { message: 'Limit on requests per day (RPD)' } } }; await s.fill('#chattext', 'Noch eine Frage'); await s.click('.senden'); await text('Morgen geht es weiter'); assert.equal(await s.inputValue('#chattext'), 'Noch eine Frage'); assert.equal(await s.locator('.ich').count(), 2); await foto('fehler');
  await s.click('.senden'); await s.waitForFunction(() => document.querySelectorAll('.er:not(.denkt)').length === 3);
  // Während der Antwort die Seite verlassen
  warten = 700; await s.fill('#chattext', 'Unterwegs'); await s.click('.senden'); await s.locator('.denkt').waitFor(); await s.goto(url + '#pflanzen'); await text('Deine Divas'); await s.waitForTimeout(1000); await text('Deine Divas'); warten = 0; await s.goto(url + '#frag/aa'); await text('Unterwegs'); assert.equal(await s.locator('.er').count(), 4);
  // Neuer Chat mit Rückweg, jeder Chat für sich
  await s.click('[data-tu=chatNeu]'); await text('Ich kenne Standort'); await s.click('#meldung button'); await text('Unterwegs'); await s.goto(url + '#frag'); await text('Muss ich im Winter'); await weg('.ich'); await s.getByText('Muss ich im Winter weniger gießen?').click(); await text('Ist sie noch feucht'); l = rufe.at(-1).inhalt; assert.match(l.messages[0].content, /- Cher: Fensterblatt/); assert.equal(l.messages.at(-1).content, 'Muss ich im Winter weniger gießen?');
  // Alle Chats löschen, Schalter aus und wieder an ohne neue Einrichtung, Schlüssel entfernen
  await s.goto(url + '#einstellungen'); await s.locator('#ki').scrollIntoViewIfNeeded(); await foto('mehr'); await s.click('[data-tu=chatsLoeschen]'); await text('Alle Chats gelöscht.'); await s.goto(url + '#frag/aa'); await text('Ich kenne Standort');
  await s.goto(url + '#einstellungen'); await s.click('.kasten:has(#ki)'); await s.waitForFunction(() => !document.querySelector('[data-tu=chatsLoeschen]')); await s.goto(url + '#heute'); await s.locator('.daddy').waitFor(); await weg('.fragpille'); await s.goto(url + '#einstellungen'); await s.click('.kasten:has(#ki)'); await s.locator('[href="#ki"]').click(); await s.click('[data-tu=kiEntfernen]'); await text('Schlüssel entfernt'); assert.ok(!await s.isChecked('#ki'));
  // Schmal und große Schrift
  await s.setViewportSize({ width: 320, height: 640 }); await s.goto(url + '#ki'); await s.fill('#ki-schluessel', 'gsk_gut'); await s.click('[data-tu=kiEinschalten]'); await text('Was gibt’s,'); await foto('schmal'); await s.goto(url + '#heute'); await s.locator('.fragpille').waitFor(); await foto('schmal-heute');
  assert.deepEqual(fehler, []); console.log('Frag Daddy ok:', thema); await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
