package io.github.otternormalverbraucher.plantdaddy;

import static org.junit.Assert.*;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

public class PlanTest {
  private static final String T = "2027-01-05", M = "2027-01-06";
  private static final String EINFACH = "[['haupt','09:00',0]]", STARK = "[['vorabend','19:00',-1],['haupt','09:00',0],['kanne','09:15',0],['letzte','20:00',0]]";
  private static final String TEXTE = "{durst:'{name} durst',hunger:'{name} hunger',beides:'{name} beides',vieleDurst:'{n} durst',viele:'{n} viele',vieleHunger:'{n} hunger',kanne:'Kanne',letzte:'Letzte',vorabend:'Morgen {name}',vorabendViele:'Morgen {n}',fertig:'{name} fertig',fertigViele:'{n} fertig',feucht:'{name} {wann}',spaeter:'{name} {wann}',spaeterViele:'{wann}',auffrischen:'Auffrischen',kBeides:'Beides',kSpaeter:'3h',kMorgen:'Morgen',kEinzeln:'Einzeln',kAlleGegossen:'Alle',kZurueck:'Zurück'}";
  private static String aufgabe(String faellig) { return "{faellig:'" + faellig + "',zuletzt:'2026-12-28',schritt:7,tage:[10,9,8]}"; }
  private static String pflanze(String id, String giessen, String duengen) { return "{id:'" + id + "',name:'N" + id + "',menge:'200 ml',wo:'Bad',worte:{giessen:'Gegossen',duengen:'Gedüngt',nur:'Nur gegossen',feucht:'Noch feucht'},aufgaben:{" + (giessen == null ? "" : "giessen:" + aufgabe(giessen)) + (duengen == null ? "" : ",duengen:" + aufgabe(duengen)) + "}}"; }
  private static String stand(String runden, String urlaube, String... p) { return "{stand:'" + T + "',uhrzeit:'09:00',runden:" + runden + ",urlaube:" + urlaube + ",texte:" + TEXTE + ",pflanzen:[" + String.join(",", p) + "]}"; }
  private static Plan plan(String runden, String... p) throws Exception { Plan x = new Plan("{}"); x.neu(stand(runden, "[]", p), T + " 08:00"); return x; }
  private static String knoepfe(Plan.Zettel x) { StringBuilder s = new StringBuilder(); for (Plan.Knopf k : x.knoepfe) s.append(k.text).append('|'); return s.toString(); }
  private static String[] viele(int n) { String[] l = new String[n]; for (int i = 0; i < n; i++) l[i] = pflanze("p" + i, T, null); return l; }

