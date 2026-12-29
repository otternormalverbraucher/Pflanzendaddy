package io.github.otternormalverbraucher.plantdaddy;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.util.Log;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Hält die App selbst aktuell: sieht täglich und nach dem Schließen nach, lädt eine neue Fassung und installiert sie im Hintergrund.
 * Ab Android 12 geht das ohne Nachfrage, sonst kommt eine Mitteilung zum Antippen. Android nimmt nur Fassungen mit derselben Unterschrift an.
 */
public final class Update extends JobService {
  private static final int TAEGLICH = 1, BALD = 2, MINUTE = 60000;
  private static final String KANAL = "updates", ZETTEL = "update";

  static boolean erlaubt(Context c) { return c.getPackageManager().canRequestPackageInstalls(); }
  static void planen(Context c, boolean bald) {
    JobScheduler s = c.getSystemService(JobScheduler.class); int nr = bald ? BALD : TAEGLICH;
    if (!bald && s.getPendingJob(nr) != null) return; // sonst finge der Tag jedes Mal von vorn an
    JobInfo.Builder b = new JobInfo.Builder(nr, new ComponentName(c, Update.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).setBackoffCriteria(15 * MINUTE, JobInfo.BACKOFF_POLICY_LINEAR);
    s.schedule((bald ? b.setMinimumLatency(15 * MINUTE) : b.setPeriodic(24 * 60 * MINUTE)).build());
  }
  static void aufraeumen(Context c) { c.getSystemService(NotificationManager.class).cancel(ZETTEL, 1); }

  @Override public boolean onStartJob(JobParameters p) {
    if (!erlaubt(this)) return false;
    new Thread(() -> {
      boolean nochmal = false;
      try { nochmal = !holen(); } catch (IOException | JSONException | RuntimeException e) { Log.w("PlantDaddy", "Update später", e); }
      jobFinished(p, nochmal);
    }).start();
    return true;
  }
  @Override public boolean onStopJob(JobParameters p) { return true; }

  /** Falsch, wenn gerade jemand die App benutzt. Das Installieren würde sie schließen. */
  private boolean holen() throws IOException, JSONException {
    if (Hauptfenster.benutzt()) return false;
    ByteArrayOutputStream text = new ByteArrayOutputStream(); laden(BuildConfig.ADRESSE + "android/aktuell.json", text, 10000);
    int neu = new JSONObject(text.toString("UTF-8")).optInt("nummer"); if (neu <= BuildConfig.VERSION_CODE) return true;
    PackageInstaller i = getPackageManager().getPackageInstaller();
    for (PackageInstaller.SessionInfo alt : i.getMySessions()) try { i.abandonSession(alt.getSessionId()); } catch (SecurityException e) { /* schon weg */ }
    PackageInstaller.SessionParams w = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); w.setAppPackageName(getPackageName());
    if (Build.VERSION.SDK_INT >= 31) w.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
    int nr = i.createSession(w); boolean fertig = false;
    try (PackageInstaller.Session s = i.openSession(nr)) {
      try (OutputStream o = s.openWrite("app", 0, -1)) { laden(BuildConfig.APK.replace("{n}", "" + neu), o, 100000000); s.fsync(o); }
      if (Hauptfenster.benutzt()) return false;
      s.commit(PendingIntent.getBroadcast(this, nr, new Intent(this, Antwort.class), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender()); fertig = true;
    } finally { if (!fertig) i.abandonSession(nr); }
    return true;
  }
  private static void laden(String adresse, OutputStream ziel, int hoechstens) throws IOException {
    HttpURLConnection v = (HttpURLConnection) new URL(adresse).openConnection(); v.setConnectTimeout(20000); v.setReadTimeout(30000); v.setUseCaches(false);
    try (InputStream q = v.getInputStream()) {
      if (v.getResponseCode() != 200) throw new IOException("Antwort " + v.getResponseCode());
      byte[] b = new byte[65536]; int n, summe = 0; while ((n = q.read(b)) > 0) { if ((summe += n) > hoechstens) throw new IOException("Zu groß"); ziel.write(b, 0, n); }
    } finally { v.disconnect(); }
  }

  /** Antwort von Android. Bei Erfolg ist die alte App schon beendet, dann kommt hier nichts mehr an. */
  public static final class Antwort extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
      int stand = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
      if (stand != PackageInstaller.STATUS_PENDING_USER_ACTION) { if (stand != PackageInstaller.STATUS_SUCCESS) Log.w("PlantDaddy", "Update abgelehnt: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)); return; }
      Intent frage = i.getParcelableExtra(Intent.EXTRA_INTENT); if (frage == null) return;
      NotificationManager m = c.getSystemService(NotificationManager.class); m.createNotificationChannel(new NotificationChannel(KANAL, "Neue Fassungen", NotificationManager.IMPORTANCE_LOW));
      m.notify(ZETTEL, 1, new Notification.Builder(c, KANAL).setSmallIcon(R.drawable.pflanze).setColor(0xff1f5a41).setContentTitle("Neue Fassung ist da").setContentText("Tippe zum Aktualisieren. Deine Pflanzen bleiben.").setAutoCancel(true)
        .setContentIntent(PendingIntent.getActivity(c, 0, frage.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
    }
  }
}
