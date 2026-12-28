import test from 'node:test';
import assert from 'node:assert/strict';
import { laune, pegel } from '../kern.js';
import { blase } from '../texte.js';
const H = '2027-06-10', p = (giessen, duengen = '2027-07-01', zuletzt = null) => ({ id: 'a', art: 'Monstera deliciosa', standort: 'drinnen', aufgaben: { giessen: { faellig: giessen, zuletzt }, duengen: { faellig: duengen } } });
const ok = p('2027-06-20'), durst = p('2027-06-10');
test('Daddys Laune folgt dem Anteil durstiger Pflanzen', () => {
  assert.equal(laune([], H), 'froh'); assert.equal(laune([ok, ok], H), 'froh');
  assert.equal(laune([durst, ok], H), 'bestimmt'); assert.equal(laune([durst, durst, ok, ok, ok], H), 'bestimmt');
  assert.equal(laune([durst, durst, ok, ok], H), 'nervoes'); assert.equal(laune([durst, durst], H), 'panisch');
  assert.equal(laune([durst], H), 'bestimmt'); assert.equal(laune([p('2027-06-08')], H), 'panisch');
  assert.equal(laune([p('2027-06-20', '2027-06-01')], H), 'bestimmt');
});
test('Wasserstand', () => {
  assert.equal(pegel(durst, H), 4); assert.equal(pegel(p('2027-06-17', '', H), H), 100); assert.equal(pegel(p('2027-06-12', '', '2027-06-02'), H), 20);
  assert.ok(pegel(p('2027-06-12'), H) < 60);
});
test('Sprechblase nennt Zahl und Bedürfnis', () => {
  assert.equal(blase('nervoes', 2, 0, H)[0], 'Zwei Divas sind thirsty'); assert.equal(blase('bestimmt', 0, 1, H)[0], 'Eine Diva ist hungry');
  assert.equal(blase('nervoes', 12, 0, H)[0], '12 Divas sind thirsty'); assert.equal(blase('froh', 0, 0, H).length, 2);
});
