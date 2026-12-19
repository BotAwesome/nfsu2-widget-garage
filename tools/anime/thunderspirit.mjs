import sakura from "./sakurasamurai.mjs";
export default {
  "id": "thunderspirit",
  "name": "Thunder Spirit",
  "order": 53,
  "short": "th",
  "de": "Anime-Kämpfer mit stacheligem Haar vor goldenen Energieblitzen.",
  "en": "Spiky-haired anime fighter framed by golden lightning.",
  "palette": {
    "base": "#14233a",
    "dark": "#0c1421",
    "line": "#fff0d3",
    "light": "#f2b88e",
    "text": "#fff4dc",
    "accent": "#f9ba34",
    "warn": "#e55527",
    "glow": "#ffd968",
    "nitro": "#89b9cb"
  },
  "metal": "#f9ba34",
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
  "icon": "<g transform=\"translate(-32 -32) scale(.64)\"><path d=\"M54 8 L25 54 L48 54 L39 89 L78 36 L54 36 Z\" fill=\"var(--ring)\" stroke=\"var(--ink)\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /></g>",
  "barFill": "glow",
  "barFrame": "on"
,
  palettes: Object.fromEntries(Object.entries(sakura.palettes).map(([k,v])=>[k,k==='original'?{}:Object.fromEntries(Object.entries(v).filter(([key])=>key!=='parts'))]))
};
