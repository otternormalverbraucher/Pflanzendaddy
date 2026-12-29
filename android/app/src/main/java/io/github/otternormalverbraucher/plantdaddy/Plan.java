package io.github.otternormalverbraucher.plantdaddy;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Weiß, welche Pflanze wann dran ist, und rechnet auch weiter, wenn die Web-App zu bleibt. Ohne Android, damit es prüfbar ist.
 * Zeiten sind Ortszeit als „JJJJ-MM-TT HH:MM“ und lassen sich als Text vergleichen.
 * stand kommt von planAbgeben() in app.js: { stand, uhrzeit, runden: [[Art, Uhrzeit, Tagesversatz]], urlaube: [{von, bis}], texte,
 *   pflanzen: [{ id, name, menge, wo, worte, aufgaben: { giessen|duengen: { faellig, zuletzt, schritt, tage, abreise } } }] }
 * Dazu eigener Zustand: gezeigtBis, spaeter {Kennung: Zeit}, sichtbar {Schlüssel: [Kennungen]}, einzeln (Tag), antworten, nr, rueck.
 */
final class Plan {
  static final String ALLE = "#alle", VORABEND = "#vorabend", INFO = "#info";
  static final int EINZELN_BIS = 5;
  private static final String[] ARTEN = {"giessen", "duengen"};
  private static final DateTimeFormatter FORM = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

  static final class Knopf { final String text, was, arten; Knopf(String text, String was, String arten) { this.text = text; this.was = was; this.arten = arten; } }
  /** Eine Mitteilung. weg: verschwindet nach so vielen Sekunden, 0 = bleibt. */
  static final class Zettel { String schluessel, titel, text, lang; int weg; final List<Knopf> knoepfe = new ArrayList<>(); }
  /** Was sich in der Mitteilungsleiste ändern soll. laut: Es klingelt einmal für alles zusammen. */
  static final class Anzeige { final List<Zettel> zeigen = new ArrayList<>(); final Set<String> weg = new LinkedHashSet<>(); boolean laut; }

  final JSONObject z;
  Plan(String text) { JSONObject o; try { o = new JSONObject(text); } catch (JSONException e) { o = new JSONObject(); } z = o; }

  // ---------- Kleinkram ----------
  private static JSONArray liste(JSONObject o, String name) { JSONArray l = o == null ? null : o.optJSONArray(name); return l == null ? new JSONArray() : l; }
  private JSONObject fach(String name) throws JSONException { JSONObject o = z.optJSONObject(name); if (o == null) z.put(name, o = new JSONObject()); return o; }
  private JSONObject stand() { JSONObject o = z.optJSONObject("stand"); return o == null ? new JSONObject() : o; }
  String wort(String name) { JSONObject t = stand().optJSONObject("texte"); return t == null ? "" : t.optString(name); }
  private static String plus(String tag, long n) { return LocalDate.parse(tag).plusDays(n).toString(); }
  private static long abstand(String a, String b) { return ChronoUnit.DAYS.between(LocalDate.parse(a), LocalDate.parse(b)); }
  private static String tag(String zeit) { return zeit.substring(0, 10); }
  private static boolean enthaelt(JSONArray l, String s) { for (int i = 0; i < l.length(); i++) if (l.optString(i).equals(s)) return true; return false; }
  private static List<String> namen(JSONObject o) { List<String> l = new ArrayList<>(); for (Iterator<String> i = o.keys(); i.hasNext();) l.add(i.next()); return l; }
  private List<JSONObject> pflanzen() { JSONArray l = liste(stand(), "pflanzen"); List<JSONObject> r = new ArrayList<>(); for (int i = 0; i < l.length(); i++) r.add(l.optJSONObject(i)); return r; }
  private JSONObject pflanze(String id) { for (JSONObject p : pflanzen()) if (p.optString("id").equals(id)) return p; return null; }
  private boolean verreist(String tag) { JSONArray l = liste(stand(), "urlaube"); for (int i = 0; i < l.length(); i++) { JSONObject u = l.optJSONObject(i); if (tag.compareTo(u.optString("von")) > 0 && tag.compareTo(u.optString("bis")) < 0) return true; } return false; }
  private String pause(String id) { JSONObject s = z.optJSONObject("spaeter"); return s == null ? "" : s.optString(id); }

