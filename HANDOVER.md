# Widget Garage – Übergabe (Stand 2026-12-14, nachts)

Lies zuerst diese Datei, dann `KONZEPT.md` (Zielbild) und `CLAUDE.md` (Aufbau, Regeln).
Ein anderer Agent soll hier jederzeit weitermachen können: halte diese Datei aktuell.

## Auftrag des Besitzers (zusammengefasst)

- „mach direkt das projekt fertig und ein design wie das retro inspired wie zb vom knight rider car“
- Erst mal nur Tachos und was dazugehört (Tempo, Einheit, Gang, Drehzahl, Schaltlicht, Nitro, Ladedruck, Rundendelta,
  Blinker/Licht). Keine Minimap-Teile, Rennpanels, Polizei, Dyno, Musik, freie Formen/Texte.
- 2026-12-14 abends: „stelle alles fertig, keine Fragen, kein Upload zu GitHub bis ich es freigebe“ +
  „5 weitere Designs, freie Hand, nicht flashy, dürfen kreativ sein“ + „wenn du fertig bist, Laptop in Standby“.

## Feste Regeln

- Nichts pushen, deployen, hochladen ohne ausdrückliches Wort des Besitzers (auch nicht GitHub Pages).
- Keine Spiel-Modelle/-Texturen ins Projekt. Kitty ist ein SVG-Nachbau (EA-Design): Veröffentlichung entscheidet der Besitzer.
- Keine Blitze/Toasts für häufige Ereignisse (Nitro, Schaltpunkt): Schaltlicht leuchtet ruhig, nichts blinkt.
- Nur was für NFSU2 Sinn ergibt. Keine Vorschau-Seiten bauen, bis der Besitzer es sagt.
- 8 Sprachen (en, de, es, fr, it, pl, pt-BR, ru): jeder neue Text in allen (Test prüft das).
- Antworten an den Besitzer: Deutsch, kurz, nächste Aktion zuerst.

## Stand: fertig

- **9 Tachos** in `src/runtime/sets/`: Kitty (Themes Original/Pirat/Nerd), Retro Scanner (4 LED-Farben),
  Initial D und Time Machine (aus den eigenen HUD-Widgets zerlegt), dazu 5 neue eigene Designs:
  **Classic** (Cremeblatt in Chrom, Nebenuhren für Ladedruck/Nitro; Creme/Schwarz/Grün),
  **Minimal** (feine Linien, große leichte Zahl; Mint/Sand/Rosé), **Blueprint** (technische Zeichnung mit
  Winkelmesser, Linealen, Schriftfeld, Stempel „SHIFT UP“; Blau/Weiß/Graphit), **Phosphor** (alter Bordcomputer,
  Blockbalken, invertierter SHIFT-Block; Grün/Bernstein/Eis), **Sketch** (Filzstift auf Karteikarte, Nitro-Flasche,
  Ladedruck-Thermometer, „shift!“ wird hingeschrieben; Notizbuch/Packpapier/Tafel). Alle ruhig, nichts blinkt.
- **Editor-Operationen** `src/lib/ops.js`: applyTheme (Kostüm folgt der Katze), applyPalette/presetOf, swapKind
  (eigene Größe × Set-Größe, höchstens so groß wie der alte Platz; flache Teile für Ringe kommen über den alten Platz;
  Fremdteile nach vorn), moveSetToCorner, scaleSet, mirror, adaptToPalette, addParts (Pakete), duplicate, copyOut/paste,
  exportChecks (außerhalb, Minimap, Text < 10 px).
