import test from 'node:test';
import assert from 'node:assert/strict';
import * as k from '../kern.js';
import { GRUPPEN } from '../arten.js';
const M = 'Monstera deliciosa', K = 'Mammillaria', S = '2027-06-10', W = '2027-01-10';
const p = (art, pflege, mehr = {}) => ({ id: 'a', art, deutsch: art, standort: 'drinnen', verlauf: [], aufgaben: { giessen: { faellig: S, zuletzt: null, runde: 1 } }, pflege, ...mehr });
const tage = (x, t = S) => k.abstandTage(t, k.naechster(x, 'giessen', t));
test('Ohne Angaben bleibt alles wie bisher, auch bei alten Pflanzen', () => {
  for (const x of [p(M), p(M, {}), p(M, { licht: 'gibtsnicht', topf: 'constructor' })]) for (const t of [S, W]) assert.equal(k.naechster(x, 'giessen', t), k.naechsterTermin('giessen', t, 'tropisch', 'drinnen'));
});
test('Jede Angabe wirkt in die richtige Richtung', () => {
  const n = tage(p(M));
  for (const a of [{ licht: 'sonnig' }, { material: 'ton' }, { groesse: 'klein' }, { substrat: 'luftig' }]) assert.ok(tage(p(M, a)) < n, JSON.stringify(a));
  for (const a of [{ licht: 'schattig' }, { topf: 'ohne' }, { groesse: 'gross' }]) assert.ok(tage(p(M, a)) > n, JSON.stringify(a));
  assert.ok(tage(p(M, { heizung: true }), W) < tage(p(M), W)); assert.equal(tage(p(M, { heizung: true })), n, 'Heizung ist im Sommer aus');
  assert.equal(tage(p(M, { wind: true })), n, 'Wind zählt nur draußen'); assert.ok(tage(p(K, { wind: true }, { standort: 'draussen' })) < tage(p(K, {}, { standort: 'draussen' })));
});
test('Richtwerte gelten schon für den Lieblingsplatz', () => {
  assert.equal(tage(p(K, { licht: 'sonnig', substrat: 'mineralisch' })), tage(p(K))); assert.ok(tage(p(K, { substrat: 'erde' })) > tage(p(K))); assert.ok(tage(p(K, { licht: 'hell' })) > tage(p(K)));
});
test('Alles zusammen höchstens halb oder doppelt so lang', () => {
  for (const g of Object.keys(GRUPPEN)) assert.ok(GRUPPEN[g].drinnen);
  const alles = { licht: 'sonnig', material: 'ton', groesse: 'klein', substrat: 'mineralisch', heizung: true }; for (let m = 1; m < 13; m++) for (const a of [alles, { licht: 'schattig', groesse: 'gross', topf: 'ohne', substrat: 'erde' }]) { const f = k.pflegefaktor(p(K, a), m); assert.ok(f >= 0.5 && f <= 2); }
});
test('Lernen in beide Richtungen, ein Ausreißer zählt halb', () => {
  const x = p(M, {}, { aufgaben: { giessen: { faellig: '2027-06-17', zuletzt: S, runde: 1 } } });
  k.rueckmeldung(x, 'feucht', '2027-06-17'); assert.equal(x.aufgaben.giessen.faellig, '2027-06-19'); assert.ok(x.lern.faktor > 1.1 && x.lern.faktor < 1.2); assert.deepEqual(k.mitgiessen([x, { ...p(M), aufgaben: { giessen: { faellig: S, zuletzt: null } } }], '2027-06-17').filter((y) => y === x), []);
  k.rueckmeldung(x, 'feucht', '2027-06-19'); const f = x.lern.faktor; assert.ok(f > 1.2 && f < 1.4); k.erledigen(x, 'giessen', '2027-06-21'); assert.ok(k.abstandTage('2027-06-21', x.aufgaben.giessen.faellig) >= 9); assert.equal(x.lern.vor, f);
  const y = p(M, {}, { aufgaben: { giessen: { faellig: '2027-06-17', zuletzt: S, runde: 1 } } }); k.rueckmeldung(y, 'trocken', '2027-06-14'); assert.equal(y.aufgaben.giessen.faellig, '2027-06-14'); assert.ok(y.lern.faktor < 0.85 && y.lern.faktor > 0.7);
  const s = p(M, {}, { aufgaben: { giessen: { faellig: '2027-06-17', zuletzt: S, runde: 1 } } }); k.rueckmeldung(s, 'trocken', '2027-06-20'); assert.equal(s.aufgaben.giessen.faellig, '2027-06-17', 'Verspätung bleibt sichtbar'); assert.ok(s.lern.faktor < 1);
  for (let i = 0; i < 30; i++) { k.erledigen(y, 'giessen', '2027-07-01'); k.rueckmeldung(y, 'trocken', '2027-07-02'); } assert.ok(y.lern.faktor >= 0.5);
});
test('Neue Angaben: Termin neu, Gelerntes von vorn', () => {
  const x = p(M, {}, { lern: { faktor: 1.5, vor: 1.5 }, aufgaben: { giessen: { faellig: '2027-06-20', zuletzt: S, runde: 1 } } });
  k.pflegeAendern(x, { pflege: { licht: 'sonnig' } }, S); assert.equal(x.lern, undefined); assert.ok(x.aufgaben.giessen.faellig < '2027-06-17');
});
test('Selbstbewässernder Topf lernt aus den Auffülltagen', () => {
  const x = p(M); x.verlauf = [{ art: 'giessen', tag: '2027-06-09' }, { art: 'giessen', tag: '2027-06-02' }, { art: 'giessen', tag: '2027-05-26' }];
  k.pflegeAendern(x, { pflege: { topf: 'selbst' } }, S); assert.deepEqual(k.tanktage(x, S), { tage: 14, erfahrung: false }, 'alte Gießtage zählen nicht');
  for (const t of ['2027-06-10', '2027-06-30', '2027-07-21']) k.erledigen(x, 'giessen', t); assert.deepEqual(k.tanktage(x, '2027-07-21'), { tage: 21, erfahrung: true }); assert.equal(x.aufgaben.giessen.faellig, '2027-08-11');
  k.pflegeAendern(x, { pflege: { topf: 'loch' } }, '2027-07-21'); assert.equal(x.tankSeit, undefined); assert.equal(x.aufgaben.giessen.faellig, '2027-07-28');
});
test('Fremde Sicherung: nur bekannte Angaben', () => {
  const x = p(M, { licht: '<b>', topf: 'ohne', wind: 'ja', heizung: true, boese: 1 }, { lern: { faktor: 99 }, tankSeit: '<b>' }); k.pflegeSauber(x);
  assert.deepEqual(x.pflege, { topf: 'ohne', heizung: true }); assert.equal(x.lern.faktor, 2); assert.equal(x.tankSeit, undefined); const y = p(M, null); k.pflegeSauber(y); assert.deepEqual(y.pflege, {});
});
