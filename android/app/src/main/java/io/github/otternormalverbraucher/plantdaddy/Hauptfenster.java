package io.github.otternormalverbraucher.plantdaddy;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.file.Files;
import java.util.ArrayList;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Zeigt die Web-App und stellt ihr unter „PlantDaddyAndroid“ bereit, was nur Android kann. */
public final class Hauptfenster extends Activity {
  static final String HEUTE = "heute";
  private static final int DATEI = 1, SICHERN = 2, ERLAUBNIS = 3;
  private static WeakReference<Hauptfenster> offen = new WeakReference<>(null);
  private static boolean vorn;
  private static long zuletzt;
  private WebView web;
  private ValueCallback<Uri[]> auswahl;
  private Uri kamerabild;
  private String zuSichern;

  @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
  @Override protected void onCreate(Bundle alt) {
    super.onCreate(alt);
    offen = new WeakReference<>(this);
    Wecker.kanal(this);
    Update.planen(this, false);
    if (alt != null) zuSichern = alt.getString("zuSichern");
    WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.grund));
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.getSettings().setAllowFileAccess(false);
    web.getSettings().setAllowContentAccess(false);
    web.addJavascriptInterface(new Bruecke(), "PlantDaddyAndroid");
    web.setWebViewClient(new Seiten());
    web.setWebChromeClient(new Fenster());
    setContentView(web);
    web.loadUrl(BuildConfig.ADRESSE);
  }
  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putString("zuSichern", zuSichern); }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (HEUTE.equals(i.getAction())) melden("heute"); }
  @Override protected void onResume() { super.onResume(); vorn = true; web.onResume(); melden("sichtbar"); }
  @Override protected void onPause() { vorn = false; zuletzt = System.currentTimeMillis(); web.onPause(); super.onPause(); }
  @Override protected void onStop() { super.onStop(); Update.planen(this, true); }
  /** Offen, eben noch benutzt oder gerade wartend auf Kamera und Dateiauswahl. */
  static boolean benutzt() { Hauptfenster f = offen.get(); return vorn || System.currentTimeMillis() - zuletzt < 600000 || f != null && !f.isDestroyed() && f.auswahl != null; }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else moveTaskToBack(true); }

  /** Ein Knopf in einer Mitteilung wurde getippt. Unsichtbar wartet die Web-App bis zum nächsten Öffnen, sonst wäre „Rückgängig“ sofort wieder weg. */
  static void getippt() { if (vorn) melden("antwort"); }
  /** Sagt der Web-App Bescheid, falls sie offen ist. */
  static void melden(String was) {
    Hauptfenster f = offen.get();
    if (f != null) f.runOnUiThread(() -> { if (!f.isDestroyed()) f.web.evaluateJavascript("dispatchEvent(new CustomEvent('plantdaddy',{detail:" + JSONObject.quote(was) + "}))", null); });
  }
  private void oeffnen(Intent i) { try { startActivity(i); } catch (ActivityNotFoundException | SecurityException e) { Toast.makeText(this, "Dafür fehlt auf diesem Handy die passende App.", Toast.LENGTH_LONG).show(); } }

  private final class Seiten extends WebViewClient {
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      String u = r.getUrl().toString(), art = String.valueOf(r.getUrl().getScheme());
      if (u.startsWith(BuildConfig.ADRESSE)) return false; // nur die eigene App darf hier hinein
      if (art.equals("https") || art.equals("tel") || art.equals("mailto")) oeffnen(new Intent(Intent.ACTION_VIEW, r.getUrl()));
      return true;
    }
    @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
      if (!r.isForMainFrame()) return;
      v.loadUrl("about:blank");
      new AlertDialog.Builder(Hauptfenster.this).setTitle("Keine Verbindung").setMessage("Beim ersten Start braucht Plant Daddy einmal Internet. Danach läuft die App auch ohne.").setCancelable(false)
        .setPositiveButton("Noch einmal", (d, n) -> { v.clearHistory(); v.loadUrl(BuildConfig.ADRESSE); }).setNegativeButton("Schließen", (d, n) -> finish()).show();
    }
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
  }

  private final class Fenster extends WebChromeClient {
    @Override public boolean onJsConfirm(WebView v, String url, String text, JsResult r) {
      new AlertDialog.Builder(Hauptfenster.this).setMessage(text).setPositiveButton("Ja", (d, n) -> r.confirm()).setNegativeButton("Abbrechen", (d, n) -> r.cancel()).setOnCancelListener((d) -> r.cancel()).show();
      return true;
    }
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> zurueck, FileChooserParams wunsch) {
      if (auswahl != null) auswahl.onReceiveValue(null);
      auswahl = zurueck; kamerabild = null;
      boolean bild = String.join(",", wunsch.getAcceptTypes()).contains("image");
      Intent waehlen = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(bild ? "image/*" : "*/*"), i = Intent.createChooser(waehlen, bild ? "Foto" : "Sicherung");
      if (bild) try {
        File ordner = new File(getCacheDir(), "kamera"); ordner.mkdirs();
        kamerabild = FileProvider.getUriForFile(Hauptfenster.this, getPackageName() + ".dateien", new File(ordner, "foto.jpg"));
        Intent kamera = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, kamerabild).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        kamera.setClipData(ClipData.newRawUri("", kamerabild));
        new File(ordner, "foto.jpg").delete();
        if (kamera.resolveActivity(getPackageManager()) != null) i.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] {kamera});
      } catch (IllegalArgumentException e) { kamerabild = null; }
      try { startActivityForResult(i, DATEI); } catch (ActivityNotFoundException e) { auswahl = null; return false; }
      return true;
    }
  }

  @Override protected void onActivityResult(int nummer, int ergebnis, Intent i) {
    super.onActivityResult(nummer, ergebnis, i);
    if (nummer == DATEI && auswahl != null) {
      Uri u = ergebnis != RESULT_OK ? null : i != null && i.getData() != null ? i.getData() : new File(getCacheDir(), "kamera/foto.jpg").length() > 0 ? kamerabild : null;
      auswahl.onReceiveValue(u == null ? null : new Uri[] {u}); auswahl = null;
    }
    if (nummer == SICHERN) {
      boolean ok = false;
      if (ergebnis == RESULT_OK && i != null && i.getData() != null && zuSichern != null) try (OutputStream o = getContentResolver().openOutputStream(i.getData(), "wt")) { Files.copy(new File(teilordner(), zuSichern).toPath(), o); ok = true; } catch (IOException | NullPointerException e) { Toast.makeText(this, "Speichern hat nicht geklappt.", Toast.LENGTH_LONG).show(); }
      melden(ok ? "gesichert" : "abgebrochen");
    }
  }
  @Override public void onRequestPermissionsResult(int nummer, String[] was, int[] wie) { super.onRequestPermissionsResult(nummer, was, wie); melden("erlaubnis"); }

  private File teilordner() { File o = new File(getCacheDir(), "teilen"); o.mkdirs(); return o; }
  private static String sauber(String name) { return name.replaceAll("[^A-Za-z0-9ÄÖÜäöüß._ -]", "_").replaceAll("^\\.+", "_"); }

  /** Aufrufe aus der Web-App. Laufen nicht im Hauptfaden. */
  private final class Bruecke {
    @JavascriptInterface public int version() { return BuildConfig.VERSION_CODE; }
    @JavascriptInterface public void aufgaben(String text) { Wecker.mitPlan(Hauptfenster.this, (p) -> p.neu(text, Wecker.jetzt())); }
    @JavascriptInterface public String antworten() { String[] a = {"[]"}; Wecker.mitPlan(Hauptfenster.this, (p) -> { a[0] = p.antworten(); return null; }); return a[0]; }
    @JavascriptInterface public void verarbeitet(int bis) { Wecker.mitPlan(Hauptfenster.this, (p) -> p.verarbeitet(bis)); }
    @JavascriptInterface public String status() throws JSONException {
      String[] n = {null}; Wecker.mitPlan(Hauptfenster.this, (p) -> { n[0] = p.naechste(); return null; });
      return new JSONObject().put("naechste", n[0]).put("erlaubt", Wecker.erlaubt(Hauptfenster.this)).put("updates", Update.erlaubt(Hauptfenster.this)).put("akkuFrei", getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName())).toString();
    }
    /** Fragt nach der Erlaubnis. Hat jemand schon zweimal abgelehnt, fragt Android nicht mehr, dann hilft nur einstellungen(). */
    @JavascriptInterface public void erlaubnis() {
      runOnUiThread(() -> { if (Build.VERSION.SDK_INT >= 33 && !Wecker.erlaubt(Hauptfenster.this)) requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, ERLAUBNIS); else melden("erlaubnis"); });
    }
    @JavascriptInterface public void probe() { Wecker.probe(Hauptfenster.this); }
    /** was: „mitteilungen“, „ton“, „akku“ oder „updates“ */
    @JavascriptInterface public void einstellungen(String was) {
      Intent i = was.equals("akku") ? new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))
        : was.equals("updates") ? new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))
        : new Intent(was.equals("ton") ? Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS : Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()).putExtra(Settings.EXTRA_CHANNEL_ID, Wecker.KANAL);
      runOnUiThread(() -> oeffnen(i));
    }
    @JavascriptInterface public void farbe(String oben, String unten, boolean hell) {
      runOnUiThread(() -> {
        try { getWindow().setStatusBarColor(Color.parseColor(oben)); getWindow().setNavigationBarColor(Color.parseColor(unten)); } catch (IllegalArgumentException e) { return; }
        getWindow().getDecorView().setSystemUiVisibility(hell ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
      });
    }
    /** Dateien kommen in Stücken, damit auch große Sicherungen durchpassen. */
    @JavascriptInterface public boolean stueck(String name, String base64, boolean anfang) {
      if (anfang) { File[] alt = teilordner().listFiles(); if (alt != null) for (File f : alt) if (System.currentTimeMillis() - f.lastModified() > 3600000) f.delete(); }
      try (FileOutputStream o = new FileOutputStream(new File(teilordner(), sauber(name)), !anfang)) { o.write(Base64.decode(base64, Base64.DEFAULT)); return true; } catch (IOException e) { return false; }
    }
    @JavascriptInterface public void teilen(String namen, String typ) throws JSONException {
      JSONArray l = new JSONArray(namen); ArrayList<Uri> u = new ArrayList<>(); ClipData clip = null;
      for (int i = 0; i < l.length(); i++) {
        Uri x = FileProvider.getUriForFile(Hauptfenster.this, getPackageName() + ".dateien", new File(teilordner(), sauber(l.getString(i)))); u.add(x);
        if (clip == null) clip = ClipData.newRawUri("", x); else clip.addItem(new ClipData.Item(x));
      }
      Intent i = new Intent(u.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND).setType(typ).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
      if (u.size() > 1) i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, u); else i.putExtra(Intent.EXTRA_STREAM, u.get(0));
      i.setClipData(clip);
      runOnUiThread(() -> oeffnen(Intent.createChooser(i, "Teilen")));
    }
    /** Lässt den Speicherort wählen. Danach kommt „gesichert“ oder „abgebrochen“. */
    @JavascriptInterface public void sichern(String name) {
      zuSichern = sauber(name);
      runOnUiThread(() -> { try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, zuSichern), SICHERN); } catch (ActivityNotFoundException e) { melden("abgebrochen"); } });
    }
  }
}
