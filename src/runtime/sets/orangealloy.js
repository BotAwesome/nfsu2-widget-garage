// Orange Alloy — original SVG interpretation of the supplied design; no raster assets.
// DE: Gebürstetes Silber mit dunklen Ziffern und orangefarbenen Konturen.
// EN: Brushed silver with dark numerals and orange outlines.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;
  const ID = 'orangealloy', STYLE = 'alloy';
  const palette = {"base": "#aeb7c0", "dark": "#10151a", "line": "#111922", "light": "#f1f4f8", "text": "#ffffff", "accent": "#f47d28", "warn": "#d53635", "glow": "#ffb04b", "nitro": "#41bfd7"};
  const ORIGIN = [1488, 744];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const BLUE = STYLE === 'bluecarbon';
  const ANIME = ['sakura','cyber','mecha','fox','lightning','moon','raven','drift','dragon'].includes(STYLE);
  const CX = 270, CY = 151, RAD = 143;
  const A0 = BLUE ? 140 : 90, SWEEP = BLUE ? 250 : 240;
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-style="italic" font-weight="700"';
  const colors = {
    ink: ['dark', palette.dark], face: ['base', palette.base], line: ['line', palette.line],
    fill: ['light', palette.light], text: ['text', palette.text], ring: ['accent', palette.accent],
    glow: ['glow', palette.glow], red: ['warn', palette.warn], on: ['nitro', palette.nitro],
  };
  const angleOf = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);
  const ART = `<path d="M100 100 L0 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L6 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L12 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L18 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L24 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L30 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L36 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L42 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L48 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L54 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L60 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L66 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L72 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L78 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L84 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L90 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L96 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L102 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L108 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L114 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L120 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L126 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L132 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L138 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L144 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L150 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L156 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L162 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L168 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L174 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L180 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L186 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L192 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L198 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 6" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 12" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 18" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 24" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 30" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 36" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 42" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 48" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 54" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 60" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 66" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 72" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 78" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 84" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 90" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 96" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 102" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 108" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 114" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 120" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 126" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 132" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 138" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 144" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 150" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 156" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 162" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 168" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 174" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 180" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 186" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 192" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L200 198" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L6 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L12 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L18 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L24 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L30 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L36 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L42 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L48 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L54 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L60 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L66 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L72 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L78 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L84 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L90 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L96 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L102 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L108 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L114 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L120 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L126 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L132 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L138 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L144 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L150 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L156 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L162 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L168 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L174 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L180 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L186 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L192 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L198 200" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 0" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 6" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 12" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 18" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 24" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 30" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 36" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 42" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 48" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 54" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 60" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 66" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 72" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 78" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 84" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 90" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 96" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 102" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 108" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 114" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 120" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 126" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 132" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 138" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 144" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 150" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 156" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 162" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 168" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 174" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 180" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 186" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 192" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/><path d="M100 100 L0 198" fill="none" stroke="var(--line)" stroke-width="0.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.13"/>`;
  const ICON = ``;
  // Both outlines meet the same r=135 inner circle. Artwork fills the complete
  // round face; its right-hand cutout belongs to the separate readout panel.
  const ART_FACE = 'M400.9 118 A135 135 0 1 0 385.4 221 H279 L326 118 Z';
  const READOUT_FACE = 'M326 118 H400.9 A135 135 0 0 1 385.4 221 H279 Z';
  const DEFS = `
    <clipPath id="${ID}-face"><circle cx="${CX}" cy="${CY}" r="135"/></clipPath>
    <clipPath id="${ID}-art"><path d="${ART_FACE}"/></clipPath>
    <clipPath id="${ID}-small"><circle cx="0" cy="0" r="51"/></clipPath>
    <pattern id="${ID}-carbon" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
      <rect width="6" height="6" fill="#ffffff" opacity="0.09"/><rect x="6" y="6" width="6" height="6" fill="#ffffff" opacity="0.09"/>
      <path d="M0 7 H6 M6 1 H12" stroke="#000000" stroke-opacity="0.25" stroke-width="2"/>
    </pattern>
    <linearGradient id="${ID}-metal" x2="0.4" y2="1"><stop stop-color="#ffffff" stop-opacity="0.65"/>
      <stop offset="0.4" stop-color="#ffffff" stop-opacity="0.02"/><stop offset="0.6" stop-color="#000000" stop-opacity="0.3"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0.4"/></linearGradient>
    <radialGradient id="${ID}-shade"><stop offset="0.45" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.26"/></radialGradient>`;
  const line = (cx, cy, r1, r2, a, width, col) => {
    const [x,y] = pt(cx,cy,r1,a), [u,w] = pt(cx,cy,r2,a);
    return `<path d="M${f1(x)} ${f1(y)}L${f1(u)} ${f1(w)}" stroke="${col}" stroke-width="${width}"/>`;
  };
  const skin = (cx,cy,r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--ink)"/>
    <circle cx="${cx}" cy="${cy}" r="${r-2}" fill="var(--line)"/>
    <circle cx="${cx}" cy="${cy}" r="${r-2}" fill="url(#${ID}-metal)"/>
    <circle cx="${cx}" cy="${cy}" r="${r-6}" fill="var(--face)"/>
    <circle cx="${cx}" cy="${cy}" r="${r-7}" fill="none" stroke="${BLUE ? 'var(--glow)' : 'var(--ring)'}" stroke-width="1.7"/>`;
  const boostY = BLUE ? 83 : 251, boostR = BLUE ? 57 : 60;
  const small = (cy, nitro = false) => {
    const cx = 65, r = nitro ? 57 : boostR;
    let s = skin(cx,cy,r);
    const art = ICON || ART;
    s += `<g transform="translate(${cx} ${cy})"><g clip-path="url(#${ID}-small)">
      <g transform="translate(-32 -32) scale(${ICON ? '.64' : '.32'})" opacity="${ICON ? '.65' : '.28'}">${art}</g></g></g>`;
    for (let i=0;i<=8;i++) s += line(cx,cy,r-9,r-(i%4===0?18:14),90+i*30, i%4===0?2:1, 'var(--line)');
    if (nitro) s += `<path data-p="fill" fill="none" stroke="var(--on)" stroke-width="5"/>`;
    const labels = nitro ? ['E','N₂O','F'] : ['−30','0','30'];
    for (let i=0;i<3;i++) {
      const [x,y] = pt(cx,cy,r-25,90+i*120);
      s += `<text x="${f1(x)}" y="${f1(y+4)}" text-anchor="middle" fill="var(--line)" font-size="10" ${FONT}>${labels[i]}</text>`;
    }
    return s + `<g data-p="n"><path d="M-8 -1.5 L${r-11} -1 L${r-8} 0 L${r-11} 1 L-8 1.5 Z" fill="${STYLE==='stripe'?'var(--ring)':'var(--line)'}" stroke="var(--ink)" stroke-width="0.6"/></g>
      <circle cx="${cx}" cy="${cy}" r="5" fill="var(--line)"/><circle cx="${cx}" cy="${cy}" r="3" fill="var(--ink)"/>`;
  };
  const WEDGE = 'M279 221 L326 118 H407 Q415 155 400 221 Z';
  const parts = {
    face: part({ kind:'deco', box:[126,7,288,288], colors,
      svg: () => `${skin(CX,CY,RAD)}<g clip-path="url(#${ID}-face)"><g clip-path="${ANIME ? `url(#${ID}-art)` : 'none'}"><g data-art="face" transform="${ANIME ? 'translate(135 16) scale(1.35)' : 'translate(174 48) scale(1.02)'}">${ART}</g></g></g>
        <circle cx="${CX}" cy="${CY}" r="135" fill="url(#${ID}-shade)"/>`,
    }),
    panel: part({ kind:'deco', box: BLUE ? [192,230,211,63] : [277,115,133,110], colors,
      svg: () => BLUE ? `<rect x="196" y="234" width="204" height="54" rx="15" fill="var(--ink)" stroke="var(--glow)" stroke-width="2"/>
        <path d="M353 236 L341 286" stroke="var(--glow)" stroke-width="2"/>`
        : `<path data-frame="readout" d="${ANIME ? READOUT_FACE : WEDGE}" fill="var(--ink)" stroke="var(--line)" stroke-width="1.3"/>
          ${STYLE==='hazard'?'<path d="M334 122 H352 L334 140 H316 Z M364 122 H382 L364 140 H346 Z M394 122 H404 L399 140 H376 Z" fill="var(--ring)" opacity=".8"/>':''}`,
    }),
    scale: part({ kind:'rpm', box:[129,10,282,282], minText:10, colors,
      svg: () => '<path data-p="red" fill="none" stroke="var(--red)" stroke-width="4"/><g data-p="scale"></g>',
      update(p,c,v) {
        const key = `${c.dialMax}|${c.redline}`;
        if (v.cache.scaleKey === key) return;
        v.cache.scaleKey = key;
        const end = angleOf(c, c.dialMax), start = angleOf(c, c.redline);
        attr(v,'red',p.red,'d',start>=end?'':arc(CX,CY,136,start,end));
        let s = '';
        for(let rpm=0;rpm<=c.dialMax;rpm+=250) {
          const major=rpm%1000===0, mid=rpm%500===0, a=angleOf(c,rpm);
          s += line(CX,CY,139,major?126:mid?130:134,a,major?2.8:1, rpm>=c.redline?'var(--red)':'var(--line)');
          if(major) {
            const [x,y]=pt(CX,CY,113,a);
            s += `<text x="${f1(x)}" y="${f1(y+6)}" text-anchor="middle" fill="var(--line)" stroke="var(--face)" stroke-width="2.5" paint-order="stroke" font-size="18" ${FONT}>${rpm/1000}</text>`;
          }
        }
        p.scale.innerHTML = s;
      },
    }),
    needle: part({ kind:'rpm', box:[133,14,274,274], colors,
      svg: () => `<g data-p="n"><path d="M-17 -2 L120 -1.2 L133 0 L120 1.2 L-17 2 Z" fill="${STYLE==='stripe' || BLUE ? 'var(--ring)' : 'var(--line)'}" stroke="var(--ink)" stroke-width="0.65"/></g>
        <circle cx="${CX}" cy="${CY}" r="8" fill="var(--ink)" stroke="var(--line)" stroke-width="1.4"/><circle cx="${CX}" cy="${CY}" r="3" fill="var(--line)"/>`,
      update(p,c,v) { attr(v,'n',p.n,'transform',`translate(${CX} ${CY}) rotate(${f1(angleOf(c,c.rpm))})`); },
    }),
    speed: part({ kind:'speed', box:BLUE?[201,238,145,43]:[317,144,82,43], minText:BLUE?32:30, colors,
      svg: () => `<text data-p="t" x="${BLUE?338:394}" y="${BLUE?272:178}" text-anchor="end" fill="var(--text)" font-size="${BLUE?36:32}" ${FONT}>0</text>`,
      update(p,c,v) { text(v,'t',p.t,String(Math.round(clamp(c.speed,0,999)))); },
    }),
    unit: part({ kind:'speed', box:BLUE?[290,276,53,15]:[341,181,57,15], minText:10, colors,
      svg: () => `<text data-p="t" x="${BLUE?338:393}" y="${BLUE?285:193}" text-anchor="end" fill="var(--text)" font-size="10" ${FONT}>KM/H</text>`,
      update(p,c,v) { text(v,'t',p.t,c.unitText); },
    }),
    gear: part({ kind:'gear', box:BLUE?[352,239,40,43]:[306,192,42,27], minText:BLUE?30:21, colors,
      svg: () => `<text data-p="t" x="${BLUE?373:327}" y="${BLUE?273:215}" text-anchor="middle" fill="var(--text)" font-size="${BLUE?32:24}" ${FONT}>N</text>`,
      update(p,c,v) { text(v,'t',p.t,c.gearText); },
    }),
    boost: part({ kind:'boost', box:[3,boostY-boostR-2,124,boostR*2+4], minText:10, colors,
      svg: () => small(boostY), when:c=>c.turbo,
      update(p,c,v) { attr(v,'n',p.n,'transform',`translate(65 ${boostY}) rotate(${f1(90+240*clamp(c.boost,0,1))})`); },
    }),
    nitrous: part({ kind:'nitrous', box:BLUE?[6,159,118,118]:[301,229,98,27], minText:10, colors,
      svg: () => BLUE ? small(218,true) : `<rect x="302" y="230" width="96" height="25" rx="4" fill="var(--ink)" stroke="var(--ring)" stroke-width=".6"/>
        <text x="305" y="241" fill="var(--text)" font-size="10" ${FONT}>N₂O</text>
        <rect x="332" y="232" width="63" height="8" rx="3" fill="var(--face)" stroke="var(--text)" stroke-width=".7"/>
        <rect data-p="fill" x="333" y="233" width="0" height="6" rx="2" fill="var(--on)"/>
        <text data-p="t" x="393" y="253" text-anchor="end" fill="var(--text)" font-size="10" ${FONT}>0%</text>`,
      when:c=>c.hasNos,
      update(p,c,v) {
        const n=clamp(c.nos,0,1);
        if(BLUE) {
          attr(v,'n',p.n,'transform',`translate(65 218) rotate(${f1(90+240*n)})`);
          attr(v,'fill',p.fill,'d',n===0?'':arc(65,218,49,90,90+240*n));
        } else { attr(v,'fill',p.fill,'width',f1(61*n)); text(v,'t',p.t,`${Math.round(n*100)}%`); }
      },
    }),
    shiftlamp: part({ kind:'shift', box:ANIME?[344,198,55,22]:[280,91,46,22], minText:10, colors,
      svg: () => ANIME ? '<circle cx="349" cy="207" r="3.5" fill="var(--ink)" stroke="var(--text)" stroke-width="1"/><circle data-p="l" cx="349" cy="207" r="3" fill="var(--red)" opacity="0"/><text x="357" y="211" fill="var(--text)" font-size="10" font-family="Arial, sans-serif">SHIFT</text>'
        : '<circle cx="285" cy="100" r="3.5" fill="var(--ink)" stroke="var(--line)" stroke-width="1"/><circle data-p="l" cx="285" cy="100" r="3" fill="var(--red)" opacity="0"/><text x="293" y="104" fill="var(--line)" font-size="10" font-family="Arial, sans-serif">SHIFT</text>',
      update(p,c,v) { attr(v,'l',p.l,'opacity',c.shift?'1':'0'); },
    }),
    lamps: part({ kind:'lamps', box:BLUE?[214,185,75,18]:[322,255,75,18], colors,
      svg: () => {
        const x=BLUE?215:323, y=BLUE?194:264;
        return `<path data-p="l" d="M${x} ${y} L${x+8} ${y-5} V${y+5} Z"/>
          <path data-p="r" d="M${x+68} ${y} L${x+60} ${y-5} V${y+5} Z"/>
          <path data-p="b" d="M${x+28} ${y-5} Q${x+38} ${y-5} ${x+38} ${y} Q${x+38} ${y+5} ${x+28} ${y+5} Z M${x+41} ${y-4} H${x+48} M${x+41} ${y} H${x+48} M${x+41} ${y+4} H${x+48}" stroke-width="1.4"/>`;
      },
      update(p,c,v) { for(const [k,on,col] of [['l',c.sigL,'var(--ring)'],['r',c.sigR,'var(--ring)'],['b',c.beam>=2,'var(--on)']]) {
        attr(v,k,p[k],'fill',col); attr(v,k,p[k],'stroke',col); attr(v,k,p[k],'opacity',on?'1':'0.12');
      } },
    }),
  };
  R.addSet({ id:ID, name:'Orange Alloy', order:43, defs:DEFS, palette,
    themes: { original:{palette:{}}, graphite:{palette:{base:'#1a202a',dark:'#080d15',line:'#eef3fc',text:'#ffffff'}},
      ice:{palette:{base:'#c5e0ec',dark:'#112735',line:'#162d40',text:'#e9fbff',light:'#e5eff2',accent:'#3d9abf',glow:'#69c4e1'}} },
    palettes: { original:{}, midnight:{base:'#141c2b',dark:'#060b15',line:'#e2efff',text:'#f7fcff',accent:'#5cb5df'},
      mono:{base:'#242424',dark:'#080808',line:'#eeeeee',light:'#c9c9c9',text:'#ffffff',accent:'#bbbbbb',warn:'#f0f0f0',glow:'#dedede',nitro:'#999999'} },
    layout: [
      {folder:'folder.readout',children:['unit','gear','speed','lamps','shiftlamp']},
      {folder:'folder.scale',children:['needle','scale']},
      {folder:'folder.gauges',children:['nitrous','boost']},
      {folder:'folder.housing',children:['panel','face']},
    ], parts,
  });
})();
