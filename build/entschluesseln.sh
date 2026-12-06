#!/usr/bin/env bash
# Entpackt die lesbare Quelle nach quelle/. Schlüssel aus dem privaten Claude-Projekt.
#   QUELLE_KEY='…' bash build/entschluesseln.sh
set -euo pipefail
cd "$(dirname "$0")/.."
: "${QUELLE_KEY:?QUELLE_KEY fehlt (siehe privates Projekt-Dokument)}"
mkdir -p quelle
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:QUELLE_KEY -in quelle.enc | tar xzf - -C quelle
echo "Lesbare Quelle liegt in quelle/ (index.html, update.js)"
