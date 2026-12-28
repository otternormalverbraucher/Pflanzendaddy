import test from 'node:test';
import assert from 'node:assert/strict';
import * as k from '../kern.js';
import { GRUPPEN } from '../arten.js';

const pflanze = (id = 'a1', extra = {}) => { const p = { id, art: 'Monstera deliciosa', deutsch: 'Fensterblatt', spitzname: '', standort: 'drinnen', ...extra }; k.aufgabenAnlegen(p, '2027-07-01', true); return p; };

test('Jahreszeit und Standort', () => {
  const n = (t, s) => k.abstandTage(t, k.naechsterTermin('giessen', t, 'tropisch', s));
  assert.equal(n('2027-07-01', 'drinnen'), 7); assert.equal(n('2027-01-01', 'drinnen'), 12); assert.equal(n('2027-07-01', 'draussen'), 4);
});
test('alle Gruppen, Monate, Standorte sinnvoll', () => {
  for (const [g, w] of Object.entries(GRUPPEN)) for (const s of ['drinnen', 'draussen']) for (let m = 1; m <= 12; m++) {
    const t = `2027-${String(m).padStart(2, '0')}-28`;
    const d = k.abstandTage(t, k.naechsterTermin('giessen', t, g, s)); assert.ok(d >= 1 && d <= 60, `${g} ${s} ${m} ${d}`);
    const f = k.naechsterTermin('duengen', t, g, s);
    if (f) { assert.ok(f > t); const fm = +f.slice(5, 7); assert.ok(fm >= w.monate[0] && fm <= w.monate[1]); }
  }
});
test('Düngepause und Karnivoren', () => {
  assert.equal(k.naechsterTermin('duengen', '2027-09-25', 'tropisch', 'drinnen'), '2028-03-01');
  assert.equal(k.naechsterTermin('duengen', '2027-05-01', 'karnivore', 'drinnen'), null);
});
test('Artenliste vollständig und eindeutig', () => {
  const namen = k.EINTRAEGE.flatMap((e) => e.namen.map(k.normal));
  assert.equal(k.EINTRAEGE.length, 152); assert.equal(new Set(namen).size, namen.length);
  for (const e of k.EINTRAEGE) { assert.ok(GRUPPEN[e.gruppe] && k.GIFT[e.tiere] && k.GIFT[e.kinder], e.deutsch); if (/[gs]/.test(e.tiere + e.kinder)) assert.ok(e.hinweis, e.deutsch); }
});
test('Stufen der Zuordnung, Gift nie geraten', () => {
  assert.equal(k.profil('Mentha × piperita').stufe, 'art'); assert.equal(k.profil('Monstera adansonii').stufe, 'gattung');
  assert.equal(k.profil('Allium ursinum').kinder, '?'); assert.equal(k.profil('Rebutia x', null, 'Cactaceae').gruppe, 'kaktus');
  assert.equal(k.profil('').stufe, 'allgemein'); assert.equal(k.suche('fenst')[0].deutsch, 'Fensterblatt');
});
test('Erledigen zählt ab dem echten Tag, Rückgängig stellt Termin wieder her', () => {
  const p = pflanze(); const vorher = { ...p.aufgaben.giessen };
  k.erledigen(p, 'giessen', '2027-07-11');
  assert.equal(p.aufgaben.giessen.faellig, '2027-07-18');
  k.rueckgaengig(p, 'giessen', vorher);
  assert.equal(p.aufgaben.giessen.faellig, vorher.faellig); assert.equal(p.aufgaben.giessen.runde, 3); assert.equal(p.verlauf.length, 1);
});
test('Sendetext', () => {
  const p = pflanze('a1', { spitzname: 'Mo|ni' });
  const z = k.sendetext([p], '09:00', new Date(2027, 6, 20, 12, 0)).split('\n');
  assert.equal(z[0], '🪴 Mo ni gießen|2027-07-21 09:00|pd-a1-giessen-1'); assert.equal(z.length, 2);
  assert.ok(k.sendetext([p], '09:00', new Date(2027, 6, 20, 8, 0)).includes('2027-07-20 09:00'));
});
test('Haken übernehmen: einmalig, nur aktuelle Runde, nie Zukunft', () => {
  const p = pflanze(); const h = k.hakenLesen('pflanzendaddy\npd-a1-giessen-1|2027-07-09T10:00:00+02:00\npd-weg-giessen-1|2027-07-09\nQuatsch');
  assert.equal(h.length, 2); assert.equal(k.hakenAnwenden([p], h, '2027-07-12'), 1); assert.equal(p.aufgaben.giessen.zuletzt, '2027-07-09');
  assert.equal(k.hakenAnwenden([p], h, '2027-07-12'), 0);
  assert.equal(k.hakenLesen('irgendein Text'), null); assert.deepEqual(k.hakenLesen('pflanzendaddy'), []);
  const q = pflanze(); k.hakenAnwenden([q], [{ id: 'a1', art: 'giessen', runde: 1, tag: '2030-01-01' }], '2027-07-12'); assert.equal(q.aufgaben.giessen.zuletzt, '2027-07-12');
});
test('Stand erkennt Änderungen', () => {
  const p = pflanze(); const s = k.stand([p], '09:00'); assert.equal(k.stand([p], '09:00'), s);
  k.erledigen(p, 'giessen', '2027-07-08'); assert.notEqual(k.stand([p], '09:00'), s); assert.notEqual(k.stand([p], '10:00'), k.stand([p], '09:00'));
});