- **React-App**: Startseite (Weiter bearbeiten, Tacho-Karten mit laufender Vorschau und Theme-Symbolen, Leeres Projekt,
  Meine Designs mit Suche/Sortierung/Menü, So kommt es ins Spiel, Datei hineinziehen), Einfacher Modus (Theme, Paletten,
  6 Ecken, Größe, Anzeigen tauschen je Art mit Mini-Vorschau, Extras, Ins Spiel), Erweiterter Modus (Werkzeuge,
  Zoom/Pan/Strg+Rad/Leertaste, Ansichten Bildschirm/Set/Einzelteil per Doppelklick, Bildformate 16:9/21:9/32:9/4:3,
  Mehrfachauswahl + Rahmen, Einrasten mit Hilfslinien, Raster, Minimap-/Tacho-Zonen, Anker, Ebenen mit Ordnern,
  Auge/Solo/Schloss/Umbenennen/Suche/Plakette, Eigenschaften, Kontextmenü mit „Tauschen gegen…“, Teile-Bibliothek
  nach Tacho/nach Art mit Paketen und Ziehen auf die Fläche), Testfahrt-Leiste, Dialog „Ins Spiel bringen“ mit Prüfhilfe.
  Rückgängig/Wiederholen (100 Schritte), automatisches Speichern, Kopieren zwischen Designs (Strg+C/V).
- Widget-Download enthält nur die benutzten Sets (geprüft: Kitty + ID-Nitro + TM-Drehzahl = 68 KB) und lief headless
  mit einer Stub-API für `window.nfsu2Widget`.
- Tests: 20 grün (`npm test`). Build: `dist/index.html` 602 KB + `bg.webp`, `bg-small.webp`.
- Screenshots: `screenshots/1-startseite.png`, `1b-startseite-tachos.png`, `2-einfach.png`, `3-erweitert.png`.
- Alte v1-Dateien liegen in `old/`. `launch.json`: Eintrag `widget-garage` (Vite, Port 8766) in `../.claude/` und
  `.claude/`; dazu `widget-garage-check` (Port 8767) in `.claude/launch.json` zum Prüfen.

## Offen / nicht gebaut

- Port 8766 war beim Prüfen von einem Server aus einer anderen Sitzung belegt (vermutlich alter `python -m http.server`
  für die v1). Der muss beendet werden, dann startet `widget-garage` normal.
- Aus `KONZEPT.md` noch nicht gebaut: Minikarte der Fläche, Lineale mit ziehbaren Hilfslinien, Pipette und zuletzt
  benutzte Farben, ältere Stände zurückholen (Versionen), Hintergrund Tag/Farbe/Abdunkeln, Bilder in den 3 Schritten
  (jetzt Linien-Symbole), 9-Punkte-Anker (Laufzeit kennt nur links/mitte/rechts/auto). Szenen Drift/Polizei/Countdown
  und Formen/Text sind vom Besitzer zurückgestellt.
- Kitty-Kostüme sind nur für Kitty sinnvoll (am Glas abgeschnitten); in anderen Tachos sitzen sie frei.
- Veröffentlichung (GitHub Pages) erst nach Wort des Besitzers; Kitty-Freigabe offen.

## Kurzbefehle

- Tests: `npm test`. Bau: `npm run build`. Entwicklung: `npm run dev` (8766).
- Headless-Bild eines Sets: Skript `render.mjs` im Scratchpad der Sitzung (kann verschwinden): baut eine Seite mit
  core + allen Sets und `bg.webp`, Chrome `--headless --allow-file-access-from-files --screenshot`.
  Seite braucht `<meta charset="utf-8">`, sonst erscheinen „−“ und „Δ“ falsch.
- Screenshots der App: Chrome mit `--remote-debugging-port`, dann über das DevTools-Protokoll localStorage setzen,
  `#/` und `#/edit/<id>` öffnen, `Page.captureScreenshot` (Skript `shots.mjs` im Scratchpad).

## 2026-12-14: Cluster

Neuer Tacho `cluster` (src/runtime/sets/cluster.js): drei Felder im 80er-Stil, links Tempo-Zeiger + LCD, Mitte Gang-LCD, Schaltbalken, Nitro-Punkte, Lampen, rechts Drehzahl mit Ladedruck-Bogen. Themes original/amber/white, Farben original/green/blue. Eigene Zeichnung, keine Marken. Start-Datei: start-server.bat.

## 2026-12-14: Spiel-Tachos

