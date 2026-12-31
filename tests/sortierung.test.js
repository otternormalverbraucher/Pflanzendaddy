import { test } from 'node:test'; import assert from 'node:assert/strict'; import { sortiert, SORTIERUNGEN } from '../kern.js';
const p = (spitzname, faellig, ort = '', standort = 'drinnen') => ({ spitzname, deutsch: 'x', ort, standort, aufgaben: { giessen: { faellig } } }), namen = (l) => l.map(([t, x]) => [t, x.map((y) => y.spitzname).join(' ')]);
const alle = [p('Zoe', '2027-01-03', 'Küche'), p('ähre', '2027-01-09', 'bad'), p('Bea', '2027-01-01', '', 'draussen'), p('Moni 10', '2027-01-02'), p('Moni 2', '2027-01-02', 'Bad')];
test('Pflanzen sortieren blendet nie etwas aus', () => {
  assert.deepEqual(namen(sortiert(alle, 'durst')), [['', 'Bea Moni 2 Moni 10 Zoe ähre']]); assert.deepEqual(namen(sortiert(alle, 'name')), [['', 'ähre Bea Moni 2 Moni 10 Zoe']]);
  assert.deepEqual(namen(sortiert(alle, 'zimmer')), [['Bad', 'Moni 2 ähre'], ['Küche', 'Zoe'], ['Draußen', 'Bea'], ['Ohne Zimmer', 'Moni 10']]);
  assert.equal(SORTIERUNGEN.length, 3); assert.equal(alle[0].spitzname, 'Zoe'); assert.deepEqual(sortiert([], 'gibtsnicht'), [['', []]]);
});
