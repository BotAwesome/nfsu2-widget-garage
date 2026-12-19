import sakura from "./sakurasamurai.mjs";
export default {
  "id": "cyberpulse",
  "name": "Cyber Pulse",
  "order": 50,
  "short": "cy",
  "de": "Türkishaarige Anime-Fahrerin mit Headset und magentafarbenen Leiterbahnen.",
  "en": "Cyan-haired anime driver with a headset and magenta circuitry.",
  "palette": {
    "base": "#10202d",
    "dark": "#10111d",
    "line": "#e8faff",
    "light": "#f5c5a5",
    "text": "#f7fbff",
    "accent": "#2ac3d7",
    "warn": "#f04b65",
    "glow": "#c747ac",
    "nitro": "#83e3f5"
  },
  "metal": "#2ac3d7",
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
  "icon": "<g transform=\"translate(-32 -32) scale(.64)\"><rect x=\"27\" y=\"27\" width=\"46\" height=\"46\" rx=\"5\" fill=\"var(--ink)\" stroke=\"var(--ring)\" stroke-width=\"3\"/><path d=\"M35 15 V27 M35 73 V85 M15 35 H27 M73 35 H85\" fill=\"none\" stroke=\"var(--ring)\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M50 15 V27 M50 73 V85 M15 50 H27 M73 50 H85\" fill=\"none\" stroke=\"var(--ring)\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M65 15 V27 M65 73 V85 M15 65 H27 M73 65 H85\" fill=\"none\" stroke=\"var(--ring)\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M37 37 H63 V63 H37 Z\" fill=\"none\" stroke=\"var(--glow)\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /></g>",
  "barFill": "glow",
  "barFrame": "on"
,
  palettes: Object.fromEntries(Object.entries(sakura.palettes).map(([k,v])=>[k,k==='original'?{}:Object.fromEntries(Object.entries(v).filter(([key])=>key!=='parts'))]))
};
