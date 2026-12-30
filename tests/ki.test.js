import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ??= { documentElement: { dataset: {} } }; globalThis.matchMedia ??= () => ({ matches: false }); // die Zeichnungen fragen nach dem Theme
const { alsHtml, anweisung, fragen, nachrichten, pruefen, sauber, DIENST } = await import('../ki.js');
const p = { id: 'a', art: 'Monstera deliciosa', deutsch: 'Fensterblatt', gattung: 'Monstera', familie: 'Araceae', spitzname: 'Moni', ort: 'Bad', standort: 'drinnen', pflege: { topf: 'ohne', heizung: true }, verlauf: [{ art: 'giessen', tag: '2026-12-24' }], aufgaben: { giessen: { faellig: '2027-01-03', zuletzt: '2026-12-24' } } };
const h = (s) => s.replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);
const netz = (f) => { const alt = globalThis.fetch, l = []; globalThis.fetch = async (u, o) => { l.push([u, o]); const [status, json] = f(u, o, l.length); return { ok: status < 400, status, json: async () => json }; }; return { l, zu: () => { globalThis.fetch = alt; } }; };
const antwort = (t) => [200, { choices: [{ message: { content: t } }] }];

test('Anweisung kennt Pflanze, Anrede und Grenzen', () => {
  const x = anweisung({ pflanze: p, pflanzen: [p], heute: '2026-12-30', anrede: 'Queen', thema: 'domtop' });
  for (const t of ['Moni', 'Fensterblatt', 'Bad', 'Ohne Abflussloch', 'Heizung in der Nähe', '24. Dezember 2026 gegossen', '3. Januar 2027', '„Queen“', 'streng', '30. Dezember 2026', 'keine Termine', 'Giftnotruf']) assert.ok(x.includes(t), t);
  assert.doesNotMatch(x, /undefined|null|\[object/);
  assert.match(anweisung({ pflanzen: [p], heute: '2026-12-30', anrede: 'King', thema: 'standard' }), /- Moni: Fensterblatt/); assert.match(anweisung({ pflanzen: [], heute: '2026-12-30', anrede: 'King' }), /keine Pflanze eingetragen/);
});
test('Nur das neueste Foto und die letzten Nachrichten gehen mit', () => {
  const l = [{ von: 'ich', text: 'alt', foto: 'data:1' }, { von: 'daddy', text: 'a' }, { von: 'ich', text: 'neu', foto: 'data:2' }];
  const m = nachrichten('S', l, 'data:gross'); assert.deepEqual(m.map((x) => x.role), ['system', 'user', 'assistant', 'user']); assert.equal(m[1].content, 'alt\n(Mit einem früheren Foto)'); assert.equal(m[3].content[1].image_url.url, 'data:gross');
  const n = nachrichten('S', [...l, { von: 'daddy', text: 'b' }, { von: 'ich', text: 'und?' }]); assert.equal(n[3].content[1].image_url.url, 'data:2'); assert.equal(n.at(-1).content, 'und?');
  const lang = Array.from({ length: 21 }, (_, i) => ({ von: i % 2 ? 'daddy' : 'ich', text: `${i}`, ...(i === 18 ? { foto: 'data:18' } : {}) })), o = nachrichten('S', lang); assert.equal(o[1].role, 'user'); assert.equal(o.length, 8); assert.equal(o.filter((x) => Array.isArray(x.content)).length, 1);
  const schief = nachrichten('S', [{ von: 'daddy', text: 'x' }, { von: 'ich', text: 'y', foto: 'data:y' }]); assert.equal(schief.length, 2); assert.ok(Array.isArray(schief[1].content));
});
test('Antwort wird gesäubert und sicher angezeigt', () => {
  assert.equal(sauber('<think>hm</think>\n## Hallo\n**Gieß** alle 3–5 Tage – nicht mehr'), 'Hallo\nGieß alle 3 bis 5 Tage, nicht mehr');
  assert.equal(alsHtml('Oh <img src=x>\n1. Eins\n2. Zwei\n\nEnde\n- a', h), '<p>Oh &#60;img src=x&#62;</p><ol><li>Eins</li><li>Zwei</li></ol><p>Ende</p><ul><li>a</li></ul>');
});
test('Fehler sind verständlich, das Modell wechselt notfalls', async () => {
  for (const [s, e, t] of [[401, {}, /lehnt den Schlüssel ab/], [429, { message: 'on requests per day (RPD)' }, /für heute/], [429, { message: 'tokens per minute (TPM)' }, /in einer Minute/], [500, {}, /nicht erreichbar/]]) { const n = netz(() => [s, { error: e }]); await assert.rejects(fragen('x', []), t); await assert.rejects(pruefen('x'), t); n.zu(); }
  const alt = globalThis.fetch; globalThis.fetch = async () => { throw new TypeError('weg'); }; await assert.rejects(pruefen('x'), /Keine Verbindung/); globalThis.fetch = alt;
  let n = netz((u, o, i) => (i === 1 ? [404, { error: { code: 'model_not_found' } }] : u.endsWith('/models') ? [200, { data: [{ id: 'openai/x' }, { id: 'qwen/qwen4-30b' }, { id: DIENST.modell }] }] : antwort('ok'))); assert.equal(await fragen('gsk', [{ role: 'user', content: 'x' }]), 'ok'); assert.equal(JSON.parse(n.l[2][1].body).model, 'qwen/qwen4-30b'); assert.equal(n.l[2][1].headers.authorization, 'Bearer gsk'); n.zu();
  n = netz(() => antwort('')); await assert.rejects(fragen('x', []), /keine Antwort/); n.zu();
});
