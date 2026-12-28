import test from 'node:test';
import assert from 'node:assert/strict';
import { GEGOSSEN, GEDUENGT, ALLES_ERLEDIGT, spruch, tagesspruch } from '../texte.js';
test('Sprüche nennen die Pflanze und wiederholen sich nicht direkt', () => {
  for (const l of [GEGOSSEN, GEDUENGT]) { let v; for (let i = 0; i < 100; i++) { const t = spruch(l, 'Moni'); assert.ok(t.includes('Moni')); assert.notEqual(t, v); v = t; } }
});
test('Tagesspruch wechselt täglich', () => {
  assert.equal(tagesspruch(ALLES_ERLEDIGT, '2027-01-01'), tagesspruch(ALLES_ERLEDIGT, '2027-01-01'));
  assert.notEqual(tagesspruch(ALLES_ERLEDIGT, '2027-01-01'), tagesspruch(ALLES_ERLEDIGT, '2027-01-02'));
});
