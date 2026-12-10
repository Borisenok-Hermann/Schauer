#!/usr/bin/env node
/* Holt die aktuelle DWD-Regionalvorhersage für Niedersachsen & Bremen
   (Produkt VHDL20_DWHG) und legt sie als data/dwd-text.json ab.
   Läuft serverseitig im GitHub-Action-Runner – dort gibt es kein CORS.
   Schreibt IMMER eine Datei (zur Not mit Fehlerinfo), damit der Lauf
   nie ohne Ergebnis endet. */
const fs = require('fs');
const path = require('path');

// Quelle: DWD Open Data, Produkt VHDL20_DWHG (Niedersachsen & Bremen)
const BASE = 'https://opendata.dwd.de/weather/text_forecasts/txt/';
const OUT = path.join(__dirname, '..', 'data', 'dwd-text.json');

async function getBuf(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Schauer-Wetter/1.0 (+github)' } });
  if (!r.ok) throw new Error('HTTP ' + r.status + ' für ' + url);
  return Buffer.from(await r.arrayBuffer());
}

function headlineOf(text) {
  for (const l of text.split('\n').map(s => s.trim())) {
    if (!l) continue;
    if (/^(Deutscher Wetterdienst|ausgegeben|VHDL|Vorhersage für|Regional|Vorhersage und)/i.test(l)) continue;
    return l;
  }
  return '';
}

function write(obj) {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(obj, null, 2) + '\n');
}

(async () => {
  let listing = '';
  try {
    listing = (await getBuf(BASE)).toString('utf8');
  } catch (e) {
    write({ updated: new Date().toISOString(), error: 'Verzeichnis nicht erreichbar: ' + e.message });
    console.log('Verzeichnis-Fehler, Diagnose geschrieben');
    return;
  }

  // Alle Dateinamen aus dem Verzeichnis ziehen
  const names = [...listing.matchAll(/href="([^"?][^"]*)"/g)].map(m => m[1]).filter(n => !n.endsWith('/'));
  // Kandidaten: enthalten VHDL und DWHG (Produkt für Nds/Bremen)
  let cands = names.filter(n => /VHDL/i.test(n) && /DWHG/i.test(n));
  if (!cands.length) cands = names.filter(n => /DWHG/i.test(n));

  if (!cands.length) {
    write({ updated: new Date().toISOString(),
      error: 'Keine VHDL/DWHG-Datei gefunden',
      sample: names.slice(0, 50) });
    console.log('Keine Kandidaten – Diagnose mit', names.length, 'Dateinamen geschrieben');
    return;
  }

  // Neueste anhand der letzten 10-stelligen Zahl (YYMMDDHHMM) wählen
  const ts = n => { const m = n.match(/(\d{10})(?!.*\d{10})/); return m ? m[1] : '0000000000'; };
  // Reine Textdateien bevorzugen (keine PDF)
  const textCands = cands.filter(n => !/\.pdf$/i.test(n));
  const use = textCands.length ? textCands : cands;
  use.sort((a, b) => ts(a).localeCompare(ts(b)));
  const file = use[use.length - 1];

  if (/\.pdf$/i.test(file)) {
    write({ updated: new Date().toISOString(),
      error: 'Nur PDF-Varianten verfügbar – Dateinamen zur Prüfung:',
      cands: cands.slice(-20) });
    console.log('Nur PDF – Diagnose mit', cands.length, 'Kandidaten geschrieben');
    return;
  }

  let text;
  try {
    text = (await getBuf(BASE + file)).toString('latin1');
  } catch (e) {
    write({ updated: new Date().toISOString(), error: 'Datei nicht ladbar: ' + e.message, file, cand_count: cands.length });
    console.log('Datei-Fehler, Diagnose geschrieben');
    return;
  }

  text = text.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const t = ts(file);
  const issued = /^\d{10}$/.test(t)
    ? `20${t.slice(0,2)}-${t.slice(2,4)}-${t.slice(4,6)}T${t.slice(6,8)}:${t.slice(8,10)}:00+01:00`
    : null;

  write({
    updated: new Date().toISOString(),
    issued,
    region: 'Niedersachsen & Bremen',
    source: 'Deutscher Wetterdienst (DWD)',
    product: 'VHDL20_DWHG',
    file,
    headline: headlineOf(text),
    text
  });
  console.log('OK:', file, '→', text.length, 'Zeichen');
})().catch(e => {
  // Allerletztes Netz: trotzdem etwas schreiben
  try { write({ updated: new Date().toISOString(), error: 'Unerwartet: ' + e.message }); } catch (_) {}
  console.log('Unerwarteter Fehler, Diagnose geschrieben:', e.message);
});
