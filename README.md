# Schauer

Wetter-Web-App für Deutschland fürs iPhone – Nachbau von „nano – Wetter für Deutschland“. Daten des Deutschen Wetterdienstes, ohne Konto, ohne Werbung, ohne Schlüssel.

## Funktionen
- Animierter Himmel: Sonnenstand, Mondphase, Sterne, Wolken, Regen, Schnee, Nebel, Blitze – passend zum echten Wetter
- Regen-Countdown für die nächsten 2 Stunden aus dem DWD-Radar (5-Minuten-Schritte)
- Regenradar (50 km Umkreis) mit Zeitleiste von −1 Std bis +2 Std und Abspielen
- Amtliche DWD-Warnungen für den Ort
- 24-Stunden-Leiste mit Sonnenauf- und -untergang, 10-Tage-Vorhersage mit Temperaturbalken
- UV-Index, Wind mit Kompass, gefühlte Temperatur, Niederschlag, Sonne, Mond, Feuchte, Luftdruck, Sicht
- Historie: letzte 10 Jahre für den aktuellen Monat oder genau diesen Tag
- Mehrere Orte, Suche nach Stadt/PLZ, eigener Standort; aktualisiert sich alle 15 Minuten
- (früher) Retro-Pixel-Design: 16-Bit-Szene (Sonne, Mond, Sterne, Wolken, Regen, Schnee, Blitze, Bäume im Wind), Dot-Matrix-Temperatur, Pixel-Icons, LED-Balken; Theme Nacht/Tag; Karten ein- und ausblendbar; Regen-Diagramm zum Wischen; Luftdruck 24 Std; Wolken in drei Höhen

## Datenquellen (frei, ohne API-Schlüssel)
- Vorhersage: Open-Meteo (DWD ICON-Modelle für Deutschland)
- Radar und Warnungen: Bright Sky (DWD Open Data)
- Historie: Open-Meteo Archiv

## Installation
1. Repo auf GitHub → Settings → Pages → Branch `main`, Ordner `/ (root)`.
2. Die Pages-Adresse in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

## Design
Aurora: Vollbild-Himmel mit echtem Wetter – Sonne mit Strahlen, Mondphase, Sterne, Polarlicht, Wolken in drei Tiefen,
Regen von Niesel bis Starkregen mit Spritzern und Tropfen auf der Scheibe, Gewitter, Hagel, Schnee mit Schneedecke,
Eisregen, Nebel, Sturm mit Herbstblättern und Regenbogen. Über den Knopf „Wetter“ lassen sich alle Wetterlagen als Vorschau ansehen.
Die früheren Designs Nano und Retro sind in der Git-Geschichte erhalten (bis Version 1.8.0).
