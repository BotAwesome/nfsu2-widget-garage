# Widget Garage 2 – Konzept

Stand 2026-12-14. Umbau gebaut (9 Tachos, Start, Einfach, Erweitert); was fehlt, steht in `HANDOVER.md`.

**Eingrenzung vom Besitzer:** erst mal nur Tachos und was dazugehört (Tempo, Gang, Drehzahl, Schaltlicht, Nitro,
Ladedruck, Rundendelta, Lampen). Rennpanels, Minimap, Polizei, Musik, freie Formen und Texte entfallen vorerst.
Neuer Tacho: **Retro Scanner** (eigenes 80er-LED-Design mit Scanner-Licht). Hintergrund: `public/bg.webp`.

## Kernidee

- Ein **Tacho** (z. B. Kitty) ist ein Set aus Teilen.
- Jeder Tacho hat **Themes** (Kitty: Original, Pirat, Nerd, …). Ein Theme ist ein Kostüm plus passende Farbpalette.
- Jedes Design hat eine **Farbpalette** (Fell, Linien, Akzent, Text, Warnung). Teile sind an Palettenfarben gebunden.
- **Teile sind frei kombinierbar**: Ein Projekt ist nicht an einen Tacho gebunden. Der Tacho ist nur der Startpunkt;
  jedes Teil jedes Tachos (z. B. die Nitro-Anzeige von Initial D) lässt sich in jedes Projekt holen –
  auch in ein Projekt, das mit Kitty begonnen hat, und in beiden Modi.
- **Einfach**: Theme, Palette, Ecke, Größe. **Erweitert**: jedes Teil einzeln, wie in Figma oder Photoshop.

## 1. Startseite

1. Kopfzeile: Logo, Sprache, „Design öffnen“.
2. **Weiter bearbeiten**: die letzten 3 Designs groß, ein Klick öffnet.
3. **Tachos**: eine Karte je Tacho (Kitty, später Initial D, Time Machine). Laufende Vorschau auf dem Spielbild,
   darunter kleine Theme-Symbole (Original, Pirat, Nerd …). Klick auf ein Symbol = neues Design mit diesem Theme.
   Dazu eine Karte **„Leeres Projekt“**: ohne Tacho starten und alles aus der Teile-Bibliothek zusammenstellen.
4. **Meine Designs**: Raster mit Suche und Sortierung, Theme als Plakette auf der Karte.
   Menü: Öffnen, Umbenennen, Duplizieren, Widget herunterladen, Löschen.
5. **So kommt es ins Spiel**: 3 Schritte mit Bild.

Eine Design-Datei irgendwo auf die Seite ziehen = importieren.

## 2. Einfacher Modus (Standard nach „Neu“)

- Große Vorschau: nur das Set, groß und zentriert auf dem Spielbild.
- **Theme**: Reihe mit Katzen-Symbolen (Original, Pirat, Nerd, Weihnachten, Cool Cat …), ein Klick wechselt.
- **Farben**: fertige Paletten (Original, Neon, Gold, Mono, Rot) und darunter die 4–6 Palettenfarben.
- **Platz und Größe**: 6 Knöpfe für die Ecke, ein Regler für die Größe des ganzen Sets.
- **Anzeigen tauschen**: je Anzeige-Art eine Auswahl, aus welchem Tacho sie kommt, mit kleinem Vorschaubild.
  Beispiel bei Kitty: „Nitro: Kitty · Initial D · Time Machine · aus“. Das neue Teil übernimmt Platz und ungefähre
  Größe des alten (Mitte auf Mitte) und passt sich an die Palette an. Arten: Tempo, Gang, Drehzahl, Nitro, Ladedruck,
  Rundendelta, Platz, Rundenzeit.
- **Extras**: Schalter für Rundendelta, Nitro in Prozent, Ladedruck.
- Großer Knopf **„Ins Spiel bringen“**, daneben „Mehr anpassen → Erweitert“.

### Theme wechseln

- Tauscht nur den Kostüm-Ordner und die Palette. Lage, Größe und eigene Farben der übrigen Teile bleiben.
- Wurde am Kostüm etwas geändert, fragt der Wechsel kurz nach. Rückgängig geht immer.
- Kostüme mischen (Piratenhut + Nerdbrille) geht im Erweiterten Modus über die Teile-Bibliothek.

## 3. Erweiterter Editor – Aufbau

```
┌ Name · Gespeichert ✓ · ↶ ↷ · Zoom 100 % · Ansicht ▾ · Einfach|Erweitert · Ins Spiel ┐
│ Werkzeuge │              Arbeitsfläche               │ Eigenschaften │
│           │                                          │ ───────────── │
│           │                                          │ Ebenen        │
├─ Testfahrt: Szene · ▶ · Drehzahl · Gang · Tempo · Nitro · Turbo · Delta ─┤
```

## 4. Ansichten und Zoom

- **Bildschirm**: das ganze Spielbild, zum Platzieren auf dem Bildschirm.
- **Set**: nur das Tacho-Set, groß und zentriert, zum Feinschieben der Teile zueinander.
- **Einzelteil**: Doppelklick isoliert ein Teil, Esc geht zurück.
- Zoom: Strg+Mausrad, Knöpfe, „Einpassen“, 100 %, 200 %, „Auf Auswahl“. Leertaste+Ziehen verschiebt die Fläche, Minikarte.
- Hintergrund: Spielbild Nacht/Tag, Schachbrett, Farbe, Regler zum Abdunkeln. Bildformate 16:9, 21:9, 32:9, 4:3.
- Einblendbar: wo Minimap und Spiel-HUD liegen.

## 5. Bearbeiten