16 Nachbauten der Spiel-Tachopakete (HUD_CustomTextures_00..16, Kitty = 03) als eigene SVG-Sets, Order 20-35: smoke 00, flames 01, tribal 02, wedge 04, outline 05, bronze 06, propeller 07, arc 08, carbon 09, sparkle 10, haze 11, ring 12, starlight 13, ember 14, oem 15, pro 16. Gleicher Rahmen wie Kitty (C 254, K 0.4648). Rote Zone und Nitro-Bogen sind ergänzt (gibt es in den Paketen nicht). Logos weggelassen. Wie Kitty: EA-Design, Veröffentlichung erst nach Entscheidung des Besitzers. Vorlagen (Spieltexturen) nur im Scratchpad, nie im Projekt. Speichern nur noch per Knopf/Strg+S, Warnung beim Verlassen. Gruppen-Skalieren am Gruppenrahmen. CHATGPT-AUFGABE.md: Anleitung für fremde Sets.

## 2026-12-14: 20 Sets aus Paket v3

Aus nfsu2-xyz/TACHOS/WidgetGarage_Sets_20_v3.zip (identisch mit dem entpackten Ordner) nur sets/*.js nach src/runtime/sets kopiert (Order 40-59): graphitecarbon, cyancircuit, redceramic, orangealloy, violetwing, ivorybrass, hazardsteel, checkersport, icefacet, 9 Anime (sakurasamurai, cyberpulse, mechastrike, kitsunespirit, thunderspirit, lunastar, ravenblade, tougeracer, oceandragon), bluecarbon, crtgreen. set.desc in 8 Sprachen (de/en aus descriptions.json). Globs unverändert. Anime-Sets je 0,6-1,6 MB: Build jetzt ~21,7 MB, Widget mit Anime-Set 0,65-1,6 MB.

## 2026-12-15: Möbius

Set `prismglitch` (Anzeigename „Möbius“, Order 60) aus nfsu2-xyz/TACHOS/PrismGlitch. Porträt nach dem Cover von „Möbius“ (USAO & Camellia, HARDCORE TANO*C, TCDR-0141), Illustration LAM. Sets können `credit: {name, work, role, url}` tragen: erscheint auf der Startseite, im Editor (Design-Eigenschaften) und im Widget (Manifest-Beschreibung + HTML-Kommentar).

## Startseite „Night Drive“ (2026-12-15)

- `src/ui/Start.jsx` ist jetzt das Mockup 6 (Night Drive) als echte Seite, Styles in `src/ui/start.css` (alles unter `.nd`, damit der Editor unberührt bleibt). Altes Start.jsx: im Scratchpad gesichert, nicht im Projekt.
- Bühne mit Live-Tacho über `bg.webp`, Themes, **Herunterladen** (Widget direkt, ohne Editor), **Anpassen** (Editor), Herz (Favoriten), Pfeile/Zähler, Pause, Großansicht.
- Beim Scrollen schrumpft die Bühne fließend auf 50 % und bleibt oben; die Kategorie-Leiste (Alle, Aus dem Spiel, Tuning, Anime, Eigene Designs, Leeres Projekt) gehört dazu.
- Reiter Tacho-Katalog / Deine Projekte (Menü: öffnen, umbenennen, duplizieren, Widget, löschen) / Favoriten. Favoriten: `store.favorites`, `api.setFavorites`.
- `Credit` und `ThemeSymbol` liegen jetzt in `src/ui/Shared.jsx`.
- Neue Texte in allen 8 Sprachen (nav.catalog, nav.favorites, filter.tuning/anime, start.live … start.noMatch).

## Release 1 (2026-12-15)

- `npm run build:release` (`--mode release`): nur NFSU 2 (Kitty + 16 Packs) und Anime (9 + Möbius), Standard Möbius, nur einfacher Editor (`src/lib/release.js`, Aliase in `vite.config.js`).
- Neuer einfacher Editor `src/ui/SimpleView.jsx` + `simple.css`: Charakter, Farbe (6 Presets), Größe, Herunterladen.
- Je NFSU-2-Tacho 5 Farb-Presets neben Original (am Ende der Set-Dateien angehängt). Kategorie „NFSU 2“.
- Neue Tachos vom Start ohne „Beste Runde“ (`fresh()` in Start.jsx).
- Logo `src/ui/Logo.jsx` wie Design/Dyno Garage (Kachel-Stapel). README, LICENSE (Unlicense), `tools/deploy.mjs` → gh-pages.
- Veröffentlicht 2026-12-15: https://github.com/BotAwesome/nfsu2-widget-garage, Seite https://botawesome.github.io/nfsu2-widget-garage/ (gh-pages, `npm run deploy`).

## Neuer Editor-Entwurf, Schriften und Drehen (2026-12-15)
- Entwurf `mockup/editor2/index.html` (gitignored), zum Feedback auf https://botaweso.me/widget-garage-editor/ (noindex).
  Schritte Colour, Character, Font, Layout, Size; Handy-Layout; Teile und Gesichtsteile verschieben, skalieren, drehen.
- Runtime: ein Teil kann `font: { f, s }` (Schrift, Größe 40–250 %) und `r` (Drehung −180…180°) haben.
  `f` ist eine Id aus `design.fonts` (Schriftdatei als data-URL, max. 3 MB) oder `s:<Name>` (auf dem PC installiert).
  `cleanDesign` behält nur benutzte, gültige Schriftdateien; der Widget-Download trägt sie mit.
- Eingebaute Schriften `src/lib/fonts.js`: LCD (DSEG14), Factory (Barlow Condensed), Sport (Racing Sans One),
  nur die Zeichen eines Tachos, zusammen ~16 KB. Lizenzen (OFL) in `src/lib/fonts/`. Eigene Dateien werden nicht beschnitten.
- Gesichtsteile (Augen, Brauen) verschieben gibt es nur im Entwurf, noch nicht im Widget.
- Kitty-Schaltlicht `kitty/shift` (nur Drag): Pfotenspur oben mittig, sechs ganze Boost-Pfoten, Oberkante bei 20 %
  der Höhe (y 216). Ab 60 % des Schaltpunkts werden sie nacheinander weiß, am Schaltpunkt glüht die Spur ruhig rot.
  In Bildpixeln gezeichnet (`k: 1`); im Entwurf wächst sie beim Größe-Regler von ihrer oberen Mitte aus.
  Andere Ideen: `mockup/shift/index.html` (gitignored). Schaltpunkt = 96 % Rotbereich (`shiftPct`); das Spiel hat
  eigene Felder OptimalRPM/PerfectShift/MissedShift, die Schwelle steckt in FEng-Skripten (nicht gefunden).

## Serienauto-Tachos (2026-12-17)
- Fünf Sets nach echten Kombiinstrumenten, neu in SVG gezeichnet: `ae86` (Corolla GT AE86), `rsx` (Acura RSX
  Type-S 2003), `a3` (Audi A3 8P), `tt` (Audi TT 8N), `escalade` (Cadillac Escalade 2003–06). Gruppe „Serienautos“
  im Katalog (order 70–79, `filter.cars`). Nicht in Release 1 (`boot-sets.release.js` unverändert).
- Regel des Besitzers: einer nach dem anderen fertig; nicht 1:1, sondern so, dass es im Spiel funktioniert und gut
  aussieht. Teile ohne Spielwert fallen weg (Escalade: Volt, Kühlwasser, Getriebe, P), nichts darf gequetscht wirken.
- Fürs Spiel: kleine Uhren → Ladedruck und Nitro; jedes Set zeigt Gang und Tempo digital (AE86 Zähl-Trommeln,
  RSX/A3/TT rote LED/LCD, Escalade cyan Leiste `N 1 … Gänge` ohne P und R + Tempo). Schaltpunkt glüht ruhig (AE86 PWR-Lampe).
- Einheit: Einstellung „Wie im Spiel“ nimmt `car.units` des Spiels, die Skalen bauen sich beim Wechsel neu.
  Tacho-Ende nach Auto: `R.h.dialSpeed(c, mphEnden, kmhEnden)` wählt das erste Ende ≥ 1,04 × `topSpeed` aus
  `car-info` (Kontext neu: `c.topSpeed`, `c.speedRaw` für ruhige Nadeln, `c.gears`). Ohne `car-info` gilt das erste Ende.
- Prüfung: `mockup/cars/flat.html?set=…&origin=x,y&k=…&units=…&speed=km/h&rpm=…&top=km/h&bg=1` zeichnet ein Set groß
  (headless Chrome). `node tools/test-widget.mjs ae86 rsx a3 tt escalade` baut eine Testdatei mit allen fünf.
- Vergleich Original ↔ Ingame: `mockup/cars/vergleich.html` (läuft auch per Doppelklick), Schieber je Auto und für alle,
  Einheit und „in Fahrt“ umschaltbar. Fotos in `mockup/cars/img/`, Passpunkte in `mockup/cars/cars.js` (gitignored).
- Messwerkzeug für beliebige Bilder: `tools/messen.html` (Bild einfügen, entzerren, Uhren mit 3 Klicks messen, Werte
  fürs Set kopieren, Set darüberlegen).

## Möbius voll anpassbar, Startseite des Entwurfs (2026-12-17)
- `prismglitch.js`: Porträt-Farben sind Schlüssel des Teils `face`: back, hair (base), skin (light), shine (line),
  outline (dark), sechs Strähnen cyan (glow), violet, magenta (accent), pink (warn), orange, yellow (nitro), dazu band, groove.
  Jede Strähnenfarbe hängt per `oklch(from var(--key) …)` an ihrem Schlüssel (gleiche Helligkeits-, Sättigungs- und
  Farbtonschritte wie in der Zeichnung; Klassen `pg0…` im `<style>` der defs). Ohne relative Farben gilt die Schlüsselfarbe.
- Neues Teil `rim` (Rahmen, Metall jetzt einfärbbar: Farbe + Glanzverlauf `prismglitch-sheen`), `migrateParts` legt es
  bei alten Entwürfen unter das Porträt. Jedes Teil nennt nur seine eigenen Farben. Neue Teile `delta` (Beste Runde)
  und `shift` (Drag-Schaltlicht: sieben Sterne oben mittig, ruhig rot am Schaltpunkt).
- 8 Presets (original, midnight, ice, rose, sunset, toxic, gold, mono) inkl. `parts` für violet/orange/back/metal;
  Themes Ice/Rose sind jetzt Presets. `el.face` heißt jetzt „Kopf“ (Kitty und Möbius).
- Entwurf `mockup/editor2/`: `index.html` = Startseite „Pick a gauge“ (Kitty, Möbius), `editor.html?set=kitty|prismglitch`
  = Editor (Einstellungen je Tacho in `CFGS`; Schritt Character nur bei mehreren Themes). Schritt Size: ein Regler je
  eingeschaltetem Widget plus „All widgets“. Build: `npx vite build --config mockup/vite.editor2.mjs`, auf dem Server
  liegen index.html, editor.html, shift/ und assets/ flach (Pfade `../../assets/` → `./assets/`).

## Heads-up-Displays (2026-12-18)
- Neue Kategorie „Heads-up-Display“ (`filter.hud`, order 80–89 in `Start.jsx`). Erstes Set `hudflux` („Flux HUD“), nach
  einem Bild eines E-Auto-HUD neu gezeichnet (Bildpixel 2000 × 667, k 0.36, unten mittig). Tempo groß und dreistellig
  (führende Nullen grau), links Drehzahl (Halbmond + Zahl in Tausend, rot ab Rotbereich, am Schaltpunkt ganz rot),
  rechts Nitro, unter dem Bogen der Gang (N, R, 1ST …), grüne Pfeile = Blinker. Ziffern als eigene Formen (`G` in der
  Datei), also auf jedem PC gleich; die Schrift-Wahl des Editors wirkt nur auf Gang und Einheit. 6 Presets.
  Nicht in Release 1.
- Flux HUD hat `delta` (Beste Runde über dem Tempo, grün schneller / rot langsamer, Ziffern als Formen, Zeichen `+ - .`)
  und `shift` (nur Drag, oben mittig bei 20 % Höhe: 2 × 7 schräge Segmente füllen sich von außen nach innen
  cyan → orange → rot, am Schaltpunkt alles und „SHIFT“ ruhig rot).
- Drag-Schaltlichter wie im Spiel (NFSU2 färbt den Drehzahlmesser: grün Perfect Shift, blau Good Shift, rot Over Rev,
  weiß Short Shift): `R.h.shiftZone(c)` nach Drehzahl / rote Linie: unter 90 % füllt sich das Licht (ohne Rot),
  90–97 % alles blau, 97–103 % grün, darüber rot. Farben `good`, `perfect`, `over` (`R.h.ZONE_COLORS`) ohne Rolle:
  kein Preset ändert sie, per Hand einstellbar. Flux HUD schreibt GOOD / PERFECT / OVER REV unter die Leiste.
  Die Grenzen sind übernommen aus nfsu2-xyz/hud-stile (die Schwelle des Spiels selbst ist nicht gefunden).
- Jeder Tacho hat genau 8 Presets, das letzte etwas verrückter (Candy).
- Drag-Balken statt Lampen (Wunsch des Besitzers: Lampen lassen den Punkt nicht genau einschätzen): `R.h.dragBar` in
  core zeichnet einen langen Balken, der stufenlos mit der Drehzahl füllt und nur den Bereich um den Schaltpunkt
  zeigt (70 % der Good-Grenze bis 5 % über Over Rev). Good/Perfect/Over-Rev-Fenster sind immer schwach eingefärbt,
  mit Strichen an den Grenzen; im Fenster nehmen Füllung, Marke und Glühen die Bewertungsfarbe an. Zwei Plätze, je
  ein Teil: `shift` oben quer (DRAG_TOP: x 360, y 186, 1200 lang), `shiftleft` am linken Rand hoch (DRAG_LEFT: x 34,
  unten 880, 680 lang). Kitty: Fell/Umriss mit Pfote an der Marke; Möbius: schräger Neonbalken mit Stern; Flux HUD:
  flacher Balken, oben mit GOOD/PERFECT/OVER REV. Grenzen sind Design-Settings `shiftGood/shiftPerfect/shiftOver`
  (Standard 90/97/103), `R.h.zonesOf`.
- HUDs aus den SVGs des Besitzers: `tools/hud-import.mjs "<Ordner HUD-Sets>"` liest pro Set `HUD-*.svg` und `Drag-*.svg`
  (Benennung nach `chatgpt-vorlagen/SVG-BENENNUNG.md`) und schreibt `src/runtime/sets/hud<name>.js` (nur Daten). Der
  Core baut daraus die Teile (`R.h.hud.build`): Ziffern werden über den Zeichensatz erkannt (Glyphe + Lage) und zur
  Laufzeit getauscht, Leisten leuchten nach Drehzahl/Nitro (ab roter Linie rot), Blinker, Hochschalt-Pfeile, KM/H↔MPH,
  Beste Runde im selben Zeichensatz, Drag-Balken waagerecht und senkrecht (Fenster in fester Länge wie gezeichnet,
  Füllung = Kopie der Spur, abgeschnitten an der Marke). Farbschlüssel = Klassennamen der SVGs, 8 Presets gemeinsam.
  Sets: Apex V2, Clean, Drag V2, Halo, Orbit, Prism, Pulse, Ribbon, Vector, Wing (order ab 81, alphabetisch). Das
  Werkzeug listet, was nicht passt; gelieferte SVGs korrigiere ich selbst (Blinker, Prism-Drehzahl, Clean-%), der
  Prompt KORREKTUR-PROMPT.md enthält nur Regeln für künftige Sets. Eine gezeichnete Beste Runde (delta-0…4) wird übernommen.
- Einstellungen im Spiel (F9 > Settings > Widgets), für alle Tachos aus `src/lib/widget.js` (`widgetSettings`):
  Allgemein (Einheit, Größe), Farben (Farbvorlage „Wie gestaltet“ + die 8 Presets, Schalter „Eigene Farben“ +
  ein Farbwähler je genutzter Rolle), Drag-Rennen (Farben Good/Perfect/Over Rev, Grenzen in %, Piepton im
  Perfect-Fenster), Anzeigen (Beste Runde, Drag-Balken oben/links, Ladedruck, Nitro, Blinker – nur was das Design hat).
  Texte in der Sprache des Nutzers (`labelsOf`). Hotkeys: Alt+K ein/aus, Alt+Shift+K nächste Farbvorlage (gemerkt
  per `storage`, fällt weg, wenn die Vorlage im Menü geändert wird). Fähigkeiten `beep`, `storage`. „Bei F10
  sichtbar“ ist ein Haken im Download-Dialog (`settings.showHidden` → `showWhenHudHidden`). HUDs wachsen um die Mitte
  unten statt um die Ecke rechts unten.
