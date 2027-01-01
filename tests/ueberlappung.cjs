// Nichts darf etwas anderes verdecken: node tests/ueberlappung.cjs [Ordner] [Themes, mit Komma]
// Geht jede Seite durch, tippt alle Felder zweimal an, mit und ohne Tastatur, und prüft danach jede Schrift und jeden Knopf.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.join(__dirname, '..'), [, , ordner, themen = 'standard'] = process.argv, typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(wurzel, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
/** Läuft in der Seite: liefert alles, was verdeckt ist oder sich überschneidet. */
function pruefung() {
  const l = [], sicht = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('[aria-hidden=true],.nurlaut,svg'), name = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} „${(e.innerText || e.value || e.placeholder || e.getAttribute('aria-label') || '').trim().slice(0, 30)}“`;
  if (document.querySelector('datalist,[list]')) l.push('datalist gefunden');
  if (document.documentElement.scrollWidth > innerWidth) l.push('Seite breiter als der Bildschirm');
  const feste = [...document.querySelectorAll('#leiste,#meldung,.chatfuss')].filter(sicht).map((e) => e.getBoundingClientRect()).filter((r) => r.height);
  const unten = Math.min(innerHeight, ...feste.filter((r) => r.bottom > innerHeight - 30).map((r) => r.top - 36));
  // Knöpfe und Felder: In der Mitte des freien Bereichs muss jeweils das Element selbst obenauf liegen
  for (const e of document.querySelectorAll('#inhalt :is(a,button,select,textarea,summary,input:not([type=radio],[type=checkbox],[type=file]),label:has([type=radio]),label:has([type=checkbox]))')) {
    if (!sicht(e) || e.disabled) continue;
    let r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    scrollBy(0, r.top + Math.min(r.height, 60) / 2 - unten / 2); r = e.getBoundingClientRect();
    const o = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height, 60) / 2);
    if (r.top + 30 < unten && r.top > 0 && !(o && (e.contains(o) || o.contains(e)))) l.push(`${name(e)} verdeckt von ${o && name(o)}`);
    if (r.left < -1 || r.right > innerWidth + 1) l.push(`${name(e)} ragt seitlich hinaus`);
  }
  // Schrift auf Schrift
  const texte = [], lauf = document.createTreeWalker(document.getElementById('inhalt'), NodeFilter.SHOW_TEXT);
  while (lauf.nextNode()) { const t = lauf.currentNode, e = t.parentElement; if (!t.data.trim() || !sicht(e) || e.closest('option,textarea,.regen,.party')) continue; const b = document.createRange(); b.selectNodeContents(t); for (const r of b.getClientRects()) if (r.width > 1) texte.push([r, t.data.trim().slice(0, 25), e]); }
  for (const e of document.querySelectorAll('#inhalt :is(input,select,textarea)')) if (sicht(e) && !/radio|checkbox|file/.test(e.type)) texte.push([e.getBoundingClientRect(), name(e), e]);
  for (let i = 0; i < texte.length; i++) for (let j = i + 1; j < texte.length; j++) { const [a, x, p] = texte[i], [b, y, q] = texte[j], w = Math.min(a.right, b.right) - Math.max(a.left, b.left), hoch = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (p !== q && w > 3 && hoch > Math.min(a.height, b.height) * 0.35) l.push(`„${x}“ überschneidet „${y}“`); }
  return [...new Set(l)];
}
(async () => {
  await new Promise((ok) => server.listen(0, ok)); const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), fehler = [], funde = []; let gezaehlt = 0;
  const { plus, tagVon } = await import('../kern.js'), t = tagVon(new Date());
  const pflanzen = [['Birkenfeige', 'Ficus benjamina', '', 'Fenster', 0], ['Fensterblatt', 'Monstera deliciosa', 'Badezimmer', 'Regal', -2], ['Schmetterlingsorchidee', 'Phalaenopsis amabilis', 'Küche', 'Fensterbank', 3], ['Afrikanischer Bogenhanf', 'Sansevieria trifasciata', 'Schlafzimmer', '', 2], ['Strelitzie', 'Strelitzia nicolai', 'Wohnzimmer', 'Ecke neben dem großen Bücherregal', 1], ['Rosmarin', 'Salvia rosmarinus', '', 'Balkon', 0]]
    .map(([deutsch, art, ort, platz, n], i) => ({ id: 'abcdef'[i], art, deutsch, gattung: '', familie: '', spitzname: i === 1 ? 'Moni' : '', ort, platz, standort: i === 5 ? 'draussen' : 'drinnen', pflege: {}, vorschau: '', verlauf: i === 2 ? [{ art: 'giessen', tag: t }] : [], aufgaben: { giessen: { faellig: plus(t, n), zuletzt: i === 2 ? t : plus(t, -9), runde: 1 }, duengen: { faellig: plus(t, n), zuletzt: plus(t, -20), runde: 14 } } }));
  const gruppe = async ([thema, breite]) => {
    const s = await (await b.newContext({ viewport: { width: breite, height: 760 }, deviceScaleFactor: ordner ? 2 : 1, hasTouch: true, isMobile: true, locale: 'de-DE', serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage(); s.setDefaultTimeout(8000); s.on('pageerror', (e) => fehler.push(e.message));
    const wo = (x) => `${thema} ${breite} ${x}`, schau = async (x) => { await s.waitForTimeout(120); for (const f of await s.evaluate(pruefung)) funde.push(`${wo(x)}: ${f}`); gezaehlt++; }, foto = async (n) => { if (ordner) await s.screenshot({ path: `${ordner}/${thema}-${breite}-${n}.png` }); };
    await s.goto(url); await s.tap('[data-tu=ohne-installation]'); await schau('willkommen'); await s.tap('[data-tu=loslegen]'); await s.getByText('Hier stehen bald').waitFor(); await schau('leer');
    await s.evaluate((x) => new Promise((ok) => { const r = indexedDB.open('pflanzendaddy'); r.onsuccess = () => { const l = r.result.transaction('daten', 'readwrite').objectStore('daten'), q = l.get('daten'); q.onsuccess = () => { l.put({ ...q.result, ...x }, 'daten').onsuccess = () => ok(); }; }; }), { pflanzen, thema, anrede: 'name', rufname: 'Alexandra', sortierung: 'zimmer', urlaube: [{ id: 'u', name: 'Lange Reise nach Norden', von: plus(t, 5), bis: plus(t, 12) }] }); await s.reload();
    for (const z of ['heute', 'pflanzen', 'pflanze/b', 'pflanze/f', 'kalender', 'einstellungen', 'mitteilungen', 'kurzbefehl', 'ki', 'urlaub', 'reise/u', 'reise/neu', 'neu']) { await s.goto(url + '#' + z); await s.locator('#inhalt :is(h1,h2)').first().waitFor(); await schau(z); }
    const tastatur = (an) => s.setViewportSize({ width: breite, height: an ? 400 : 760 }), leiste = () => s.locator('#leiste').isVisible(), wahl = () => s.locator('.ortswahl button').allTextContents();
    // Der Ablauf aus dem Fehlervideo: antippen, Tastatur auf, noch einmal antippen, Tastatur zu, wieder antippen
    for (const neu of [false, true]) {
      const art = neu ? 'neu' : 'vorhanden'; await s.goto(url + (neu ? '#neu' : '#pflanze/a')); if (neu) { await s.tap('[data-tu=hand]'); await s.fill('#name', 'gumm'); await schau('neu, Namen'); await s.tap('text=Gummibaum'); }
      await s.locator('#zimmer').waitFor(); assert.equal(await s.locator('.ortswahl button:visible').count(), 0);
      await s.tap('#zimmer'); await tastatur(true); await s.waitForTimeout(200); assert.deepEqual(await wahl(), ['Badezimmer', 'Küche', 'Schlafzimmer', 'Wohnzimmer']); assert.equal(await leiste(), false, wo('Leiste bei Tastatur')); await foto(`${art}-1-tastatur`);
      assert.ok(await s.evaluate(() => { const r = document.getElementById('ortswahl').getBoundingClientRect(), f = document.getElementById('zimmer').getBoundingClientRect(); return r.top >= f.bottom && r.bottom <= innerHeight + 1 && f.top >= 0; }), wo('Vorschläge nicht ganz zu sehen'));
      await schau(`${art}, Zimmer mit Tastatur`); await s.tap('#zimmer'); await schau(`${art}, Zimmer zweiter Tipp`); await tastatur(false); await s.waitForTimeout(150); assert.equal(await leiste(), true, wo('Leiste kommt zurück')); await s.tap('#zimmer'); await s.tap('#zimmer'); await schau(`${art}, Zimmer ohne Tastatur`); await s.locator('#zimmer').scrollIntoViewIfNeeded(); await foto(`${art}-2-nochmal`);
      await s.locator('#zimmer').fill('SCHLAF'); assert.deepEqual(await wahl(), ['Schlafzimmer']); await s.fill('#zimmer', 'Atelier'); assert.equal(await s.locator('.ortswahl').isVisible(), false); await s.fill('#zimmer', ''); assert.equal((await wahl()).length, 4);
      await s.tap('.ortswahl >> text=Küche'); assert.equal(await s.inputValue('#zimmer'), 'Küche'); assert.equal(await s.locator('.ortswahl').isVisible(), false); await s.tap('#platz'); await schau(`${art}, Ort`); assert.ok((await wahl()).includes('Fensterbank') && !(await wahl()).includes('Balkon')); await s.tap('.ortswahl >> text=Fensterbank'); await schau(`${art}, gewählt`);
      if (!neu) { assert.match(await s.locator('#wo').textContent(), /Küche, Fensterbank/); await s.waitForTimeout(150); await s.reload(); assert.equal(await s.inputValue('#zimmer'), 'Küche'); assert.equal(await s.inputValue('#platz'), 'Fensterbank'); }
      await s.tap('label:has([value=draussen])'); await s.waitForFunction(() => !document.getElementById('zimmer')); await s.tap('#platz'); assert.deepEqual(await wahl(), ['Balkon']); await schau(`${art}, draußen`); await s.tap('label:has([value=drinnen])'); await s.locator('#zimmer').waitFor();
      if (neu) { await s.tap('#zimmer'); if (!(await s.inputValue('#zimmer'))) await s.tap('.ortswahl >> text=Küche'); await s.tap('[data-tu=anlegen]'); await s.getByText(/Gummibaum, Küche/).first().waitFor(); }
    }
    // Alle übrigen Textfelder mit Tastatur
    for (const [z, feld] of [['pflanze/b', '#spitzname'], ['einstellungen', '#rufname'], ['einstellungen', '#schluessel'], ['ki', 'input'], ['reise/u', '#reise-name']]) { await s.goto(url + '#' + z); const f = s.locator(`#inhalt ${feld}`).first(); await f.waitFor(); await f.tap(); await tastatur(true); await s.waitForTimeout(120); assert.equal(await leiste(), false, wo(`${z} ${feld}`)); await schau(`${z} ${feld} mit Tastatur`); await f.blur(); await tastatur(false); await s.waitForTimeout(120); assert.equal(await leiste(), true, wo(`${z} danach`)); }
    await s.goto(url + '#pflanze/b'); await s.tap('[data-tu=loeschen]'); await s.locator('dialog').waitFor(); assert.ok(await s.evaluate(() => [...document.querySelectorAll('dialog button')].every((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })));
    await s.context().close();
  };
  await Promise.all(themen.split(',').flatMap((x) => [[x, 390], [x, 320]]).map(gruppe));
  assert.deepEqual(funde, []); assert.deepEqual(fehler, []); console.log(`Überlappung ok: ${themen}, ${gezaehlt} Ansichten geprüft`); await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
