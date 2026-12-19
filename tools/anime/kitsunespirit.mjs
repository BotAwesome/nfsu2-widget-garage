import sakura from "./sakurasamurai.mjs";
export default {
  "id": "kitsunespirit",
  "name": "Kitsune Spirit",
  "order": 52,
  "short": "ki",
  "de": "Weißhaariger Fuchsgeist mit roter Zeichnung und passender Fuchsmaske.",
  "en": "White-haired fox spirit with red markings and a matching fox mask.",
  "palette": {
    "base": "#78282c",
    "dark": "#241b26",
    "line": "#fff4dc",
    "light": "#f5c7aa",
    "text": "#fff5e3",
    "accent": "#d7aa57",
    "warn": "#d84443",
    "glow": "#d8c8cc",
    "nitro": "#f8e4d7"
  },
  "metal": "#d7aa57",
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
  "icon": "<g transform=\"translate(-32 -32) scale(.64)\"><path d=\"M17 29 L19 7 L36 22 Q50 16 64 22 L81 7 L83 29 L73 62 L50 83 L27 62 Z\" fill=\"var(--fill)\" stroke=\"var(--ink)\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M25 25 L25 16 L36 28 M75 25 L75 16 L64 28\" fill=\"var(--red)\" stroke=\"var(--red)\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M27 42 L42 47 L34 51 Z M73 42 L58 47 L66 51 Z\" fill=\"var(--red)\" /><path d=\"M45 62 L55 62 L50 68 Z\" fill=\"var(--ink)\" /><path d=\"M33 59 L39 62 M67 59 L61 62 M50 68 L50 75\" fill=\"var(--ink)\" stroke=\"var(--red)\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /></g>",
  "barFill": "glow",
  "barFrame": "on"
,
  palettes: Object.fromEntries(Object.entries(sakura.palettes).map(([k,v])=>[k,k==='original'?{}:Object.fromEntries(Object.entries(v).filter(([key])=>key!=='parts'))]))
};
