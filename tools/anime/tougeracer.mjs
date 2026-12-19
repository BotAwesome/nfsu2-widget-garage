import sakura from "./sakurasamurai.mjs";
export default {
  "id": "tougeracer",
  "name": "Touge Racer",
  "order": 56,
  "short": "to",
  "de": "Anime-Straßenrennfahrer vor einem Bergpass mit Haarnadelkurve.",
  "en": "Anime street racer against a mountain pass and hairpin road.",
  "palette": {
    "base": "#1b3440",
    "dark": "#101923",
    "line": "#f2f1e7",
    "light": "#f2bc8e",
    "text": "#ffffff",
    "accent": "#75b2c7",
    "warn": "#b63e40",
    "glow": "#d0e7e4",
    "nitro": "#406d76"
  },
  "metal": "#75b2c7",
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
  "icon": "<g transform=\"translate(-32 -32) scale(.64)\"><path d=\"M14 65 Q9 18 53 14 Q88 15 91 56 L72 79 L27 79 Z\" fill=\"var(--fill)\" stroke=\"var(--ink)\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M20 39 L87 39 L81 57 L27 57 Z\" fill=\"var(--ink)\" /><path d=\"M36 17 L44 17 L35 35 L27 35 Z M43 62 H76 L66 75 H35 Z\" fill=\"var(--red)\" /></g>",
  "barFill": "glow",
  "barFrame": "on"
,
  palettes: Object.fromEntries(Object.entries(sakura.palettes).map(([k,v])=>[k,k==='original'?{}:Object.fromEntries(Object.entries(v).filter(([key])=>key!=='parts'))]))
};
