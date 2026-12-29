package io.github.otternormalverbraucher.plantdaddy;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Merkt sich, was wann gemeldet wird, und was in Mitteilungen angetippt wurde. Ohne Android, damit es prüfbar bleibt.
 * Zeiten sind Ortszeit als „JJJJ-MM-TT HH:MM“ und lassen sich als Text vergleichen.
 * Eintrag: { zeit, fuer, art, text, giessen: [Kennungen], duengen: [Kennungen], fertig, feucht (Knopftexte oder leer) }
 */
final class Plan {
  /** eintraege, gezeigtBis, ruhe (erledigter Tag), spaeter (Eintrag), sichtbar (Eintrag), antworten, nr, letzte */
  final JSONObject z;

  Plan(String text) { JSONObject o; try { o = new JSONObject(text); } catch (JSONException e) { o = new JSONObject(); } z = o; }

  private static JSONArray liste(JSONObject o, String name) { JSONArray l = o.optJSONArray(name); return l == null ? new JSONArray() : l; }
  private void setze(String name, Object wert) { try { if (wert == null) z.remove(name); else z.put(name, wert); } catch (JSONException e) { throw new IllegalStateException(e); } }
  private static String zeit(JSONObject e) { return e.optString("zeit"); }

  /** Neuer Plan aus der App. offen: „Kennung:art“ aller Aufgaben, die heute noch dran sind. */
  void neu(String text, String jetzt) throws JSONException {
    JSONObject n = new JSONObject(text);
    setze("eintraege", liste(n, "eintraege"));
    setze("gezeigtBis", jetzt); setze("ruhe", null);
    String offen = "," + liste(n, "offen").join(",").replace("\"", "") + ",";
    if (!nochOffen(z.optJSONObject("spaeter"), offen)) setze("spaeter", null);
    if (!nochOffen(z.optJSONObject("sichtbar"), offen)) setze("sichtbar", null);
  }
  private static boolean nochOffen(JSONObject e, String offen) {
    if (e == null) return false;
    if ("vorabend".equals(e.optString("art"))) return true;
    for (String art : new String[] {"giessen", "duengen"}) { JSONArray l = liste(e, art); for (int i = 0; i < l.length(); i++) if (offen.contains("," + l.optString(i) + ":" + art + ",")) return true; }
    return false;
  }

  private boolean gilt(JSONObject e) {
    if (zeit(e).compareTo(z.optString("gezeigtBis")) <= 0 || e.optString("fuer").equals(z.optString("ruhe"))) return false;
    JSONObject s = z.optJSONObject("spaeter"); // bis dahin ist Pause
    return s == null || zeit(e).compareTo(zeit(s)) > 0;
  }
  /** Wann als Nächstes geklingelt wird, oder null. */
  String naechste() {
    JSONObject s = z.optJSONObject("spaeter"); if (s != null) return zeit(s);
    JSONArray l = liste(z, "eintraege"); String frueh = null;
    for (int i = 0; i < l.length(); i++) { JSONObject e = l.optJSONObject(i); if (gilt(e) && (frueh == null || zeit(e).compareTo(frueh) < 0)) frueh = zeit(e); }
    return frueh;
  }
  /** Was jetzt gezeigt werden soll, oder null. War das Handy aus, kommt höchstens eine Mitteilung nach. */
  JSONObject faellig(String jetzt) {
    String heute = jetzt.substring(0, 10); JSONObject zeigen = null, s = z.optJSONObject("spaeter");
    if (s != null) { if (zeit(s).compareTo(jetzt) > 0) return null; zeigen = s; setze("spaeter", null); }
    JSONArray l = liste(z, "eintraege");
    for (int i = 0; i < l.length(); i++) {
      JSONObject e = l.optJSONObject(i);
      if (!gilt(e) || zeit(e).compareTo(jetzt) > 0) continue;
      boolean vonHeute = zeit(e).startsWith(heute);
      if (!vonHeute && !"haupt".equals(e.optString("art"))) continue;
      if (zeigen == null || zeit(e).compareTo(zeit(zeigen)) > 0) zeigen = e;
    }
    if (jetzt.compareTo(z.optString("gezeigtBis")) > 0) setze("gezeigtBis", jetzt);
    if (zeigen != null) setze("sichtbar", zeigen);
    return zeigen;
  }

  /** was: „fertig“ oder „feucht“. Doppeltes Tippen auf dieselbe Mitteilung zählt einmal. */
  void antwort(String eintrag, String was, String heute) throws JSONException {
    JSONObject e = new JSONObject(eintrag); String kennung = zeit(e) + e.optString("text");
    if (kennung.equals(z.optString("letzte"))) return;
    int nr = z.optInt("nr") + 1;
    JSONArray l = liste(z, "antworten");
    l.put(new JSONObject().put("nr", nr).put("was", was).put("tag", heute).put("giessen", liste(e, "giessen")).put("duengen", liste(e, "duengen")));
    setze("antworten", l); setze("nr", nr); setze("letzte", kennung); setze("ruhe", e.optString("fuer")); setze("spaeter", null); setze("sichtbar", null);
  }
  void spaeter(String eintrag, String wann) throws JSONException { JSONObject e = new JSONObject(eintrag); e.put("zeit", wann); setze("spaeter", e); setze("sichtbar", null); }
  String antworten() { return liste(z, "antworten").toString(); }
  /** Die App hat alles bis zu dieser Nummer gespeichert. */
  void verarbeitet(int bis) {
    JSONArray l = liste(z, "antworten"), rest = new JSONArray();
    for (int i = 0; i < l.length(); i++) if (l.optJSONObject(i).optInt("nr") > bis) rest.put(l.optJSONObject(i));
    setze("antworten", rest);
  }
}