  // ---------- Termine ----------
  private static JSONObject aufgabe(JSONObject p, String art) { JSONObject a = p == null ? null : p.optJSONObject("aufgaben"); return a == null ? null : a.optJSONObject(art); }
  private static boolean offen(JSONObject p, String art, String tag) {
    JSONObject a = aufgabe(p, art); if (a == null) return false;
    String f = a.optString("faellig");
    return !f.isEmpty() && f.compareTo(tag) <= 0 || enthaelt(liste(a, "abreise"), tag);
  }
  private static List<String> offene(JSONObject p, String tag) { List<String> l = new ArrayList<>(); for (String art : ARTEN) if (offen(p, art, tag)) l.add(art); return l; }
  /** Tage bis zum nächsten Mal, wenn an diesem Tag erledigt wird. Die Web-App hat sie vorausberechnet, 0 = nie wieder. */
  private int abstandAb(JSONObject a, String tag) {
    JSONArray l = liste(a, "tage"); if (l.length() == 0) return 0;
    long i = Math.max(0, abstand(stand().optString("stand", tag), tag)) / Math.max(1, a.optInt("schritt", 1));
    return l.optInt((int) Math.min(i, l.length() - 1));
  }
  private void erledigt(JSONObject a, String tag) throws JSONException { int n = abstandAb(a, tag); a.put("faellig", n == 0 ? "" : plus(tag, n)); a.put("zuletzt", tag); a.put("abreise", new JSONArray()); }
  /** Wie rueckmeldung() in kern.js: ein Fünftel des Abstands Aufschub, mindestens ein Tag. */
  private void feucht(JSONObject a, String tag) throws JSONException { a.put("faellig", plus(tag, Math.max(1, (int) Math.ceil(abstandAb(a, tag) * 0.2 - 1e-9)))); a.put("abreise", new JSONArray()); }

  // ---------- Uhr ----------
  /** Letzte Runde dieses Tages nach „von“ und bis „bis“, vorabend getrennt. */
  private JSONArray runde(String tag, String von, String bis, boolean vorabend, boolean erste) {
    JSONArray l = liste(stand(), "runden"), fund = null; String wann = null;
    for (int i = 0; i < l.length(); i++) {
      JSONArray r = l.optJSONArray(i); if ("vorabend".equals(r.optString(0)) != vorabend) continue;
      String zeit = tag + " " + r.optString(1);
      if (zeit.compareTo(von) <= 0 || zeit.compareTo(bis) > 0) continue;
      if (wann == null || (erste ? zeit.compareTo(wann) < 0 : zeit.compareTo(wann) > 0)) { wann = zeit; fund = r; }
    }
    return fund;
  }
  private List<JSONObject> morgen(String tag) { List<JSONObject> l = new ArrayList<>(); String m = plus(tag, 1); if (!verreist(tag) && !verreist(m)) for (JSONObject p : pflanzen()) for (String art : ARTEN) { JSONObject a = aufgabe(p, art); if (a != null && a.optString("faellig").equals(m)) { l.add(p); break; } } return l; }
  /** Die Vorausberechnung reicht 90 Tage. Vorher, und danach alle fünf Tage, bitten wir einmal in die App. */
  private boolean auffrischen(String tag) { long n = abstand(stand().optString("stand", tag), tag); return n >= 80 && n % 5 == 0 && !pflanzen().isEmpty(); }
  private static String frueher(String a, String b) { return a == null || b.compareTo(a) < 0 ? b : a; }
  /** Wann als Nächstes geklingelt wird, oder null. */
  String naechste() {
    if (pflanzen().isEmpty()) return null;
    String g = z.optString("gezeigtBis"), t = tag(g);
    for (int n = 0; n < 400; n++, t = plus(t, 1)) {
      String ende = t + " 24", fund = null;
      if (!verreist(t)) for (JSONObject p : pflanzen()) {
        if (offene(p, t).isEmpty()) continue;
        String s = pause(p.optString("id"));
        if (s.compareTo(g) > 0 && tag(s).equals(t)) fund = frueher(fund, s);
        // Eine Runde zur selben Minute wie das Ende der Pause gehört dazu
        JSONArray r = runde(t, s.compareTo(g) > 0 ? s : g, ende, false, true); if (r != null) fund = frueher(fund, t + " " + r.optString(1));
      }
      JSONArray v = runde(t, g, ende, true, true); if (v != null && !morgen(t).isEmpty()) fund = frueher(fund, t + " " + v.optString(1));
      String haupt = t + " " + stand().optString("uhrzeit", "09:00"); if (auffrischen(t) && haupt.compareTo(g) > 0) fund = frueher(fund, haupt);
      if (fund != null) return fund;
    }
    return null;
  }
  Anzeige klingeln(String jetzt) throws JSONException {
    Anzeige a = new Anzeige(); String g = z.optString("gezeigtBis"), t = tag(jetzt);
    if (jetzt.compareTo(g) <= 0) return a;
    z.put("gezeigtBis", jetzt); if (g.isEmpty()) return a;
    JSONObject pausen = fach("spaeter"); JSONArray r = verreist(t) ? null : runde(t, g, jetzt, false, false); List<JSONObject> dran = new ArrayList<>();
    for (JSONObject p : pflanzen()) {
      String id = p.optString("id"), s = pausen.optString(id); boolean vorbei = s.compareTo(jetzt) <= 0;
      if (vorbei && !verreist(t) && !offene(p, t).isEmpty() && (r != null || !s.isEmpty())) dran.add(p);
      if (vorbei) pausen.remove(id);
    }
    if (!dran.isEmpty()) { bauen(a, dran, r == null ? "haupt" : r.optString(0), t, r != null); a.laut = true; a.weg.add(VORABEND); }
    List<JSONObject> m = runde(t, g, jetzt, true, false) == null ? new ArrayList<>() : morgen(t);
    if (!m.isEmpty()) { Zettel x = neu(a, VORABEND, m.size() == 1 ? wort("vorabend").replace("{name}", m.get(0).optString("name")) : wort("vorabendViele").replace("{n}", "" + m.size()), m.size() == 1 ? "" : aufzaehlen(m)); a.weg.remove(x.schluessel); a.laut = true; }
    String haupt = t + " " + stand().optString("uhrzeit", "09:00");
    if (auffrischen(t) && haupt.compareTo(g) > 0 && haupt.compareTo(jetzt) <= 0) { neu(a, INFO, wort("auffrischen"), wort("auffrischenText")); a.laut = true; }
    return a;
  }

