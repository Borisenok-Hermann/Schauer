#!/usr/bin/env node
/* Holt die aktuelle DWD-Regionalvorhersage für Niedersachsen & Bremen
   (Produkt VHDL20_DWHG) und legt sie als data/dwd-text.json ab.
   Läuft serverseitig im GitHub-Action-Runner – dort gibt es kein CORS. */
const fs = require('fs');
const path = require('path');

// Quelle: DWD Open Data, Produkt VHDL20_DWHG (Niedersachsen & Bremen)
const BASE = 'https://opendata.dwd.de/weather/text_forecasts/txt/';
const PATTERN = /wst04-VHDL20_DWHG_\d{6}-(\d{10})-omedes--0(?:\.txt)?/g;

async function getText(url, latin1) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Schauer-Wetter/1.0 (+github)' } });
  if (!r.ok) throw new Error('HTTP ' + r.status + ' für ' + url);
  const buf = Buffer.from(await r.arrayBuffer());
  return buf.toString(latin1 ? 'latin1' : 'utf8');
}

function headlineOf(text) {
  // Erste nicht-leere, nicht-administrative Zeile als Schlagzeile
  const lines = text.split('\n').map(l => l.trim());
  for (const l of lines) {
    if (!l) continue;
    if (/^(Deutscher Wetterdienst|ausgegeben|VHDL|Vorhersage für|Regional)/i.test(l)) continue;
    return l;
  }
  return '';
}

(async () => {
  const listing = await getText(BASE, false);
  const seen = new Map(); // ts -> filename
  let m;
  while ((m = PATTERN.exec(listing)) !== null) {
    seen.set(m[1], m[0].replace(/\.txt$/, ''));
  }
  if (!seen.size) throw new Error('Keine VHDL20_DWHG-Dateien im Verzeichnis gefunden');
  const latestTs = [...seen.keys()].sort().pop();
  const file = seen.get(latestTs);

  let text = await getText(BASE + file, true);
  text = text.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

  // Ausgabe-Zeitpunkt aus dem Dateinamen (YYMMDDHHMM)
  const t = latestTs;
  const issued = `20${t.slice(0,2)}-${t.slice(2,4)}-${t.slice(4,6)}T${t.slice(6,8)}:${t.slice(8,10)}:00+01:00`;

  const out = {
    updated: new Date().toISOString(),
    issued,
    region: 'Niedersachsen & Bremen',
    source: 'Deutscher Wetterdienst (DWD)',
    product: 'VHDL20_DWHG',
    headline: headlineOf(text),
    text
  };

  const dir = path.join(__dirname, '..', 'data');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'dwd-text.json'), JSON.stringify(out, null, 2) + '\n');
  console.log('OK:', file, '→ data/dwd-text.json (' + text.length + ' Zeichen)');
})().catch(e => { console.error('FEHLER:', e.message); process.exit(1); });
