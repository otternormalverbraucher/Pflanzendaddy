# Plant Daddy

Private Web-App zur Pflanzenpflege für das iPhone. Kein Server, keine Kosten: Pflanzen, Fotos und der Schlüssel für Pl@ntNet bleiben im Browserspeicher des Geräts. Nur wer unter „Mehr“ die KI einschaltet, schickt seine Fragen an Groq (`ki.js`).

- `kern.js` Termine, Artenzuordnung, Austausch mit „Erinnerungen“ (reine Logik)
- `arten.js` eigene Pflegeliste.
- `liste.js` Gießliste für die Urlaubshilfe als Bild und PDF
- `app.js`, `speicher.js`, `sw.js` Oberfläche, Speicher, Offline-Betrieb

Tests: `node --test tests/kern.test.js` und `node tests/oberflaeche.cjs`.

Adresse der Seite und Name der Datenbank nie ändern, sonst findet die App die gespeicherten Pflanzen nicht mehr.

## Android

`android/` ist eine kleine Hülle in Java. Sie lädt dieselbe Web-App, Änderungen an der Web-App kommen also ohne neue APK an. Eigene Aufgaben: Mitteilungen (`Wecker.java` zeigt und weckt, `Plan.java` rechnet und kennt die Regeln), Fotoauswahl, Teilen, Sicherung (`Hauptfenster.java`). Die Web-App spricht mit ihr über `geraet.js`.

- Neue Fassung: `versionCode` in `android/app/build.gradle` erhöhen und pushen. GitHub prüft auf einem Emulator und veröffentlicht `PlantDaddy.apk` als Release. Danach `android/aktuell.json` auf dieselbe Nummer setzen, dann meldet die App das Update oder installiert es ab Fassung 4 selbst (`Update.java`). Wichtig: Ohne Nachfrage geht das nur mit einem halbwegs aktuellen `targetSdk`, den verlangt Android mit jeder Version etwas höher.
- Unterschrift: Der Schlüssel wird aus dem GitHub-Secret `SIGNIER_PASSWORT` berechnet (`android/signieren.py`) und nirgends gespeichert. Ohne dieses Passwort sind keine Updates möglich.