  // ---------- Mitteilungen ----------
  private static Zettel neu(Anzeige a, String schluessel, String titel, String text) { Zettel x = new Zettel(); x.schluessel = schluessel; x.titel = titel; x.text = x.lang = text; a.zeigen.add(x); return x; }
  private static String aufzaehlen(List<JSONObject> l) { StringBuilder s = new StringBuilder(); for (JSONObject p : l) s.append(s.length() == 0 ? "" : ", ").append(p.optString("name")); return s.toString(); }
  private static String kette(String... teile) { StringBuilder s = new StringBuilder(); for (String t : teile) if (!t.isEmpty()) s.append(s.length() == 0 ? "" : " · ").append(t); return s.toString(); }
  private Knopf pausenknopf(String jetzt) { boolean abend = jetzt.substring(11).compareTo("18:00") >= 0; return new Knopf(wort(abend ? "kMorgen" : "kSpaeter"), "spaeter", abend ? "morgen" : ""); }
  private void bauen(Anzeige a, List<JSONObject> l, String art, String tag, boolean ganzeRunde) throws JSONException {
    JSONObject sichtbar = fach("sichtbar"); String jetzt = z.optString("gezeigtBis"); boolean durst = false, hunger = false;
    for (JSONObject p : l) { durst |= offen(p, "giessen", tag); hunger |= offen(p, "duengen", tag); }
    String spruch = art.equals("kanne") ? wort(durst ? "kanne" : "duenger") : art.equals("eine") ? wort(l.size() == 1 ? "nurEine" : "eine").replace("{name}", l.get(0).optString("name")) : art.equals("timer") || art.equals("letzte") ? wort(art) : "";
    if (l.size() > EINZELN_BIS && !tag.equals(z.optString("einzeln"))) {
      Zettel x = neu(a, ALLE, wort(durst && hunger ? "viele" : durst ? "vieleDurst" : "vieleHunger").replace("{n}", "" + l.size()), kette(spruch, aufzaehlen(l)));
      StringBuilder s = new StringBuilder(spruch); for (JSONObject p : l) s.append(s.length() == 0 ? "" : "\n").append(kette(p.optString("name"), offen(p, "giessen", tag) ? p.optString("menge") : wort("nurDuengen")));
      x.lang = s.toString();
      x.knoepfe.add(new Knopf(wort(durst && hunger ? "kAlles" : durst ? "kAlleGegossen" : "kAlleGeduengt"), "fertig", "")); x.knoepfe.add(pausenknopf(jetzt)); x.knoepfe.add(new Knopf(wort("kEinzeln"), "einzeln", ""));
      JSONArray ids = new JSONArray(); for (JSONObject p : l) { ids.put(p.optString("id")); if (sichtbar.remove(p.optString("id")) != null) a.weg.add(p.optString("id")); }
      sichtbar.put(ALLE, ids); a.weg.remove(ALLE); return;
    }
    if (ganzeRunde && sichtbar.remove(ALLE) != null) a.weg.add(ALLE);
    for (JSONObject p : l) {
      String id = p.optString("id"); boolean g = offen(p, "giessen", tag), d = offen(p, "duengen", tag); JSONObject w = p.optJSONObject("worte"); if (w == null) w = new JSONObject();
      Zettel x = neu(a, id, wort(g && d ? "beides" : g ? "durst" : "hunger").replace("{name}", p.optString("name")), kette(p == l.get(0) ? spruch : "", g ? p.optString("menge") : "", p.optString("wo")));
      if (g && d) { x.knoepfe.add(new Knopf(wort("kBeides"), "fertig", "giessen,duengen")); x.knoepfe.add(new Knopf(w.optString("nur"), "fertig", "giessen")); x.knoepfe.add(pausenknopf(jetzt)); }
      else { x.knoepfe.add(new Knopf(w.optString(g ? "giessen" : "duengen"), "fertig", g ? "giessen" : "duengen")); x.knoepfe.add(pausenknopf(jetzt)); if (g) x.knoepfe.add(new Knopf(w.optString("feucht"), "feucht", "")); }
      sichtbar.put(id, new JSONArray().put(id));
    }
  }

