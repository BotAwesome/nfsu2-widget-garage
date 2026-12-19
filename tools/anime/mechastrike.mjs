import sakura from "./sakurasamurai.mjs";
export default {
  "id": "mechastrike",
  "name": "Mecha Strike",
  "order": 51,
  "short": "me",
  "de": "Kantiger Anime-Mecha in Rot und Weiß mit grünen Sensoraugen.",
  "en": "Angular red and white anime mecha with green sensor eyes.",
  "palette": {
    "base": "#19232f",
    "dark": "#101621",
    "line": "#f4f3e8",
    "light": "#a2afbb",
    "text": "#ffffff",
    "accent": "#dfb34c",
    "warn": "#cb3541",
    "glow": "#f0d788",
    "nitro": "#50e1a3"
  },
  "metal": "#dfb34c",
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
  "icon": "<g transform=\"translate(-32 -32) scale(.64)\"><path d=\"M20 24 L40 35 L50 15 L60 35 L80 24 L73 65 L50 86 L27 65 Z\" fill=\"var(--line)\" stroke=\"var(--ink)\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M25 39 L44 47 L37 55 Z M75 39 L56 47 L63 55 Z\" fill=\"var(--on)\" /><path d=\"M45 57 L55 57 L60 75 L40 75 Z\" fill=\"var(--red)\" /></g>",
  "barFill": "glow",
  "barFrame": "on"
,
  palettes: Object.fromEntries(Object.entries(sakura.palettes).map(([k,v])=>[k,k==='original'?{}:Object.fromEntries(Object.entries(v).filter(([key])=>key!=='parts'))]))
};
