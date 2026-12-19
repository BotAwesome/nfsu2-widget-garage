import sakura from "./sakurasamurai.mjs";
const roles={"back": "base", "outline": "dark", "skin": "light", "hair": "dark", "magenta": "accent", "gold": "nitro", "jacket": "base", "shine": "line", "eyes": "glow"};
const base={"base": "#240b28", "dark": "#11111b", "line": "#fff3cf", "light": "#edb282", "text": "#fff8e4", "accent": "#a62968", "warn": "#ef465a", "glow": "#c5a3e6", "nitro": "#e5bf61"};
export default {
  variants: {trollface: "yugimuto-trollface.svg", shocked: "yugimuto-shocked.svg"},
  "id": "yugimuto",
  "name": "Yugi Muto",
  "order": 61,
  "short": "ym",
  "de": "Yugi Muto aus Yu-Gi-Oh mit dem Millennium-Puzzle.",
  "en": "Yugi Muto fan art with the Millennium Puzzle.",
  "palette": {
    "base": "#240b28",
    "dark": "#11111b",
    "line": "#fff3cf",
    "light": "#edb282",
    "text": "#fff8e4",
    "accent": "#a62968",
    "warn": "#ef465a",
    "glow": "#c5a3e6",
    "nitro": "#e5bf61"
  },
  "metal": "#ab8741",
  "letter": "text",
  "rawArt": true,
  "artAt": "translate(135 16) scale(.3)",
  "band": 0.48,
  "face": {
    "back": [
      null,
      "#240b28"
    ],
    "outline": [
      null,
      "#11111b"
    ],
    "skin": [
      null,
      "#edb282"
    ],
    "hair": [
      null,
      "#12121c"
    ],
    "magenta": [
      null,
      "#a62968"
    ],
    "gold": [
      null,
      "#e5bf61"
    ],
    "jacket": [
      null,
      "#373476"
    ],
    "shine": [
      null,
      "#c3c4db"
    ],
    "eyes": [
      null,
      "#81649e"
    ]
  },
  "mark": "<path d=\"M-10 -70L0 -58L10 -70\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\"/>",
  "icon": "<path d=\"M-25 -18H25L0 28Z\" fill=\"var(--on)\" stroke=\"var(--ink)\" stroke-width=\"2\"/><path d=\"M-15 -4Q0 -17 15 -4Q0 9 -15 -4Z\" fill=\"none\" stroke=\"var(--ink)\" stroke-width=\"2\"/><circle cy=\"-4\" r=\"4\" fill=\"var(--ink)\"/>",
  "barFill": "glow",
  "barFrame": "on"
,
palettes:Object.fromEntries(Object.entries(sakura.palettes).map(([k,v])=>[k,k==='original'?{}:{...Object.fromEntries(Object.entries(v).filter(([a])=>a!=='parts')),parts:Object.fromEntries(Object.entries(roles).map(([key,role])=>['face.'+key,v[role]||base[role]]))}]))
};