- **Auswählen**: Klick, Shift+Klick, Rahmen aufziehen; Ordner bewegt sich als Gruppe. Ebene und Teil heben sich gegenseitig hervor.
- **Verändern**: Ziehen, Ecke skaliert, Pfeiltasten (Shift = 10er-Schritte), Duplizieren (Strg+D), Kopieren zwischen Designs, ganzes Set spiegeln.
- **Einrasten**: Bildmitte, Bildrand, Kanten und Mitten anderer Teile mit Abstandsanzeige; Raster mit wählbarer Größe; Lineale mit Hilfslinien; Alt schaltet kurz aus.
- **Anker**: 9-Punkte-Wahl, an welcher Ecke ein Teil hängt, damit es bei 21:9 und 4:3 richtig sitzt.
- **Ebenen**: Ordner per Ziehen, Auge, Schloss, Solo, Umbenennen, Vorschaubild, Suche.

## 6. Eigenschaften je Teil

1. Lage: X/Y (% oder px), Größe, Anker, Deckkraft.
2. Farben: an eine Palettenfarbe gebunden oder frei; Pipette, zuletzt benutzte Farben.
3. Verhalten: wann sichtbar (immer, Rennen, freie Fahrt, Drag, Drift, Polizei) und teilspezifische Optionen.
4. Ohne Auswahl: Name, Theme, Palette, Einheit, Tastenkürzel im Spiel.

## 7. Teile-Bibliothek („+ Teil“) – über alle Tachos hinweg

Die Bibliothek enthält jedes Teil jedes Tachos. Neue Tachos landen automatisch mit allen Teilen darin.

- **Zwei Sortierungen** (Reiter): **nach Tacho** (Kitty, Initial D, Time Machine …) und **nach Art**
  (Tempo, Gang, Drehzahl, Nitro, Ladedruck, Rundenzeit, Platz, Delta, Musik, Polizei, Drift, Dyno, Einblendungen).
  Beispiel: unter „Nitro“ liegen die Kitty-N2O-Bogen, die Initial-D-Flaschen und die Time-Machine-Fluxladung nebeneinander.
- **Suche** und laufende Vorschau je Teil (Drehzahl und Nitro bewegen sich).
- **Hinzufügen**: Klick setzt das Teil in die Bildmitte, oder direkt auf die Fläche ziehen.
- **Pakete**: Teile, die nur zusammen Sinn ergeben, gibt es auch als Paket (Kitty-Skala mit Zeiger,
  Initial-D-Drehzahlmesser mit Nadel). Einzeln holen bleibt möglich.
- **Farben**: Ein fremdes Teil behält erst seine eigenen Farben. Schalter **„An Palette anpassen“** bindet es an die
  Palette des Projekts (Akzent → Akzent, Text → Text usw.).
- **Kostüme**: alle Kostümteile der Themes einzeln (Hut, Brille, Augenklappe, Haarbüschel, Mütze …), am Glas abgeschnitten.
- **Formen und Text**: eigene Beschriftung, Rahmen, Kreis.
- In den Ebenen zeigt eine kleine Plakette, aus welchem Tacho ein Teil stammt.
- **Tauschen** im Erweiterten Modus: Rechtsklick auf ein Teil → „Tauschen gegen …“ zeigt dieselbe Art aus allen
  Tachos; Platz und Größe werden übernommen. Das ist dieselbe Funktion wie „Anzeigen tauschen“ im Einfachen Modus.

## 8. Testfahrt-Leiste

- Szenen: Freie Fahrt, Rundenrennen, Drag, Drift, Polizei, Countdown.
- Abspielen/Anhalten; Regler für Drehzahl, Tempo, Nitro, um einen Zustand festzuhalten.
- Schalter: Turbo, km/h oder mph, „Alle Teile zeigen“.

## 9. Speichern und ins Spiel

- Automatisch speichern mit Anzeige „Gespeichert ✓“; ältere Stände zurückholen.
- Dialog „Ins Spiel bringen“: Name, Tastenkürzel, Dateigröße, Download, die 3 Schritte mit Bildern.
- Prüfhilfe vor dem Download: außerhalb des Bildes, über der Minimap, Text unter 10 px bei 1080p.

## 10. Technik

- Designformat v2: Theme, Palette, Anker; jedes Teil nennt Tacho und Art (`initiald/nitrous`). Alte Designs werden beim
  Öffnen übernommen (Pirate/Nerd Kitty werden zu Kitty mit Theme).
- Teile sind ein Katalog je Tacho mit gleichen Regeln: eigener Rahmen, Farbrollen, Telemetrie-Verhalten.
  Initial D und Time Machine werden dafür aus ihren fertigen Widgets in Teile zerlegt.
- Das heruntergeladene Widget enthält nur die Tachos, deren Teile im Projekt vorkommen (Dateigröße).
- Gleicher Aufbau wie Design Garage: React, Vite, eine Datei beim Bauen.
- Die Zeichen-Laufzeit bleibt eine Datei für Editor und Widget.

## Bau-Reihenfolge

1. Datenformat v2 mit Themes und Palette, neue Startseite
2. Einfacher Modus
3. Editor-Gerüst mit Zoom und den drei Ansichten
4. Bearbeiten: Mehrfachauswahl, Einrasten, Anker, Schloss, Solo
5. Teile-Bibliothek und Testfahrt-Leiste
6. Initial D und Time Machine als Teile-Kataloge
7. Dialog „Ins Spiel bringen“ mit Prüfhilfe

## Offen

- Kitty ist ein Nachbau des EA-Tachos: öffentliches Angebot erst nach Entscheidung des Besitzers.
- Hintergrundbild liegt als `public/bg.webp` vor (erledigt).
