# Schauer

Wetter-App für Deutschland (Design „Aurora“). Daten vom Deutschen Wetterdienst u. a.
© 2026 Dennis Hermann (Schauer). **Alle Rechte vorbehalten** – siehe `LICENSE`.

Installation auf dem iPhone: Seite in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

---

## Für Claude / Entwickler: `index.html` und `update.js` NICHT direkt bearbeiten

Das sind die **gebauten, unleserlichen** Fassungen. Die lesbare Quelle liegt verschlüsselt
in `quelle.enc`. Der Schlüssel steht **nur** im privaten Claude-Projekt (Dokument
`claude/schauer-schluessel.md`), nicht im Repo.

So wird geändert:

```bash
export QUELLE_KEY='…'            # aus dem Projekt-Dokument
bash build/entschluesseln.sh     # -> quelle/ (lesbar, wird nicht committet)
# … quelle/index.html bzw. quelle/update.js bearbeiten und testen …
bash build/veroeffentlichen.sh   # baut index.html + update.js, verschlüsselt quelle.enc neu
# version.json + sw.js hochzählen, dann committen und pushen
```
