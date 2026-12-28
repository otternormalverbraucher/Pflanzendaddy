import test from 'node:test';
import assert from 'node:assert/strict';
import * as k from '../kern.js';
import { mitteilungstext } from '../texte.js';
const M = 'Monstera deliciosa', K = 'Mammillaria', H = '2027-06-10';
const p = (id, art, faellig, zuletzt = null, mehr = {}) => ({ id, art, deutsch: id, standort: 'drinnen', verlauf: [], aufgaben: { giessen: { faellig, zuletzt, runde: 1 } }, ...mehr });
const e = { uhrzeit: '09:00', giessen: true, duengen: true, adhs: 'aus' };
test('Vorausschau zählt ab dem Termin weiter, Überfälliges ab heute', () => {
  assert.deepEqual(k.vorausschau(p('m', M, '2027-06-12'), 'giessen', H, '2027-06-30'), ['2027-06-12', '2027-06-19', '2027-06-26']);
  assert.deepEqual(k.vorausschau(p('m', M, '2027-06-01'), 'giessen', H, '2027-06-18'), [H, '2027-06-17']);
  assert.deepEqual(k.vorausschau(p('m', M, H), 'duengen', H, '2027-07-18'), []);
});
test('Vorausschau um mehrere Urlaube herum', () => {
  const u = [{ von: '2027-06-20', bis: '2027-07-05' }, { von: '2027-08-01', bis: '2027-08-04' }];
  const m = k.vorausschau(p('m', M, '2027-06-14'), 'giessen', H, '2027-08-20', u);
  assert.deepEqual(m.slice(0, 3), ['2027-06-14', '2027-06-20', '2027-07-05']); // hält nicht durch: am Abreisetag gießen
  assert.ok(m.every((t) => !u.some((x) => t > x.von && t < x.bis))); assert.deepEqual([...m].sort(), m); assert.equal(new Set(m).size, m.length);
  assert.deepEqual(k.vorausschau(p('c', K, '2027-06-25', '2027-06-09'), 'giessen', H, '2027-07-10', u), ['2027-07-05']); // Kaktus wartet
});
test('Kalender: Vergangenes aus dem Verlauf, Kommendes berechnet', () => {
  const x = p('m', M, '2027-06-15', '2027-06-08', { verlauf: [{ art: 'giessen', tag: '2027-06-08' }] }), c = k.kalender([x], '2027-06-01', '2027-06-30', H);
  assert.deepEqual([...c].map(([t, l]) => [t, l[0].erledigt]), [['2027-06-08', true], ['2027-06-15', false], ['2027-06-22', false], ['2027-06-29', false]]);
  assert.equal(k.kalender([x], '2027-01-01', '2027-01-31', H).size, 0); assert.ok(k.kalender([x], '2029-06-01', '2029-06-30', H).size > 2);
});
test('ADHS-Zeiten: gestaffelt, nach 21 Uhr Ruhe', () => {
  const z = (u, a) => k.zeitplan(u, a).map((x) => x[1]).join(' ');
  assert.equal(z('09:00', 'aus'), '09:00'); assert.equal(z('09:00', 'sanft'), '09:00 09:30 11:00'); assert.equal(z('09:00', 'stark'), '19:00 09:00 09:15 10:00 12:00 20:00');
  assert.equal(z('18:00', 'stark'), '19:00 18:00 18:15 19:00 21:00'); assert.equal(z('20:45', 'sanft'), '20:45'); assert.equal(z('23:00', 'stark'), '19:00 23:00');
});
test('Eine Mitteilung pro Tag, im Urlaub keine', () => {
  const l = [p('a', M, H), p('b', M, H), p('c', M, '2027-06-12')], j = new Date(2027, 5, 10, 8), m = k.mitteilungen(l, e, j);
  assert.equal(m[0].zeit, '2027-06-10 09:00'); assert.equal(m[0].giessen.length, 2); assert.equal(new Set(m.map((x) => x.zeit)).size, m.length);
  assert.notEqual(k.mitteilungen(l, e, new Date(2027, 5, 10, 9, 30))[0].fuer, H);
  const u = { von: '2027-06-13', bis: '2027-06-28' }, s = k.mitteilungen(l, { ...e, adhs: 'stark' }, j, [u]); assert.ok(s.every((x) => x.zeit.slice(0, 10) <= u.von || x.zeit.slice(0, 10) >= u.bis));
  assert.equal(k.mitteilungen(l, { ...e, giessen: false }, j).length, 0);
});
test('Texte nennen Zahl, Namen und Zimmer', () => {
  const a = p('Moni', M, H, null, { ort: 'Bad' }), b = p('Cher', K, H), x = (art, g, d = []) => mitteilungstext({ art, giessen: g, duengen: d }, (y) => y.id, (y) => y.ort || '');
  assert.equal(x('haupt', [a]), 'Moni ist thirsty'); assert.equal(x('haupt', [a, b], [a]), '2 Divas sind thirsty, Moni ist hungry'); assert.equal(x('eine', [a, b]), 'Fang mit einer an: Moni (Bad)'); assert.equal(x('eine', [b]), 'Es ist nur eine: Cher'); assert.match(x('kanne', [], [a]), /Dünger/);
});
test('Aktualisieren nur, wenn das iPhone etwas Falsches weiß', () => {
  const x = p('m', M, H), j = (h, t = 10) => new Date(2027, 5, t, h), z = (jetzt, adhs = 'sanft') => k.mitteilungen([x], { ...e, adhs }, jetzt).map((m) => `${m.art}|${m.zeit}`);
  assert.ok(!k.nochAktuell(null, z(j(8)), j(8))); assert.ok(k.nochAktuell(null, [], j(8)));
  const g = { zeilen: z(j(8)), bis: '2027-07-08' }; assert.ok(k.nochAktuell(g, z(j(8)), j(8))); assert.ok(k.nochAktuell(g, z(j(10)), j(10)));
  k.erledigen(x, 'giessen', H); assert.ok(!k.nochAktuell(g, z(j(10)), j(10)), 'Nachhaken um 11 Uhr wäre falsch'); assert.ok(k.nochAktuell(g, z(j(12)), j(12)), 'pünktlich gegossen: alles stimmt noch');
  assert.ok(!k.nochAktuell(g, z(j(12, 28)), j(12, 28))); assert.ok(!k.nochAktuell({ ...g, bis: '2027-06-14' }, z(j(12)), j(12)));
});
