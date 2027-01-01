# Plant Daddy: Merkdatei für Claude

Private Pflanzenpflege-App, deutsch. Web-App fürs iPhone, dazu eine eigene Android-Hülle. Technik steht in `README.md`, hier stehen Regeln und Entscheidungen. Neue Entscheidungen hier ergänzen. Das Repository ist öffentlich: nichts Persönliches, keine Schlüssel oder Passwörter hineinschreiben.

## Zusammenarbeit
- Antworten auf Deutsch, kurz, ohne Fachbegriffe. Anleitungen nummeriert und nur am Handy machbar, es gibt keinen Computer.
- Selbstständig arbeiten, testen, committen und direkt auf `main` pushen. Keine Pull Requests ohne Auftrag.
- Nur fragen bei Geld, Konten oder schwer Umkehrbarem. Ideen gern hinterfragen und sinnvoll ergänzen.
- Ehrlich sagen, was nicht getestet ist. Bei sichtbaren Änderungen ein Bild schicken.

## Nie ändern
- Internes Kennwort `pflanzendaddy` (Datenbank, Sicherung, Lagername), die Adresse `https://otternormalverbraucher.github.io/Pflanzendaddy/`, die Android-Kennung `io.github.otternormalverbraucher.plantdaddy` und den Fingerabdruck in `android/zertifikat.sha256`. Sonst gehen Daten oder Updates verloren.
- Updates dürfen keine Daten löschen. Alte Einträge und Sicherungen müssen lesbar bleiben (Beispiel: `orteOrdnen` in `kern.js`).

## Entschieden
- Kein Google Tasks, kein bezahltes Apple-Konto, kein Server, keine Auswertung. Daten bleiben auf dem Gerät, Erkennungsfotos gehen an Pl@ntNet, und nur bei eingeschalteter KI gehen Fragen, Fotos, Anrede und Pflanzenangaben an Groq.
- iPhone erinnert über den Kurzbefehl „Plant Daddy“ und „Erinnerungen“. Android erinnert selbst.
- Android-Mitteilungen: bis 5 Pflanzen je eine eigene, ab 6 gesammelt; alles in der Mitteilung bedienbar; „In 3 Std.“ heißt ab 18 Uhr „Morgen früh“; ohne Antwort täglich wieder; ADHS-Modus hakt nach und stapelt nicht.
- Gießmengen liegen bewusst niedrig, auf dem Niveau üblicher Ratgeber. Nicht wieder anheben. Fünf Topfgrößen.
- Giftigkeit ist auf Wunsch komplett entfernt. Keine Töne.
- „Frag Daddy“ (`ki.js`): ausgeschaltet, bis unter „Mehr“ „KI nutzen“ an ist und ein eigener Schlüssel von Groq geprüft wurde. Jeder hat ein eigenes Konto. Muss kostenlos bleiben. Mistral schied aus, weil der Zugang für eigene Apps dort Geld kostet. Die KI ändert nie Termine. Chats stehen nicht in der Sicherung. Groq tauscht Modelle oft aus: Name in `DIENST.modell`.
- Drinnen Zimmer und Ort, draußen nur Ort. Vorschläge stehen im Formular (`ortswahl`), nie `<datalist>`: Android zeichnet es selbst und überdeckt damit das Formular. Bei offener Tastatur verschwindet die Menüleiste. `tests/ueberlappung.cjs` prüft jede Seite auf Überlappungen.
- Pflanzenübersicht: sortieren nach Durst, Zimmer oder A bis Z, höchstens drei, nie etwas ausblenden (`sortiert` in `kern.js`).
- Mitteilungen nennen keine Milliliter, nur „Wenig“, „Mittel viel“ oder „Viel Wasser“ (`mengenwort`). Die ml stehen in der App.
- „Heute erledigt“ ist eine eingeklappte Zeile und verschwindet erst am nächsten Tag, nie von selbst nach Minuten. Gleichnamige Pflanzen immer mit Zimmer zeigen.
- Logo: nur Daddy, ohne Schrift, nirgends beschnitten. Neue Bilder brauchen neue Dateinamen, sonst bleibt das alte im Zwischenspeicher.

## Ton und Themes
- Locker, queer, warm: Divas, Honey, thirsty, Slay. Fehler, Sicherung und Pflegeangaben bleiben sachlich. Nie Vorwürfe. Einzahl und Mehrzahl beachten.
- Keine Gedankenstriche in Texten.
- Themes: `standard`, `dunkel`, `noel` (Santa Daddy), `domtop` (Dom-Top-Daddy: Leder, Befehlston, „Good Boy“, schmaler Jockstrap statt Hose), `puppy` (Puppy Modus: Maske, Halsband, zwölf Farben in `themen.js`, „Good Pup“), `brat` (Brat Summer: Stroboskop nur nach Einschalten, 2 Sekunden), `pride` (Pride Daddy: 20 Flaggen in `flaggen.js`, Schärpe, Blumenkranz, Glitzer im Bart).
- Pride Daddy zeigt nur Daddy und Flaggen, bewusst keine weiteren Menschen. Flaggen müssen genau stimmen: Farben, Reihenfolge, Höhen und Zeichen mit der Originaldatei bei Wikimedia Commons abgleichen, nie aus dem Kopf. Die gewählte Flagge ist persönlich: Sie geht nie an die KI oder sonst irgendwohin.
- Es gibt nur einen Daddy: die Figur. Die Pflanzen sind immer Divas. Du heißt King, Queen, Icon (nonbinär) oder beim Namen, ohne Auswahl Honey (`ANREDEN` in `texte.js`). Bei Dom-Top-Daddy Boy, Girl, Babe oder Name. Neue Texte nie mit fester Anrede schreiben. In der Sprechblase spricht Daddy als „ich“, nur bei Dom-Top-Daddy auch als „Daddy“. Im Puppy Modus seid ihr beide Pups, ein Rudel.
- Daddy hält die Pflanze immer vor den Schritt, nichts Explizites. Keine echten Namen, Fotos, Songtexte oder fremden Werke. Einzige gewünschte Ausnahme: der Seitenhieb auf Elon Musk (Groq, nicht Grok) in der Einrichtung von Frag Daddy, ironisch, ohne Beschimpfung.

## Ablauf bei Änderungen
1. Ändern. Bei jeder Änderung an der Web-App den Lagernamen in `sw.js` hochzählen, neue Dateien dort eintragen.
2. `bash werkzeug/alles.sh` muss `ALLES_OK` melden.
3. Pushen, dann prüfen, dass die Live-Dateien stimmen.
4. Nur wenn sich etwas unter `android/app` ändert: `versionCode` erhöhen und pushen. GitHub prüft auf einem Emulator und veröffentlicht. Erst wenn das Release da ist, `android/aktuell.json` auf dieselbe Nummer setzen, dann holen sich die Handys die Fassung selbst.
- Texte der Android-Mitteilungen stehen in `texte.js` und brauchen keine neue APK.
- Das Signier-Passwort liegt nur als GitHub-Secret `SIGNIER_PASSWORT` vor. Nie danach fragen oder es ausgeben.

## Nicht auf echten Geräten geprüft
Android: Teilen und Sicherung speichern, Kamera. iPhone: Einrichtung des Kurzbefehls. Frag Daddy: echte Antworten und Fotos, bisher nur mit gespielten Antworten geprüft.

## Offen
- Angebot: Datenschutzseite unter „Mehr“.
- `targetSdk` gelegentlich anheben, sonst fragt Android bei Updates wieder nach.