  // ---------- Knöpfe ----------
  Anzeige tippen(String was, String schluessel, String arten, String jetzt) throws JSONException {
    Anzeige a = new Anzeige(); String t = tag(jetzt); JSONObject sichtbar = fach("sichtbar"), pausen = fach("spaeter");
    if (was.equals("zurueck")) return zurueck(a, schluessel, t);
    JSONArray ids = sichtbar.optJSONArray(schluessel); if (ids == null) ids = new JSONArray().put(schluessel);
    sichtbar.remove(schluessel);
    if (was.equals("weggewischt")) return a;
    List<JSONObject> l = new ArrayList<>(); for (JSONObject p : pflanzen()) if (enthaelt(ids, p.optString("id")) && !offene(p, t).isEmpty()) l.add(p);
    if (l.isEmpty()) { a.weg.add(schluessel); return a; } // längst in der App erledigt
    String name = l.get(0).optString("name");
    if (was.equals("einzeln")) { z.put("einzeln", t); a.weg.add(schluessel); bauen(a, l, "haupt", t, false); return a; }
    if (was.equals("spaeter")) {
      LocalDateTime n = LocalDateTime.parse(jetzt, FORM).plusHours(3); String uhr = stand().optString("uhrzeit", "09:00"), wann = n.format(FORM); boolean heute = tag(wann).equals(t) && wann.substring(11).compareTo("21:30") <= 0;
      boolean nacht = jetzt.substring(11).compareTo("05:00") < 0; // nach Mitternacht ist „morgen früh“ schon heute
      if (nacht || arten.equals("morgen")) heute = false;
      if (!heute) wann = plus(t, nacht ? 0 : 1) + " " + (uhr.compareTo("12:00") < 0 ? uhr : "08:00");
      for (JSONObject p : l) pausen.put(p.optString("id"), wann);
      String um = (tag(wann).equals(t) ? "um " : "morgen um ") + Integer.parseInt(wann.substring(11, 13)) + ":" + wann.substring(14) + " Uhr";
      neu(a, schluessel, wort(l.size() == 1 ? "spaeter" : "spaeterViele").replace("{name}", name).replace("{wann}", um), "").weg = 6; return a;
    }
    JSONObject vorher = new JSONObject(); JSONArray g = new JSONArray(), d = new JSONArray(); String neuerTag = "";
    for (JSONObject p : l) {
      String id = p.optString("id"); vorher.put(id, new JSONObject(p.optJSONObject("aufgaben").toString())); pausen.remove(id);
      for (String art : offene(p, t)) {
        if (was.equals("feucht") ? !art.equals("giessen") : !arten.isEmpty() && !arten.contains(art)) continue;
        JSONObject x = aufgabe(p, art); if (was.equals("feucht")) { feucht(x, t); neuerTag = x.optString("faellig"); } else erledigt(x, t);
        (art.equals("giessen") ? g : d).put(id);
      }
    }
    int nr = z.optInt("nr") + 1; z.put("nr", nr);
    JSONArray alle = liste(z, "antworten"); alle.put(new JSONObject().put("nr", nr).put("was", was).put("tag", t).put("giessen", g).put("duengen", d)); z.put("antworten", alle);
    fach("rueck").put(schluessel, new JSONObject().put("nr", nr).put("vorher", vorher));
    long n = neuerTag.isEmpty() ? 0 : abstand(t, neuerTag);
    Zettel x = neu(a, schluessel, was.equals("feucht") ? wort("feucht").replace("{name}", name).replace("{wann}", n == 1 ? "morgen" : "in " + n + " Tagen") : l.size() == 1 ? wort("fertig").replace("{name}", name) : wort("fertigViele").replace("{n}", "" + l.size()), "");
    x.weg = 12; x.knoepfe.add(new Knopf(wort("kZurueck"), "zurueck", ""));
    return a;
  }
  private Anzeige zurueck(Anzeige a, String schluessel, String t) throws JSONException {
    JSONObject r = fach("rueck").optJSONObject(schluessel); fach("rueck").remove(schluessel); a.weg.add(schluessel);
    if (r == null) return a;
    JSONArray alle = liste(z, "antworten"), rest = new JSONArray(); boolean da = false;
    for (int i = 0; i < alle.length(); i++) if (alle.optJSONObject(i).optInt("nr") == r.optInt("nr")) da = true; else rest.put(alle.optJSONObject(i));
    if (!da) return a; // schon in der App angekommen, dort lässt es sich zurücknehmen
    z.put("antworten", rest);
    JSONObject vorher = r.optJSONObject("vorher"); List<JSONObject> l = new ArrayList<>();
    for (String id : namen(vorher)) { JSONObject p = pflanze(id); if (p != null) { p.put("aufgaben", vorher.optJSONObject(id)); if (!offene(p, t).isEmpty()) l.add(p); } }
    if (!l.isEmpty()) { a.weg.remove(schluessel); bauen(a, l, "haupt", t, false); }
    return a;
  }

