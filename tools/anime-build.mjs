// Builds an anime tacho: its portrait (tools/anime/<id>.svg, every path with the class of its colour) and its
// settings (tools/anime/<id>.mjs) go into the Möbius frame (tools/anime/frame.js.txt).
// usage: node tools/anime-build.mjs [ids...]   → src/runtime/sets/<id>.js
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const DIR = new URL('./anime/', import.meta.url);
const frame = readFileSync(new URL('frame.js.txt', DIR), 'utf8');
const n3 = (x) => String(+x.toFixed(3));

// #rrggbb -> [lightness, chroma, hue]
function oklch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180) / Math.PI];
}
// The shade `hex` as a step from its key colour: darker and lighter ones keep their share of the way to black or
// white, so a key of any colour gets its shades and never runs out of range.
function step(key, from, hex) {
  const [l0, c0, h0] = oklch(from), [l, c, h] = oklch(hex);
  const L = l <= l0 ? `calc(l * ${n3(l / l0)})` : `calc(1 - (1 - l) * ${n3((1 - l) / (1 - l0))})`;
  const K = c <= c0 ? `calc(c * ${n3(c / c0)})` : `min(calc(c * ${n3(c / c0)}), calc(c + ${n3(c - c0)}))`;
  let d = ((h - h0 + 540) % 360) - 180; if (c < 0.02 || c0 < 0.02) d = 0;
  return `oklch(from var(--${key}) ${L} ${K} calc(h ${d < 0 ? '-' : '+'} ${n3(Math.abs(d))}))`;
}

const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(DIR).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4));
for (const id of ids) {
  const S = (await import(new URL(`${id}.mjs`, DIR))).default, p = S.palette;
  const face = Object.fromEntries(Object.entries(S.face).map(([k, [role, col]]) => [k, [role, col || p[role]]]));
  const rules = new Map();
  const art = S.rawArt ? [readFileSync(new URL(`${id}.svg`, DIR), 'utf8').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')] : [...readFileSync(new URL(`${id}.svg`, DIR), 'utf8').matchAll(/<path class="(\w+)" fill="(#\w{6})" d="([^"]*)"\/>/g)].map(([, key, hex, d]) => {
    if (!face[key]) throw Error(`${id}: the portrait uses the unknown colour ${key}`);
    if (hex === face[key][1]) return `<path d="${d}" fill="var(--${key})"/>`;
    const k = `${key}|${hex}`;
    if (!rules.has(k)) rules.set(k, [`${S.short}${rules.size}`, step(key, face[key][1], hex)]);
    return `<path class="${rules.get(k)[0]}" d="${d}" fill="var(--${key})"/>`;
  });
  const C = { ink: ['dark'], dial: ['base'], metal: [null, S.metal], line: ['line'], fill: ['light'], text: ['text'], ring: ['accent'], red: ['warn'], glow: ['glow'], on: ['nitro'] };
  for (const k of Object.keys(C)) C[k][1] ??= p[C[k][0]];
  const css = [...rules.values()].map(([c, r]) => `.${c}{fill:${r}}`).join('');
  const put = { COLORS: C, FACE: { ...face, band: ['dark', p.dark], groove: ['line', p.line] }, LETTER: [S.letter, p[S.letter]], NAME: S.name, ORDER: S.order, BAND: S.band ?? 0.63, PALETTES: S.palettes };
  let body = frame.replace(/__(BARFRAME|BARFILL|ART_AT)__/g, (_, k) => ({ BARFRAME: S.barFrame, BARFILL: S.barFill, ART_AT: S.artAt })[k]).replace(/__([A-Z]+)__/g, (_, k) => (k === 'BAND' ? put[k] : JSON.stringify(put[k])));
  if (S.rawArt) body = body.replace('box:[319,129,81,44]', 'box:[319,123,81,55]').replace('box:[302,188,39,29]', 'box:[302,183,39,38]');
  if (S.variants) {
    const variants = Object.entries(S.variants).map(([theme, file]) => {
      const svg = readFileSync(new URL(file, DIR), 'utf8').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
      return `<g data-character="${theme}" style="display:none">${svg}</g>`;
    });
    art.splice(0, art.length, `<g data-character="original">${art.join('\n')}</g>`, ...variants);
    body = body.replace('themes:{original:{palette:{}}}', 'themes:' + JSON.stringify(Object.fromEntries(['original', ...Object.keys(S.variants)].map(theme => [theme, {palette:{}}]))));
    body = body.replace('  R.addSet(', `  parts.face.update=(p,c,v)=>{
    if(v.cache.character===c.theme)return;
    v.cache.character=c.theme;
    for(const g of v.svg.querySelectorAll('[data-character]'))g.style.display=g.dataset.character===c.theme?'':'none';
  };
  R.addSet(`);
  }
  writeFileSync(new URL(`../src/runtime/sets/${id}.js`, import.meta.url), `// ${S.name} | Widget Garage. Written by tools/anime-build.mjs: change tools/anime/${id}.mjs, ${id}.svg or frame.js.txt.
// DE: ${S.de}
// EN: ${S.en}
(function(){
  'use strict';
  const R=globalThis.WidgetGarageRuntime;
  const {clamp,f1,pt,arc,attr,text}=R.h;
  const ID='${id}', ORIGIN=[1488,744], X=270,Y=151;
  const palette=${JSON.stringify(p)};
  const FONT='font-family="Arial, Helvetica, sans-serif" font-weight="900" font-style="italic"';
  const MARK=\`${S.mark}\`;
  const ICON=\`${S.icon}\`;
  const ART=\`${art.join('\n')}\`;
  // each shade follows its portrait colour (browsers without relative colours show the colour itself)
  const STYLES=\`<style>@supports (color: oklch(from red l c h)){${css}}</style>\`;
${body}`);
  console.log(id, art.length, 'paths', rules.size, 'shades');
}
