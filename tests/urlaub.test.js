import test from 'node:test';
import assert from 'node:assert/strict';
import * as k from '../kern.js';
const H = '2027-06-10';
const p = (id, art, faellig, zuletzt = null, standort = 'drinnen') => ({ id, art, deutsch: id, standort, verlauf: [], aufgaben: { giessen: { faellig, zuletzt, runde: 1 } } });
const M = 'Monstera deliciosa', K = 'Mammillaria', F = 'Nephrolepis exaltata';
const ids = (l) => l.map((x) => x.id).join();
test('Mitgießen nur, wenn heute etwas dran ist', () => {
  const morgen = p('b', M, '2027-06-11', '2027-06-04');
  assert.equal(ids(k.mitgiessen([morgen], H)), ''); assert.equal(ids(k.mitgiessen([p('a', M, H), morgen], H)), 'b');
});
test('Übermorgen nur bei langen Abständen, heute Gegossenes nie', () => {
  const l = [p('a', M, H), p('kurz', M, '2027-06-12', '2027-06-05'), p('lang', K, '2027-06-12', '2027-05-27'), p('drei', K, '2027-06-13', '2027-05-27'), p('balkon', 'Petunia', '2027-06-11', H, 'draussen')];
  assert.equal(ids(k.mitgiessen(l, H)), 'lang');
});
test('Reisecheck: drei Gruppen', () => {
  const s = (x, bis) => k.reisecheck(x, H, bis, H).status;
  assert.equal(s(p('a', K, '2027-06-20', '2027-06-04'), '2027-07-01'), 'locker');
  assert.equal(s(p('a', M, '2027-06-12', '2027-06-05'), '2027-06-14'), 'locker');
  assert.equal(s(p('a', M, '2027-06-12', '2027-06-05'), '2027-06-18'), 'knapp');
  assert.equal(s(p('a', M, '2027-06-12', '2027-06-05'), '2027-06-24'), 'hilfe');
  assert.equal(s(p('a', F, '2027-06-12', H), '2027-06-24'), 'hilfe');
  assert.equal(s(p('a', 'Unbekannta rara', '2027-06-11'), '2027-06-18'), 'hilfe'); // unbekannt: kein Puffer
  // Überfällige gelten als vor der Abreise gegossen, auch mitten in der Reise gerechnet
  assert.equal(k.reisecheck(p('a', K, '2027-06-01'), H, '2027-06-25', H).status, 'locker');
  assert.equal(k.reisecheck(p('a', M, '2027-06-12', '2027-06-05'), H, '2027-06-18', '2027-06-16').status, 'knapp');
});
test('Gießplan legt Tage zusammen und bleibt zwischen Abreise und Rückkehr', () => {
  const plan = k.giessplan([p('m', M, H), p('f', F, H)], H, '2027-06-25');
  assert.ok(plan.every((b) => b.tag > H && b.tag < '2027-06-25'));
  assert.deepEqual(plan[0], { tag: '2027-06-14', ids: ['f'] }); assert.deepEqual(plan[1], { tag: '2027-06-17', ids: ['m', 'f'] });
  assert.deepEqual(k.giessplan([], H, '2027-06-25'), []);
  assert.equal(k.giessplan([p('t', 'Petunia', H, null, 'draussen')], H, '2027-06-15').length, 4);
});
test('Phasen und Nachtragen der Hilfe', () => {
  const u = { von: '2027-06-10', bis: '2027-06-20' };
  assert.deepEqual(['2027-06-09', '2027-06-10', '2027-06-11', '2027-06-19', '2027-06-20', '2027-07-01'].map((t) => k.reisephase(u, t)), ['geplant', 'abreise', 'weg', 'weg', 'zurueck', 'zurueck']);
  const m = p('m', M, '2027-06-17', H); k.hilfeEintragen([m], [{ tag: '2027-06-17', ids: ['m', 'weg'] }, { tag: '2027-06-24', ids: ['m'] }], '2027-06-20');
  assert.equal(m.aufgaben.giessen.zuletzt, '2027-06-17'); assert.equal(m.aufgaben.giessen.faellig, '2027-06-24'); assert.equal(m.verlauf.length, 1);
});
test('Erinnerungen schweigen im Urlaub', () => {
  const u = { von: '2027-06-12', bis: '2027-06-20' }, l = [p('m', M, '2027-06-15', '2027-06-08'), p('c', K, '2027-06-18', '2027-06-02'), p('o', K, '2027-06-05')];
  const tage = (jetzt) => Object.fromEntries(k.sendetext(l, '09:00', jetzt, u).split('\n').map((z) => [z.match(/pd-(\w+)-/)[1], z.split('|')[1].slice(0, 10)]));
  assert.deepEqual(tage(new Date(2027, 5, 10, 8)), { m: '2027-06-12', c: '2027-06-20', o: '2027-06-10' });
  assert.deepEqual(tage(new Date(2027, 5, 14, 8)), { m: '2027-06-20', c: '2027-06-20', o: '2027-06-20' });
  assert.notEqual(k.stand(l, '09:00', u), k.stand(l, '09:00')); assert.equal(k.stand(l, '09:00', undefined), k.stand(l, '09:00'));
});
