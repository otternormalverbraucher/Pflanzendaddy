import test from 'node:test';
import assert from 'node:assert/strict';
import { GRUPPEN, SUBSTRAT } from '../arten.js';
import { EINTRAEGE, substrat } from '../kern.js';
test('Jede Gruppe und jede Art hat ein Substrat', () => {
  for (const [n, g] of Object.entries(GRUPPEN)) assert.ok(g.substrat?.length > 20, n);
  for (const e of EINTRAEGE) assert.ok(substrat({ art: e.namen[0].replace(' *', '') }), e.deutsch);
});
test('Jede Sonderangabe gehört zu einer Pflanze der Liste', () => {
  const g = new Set(EINTRAEGE.flatMap((e) => e.namen.map((n) => n.split(' ')[0].toLowerCase())));
  for (const n of Object.keys(SUBSTRAT)) assert.ok(g.has(n), n);
});
test('Besonderheiten schlagen die Gruppe', () => {
  assert.match(substrat({ art: 'Tillandsia usneoides', gattung: 'Tillandsia' }), /keine Erde/);
  assert.match(substrat({ art: 'Monstera adansonii' }), /Aroid/); assert.match(substrat({ art: 'Fensterblatt' }), /Aroid/);
  assert.match(substrat({ art: 'Hydrangea macrophylla' }), /[Ss]aure/); assert.match(substrat({ art: 'Mammillaria elongata' }), /Kakteenerde/);
  assert.equal(substrat({ art: 'Rebutia minuscula', familie: 'Cactaceae' }), GRUPPEN.kaktus.substrat); assert.equal(substrat({ art: 'Irgendwas' }), GRUPPEN.tropisch.substrat);
});
