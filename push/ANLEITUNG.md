# Schauer Push-Worker – Einrichtung (am Mac)

Das richtet den kleinen Gratis-Dienst bei Cloudflare ein, der die Unwetter-
Warnungen verschickt. Einmalig nötig, danach läuft es von selbst.

Voraussetzung: Node.js am Mac. Prüfen mit `node -v`. Falls nicht da:
`brew install node` oder von nodejs.org installieren.

## Schritte (Terminal)

1. Repo holen und in den push-Ordner wechseln:
   ```
   git clone https://github.com/Borisenok-Hermann/schauer
   cd schauer/push
   ```

2. Cloudflare-Werkzeug installieren und anmelden (öffnet den Browser):
   ```
   npm install -g wrangler
   wrangler login
   ```

3. Speicher (KV) anlegen:
   ```
   wrangler kv namespace create SUBS
   ```
   (Bei älterer Version: `wrangler kv:namespace create SUBS`)

   Das gibt eine Zeile mit `id = "..."` aus. **Diese ID** in die Datei
   `wrangler.toml` eintragen – dort `HIER_KV_ID_EINTRAGEN` ersetzen.

4. Den geheimen Schlüssel setzen (Wert schickt dir Claude separat):
   ```
   wrangler secret put VAPID_PRIVATE
   ```
   Dann den Schlüssel einfügen und Enter.

5. Veröffentlichen:
   ```
   wrangler deploy
   ```
   Am Ende erscheint eine Adresse wie
   `https://schauer-push.DEIN-NAME.workers.dev`

6. **Diese Adresse an Claude schicken.** Dann baut Claude den Schalter
   „Unwetter-Warnungen" in die App ein und verbindet ihn mit deinem Worker.

## Testen (später)
- In der App im Menü „Unwetter-Warnungen" einschalten und erlauben.
- Mit `curl -X POST https://schauer-push.DEIN-NAME.workers.dev/test` lässt
  sich eine Test-Benachrichtigung an dein iPhone auslösen.
