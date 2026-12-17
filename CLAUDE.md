# Widget Garage

Web app (React 19, Vite 8, vite-plugin-singlefile: one HTML file when built): pick a speedometer, change its theme
and colours, swap gauges between speedometers, change every part (place, size, colour, opacity, when it shows, layers
in folders), download it as an overlay widget for nfsu2.xyz. Planned for GitHub Pages; nothing is pushed, deployed or
uploaded until the owner says so. Widget rules: `../nfsu2-xyz/CLAUDE.md`. Stand and history: `HANDOVER.md`, target: `KONZEPT.md`.

## Files

- `src/runtime/core.js`: draws a design and feeds it telemetry. Classic script (no import/export, sets
  `globalThis.WidgetGarageRuntime`): the editor loads it and the widget download puts its text into the widget
  unchanged, so both draw the same. Positions are pixels of a 1920x1080 picture; an element keeps its distance to the
  side it hangs on (anchor) on other aspects. `cleanDesign` lets only known parts, numbers and `#rrggbb` colours through
  and turns version 1 (Kitty only) files into version 2.
- `src/runtime/sets/*.js`: one tacho each (classic scripts, register with `addSet`): kitty, retro, initiald,
  timemachine, classic, minimal, blueprint, phosphor, sketch, cluster, plus 16 game-pack redraws (smoke … pro, see HANDOVER) and the street-car clusters ae86, rsx, a3, tt, escalade
  (group „Serienautos“, order 70–79). Parts are `"<set>/<key>"`, colours bind to palette roles.
- `src/boot.js` + `boot-sets.js`: load core first, then every set (a set loaded before core breaks).
- `src/lib/`: `ops.js` (themes, palettes, swapping kinds, corner/size/mirror of the set, add/duplicate/paste, export
  checks), `tree.js` (layer moves), `widget.js` (widget file: only the sets a design uses), `store.js` (localStorage
  `widget-garage`), `i18n.js` (8 languages, every key in all), `sim.js` (test drive), `ticker.js`, `sources.js` (`?raw`).
- `src/ui/`: `Start`, `Editor` (header, tools, undo/redo, keys), `Canvas` (zoom, pan, views, selection, snapping),
  `Simple`, `Props`, `Layers`, `Library`, `TestBar`, `ExportDialog`, `HudView` (live preview), `Icons` (no emoji).
- `public/bg.webp`, `bg-small.webp`: game picture from the owner (editor background, cards).
- `mockup/`: approved first mockup. `old/`: the v1 files (plain HTML/JS), kept for reference. `screenshots/`: latest
  pictures of start page, simple and advanced editor.

## Kitty

A redraw of the game's cat gauge (custom gauge pack 03) made from scratch in SVG; no game pictures in the project.
It copies EA's design: public release only after the owner decides. Initial D and Time Machine are cut from the
owner's own HUD widgets; Retro, Classic, Minimal, Blueprint, Phosphor and Sketch are original designs.

## Rules for new parts

Nothing blinks or flashes (shift light, nitrous): lit means steadily lit. Text at 100 % at least 10 px (`minText`).
Every new text in all 8 languages (`test/i18n.test.js` fails otherwise). Only what makes sense for NFSU2.

## Commands

`npm test` (runtime, ops, tree, widget, i18n). `npm run dev` (port 8766), `npm run build` → `dist/index.html` + bg pictures.
Dev server: entry `widget-garage` in `.claude/launch.json` (here and in `../.claude/launch.json`).
