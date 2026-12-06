#!/usr/bin/env bash
# Baut aus quelle/ die unleserliche index.html + update.js und verschlüsselt die Quelle neu.
#   QUELLE_KEY='…' bash build/veroeffentlichen.sh
# Danach: version.json + sw.js hochzählen, committen, pushen.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${QUELLE_KEY:?QUELLE_KEY fehlt (siehe privates Projekt-Dokument)}"
[ -d build/node_modules ] || (cd build && npm ci --silent)
node build/build.js quelle/index.html index.html
node build/obf.js quelle/update.js update.js
tar czf - -C quelle index.html update.js | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:QUELLE_KEY -out quelle.enc
echo "Fertig: index.html + update.js gebaut, quelle.enc aktualisiert"