  @Test public void bisFuenfEinzelnDarueberGesammelt() throws Exception {
    Plan.Anzeige a = plan(EINFACH, viele(5)).klingeln(T + " 09:00"); assertEquals(5, a.zeigen.size()); assertTrue(a.laut); assertEquals("Np0 durst", a.zeigen.get(0).titel); assertEquals("200 ml · Bad", a.zeigen.get(0).text); assertEquals("Gegossen|3h|Noch feucht|", knoepfe(a.zeigen.get(0)));
    Plan p = plan(EINFACH, viele(6)); a = p.klingeln(T + " 09:00"); assertEquals(1, a.zeigen.size()); assertEquals("6 durst", a.zeigen.get(0).titel); assertTrue(a.zeigen.get(0).lang.contains("Np5 · 200 ml")); assertEquals("Alle|3h|Einzeln|", knoepfe(a.zeigen.get(0))); assertEquals(0, p.einzelne());
    Plan q = new Plan(p.z.toString()); a = q.tippen("einzeln", Plan.ALLE, "", T + " 09:01"); assertEquals(6, a.zeigen.size()); assertTrue(a.weg.contains(Plan.ALLE)); assertFalse(a.laut); assertEquals(6, q.einzelne());
    a = p.tippen("fertig", Plan.ALLE, "", T + " 09:01"); assertEquals("6 fertig", a.zeigen.get(0).titel); assertEquals(6, new JSONArray(p.antworten()).getJSONObject(0).getJSONArray("giessen").length()); assertEquals("2027-01-15 09:00", p.naechste());
  }
  @Test public void ohneReaktionTaeglichWieder() throws Exception {
    Plan p = plan(EINFACH, pflanze("a", T, null)); assertEquals(T + " 09:00", p.naechste()); p.klingeln(T + " 09:00"); assertTrue(p.klingeln(T + " 09:00").zeigen.isEmpty()); assertEquals(M + " 09:00", p.naechste());
    p.tippen("weggewischt", "a", "", T + " 09:05"); assertEquals(0, p.einzelne()); assertEquals(1, p.klingeln(M + " 09:00").zeigen.size());
  }
  @Test public void verspaetetVerschiebtMit() throws Exception {
    Plan p = plan(EINFACH, pflanze("a", T, null)); p.klingeln("2027-01-13 09:00"); p.tippen("fertig", "a", "giessen", "2027-01-13 10:00"); assertEquals("2027-01-22 09:00", p.naechste()); // zweite Woche: 9 Tage
    p.klingeln("2027-01-22 09:00"); p.tippen("fertig", "a", "giessen", "2027-01-22 09:00"); assertEquals("2027-01-30 09:00", p.naechste());
  }
  @Test public void rueckgaengig() throws Exception {
    Plan p = plan(EINFACH, pflanze("a", T, null)); p.klingeln(T + " 09:00"); Plan.Anzeige a = p.tippen("fertig", "a", "giessen", T + " 09:01"); assertEquals("Zurück|", knoepfe(a.zeigen.get(0))); assertTrue(a.zeigen.get(0).weg > 0); assertEquals(0, p.einzelne());
    a = p.tippen("zurueck", "a", "", T + " 09:02"); assertEquals("Na durst", a.zeigen.get(0).titel); assertEquals("[]", p.antworten()); assertEquals(M + " 09:00", p.naechste());
    p.tippen("fertig", "a", "giessen", T + " 09:03"); assertEquals(2, new JSONArray(p.antworten()).getJSONObject(0).getInt("nr")); assertTrue(p.verarbeitet(2).weg.contains("a")); assertTrue(p.tippen("zurueck", "a", "", T + " 09:04").zeigen.isEmpty()); assertEquals("2027-01-15 09:00", p.naechste());
  }
  /** Der Knopf tut, was auf ihm steht: ab 18 Uhr „Morgen früh“, auch wenn drei Stunden später noch gingen. */
  @Test public void abendsErstMorgenFrueh() throws Exception {
    for (String um : new String[]{"18:00", "18:05"}) {
      Plan p = new Plan("{}"); p.neu(stand("[['haupt','" + um + "']]", "[]", pflanze("a", T, null)).replace("uhrzeit:'09:00'", "uhrzeit:'" + um + "'"), T + " 08:00");
      Plan.Zettel x = p.klingeln(T + " " + um).zeigen.get(0); assertEquals("Gegossen|Morgen|Noch feucht|", knoepfe(x)); Plan.Knopf k = x.knoepfe.get(1);
      Plan nachts = new Plan(p.z.toString());
      assertEquals("Na morgen um 8:00 Uhr", p.tippen(k.was, "a", k.arten, T + " 18:06").zeigen.get(0).titel); assertEquals(M + " 08:00", p.naechste());
      assertEquals(1, p.klingeln(M + " 08:00").zeigen.size()); assertEquals(M + " " + um, p.naechste());
      assertEquals("Na um 8:00 Uhr", nachts.tippen(k.was, "a", k.arten, M + " 00:30").zeigen.get(0).titel); assertEquals(M + " 08:00", nachts.naechste());
    }
    Plan p = plan(EINFACH, pflanze("a", T, null)); Plan.Knopf k = p.klingeln(T + " 17:59").zeigen.get(0).knoepfe.get(1); assertEquals("3h", k.text);
    assertEquals("Na um 21:01 Uhr", new Plan(p.z.toString()).tippen(k.was, "a", k.arten, T + " 18:01").zeigen.get(0).titel); assertEquals("Na um 9:00 Uhr", p.tippen(k.was, "a", k.arten, M + " 01:00").zeigen.get(0).titel);
  }
  @Test public void spaeterUndMorgenFrueh() throws Exception {
    Plan p = plan(STARK, pflanze("a", T, null), pflanze("b", T, null)); p.klingeln(T + " 09:00"); Plan.Anzeige a = p.tippen("spaeter", "a", "", T + " 09:05"); assertEquals("Na um 12:05 Uhr", a.zeigen.get(0).titel);
    a = p.klingeln(T + " 09:15"); assertEquals(1, a.zeigen.size()); assertEquals("Kanne · 200 ml · Bad", a.zeigen.get(0).text); assertEquals("b", a.zeigen.get(0).schluessel);
    assertEquals(T + " 12:05", p.naechste()); a = p.klingeln(T + " 12:05"); assertEquals(1, a.zeigen.size()); assertEquals("a", a.zeigen.get(0).schluessel); assertTrue(a.laut);
    a = p.klingeln(T + " 20:00"); assertEquals(2, a.zeigen.size()); assertEquals("Gegossen|Morgen|Noch feucht|", knoepfe(a.zeigen.get(0))); assertEquals("Na morgen um 9:00 Uhr", p.tippen("spaeter", "a", "", T + " 20:01").zeigen.get(0).titel);
    assertEquals(M + " 09:00", p.naechste()); assertEquals(2, p.klingeln(M + " 09:00").zeigen.size());
    assertEquals("Na morgen um 9:00 Uhr", p.tippen("spaeter", "a", "", M + " 19:00").zeigen.get(0).titel);
  }
  @Test public void beidesOderNurGegossen() throws Exception {
    Plan p = plan(EINFACH, pflanze("a", T, T)); Plan.Zettel x = p.klingeln(T + " 09:00").zeigen.get(0); assertEquals("Na beides", x.titel); assertEquals("Beides|Nur gegossen|3h|", knoepfe(x));
    Plan q = new Plan(p.z.toString()); q.tippen("fertig", "a", x.knoepfe.get(0).arten, T + " 09:01"); assertEquals("2027-01-15 09:00", q.naechste());
    p.tippen("fertig", "a", x.knoepfe.get(1).arten, T + " 09:01"); assertEquals("Na hunger", p.klingeln(M + " 09:00").zeigen.get(0).titel);
  }
  @Test public void nochFeucht() throws Exception {
    Plan p = plan(EINFACH, pflanze("a", T, null)); p.klingeln(T + " 09:00"); assertEquals("Na in 2 Tagen", p.tippen("feucht", "a", "", T + " 09:01").zeigen.get(0).titel); assertEquals("2027-01-07 09:00", p.naechste()); assertEquals("feucht", new JSONArray(p.antworten()).getJSONObject(0).getString("was"));
  }
  @Test public void vorabendUndUrlaub() throws Exception {
    Plan p = plan(STARK, pflanze("a", M, null)); assertEquals(T + " 19:00", p.naechste()); Plan.Anzeige a = p.klingeln(T + " 19:00"); assertEquals("Morgen Na", a.zeigen.get(0).titel); assertEquals("", knoepfe(a.zeigen.get(0))); assertEquals(M + " 09:00", p.naechste());
    p = new Plan("{}"); p.neu(stand(STARK, "[{von:'" + T + "',bis:'2027-01-20'}]", pflanze("a", M, null)), T + " 08:00"); assertEquals("2027-01-20 09:00", p.naechste()); assertTrue(p.klingeln(M + " 09:00").zeigen.isEmpty());
  }
  @Test public void neuerStandRaeumtAuf() throws Exception {
    Plan p = plan(EINFACH, pflanze("a", T, null), pflanze("b", T, null)); p.klingeln(T + " 09:00"); p.tippen("fertig", "b", "giessen", T + " 09:01");
    Plan.Anzeige a = p.neu(stand(EINFACH, "[]", pflanze("a", M, null), pflanze("b", T, null)), T + " 09:02"); assertTrue(a.weg.contains("a")); assertEquals(0, p.einzelne()); assertEquals(M + " 09:00", p.naechste());
    p = plan(EINFACH, viele(7)); p.klingeln(T + " 09:00"); String[] l = viele(7); l[0] = pflanze("p0", M, null); a = p.neu(stand(EINFACH, "[]", l), T + " 09:02"); assertEquals("6 durst", a.zeigen.get(0).titel);
  }
  @Test public void knappGestellterWeckerGehtNichtVerloren() throws Exception {
    Plan p = plan(EINFACH, pflanze("a", T, null)); p.neu(stand(EINFACH, "[]", pflanze("a", T, null)), T + " 09:00"); assertEquals(T + " 09:00", p.naechste()); assertEquals(1, p.klingeln(T + " 09:00").zeigen.size());
    p = plan(EINFACH, pflanze("a", T, null)); p.neu(stand("[['haupt','07:00',0]]", "[]", pflanze("a", T, null)), T + " 12:00"); assertEquals(M + " 07:00", p.naechste());
  }
  @Test public void bittetRechtzeitigInDieApp() throws Exception {
    Plan p = plan(EINFACH, pflanze("a", "2027-12-01", null)); assertEquals("2027-03-26 09:00", p.naechste()); assertEquals("Auffrischen", p.klingeln("2027-03-26 09:00").zeigen.get(0).titel); assertEquals("2027-03-31 09:00", p.naechste());
  }
  @Test public void leererPlan() throws Exception { Plan p = plan(EINFACH); assertNull(p.naechste()); assertNull(new Plan("kaputt").naechste()); assertTrue(new Plan("{}").klingeln(T + " 09:00").zeigen.isEmpty()); }
}
