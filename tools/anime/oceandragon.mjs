import sakura from "./sakurasamurai.mjs";
export default {
  "id": "oceandragon",
  "name": "Ocean Dragon",
  "order": 57,
  "short": "oc",
  "de": "Blauhaariger Anime-Krieger mit Wasserdrache und silberner Skala.",
  "en": "Blue-haired anime warrior with an ocean dragon and silver scale.",
  "palette": {
    "base": "#142e43",
    "dark": "#101729",
    "line": "#eef9ff",
    "light": "#eabf9b",
    "text": "#f3fdff",
    "accent": "#2b82ad",
    "warn": "#b44648",
    "glow": "#7291b5",
    "nitro": "#a4dfec"
  },
  "metal": "#2b82ad",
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
  "icon": "<g transform=\"translate(-32 -32) scale(.64)\"><path d=\"M10 65 Q16 37 39 44 Q59 50 61 34 L49 24 L62 24 L69 10 L74 25 L91 30 L81 38 L92 45 L78 48 Q74 65 51 60 Q29 49 25 72 L14 87 L18 70 Z\" fill=\"var(--ring)\" stroke=\"var(--ink)\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M71 30 L80 33 L73 35 Z\" fill=\"var(--red)\" /><path d=\"M36 47 L32 33 M43 48 L44 37 M18 65 L6 61\" fill=\"none\" stroke=\"var(--on)\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /></g>",
  "barFill": "glow",
  "barFrame": "on"
,
  palettes: Object.fromEntries(Object.entries(sakura.palettes).map(([k,v])=>[k,k==='original'?{}:Object.fromEntries(Object.entries(v).filter(([key])=>key!=='parts'))]))
};
