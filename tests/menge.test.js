import test from 'node:test';
import assert from 'node:assert/strict';
import * as k from '../kern.js';
import { GRUPPEN, WASSERANTEIL } from '../arten.js';
const S = '2027-06-10', p = (art, pflege = {}, standort = 'drinnen') => ({ art, deutsch: art, standort, pflege }), M = 'Monstera deliciosa', K = 'Mammillaria';
test('Jede Pflanze der Liste bekommt Menge und Gießart', () => {
  for (const g of Object.keys(GRUPPEN)) assert.ok(WASSERANTEIL[g] > 0, g);
  for (const e of k.EINTRAEGE) for (const o of ['drinnen', 'draussen']) for (const groesse of ['klein', 'mittel', 'gross', 'xl', 'xxl']) for (const topf of ['loch', 'ohne', 'selbst']) {
    const x = p(e.namen[0].replace(' *', ''), { groesse, topf }, o), m = k.giessmenge(x, S); assert.ok(m.wort, e.deutsch); assert.equal(k.giessart(x).length, 2);
    if (m.art === 'topf') assert.ok(m.von >= 10 && m.bis >= m.von && m.bis <= 1100, `${e.deutsch} ${m.von} ${m.bis}`);
  }
});
test('Angaben ändern die Menge', () => {
  const n = k.giessmenge(p(M), S); assert.deepEqual([n.wort, n.von, n.bis, n.geschaetzt], ['Mittel', 150, 250, true]);
  assert.ok(k.giessmenge(p(M, { groesse: 'klein' }), S).bis < n.von); assert.ok(k.giessmenge(p(M, { groesse: 'gross' }), S).von > n.bis); assert.equal(k.giessmenge(p(M, { groesse: 'mittel' }), S).geschaetzt, false);
  assert.equal(k.giessmenge(p(M, { topf: 'ohne' }), S).wort, 'Wenig'); assert.ok(k.giessmenge(p(M, { material: 'ton' }), S).bis > n.bis); assert.ok(k.giessmenge(p(M), '2027-01-10').bis < n.bis); assert.equal(k.giessmenge(p(K), S).wort, 'Wenig');
  assert.equal(k.giessmenge(p(M, { topf: 'selbst' }), S).art, 'tank'); assert.equal(k.giessmenge(p('Rosa', {}, 'draussen'), S).art, 'beet'); assert.equal(k.giessmenge(p('Rosa', { groesse: 'gross' }, 'draussen'), S).art, 'topf');
});
test('Gießart nach Gattung, auch beim deutschen Namen', () => {
  assert.equal(k.giessart(p('Usambaraveilchen'))[0], 'Von unten'); assert.equal(k.giessart(p('Cyclamen persicum'))[0], 'Von unten'); assert.equal(k.giessart(p('Phalaenopsis'))[0], 'Tauchbad'); assert.equal(k.giessart(p(M))[0], 'Direkt auf die Erde');
  assert.equal(k.giessart(p('Phalaenopsis', { topf: 'ohne' }))[0], 'Schluckweise auf die Erde'); assert.equal(k.giessart(p('Tillandsia', { topf: 'ohne' }))[0], 'Besprühen oder tauchen');
});
test('Normale Zimmerpflanze bleibt im vorsichtigen Bereich', () => {
  for (const [groesse, von, bis] of [['klein', 50, 100], ['mittel', 150, 250], ['gross', 300, 500], ['xl', 400, 650], ['xxl', 500, 800]]) { const m = k.giessmenge(p(M, { groesse }), S); assert.ok(m.von >= von && m.bis <= bis, `${groesse} ${m.von} ${m.bis}`); }
});
test('Tauchbad und Untersetzer widersprechen der Menge nicht', () => {
  assert.equal(k.giessmenge(p('Phalaenopsis'), S).tauchbad, true); assert.equal(k.giessmenge(p('Phalaenopsis', { topf: 'ohne' }), S).tauchbad, false); assert.equal(k.giessmenge(p(M), S).tauchbad, false);
  assert.match(k.giessmenge(p('Dionaea muscipula'), S).wort, /Untersetzer/); assert.match(k.giessmenge(p('Dionaea muscipula'), '2027-01-10').wort, /feucht/); assert.equal(k.giessmenge(p('Nepenthes'), S).art, 'topf');
});

test('Mitteilungen nennen keine Milliliter', () => {
  const { mengenwort } = k, w = (art, pflege, ort) => mengenwort(k.giessmenge(p(art, pflege, ort), S));
  assert.equal(w(M), 'Mittel viel Wasser'); assert.equal(w(K), 'Wenig Wasser'); assert.equal(w(M, { topf: 'selbst' }), 'Tank auffüllen'); assert.equal(w('Rosa', {}, 'draussen'), 'Viel Wasser'); assert.equal(w('Dionaea muscipula'), 'Wasser in den Untersetzer'); assert.equal(mengenwort(k.giessmenge(p('Dionaea muscipula'), '2027-01-10')), 'Wenig Wasser');
  for (const e of k.EINTRAEGE) for (const o of ['drinnen', 'draussen']) for (const topf of ['ohne', 'selbst', undefined]) { const x = mengenwort(k.giessmenge(p(e.namen[0].replace(' *', ''), { topf }, o), S)); assert.ok(x && x.length < 30 && !/\d|\bml\b/.test(x), `${e.deutsch}: ${x}`); }
});
