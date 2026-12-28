# Plant Daddy

Private Web-App zur Pflanzenpflege für das iPhone. Kein Server, keine Kosten: Pflanzen, Fotos und der Schlüssel für Pl@ntNet bleiben im Browserspeicher des Geräts.

- `kern.js` Termine, Artenzuordnung, Austausch mit „Erinnerungen“ (reine Logik)
- `arten.js` eigene Pflegeliste. Giftangaben sind nicht mit einer Giftdatenbank abgeglichen.
- `liste.js` Gießliste für die Urlaubshilfe als Bild und PDF
- `app.js`, `speicher.js`, `sw.js` Oberfläche, Speicher, Offline-Betrieb
- `kurzbefehl/` Kurzbefehl, der Termine in Apples „Erinnerungen“ einträgt (nur Probe; auf dem iPhone von Hand gebaut, Anleitung in der App)

Tests: `node --test tests/kern.test.js` und `node tests/oberflaeche.cjs`.

Adresse der Seite und Name der Datenbank nie ändern, sonst findet die App die gespeicherten Pflanzen nicht mehr.
