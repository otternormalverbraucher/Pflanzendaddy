import { test } from 'node:test'; import assert from 'node:assert/strict';
import { FLAGGEN, fahnenstange, flagge, flaggeGueltig, flaggenbild, streifen } from '../flaggen.js';
const licht = (f) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(f.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
test('Flaggen: mindestens 15, eindeutig und vollständig', () => {
  assert.ok(FLAGGEN.length >= 15); assert.equal(new Set(FLAGGEN.map((f) => f.id)).size, FLAGGEN.length); assert.equal(new Set(FLAGGEN.map(flaggenbild)).size, FLAGGEN.length);
  for (const f of FLAGGEN) {
    const s = streifen(f); assert.ok(Math.abs(s.reduce((a, x) => a + x[2], 0) - 1) < 1e-9, f.id); assert.ok(f.streifen.every((x) => /^#[0-9a-f]{6}$/.test(x)), f.id); if (f.gewichte) assert.equal(f.gewichte.length, f.streifen.length);
    assert.doesNotMatch(fahnenstange(f), /undefined|NaN/); assert.ok((licht(f.farbe) + 0.05) / (licht('#14161a') + 0.05) >= 4.5, `${f.id}: Schrift nicht lesbar`);
  }
  assert.equal(flaggeGueltig('gibtsnicht'), 'regenbogen'); assert.equal(flagge(undefined).id, 'regenbogen');
});
