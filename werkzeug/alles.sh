#!/bin/bash
# Alle Web-Prüfungen, in Gruppen gleichzeitig: bash werkzeug/alles.sh. Am Ende steht ALLES_OK oder die Ausgabe der Fehler.
cd "$(dirname "$0")/.."; U=$(mktemp -d)
l(){ n=$1; shift; (env "$@" > "$U/$n.txt" 2>&1; echo "Ende $?" >> "$U/$n.txt")& }
l logik node --test tests/*.test.js; l pflege timeout 60 node tests/pflege.cjs; l pflege-brat THEMA=brat timeout 60 node tests/pflege.cjs; l kalender timeout 60 node tests/kalender.cjs; wait
l urlaub timeout 60 node tests/urlaub.cjs; l update timeout 60 node tests/update.cjs; l brat timeout 60 node tests/brat.cjs; l oberflaeche timeout 60 node tests/oberflaeche.cjs; wait
l launen-noel timeout 60 node tests/launen.cjs "" noel; l launen-domtop timeout 60 node tests/launen.cjs "" domtop; l pflege-dunkel THEMA=dunkel timeout 60 node tests/pflege.cjs; l kalender-noel THEMA=noel timeout 60 node tests/kalender.cjs; wait
l ueberlappung-1 timeout 100 node tests/ueberlappung.cjs "" standard,brat; l ueberlappung-2 timeout 100 node tests/ueberlappung.cjs "" domtop,noel; wait
l ueberlappung-3 timeout 100 node tests/ueberlappung.cjs "" puppy,pride; l ueberlappung-4 timeout 100 node tests/ueberlappung.cjs "" dunkel; wait
l sortierung timeout 60 node tests/sortierung.cjs; l sortierung-domtop timeout 60 node tests/sortierung.cjs "" domtop; l sortierung-brat timeout 60 node tests/sortierung.cjs "" brat; wait
l launen-puppy timeout 60 node tests/launen.cjs "" puppy; l anrede timeout 60 node tests/anrede.cjs; l android timeout 60 node tests/android.cjs; l launen-pride timeout 60 node tests/launen.cjs "" pride; wait
l frag timeout 80 node tests/frag.cjs; l frag-domtop timeout 80 node tests/frag.cjs "" domtop; l frag-brat timeout 80 node tests/frag.cjs "" brat; l frag-pride timeout 80 node tests/frag.cjs "" pride; wait
fehler=$(grep -Lx "Ende 0" "$U"/*.txt); if [ -z "$fehler" ]; then echo ALLES_OK; else for f in $fehler; do echo "== $(basename "$f" .txt)"; tail -15 "$f"; done; exit 1; fi
