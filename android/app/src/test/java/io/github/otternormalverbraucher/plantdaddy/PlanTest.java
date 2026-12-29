package io.github.otternormalverbraucher.plantdaddy;

import static org.junit.Assert.*;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

public class PlanTest {
  private static JSONObject e(String zeit, String fuer, String art, String id) throws Exception { return new JSONObject().put("zeit", zeit).put("fuer", fuer).put("art", art).put("text", art + id).put("giessen", new JSONArray().put(id)).put("duengen", new JSONArray()).put("fertig", "Gegossen"); }
  private static Plan plan(String jetzt, String offen, JSONObject... l) throws Exception { Plan p = new Plan("{}"); p.neu(text(offen, l), jetzt); return p; }
  private static String text(String offen, JSONObject... l) throws Exception { JSONArray a = new JSONArray(); for (JSONObject x : l) a.put(x); return new JSONObject().put("eintraege", a).put("offen", new JSONArray().put(offen)).toString(); }
  private static final String T = "2027-01-05", N = "2027-01-06";
  private Plan drei() throws Exception { return plan(T + " 08:00", "a:giessen", e(T + " 09:00", T, "haupt", "a"), e(T + " 09:30", T, "kanne", "a"), e(T + " 11:00", T, "eine", "a"), e(N + " 09:00", N, "haupt", "b")); }

  @Test public void derReiheNach() throws Exception {
    Plan p = drei(); assertEquals(T + " 09:00", p.naechste()); assertNull(p.faellig(T + " 08:59"));
    assertEquals("haupta", p.faellig(T + " 09:00").getString("text")); assertNull(p.faellig(T + " 09:00")); assertEquals(T + " 09:30", p.naechste());
    assertTrue(new Plan(p.z.toString()).z.has("sichtbar"));
  }
  @Test public void gegossenBringtRuheFuerDenTag() throws Exception {
    Plan p = drei(); String m = p.faellig(T + " 09:00").toString(); p.antwort(m, "fertig", T); p.antwort(m, "fertig", T);
    assertEquals(1, new JSONArray(p.antworten()).length()); assertEquals(N + " 09:00", p.naechste()); assertNull(p.faellig(T + " 11:00")); assertFalse(p.z.has("sichtbar"));
    p.verarbeitet(1); assertEquals("[]", p.antworten()); p.antwort(p.faellig(N + " 09:00").toString(), "fertig", N); assertEquals(2, new JSONArray(p.antworten()).getJSONObject(0).getInt("nr"));
  }
  @Test public void spaeterPausiertDasNachhaken() throws Exception {
    Plan p = drei(); p.spaeter(p.faellig(T + " 09:00").toString(), T + " 10:00"); assertEquals(T + " 10:00", p.naechste()); assertNull(p.faellig(T + " 09:30"));
    assertEquals("haupta", p.faellig(T + " 10:00").getString("text")); assertEquals(T + " 11:00", p.naechste());
  }
  @Test public void handyWarAus() throws Exception {
    assertEquals("einea", drei().faellig(T + " 12:00").getString("text"));
    Plan p = drei(); assertEquals("haupta", p.faellig(N + " 07:00").getString("text")); assertEquals(N + " 09:00", p.naechste());
  }
  @Test public void neuerPlanRaeumtErledigtesWeg() throws Exception {
    Plan p = drei(); String m = p.faellig(T + " 09:00").toString(); p.spaeter(m, T + " 10:00"); p.neu(text("a:giessen"), T + " 09:10"); assertEquals(T + " 10:00", p.naechste());
    p.faellig(T + " 10:00"); p.neu(text("a:duengen"), T + " 10:10"); assertFalse(p.z.has("sichtbar")); assertNull(p.naechste());
  }
}
