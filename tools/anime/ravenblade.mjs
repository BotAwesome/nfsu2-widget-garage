import sakura from "./sakurasamurai.mjs";
export default {
  "id": "ravenblade",
  "name": "Raven Blade",
  "order": 55,
  "short": "ra",
  "de": "Silberhaariger Anime-Schwertkämpfer mit rotem Mond und Rabenmotiv.",
  "en": "Silver-haired anime swordsman with a red moon and raven artwork.",
  "palette": {
    "base": "#211923",
    "dark": "#10151f",
    "line": "#e9edf8",
    "light": "#efc1a4",
    "text": "#fff7f9",
    "accent": "#9a2639",
    "warn": "#de374c",
    "glow": "#a7abc4",
    "nitro": "#667e9f"
  },
  "metal": "#9a2639",
  "letter": "text",
  "rawArt": true,
  "artAt": "translate(135 16) scale(1.35)",
  "band": 0.55,
  "face": {
    "ink": [
      "dark"
    ],
    "back": [
      "base"
    ],
    "line": [
      "line"
    ],
    "fill": [
      "light"
    ],
    "text": [
      "text"
    ],
    "ring": [
      "accent"
    ],
    "red": [
      "warn"
    ],
    "glow": [
      "glow"
    ],
    "on": [
      "nitro"
    ]
  },
  "mark": "<path d=\"M-10 -70L0 -58L10 -70\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
  "icon": "<g transform=\"translate(-32 -32) scale(.64)\"><path d=\"M12 63 L26 43 L6 24 L42 36 L51 12 L61 33 L87 24 L74 45 L93 54 L68 57 L49 84 L38 59 Z\" fill=\"var(--ring)\" stroke=\"var(--ink)\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><circle cx=\"59\" cy=\"42\" r=\"2\" fill=\"var(--red)\" /></g>",
  "barFill": "glow",
  "barFrame": "on"
,
  palettes: Object.fromEntries(Object.entries(sakura.palettes).map(([k,v])=>[k,k==='original'?{}:Object.fromEntries(Object.entries(v).filter(([key])=>key!=='parts'))]))
};
