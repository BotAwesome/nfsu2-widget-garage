<div align="center">

<img src="docs/assets/logo.svg" width="320" alt="Widget Garage logo">

# Widget Garage

**Pick a speedometer for Need for Speed Underground 2, choose its character and colours, download it as an overlay widget for [nfsu2.xyz](https://nfsu2.xyz).**

**Nothing to install, nothing uploaded.** Your designs stay in your browser.

[![Open in the browser](https://img.shields.io/badge/open-in%20the%20browser-ff7a1a)](https://botawesome.github.io/nfsu2-widget-garage/)
[![License: Unlicense](https://img.shields.io/badge/license-Unlicense-1a1c19)](LICENSE)
![One HTML file](https://img.shields.io/badge/offline-one%20HTML%20file-2b2b2b)
![8 languages](https://img.shields.io/badge/languages-8-2b2b2b)

[**Open the tool**](https://botawesome.github.io/nfsu2-widget-garage/) ·
[Into the game](#into-the-game) ·
[Build from source](#build-from-source)

</div>

Sister tools: [Design Garage](https://github.com/BotAwesome/nfsu2-design-garage) (looks and savegames) and
[Dyno Garage](https://github.com/BotAwesome/nfsu2-dyno-garage) (tuning and dyno).

## What it does

- **A live catalog** of speedometers over a night drive: the NFSU 2 gauge packs (redrawn) and anime tachos.
- **Download right away** or **customize** first: character (for example Kitty's costumes) and one of six colour presets,
  or your own colours, corner and size, swap single gauges between tachos.
- **One widget file** (`.html`) with only the tacho you use.

## Into the game

1. Download the widget.
2. In the game: **Mods › Widgets › Add widget** and pick the file.
3. Hide the game's own gauge under **Hide HUD parts**.

## Build from source

| Command | What it does |
|---|---|
| `npm install` | installs React and Vite |
| `npm run dev` | editor on http://localhost:8766 with every tacho |
| `npm test` | runtime, operations, widget file, all 8 languages |
| `npm run build:release` | the published page: NFSU 2 and anime tachos, simple editor only |
| `npm run deploy` | tests, builds the release and publishes it to the `gh-pages` branch | 

## Credits

- The NFSU 2 gauges are redrawn from scratch in SVG; no game files are in this project. Need for Speed is a trademark
  of Electronic Arts. This is a fan project, not made or endorsed by EA.
- **Möbius:** illustration by **LAM**, from [Möbius · HARDCORE TANO\*C](https://www.tano-c.net/release/tcdr-0141/).
- The background picture is a screenshot of the game.