  // ---------- Austausch mit der Web-App ----------
  Anzeige neu(String text, String jetzt) throws JSONException {
    Anzeige a = new Anzeige(); String t = tag(jetzt); z.put("stand", new JSONObject(text));
    // Eine Minute zurück, damit eine gerade fällige Runde nicht verloren geht
    String g = z.optString("gezeigtBis"), eben = LocalDateTime.parse(jetzt, FORM).minusMinutes(1).format(FORM); z.put("gezeigtBis", g.compareTo(eben) > 0 ? g : g.isEmpty() ? jetzt : eben);
    JSONArray alle = liste(z, "antworten"); // gerade erst angetippt, kennt die Web-App noch nicht
    for (int i = 0; i < alle.length(); i++) { JSONObject w = alle.optJSONObject(i); for (String art : ARTEN) { JSONArray ids = liste(w, art); for (int j = 0; j < ids.length(); j++) { JSONObject p = pflanze(ids.optString(j)); if (p == null || !offen(p, art, t)) continue; if (w.optString("was").equals("feucht")) feucht(aufgabe(p, art), w.optString("tag")); else erledigt(aufgabe(p, art), w.optString("tag")); } } }
    JSONObject pausen = fach("spaeter"), sichtbar = fach("sichtbar");
    for (String id : namen(pausen)) if (offene(pflanze(id), t).isEmpty()) pausen.remove(id);
    for (String s : namen(sichtbar)) {
      JSONArray ids = sichtbar.optJSONArray(s); List<JSONObject> l = new ArrayList<>(); for (JSONObject p : pflanzen()) if (enthaelt(ids, p.optString("id")) && !offene(p, t).isEmpty()) l.add(p);
      if (l.isEmpty()) { sichtbar.remove(s); a.weg.add(s); } else if (l.size() < ids.length()) { sichtbar.remove(s); a.weg.add(s); bauen(a, l, "haupt", t, false); }
    }
    return a;
  }
  String antworten() { return liste(z, "antworten").toString(); }
  /** Die Web-App hat alles bis zu dieser Nummer gespeichert. */
  Anzeige verarbeitet(int bis) throws JSONException {
    Anzeige a = new Anzeige(); JSONArray l = liste(z, "antworten"), rest = new JSONArray();
    for (int i = 0; i < l.length(); i++) if (l.optJSONObject(i).optInt("nr") > bis) rest.put(l.optJSONObject(i));
    z.put("antworten", rest); JSONObject r = fach("rueck");
    for (String s : namen(r)) if (r.optJSONObject(s).optInt("nr") <= bis) { r.remove(s); if (!fach("sichtbar").has(s)) a.weg.add(s); }
    return a;
  }
  /** Wie viele Pflanzen gerade eine eigene Mitteilung haben. */
  int einzelne() { JSONObject s = z.optJSONObject("sichtbar"); return s == null ? 0 : s.length() - (s.has(ALLE) ? 1 : 0); }
}
