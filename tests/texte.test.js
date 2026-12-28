import test from 'node:test';
import assert from 'node:assert/strict';
import { GEGOSSEN, GEDUENGT, ALLES_ERLEDIGT, bisHeiligabend, blase, spruch, tagesspruch } from '../texte.js';
test('Sprüche nennen die Pflanze und wiederholen sich nicht direkt', () => {
  for (const l of [GEGOSSEN, GEDUENGT]) { let v; for (let i = 0; i < 100; i++) { const t = spruch(l, 'Moni'); assert.ok(t.includes('Moni')); assert.notEqual(t, v); v = t; } }
});
test('Tagesspruch wechselt täglich', () => {
  assert.equal(tagesspruch(ALLES_ERLEDIGT, '2027-01-01'), tagesspruch(ALLES_ERLEDIGT, '2027-01-01'));
  assert.notEqual(tagesspruch(ALLES_ERLEDIGT, '2027-01-01'), tagesspruch(ALLES_ERLEDIGT, '2027-01-02'));
});
test('Countdown bis Heiligabend, das ganze Jahr', () => {
  assert.equal(bisHeiligabend('2026-12-24'), 'Heute ist Heiligabend, Honey!'); assert.equal(bisHeiligabend('2026-12-23'), 'Morgen ist Heiligabend!'); assert.equal(bisHeiligabend('2026-12-26'), 'Frohe Weihnachten, Honey.');
  assert.match(bisHeiligabend('2026-12-28'), / 361 Tage/); assert.match(bisHeiligabend('2027-06-24'), / 183 Tage/); assert.deepEqual(blase('froh', 0, 0, '2026-12-28', 'noel')[1], bisHeiligabend('2026-12-28')); assert.equal(blase('froh', 0, 0, '2026-12-28', 'brat')[1], 'ab in den club.');
});
