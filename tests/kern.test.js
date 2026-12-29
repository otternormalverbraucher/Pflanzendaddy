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
  for (const e of k.EINTRAEGE) assert.ok(GRUPPEN[e.gruppe], e.deutsch);
});
test('Stufen der Zuordnung', () => {
  assert.equal(k.profil('Mentha × piperita').stufe, 'art'); assert.equal(k.profil('Monstera adansonii').stufe, 'gattung');
  assert.equal(k.profil('Allium ursinum').deutsch, null); assert.equal(k.profil('Rebutia x', null, 'Cactaceae').gruppe, 'kaktus');
  assert.equal(k.profil('').stufe, 'allgemein'); assert.equal(k.suche('fenst')[0].deutsch, 'Fensterblatt');
});
test('Gießen später zurücknehmen: Termin zählt ab dem Mal davor', () => {
  const p = pflanze();
  p.verlauf = []; p.aufgaben.giessen = { faellig: '2027-07-10', zuletzt: null, runde: 1 };
  k.erledigen(p, 'giessen', '2027-07-11'); k.erledigen(p, 'giessen', '2027-07-18');
  assert.ok(k.zuruecknehmen(p, 'giessen', '2027-07-20')); assert.equal(p.aufgaben.giessen.faellig, '2027-07-18'); assert.equal(p.aufgaben.giessen.zuletzt, '2027-07-11');
  assert.ok(k.zuruecknehmen(p, 'giessen', '2027-07-20')); assert.equal(p.aufgaben.giessen.faellig, '2027-07-10'); assert.equal(p.aufgaben.giessen.zuletzt, null);
  assert.equal(k.zuruecknehmen(p, 'giessen', '2027-07-20'), false);
  p.verlauf = [{ art: 'giessen', tag: '2027-07-19' }]; p.aufgaben.giessen.zuletzt = '2027-07-19'; // alter Eintrag ohne Termin davor
  k.zuruecknehmen(p, 'giessen', '2027-07-20'); assert.equal(p.aufgaben.giessen.faellig, '2027-07-20');
});
test('Erledigen zählt ab dem echten Tag, Rückgängig stellt Termin wieder her', () => {
  const p = pflanze(); const vorher = { ...p.aufgaben.giessen };
  k.erledigen(p, 'giessen', '2027-07-11');
  assert.equal(p.aufgaben.giessen.faellig, '2027-07-18');
  k.rueckgaengig(p, 'giessen', vorher);
  assert.equal(p.aufgaben.giessen.faellig, vorher.faellig); assert.equal(p.aufgaben.giessen.runde, 3); assert.equal(p.verlauf.length, 1);
});
test('Draußen gibt es nur den Ort, alte Zimmer bleiben erhalten', () => {
  const d = { pflanzen: [{ standort: 'draussen', ort: 'Balkon', platz: 'Geländer' }, { standort: 'draussen', ort: 'Balkon' }, { standort: 'drinnen', ort: 'Bad', platz: 'Regal' }] };
  k.orteOrdnen(d); assert.deepEqual(d.pflanzen.map((p) => [k.zimmer(p), p.platz, k.ortskurz(p)]), [['', 'Balkon, Geländer', 'Balkon, Geländer'], ['', 'Balkon', 'Balkon'], ['Bad', 'Regal', 'Bad']]);
  d.pflanzen[2].standort = 'draussen'; k.orteOrdnen(d); assert.equal(d.pflanzen[2].platz, 'Regal'); d.pflanzen[2].standort = 'drinnen'; assert.equal(k.zimmer(d.pflanzen[2]), 'Bad');
});
