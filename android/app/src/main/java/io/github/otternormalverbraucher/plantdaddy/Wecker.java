package io.github.otternormalverbraucher.plantdaddy;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.util.Log;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import org.json.JSONException;
import org.json.JSONObject;

/** Stellt immer nur den nächsten Wecker, zeigt die Mitteilung und nimmt ihre Knöpfe entgegen. */
public final class Wecker extends BroadcastReceiver {
  static final String KANAL = "pflege", KLINGELN = "klingeln", PROBE = "probe", FERTIG = "fertig", SPAETER = "spaeter", FEUCHT = "feucht", EINTRAG = "eintrag";
  private static final int MITTEILUNG = 1, PROBENUMMER = 2;
  private static final DateTimeFormatter FORM = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

  static String jetzt() { return LocalDateTime.now().format(FORM); }
  interface Tat { void tu(Plan p) throws JSONException; }
  /** Einziger Zugang zum gespeicherten Plan. */
  static synchronized void mitPlan(Context c, Tat t) {
    SharedPreferences s = c.getSharedPreferences("plan", Context.MODE_PRIVATE);
    Plan p = new Plan(s.getString("plan", "{}"));
    try { t.tu(p); } catch (JSONException e) { Log.e("PlantDaddy", "Plan unlesbar", e); return; }
    s.edit().putString("plan", p.z.toString()).commit();
    if (!p.z.has("sichtbar")) leiste(c).cancel(MITTEILUNG);
    stellen(c, p.naechste());
  }

  @Override public void onReceive(Context c, Intent i) {
    String was = String.valueOf(i.getAction()), eintrag = i.getStringExtra(EINTRAG);
    if (was.equals(PROBE)) { zeigen(c, PROBENUMMER, "Hi Honey, es klappt", null); return; }
    if (was.equals(FERTIG) && eintrag != null) { mitPlan(c, (p) -> p.antwort(eintrag, "fertig", jetzt().substring(0, 10))); Hauptfenster.melden("antwort"); return; }
    if (was.equals(SPAETER) && eintrag != null) { mitPlan(c, (p) -> p.spaeter(eintrag, LocalDateTime.now().plusHours(1).format(FORM))); return; }
    mitPlan(c, (p) -> { JSONObject e = p.faellig(jetzt()); if (e != null) zeigen(c, MITTEILUNG, e.optString("text"), e); }); // Wecker, Neustart, Zeitumstellung
  }

  private static NotificationManager leiste(Context c) { return c.getSystemService(NotificationManager.class); }
  static void kanal(Context c) {
    NotificationChannel k = new NotificationChannel(KANAL, "Gießen und Düngen", NotificationManager.IMPORTANCE_HIGH);
    k.setDescription("Erinnert dich, wenn eine Pflanze dran ist."); k.enableVibration(true);
    leiste(c).createNotificationChannel(k);
  }
  static boolean erlaubt(Context c) {
    NotificationChannel k = leiste(c).getNotificationChannel(KANAL);
    return leiste(c).areNotificationsEnabled() && (k == null || k.getImportance() != NotificationManager.IMPORTANCE_NONE);
  }

  private static PendingIntent knopf(Context c, String was, String eintrag) {
    int art = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
    // „Noch feucht“ öffnet die App, denn nur sie kann den neuen Termin berechnen.
    if (was.equals(FEUCHT) || was.equals(Intent.ACTION_MAIN)) return PendingIntent.getActivity(c, 0, new Intent(c, Hauptfenster.class).setAction(was).putExtra(EINTRAG, eintrag).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), art);
    return PendingIntent.getBroadcast(c, 0, new Intent(c, Wecker.class).setAction(was).putExtra(EINTRAG, eintrag), art);
  }
  private static Notification.Action aktion(Context c, String text, String was, String eintrag) { return new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.pflanze), text, knopf(c, was, eintrag)).build(); }
  private static void zeigen(Context c, int nummer, String text, JSONObject e) {
    kanal(c);
    Notification.Builder b = new Notification.Builder(c, KANAL).setSmallIcon(R.drawable.pflanze).setColor(0xff1f5a41).setContentTitle("Plant Daddy").setContentText(text)
      .setStyle(new Notification.BigTextStyle().bigText(text)).setCategory(Notification.CATEGORY_REMINDER).setAutoCancel(true).setShowWhen(true).setContentIntent(knopf(c, Intent.ACTION_MAIN, null));
    if (e != null && !e.optString("fertig").isEmpty()) {
      String s = e.toString();
      b.addAction(aktion(c, e.optString("fertig"), FERTIG, s)).addAction(aktion(c, "In 1 Stunde", SPAETER, s));
      if (!e.optString("feucht").isEmpty()) b.addAction(aktion(c, e.optString("feucht"), FEUCHT, s));
    }
    leiste(c).notify(nummer, b.build());
  }

  private static void stellen(Context c, String wann) {
    AlarmManager a = c.getSystemService(AlarmManager.class);
    PendingIntent p = PendingIntent.getBroadcast(c, 0, new Intent(c, Wecker.class).setAction(KLINGELN), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    if (wann == null) { a.cancel(p); return; }
    wecken(a, LocalDateTime.parse(wann, FORM).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli(), p);
  }
  static void probe(Context c) {
    wecken(c.getSystemService(AlarmManager.class), System.currentTimeMillis() + 10000, PendingIntent.getBroadcast(c, 0, new Intent(c, Wecker.class).setAction(PROBE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
  }
  private static void wecken(AlarmManager a, long wann, PendingIntent p) {
    if (Build.VERSION.SDK_INT < 31 || a.canScheduleExactAlarms()) a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, wann, p);
    else a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, wann, p);
  }
}
