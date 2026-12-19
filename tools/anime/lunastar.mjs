import sakura from "./sakurasamurai.mjs";
export default {
  "id": "lunastar",
  "name": "Luna Star",
  "order": 54,
  "short": "lu",
  "de": "Magische Anime-Heldin mit violettem Haar, Sternen und Mondsichel.",
  "en": "Magical anime heroine with violet hair, stars and a crescent moon.",
  "palette": {
    "base": "#2c193e",
    "dark": "#161023",
    "line": "#f6f1ff",
    "light": "#f7c8ac",
    "text": "#fff5ff",
    "accent": "#db8fc1",
    "warn": "#e64a75",
    "glow": "#9675c5",
    "nitro": "#f3d87e"
  },
  "metal": "#db8fc1",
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
  "icon": "<g transform=\"translate(-32 -32) scale(.64)\"><path d=\"M64 8 A37 37 0 1 0 84 70 A35 35 0 0 1 64 8 Z\" fill=\"var(--ring)\" /><polygon points=\"70.0,23.0 73.2,31.6 82.4,32.0 75.2,37.7 77.6,46.5 70.0,41.5 62.4,46.5 64.8,37.7 57.6,32.0 66.8,31.6\" fill=\"var(--glow)\"/><polygon points=\"89.0,8.0 90.7,12.6 95.7,12.8 91.8,15.9 93.1,20.7 89.0,17.9 84.9,20.7 86.2,15.9 82.3,12.8 87.3,12.6\" fill=\"var(--glow)\"/></g>",
  "barFill": "glow",
  "barFrame": "on"
,
  palettes: Object.fromEntries(Object.entries(sakura.palettes).map(([k,v])=>[k,k==='original'?{}:Object.fromEntries(Object.entries(v).filter(([key])=>key!=='parts'))]))
};
