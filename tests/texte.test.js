import test from 'node:test';
import assert from 'node:assert/strict';
import { huellentexte, mitteilungstext, sprueche, GEGOSSEN, GEDUENGT, ANREDEN, anredeGueltig, allesErledigt, ansprache, hallo, lob, losgehts, probetext, bisHeiligabend, blase, spruch, tagesspruch } from '../texte.js';
test('Sprüche nennen die Pflanze und wiederholen sich nicht direkt', () => {
  for (const l of [GEGOSSEN, GEDUENGT]) { let v; for (let i = 0; i < 100; i++) { const t = spruch(l, 'Moni'); assert.ok(t.includes('Moni')); assert.notEqual(t, v); v = t; } }
});
test('Tagesspruch wechselt täglich', () => {
  assert.deepEqual(tagesspruch(allesErledigt(), '2027-01-01'), tagesspruch(allesErledigt(), '2027-01-01'));
  assert.notDeepEqual(tagesspruch(allesErledigt(), '2027-01-01'), tagesspruch(allesErledigt(), '2027-01-02'));
});
test('Countdown bis Heiligabend, das ganze Jahr', () => {
  assert.equal(bisHeiligabend('2026-12-24'), 'Heute ist Heiligabend, Honey!'); assert.equal(bisHeiligabend('2026-12-23'), 'Morgen ist Heiligabend!'); assert.equal(bisHeiligabend('2026-12-26'), 'Frohe Weihnachten, Honey.');
  assert.match(bisHeiligabend('2026-12-28'), / 361 Tage/); assert.match(bisHeiligabend('2027-06-24'), / 183 Tage/); assert.deepEqual(blase('froh', 0, 0, '2026-12-28', 'noel')[1], bisHeiligabend('2026-12-28')); assert.equal(blase('froh', 0, 0, '2026-12-28', 'brat')[1], 'ab in den club.');
});
test('Dom-Top-Daddy gibt Ansagen und lobt', () => {
  assert.deepEqual(blase('bestimmt', 2, 0, '2027-01-01', 'domtop'), ['Gießen. Jetzt.', 'Zwei warten. Daddy fragt nicht zweimal.']); assert.match(blase('panisch', 1, 0, '2027-01-01', 'domtop')[1], /^Eine hat Durst/);
  const m = (art, giessen, duengen = []) => mitteilungstext({ art, giessen, duengen }, (x) => x, () => '', 'domtop');
  assert.equal(m('haupt', ['Moni'], ['A', 'B']), 'Moni hat Durst, 2 Pflanzen haben Hunger. Kümmer dich'); assert.equal(m('eine', ['Moni']), 'Fang mit Moni an. Los'); assert.equal(m('vorabend', ['A', 'B']), 'Morgen sind 2 Pflanzen dran. Sei bereit');
  for (const l of Object.values(sprueche('domtop'))) for (const f of l) assert.ok(f('Moni').includes('Moni'));
  assert.deepEqual(Object.keys(huellentexte('domtop')), Object.keys(huellentexte('standard')));
});
test('Anrede wirkt in allen Texten', () => {
  const T = '2027-01-01', alles = (thema) => JSON.stringify([hallo(), losgehts(), probetext(), lob(thema), allesErledigt(), bisHeiligabend('2026-12-24'), ['froh', 'bestimmt', 'nervoes', 'panisch'].flatMap((l) => [1, 3].map((n) => blase(l, n, 0, T, thema))), Object.values(sprueche(thema)).flat().map((f) => f('Moni')), huellentexte(thema)]);
  for (const [id, du] of [['king', 'King'], ['queen', 'Queen'], ['icon', 'Icon'], ['', 'Honey']]) { ansprache(id); assert.equal(hallo(), `Hey, ${du}!`); for (const x of ['standard', 'puppy', 'domtop', 'noel', 'brat']) assert.doesNotMatch(alles(x), /, Daddy\b(?! auch)|Hi Daddy|Hey, Daddy|Girls|undefined/); }
  assert.deepEqual(['daddy', 'diva', 'icon', 'name', 'x', undefined].map(anredeGueltig), ['king', 'queen', 'icon', 'name', '', '']);
  ansprache('daddy'); assert.equal(hallo(), 'Hey, King!'); assert.equal(lob('domtop'), 'Good Boy'); assert.equal(hallo('domtop'), 'Hey, Boy!'); assert.equal(huellentexte('domtop').probe, 'Hi Boy, es klappt'); assert.equal(huellentexte('puppy').probe, 'Hi King, es klappt'); ansprache('queen'); assert.equal(blase('bestimmt', 1, 0, T)[0], 'Eine Diva ist thirsty'); assert.match(alles(), /Jetzt bist du dran, Queen\./); assert.match(alles('domtop'), /Good Girl/);
  ansprache('icon'); assert.equal(hallo(), 'Hey, Icon!'); assert.equal(lob('domtop'), 'Good Babe'); assert.match(alles(), /Divas/);
  ansprache('name', ' Alex<b>|$& '); assert.equal(hallo(), 'Hey, Alexb!'); ansprache('name', 'Alex'); assert.equal(losgehts(), 'Let’s go!'); assert.equal(blase('froh', 0, 0, T, 'domtop').join().includes('Good Job, Alex') || lob('domtop') === 'Good Job, Alex', true); assert.equal(huellentexte('domtop').fertig, '{name} ist versorgt. Good Job, Alex'); assert.equal(probetext(), 'Hi Alex, es klappt');
  ansprache('name', ''); assert.equal(hallo(), 'Hey, Honey!'); ansprache('gibtsnicht'); assert.equal(hallo(), 'Hey, Honey!'); assert.equal(lob('domtop'), 'Good Job'); assert.equal(lob('puppy'), 'Good Pup'); assert.equal(ANREDEN.length, 4);
  assert.deepEqual(blase('nervoes', 2, 0, T, 'puppy'), ['*schnüffel*', 'Hier riecht es nach trockener Erde.']); assert.equal(spruch(sprueche('puppy').geduengt, 'Moni'), 'Leckerli für Moni'); assert.equal(spruch(sprueche('puppy').geduengt, 'Moni'), 'Leckerli für Moni');
});
