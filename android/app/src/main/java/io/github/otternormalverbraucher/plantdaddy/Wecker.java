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
import android.net.Uri;
import android.os.Build;
import android.util.Log;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import org.json.JSONException;

/** Stellt immer nur den nächsten Wecker, zeigt Mitteilungen und nimmt ihre Knöpfe entgegen. */
public final class Wecker extends BroadcastReceiver {
  static final String KANAL = "pflege";
  private static final String KLINGELN = "klingeln", PROBE = "probe", KNOPF = "knopf", GRUPPE = "pflege", DECKEL = "#deckel";
  private static final DateTimeFormatter FORM = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

  static String jetzt() { return LocalDateTime.now().format(FORM); }
  interface Tat { Plan.Anzeige tu(Plan p) throws JSONException; }
  /** Einziger Zugang zum gespeicherten Plan. */
  static synchronized void mitPlan(Context c, Tat t) {
    SharedPreferences s = c.getSharedPreferences("plan", Context.MODE_PRIVATE);
    Plan p = new Plan(s.getString("plan", "{}")); Plan.Anzeige a; String wann;
    try { a = t.tu(p); wann = p.naechste(); } catch (JSONException | RuntimeException e) { Log.e("PlantDaddy", "Plan unlesbar", e); return; }
    s.edit().putString("plan", p.z.toString()).commit();
    if (a != null) anwenden(c, a, p.einzelne());
    stellen(c, wann);
  }

  @Override public void onReceive(Context c, Intent i) {
    String was = String.valueOf(i.getAction()); Uri u = i.getData();
    if (was.equals(KNOPF) && u != null) { // pflege://knopf/<was>/<Schlüssel>?<Arten>
      List<String> teile = u.getPathSegments();
      mitPlan(c, (p) -> p.tippen(teile.get(0), teile.get(1), u.getQuery() == null ? "" : u.getQuery(), jetzt())); Hauptfenster.getippt(); return;
    }
    if (was.equals(Intent.ACTION_MY_PACKAGE_REPLACED)) { Update.aufraeumen(c); Update.planen(c, false); }
    mitPlan(c, (p) -> p.klingeln(jetzt())); // Wecker, Neustart, Zeitumstellung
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

  private static final int FEST = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
  private static PendingIntent knopf(Context c, String was, String schluessel, String arten) {
    Uri u = new Uri.Builder().scheme("pflege").authority("knopf").appendPath(was).appendPath(schluessel).query(arten).build();
    return PendingIntent.getBroadcast(c, 0, new Intent(c, Wecker.class).setAction(KNOPF).setData(u), FEST);
  }
  private static Notification.Builder bauer(Context c, String titel, String text) {
    return new Notification.Builder(c, KANAL).setSmallIcon(R.drawable.pflanze).setColor(0xff1f5a41).setContentTitle(titel).setContentText(text.isEmpty() ? null : text).setCategory(Notification.CATEGORY_REMINDER).setAutoCancel(true)
      .setContentIntent(PendingIntent.getActivity(c, 0, new Intent(c, Hauptfenster.class).setAction(Hauptfenster.HEUTE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), FEST));
  }
  private static void anwenden(Context c, Plan.Anzeige a, int einzelne) {
    kanal(c); NotificationManager m = leiste(c);
    for (Plan.Zettel x : a.zeigen) {
      boolean pflanze = !x.schluessel.startsWith("#") && x.weg == 0; // gehört in die Gruppe der einzelnen Pflanzen
      Notification.Builder b = bauer(c, x.titel, x.text);
      if (!x.lang.isEmpty()) b.setStyle(new Notification.BigTextStyle().bigText(x.lang));
      for (Plan.Knopf k : x.knoepfe) if (!k.text.isEmpty()) b.addAction(new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.pflanze), k.text, knopf(c, k.was, x.schluessel, k.arten)).build());
      if (x.weg > 0) b.setTimeoutAfter(x.weg * 1000L); else b.setDeleteIntent(knopf(c, "weggewischt", x.schluessel, ""));
      // Mehrere Pflanzen klingeln gemeinsam über den Gruppendeckel, leise Änderungen gar nicht.
      if (pflanze) b.setGroup(GRUPPE); else if (!a.laut) b.setGroup("leise" + x.schluessel);
      b.setGroupAlertBehavior(!a.laut || pflanze && einzelne > 1 ? Notification.GROUP_ALERT_SUMMARY : Notification.GROUP_ALERT_ALL);
      m.notify(x.schluessel, 1, b.build());
    }
    for (String s : a.weg) m.cancel(s, 1);
    if (einzelne == 0) m.cancel(DECKEL, 1);
    else if (einzelne > 1) m.notify(DECKEL, 1, bauer(c, "Plant Daddy", einzelne + " Pflanzen").setGroup(GRUPPE).setGroupSummary(true).setGroupAlertBehavior(a.laut ? Notification.GROUP_ALERT_ALL : Notification.GROUP_ALERT_CHILDREN).build());
  }

  private static void stellen(Context c, String wann) {
    AlarmManager a = c.getSystemService(AlarmManager.class);
    PendingIntent p = PendingIntent.getBroadcast(c, 0, new Intent(c, Wecker.class).setAction(KLINGELN), FEST);
    if (wann == null) { a.cancel(p); return; }
    wecken(a, LocalDateTime.parse(wann, FORM).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli(), p);
  }
  static void probe(Context c) {
    String[] t = {"", ""}; mitPlan(c, (p) -> { t[0] = p.wort("probe"); t[1] = p.wort("probeText"); return null; });
    kanal(c); leiste(c).notify(PROBE, 1, bauer(c, t[0].isEmpty() ? "Es klappt" : t[0], t[1]).build());
  }
  private static void wecken(AlarmManager a, long wann, PendingIntent p) {
    if (Build.VERSION.SDK_INT < 31 || a.canScheduleExactAlarms()) a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, wann, p);
    else a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, wann, p);
  }
}
