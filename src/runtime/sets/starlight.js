// Starlight: custom gauge pack 13 redrawn from scratch in SVG. A chrome ring around a dark disc with a big chrome
// swoosh, sparkling stars instead of numbers and a chrome needle with a jewelled counterweight.
// Drawn in the dial's frame (centre 254,254) and placed like the game's own speedometer (same as Kitty).
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const C = 254;
  const K = 0.4648;
  const ORIGIN = [1520.4 + 240 * K, 773.3 + 70 * K];
  const place = (box) => [+(ORIGIN[0] + box[0] * K).toFixed(1), +(ORIGIN[1] + box[1] * K).toFixed(1)];
  const part = (p) => ({ k: K, at: place(p.box), ...p });

  const A0 = 89.4, A1 = 317.2;
  const scaleOf = (c) => { const tex = [7500, 8500, 9500, 10500].find((t) => t >= c.rpmMax - 1) || 10500; return { tex, top: tex - 500 }; };
  const angle = (rpm, top) => A0 + ((A1 - A0) * Math.max(0, rpm)) / top;
  const NR = 300, N0 = 178, N1 = 290;
  const BX = -114, BY = 386, B0 = 101.8, B1 = 318.3;
  const FONT = 'font-family="Trebuchet MS, Arial, sans-serif" font-style="italic"';

  // A four-pointed sparkle with thin diagonal rays and a round gem in the middle.
  const star = (x, y, s) => {
    const a = s * 0.095, d = s * 0.45, e = s * 0.05;
    return `<g transform="rotate(29 ${x} ${y})"><circle cx="${x}" cy="${y}" r="${s*.6}" fill="url(#st-gem)"/><path d="M${f1(x)} ${f1(y - s)}L${f1(x + a)} ${f1(y - a)}L${f1(x + s)} ${f1(y)}L${f1(x + a)} ${f1(y + a)}L${f1(x)} ${f1(y + s)}L${f1(x - a)} ${f1(y + a)}L${f1(x - s)} ${f1(y)}L${f1(x - a)} ${f1(y - a)}Z
      M${f1(x - d)} ${f1(y - d + e)}L${f1(x + d)} ${f1(y + d + e)}L${f1(x + d)} ${f1(y + d - e)}L${f1(x - d)} ${f1(y - d - e)}Z M${f1(x + d)} ${f1(y - d - e)}L${f1(x - d)} ${f1(y + d - e)}L${f1(x - d)} ${f1(y + d + e)}L${f1(x + d)} ${f1(y - d + e)}Z"/>
      <circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * 0.19)}" fill="#bbaac9" stroke="#fff" stroke-width="2"/></g>`;
  };
  // The silver insert follows the same circular contour as the bezel.
  const swoosh = 'M250 143H431Q460 143 444 117A236 236 0 0 1 340 474L292 372Q288 364 271 369A114 114 0 1 1 250 143Z';

  const DEFS = `
    <radialGradient id="st-gem"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="st-chrome" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.1"/>
      <stop offset="0.5" stop-color="#000" stop-opacity="0.45"/><stop offset="0.62" stop-color="#fff" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.35"/></linearGradient>
    <linearGradient id="st-swoosh" gradientUnits="userSpaceOnUse" x1="109" y1="131" x2="418" y2="346">
      <stop offset="0" stop-color="#000" stop-opacity="0.5"/><stop offset="0.1" stop-color="#000" stop-opacity="0.12"/>
      <stop offset="0.31" stop-color="#fff" stop-opacity="0.96"/><stop offset=".68" stop-color="#000" stop-opacity=".47"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.55"/></linearGradient>
    <radialGradient id="st-face" gradientUnits="userSpaceOnUse" cx="254" cy="254" r="236">
      <stop offset="0.75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></radialGradient>
    <linearGradient id="st-stick" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.9"/><stop offset="0.5" stop-color="#000" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0.5"/></linearGradient>`;

  const parts = {
    rim: part({
      kind: 'deco', box: [3, 3, 502, 502],
      colors: { chrome: ['light', '#d8d8d8'] },
      svg: () => `<circle cx="${C}" cy="${C}" r="251" fill="#111"/><circle cx="${C}" cy="${C}" r="246" fill="var(--chrome)"/>
        <circle cx="${C}" cy="${C}" r="246" fill="url(#st-chrome)"/><circle cx="${C}" cy="${C}" r="237" fill="#111"/>`,
    }),
    face: part({
      kind: 'deco', box: [19, 19, 470, 470],
      colors: { face: ['base', '#262626'], chrome: ['light', '#d8d8d8'] },
      svg: () => `<circle cx="${C}" cy="${C}" r="235" fill="var(--face)"/><circle cx="${C}" cy="${C}" r="235" fill="url(#st-face)"/>
        <path d="${swoosh}" fill="var(--chrome)"/><path d="${swoosh}" fill="url(#st-swoosh)" stroke="#111" stroke-opacity="0.7" stroke-width="5"/>`,
    }),
    scale: part({
      kind: 'rpm', box: [11, 11, 486, 486],
      colors: { ring: ['light', '#ffffff'], red: ['warn', '#ff5a4a'], glow: ['glow', '#ffd23f'] },
      svg: () => `<g data-p="stars" fill="var(--ring)"></g><g data-p="hot" fill="var(--red)"></g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          let s = '', h = '';
          const n = top / 1000;
          for (let k = 0; k <= n; k++) {
            const [x, y] = pt(C, C, 214, angle(k * 1000, top));
            // The stars grow towards the top of the scale.
            const one = star(x, y, [19,36,23,29,25,35,19,32,41,26,32][k]);
            if (k * 1000 >= c.redline - 1) h += one; else s += one;
          }
          p.stars.innerHTML = s;
          p.hot.innerHTML = h;
        }
        // At the shift point the red stars light up and stay lit: no blinking.
        attr(v, 'h', p.hot, 'fill', c.shift ? 'var(--glow)' : 'var(--red)');
        attr(v, 'h', p.hot, 'style', c.shift ? 'filter: drop-shadow(0 0 6px var(--glow))' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [28, 28, 452, 452],
      colors: { needle: ['light', '#e6e6e6'], hub: ['dark', '#151515'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.45))">
        <rect x="${C - 52}" y="${C - 6}" width="295" height="12" rx="5" fill="var(--needle)"/>
        <rect x="${C - 52}" y="${C - 6}" width="295" height="12" rx="5" fill="url(#st-stick)" stroke="#222" stroke-width="1.5"/>
        <circle cx="197" cy="254" r="25" fill="var(--needle)" stroke="var(--hub)" stroke-width="3"/><g fill="#fff">${star(C - 57, C, 55)}</g></g>
        `,
      update(p, c, v) {
        const { top } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `rotate(${f1(clamp(angle(c.rpm, top), A0, angle(top + 500, top)))} ${C} ${C})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 66, 64], minText: 22,
      colors: { text: ['text', '#ffffff'], ink: ['dark', '#151515'] },
      svg: () => `<text data-p="t" x="451" y="240" fill="var(--text)" stroke="var(--ink)" stroke-width="6" paint-order="stroke" ${FONT} font-weight="700" font-size="58" text-anchor="end">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [262, 278, 236, 80], minText: 22,
      colors: { text: ['text', '#ffffff'], ink: ['dark', '#151515'] },
      svg: () => `<text data-p="t" x="380" y="350" fill="var(--text)" stroke="var(--ink)" stroke-width="6" paint-order="stroke" ${FONT} font-weight="700" font-size="77" letter-spacing="2" text-anchor="middle">000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [330, 370, 110, 44], minText: 22,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="385" y="405" fill="var(--text)" stroke="#111" stroke-width="4" paint-order="stroke" ${FONT} font-size="36" text-anchor="middle">MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-72, -72, 530, 345], minText: 22,
      colors: { band: ['nitro', '#9fd8ff'], ring: ['light', '#ffffff'] },
      svg: () => {
        let s = '';
        for (let a = N0 + 8; a < N1; a += 14) { const [x, y] = pt(C, C, NR + 18, a); s += star(x, y, 7); }
        const [tx, ty] = pt(C, C, NR, N1 + 13);
        const [px, py] = pt(C, C, NR - 6, 268);
        return `<path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="#111" stroke-opacity="0.7" stroke-width="24" stroke-linecap="round"/>
          <path data-p="fill" d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--band)" stroke-width="14" stroke-linecap="round" pathLength="1000" stroke-dasharray="0 1000"/>
          <g fill="var(--ring)">${s}</g>
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 13 + 90)})" text-anchor="middle" dominant-baseline="middle" ${FONT} font-weight="700" font-size="30" fill="var(--ring)">N2O</text>
          <text data-p="pct" x="${f1(px)}" y="${f1(py)}" text-anchor="middle" ${FONT} font-weight="700" font-size="22" fill="#fff" stroke="#111" stroke-width="5" paint-order="stroke"></text>`;
      },
      update(p, c, v) {
        attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-184, 320]), box: [-235, 265, 242, 242],
      colors: { chrome: ['light', '#d8d8d8'], face: ['base', '#262626'], ring: ['light', '#ffffff'], needle: ['light', '#e6e6e6'] },
      svg: () => {
        let s = '';
        for (let k = 0; k <= 6; k++) { const [x, y] = pt(BX, BY, 96, B0 + ((B1 - B0) * k) / 6); s += star(x, y, 8 + k * 1.6); }
        return `<circle cx="${BX}" cy="${BY}" r="121" fill="#111"/><circle cx="${BX}" cy="${BY}" r="117" fill="var(--chrome)"/>
          <circle cx="${BX}" cy="${BY}" r="117" fill="url(#st-chrome)"/><circle cx="${BX}" cy="${BY}" r="108" fill="var(--face)"/>
          <g transform="translate(${BX} ${BY}) scale(0.45) translate(-254 -254)"><path d="${swoosh}" fill="var(--chrome)"/><path d="${swoosh}" fill="url(#st-swoosh)"/></g>
          <g fill="var(--ring)">${s}</g>
          <g data-p="n"><rect x="${BX - 8}" y="${BY - 3.5}" width="117" height="7" rx="3" fill="var(--needle)" stroke="#222" stroke-width="1"/><g fill="#fff">${star(BX - 18,BY,18)}</g></g>
          <circle cx="${BX}" cy="${BY}" r="8" fill="#151515" stroke="var(--needle)" stroke-width="3"/>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)} ${BX} ${BY})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#262626', dark: '#151515', line: '#111111', light: '#d8d8d8', text: '#ffffff', accent: '#9fd8ff', warn: '#ff5a4a', glow: '#ffd23f', nitro: '#9fd8ff' };

  R.addSet({
    id: 'starlight',
    name: 'Starlight',
    order: 32,
    defs: DEFS,
    palette,
    themes: {
      original: { palette: {} },
      blue: { palette: { base: '#1f2c4a', light: '#c9d8f2', warn: '#7fb4ff', glow: '#ffffff', nitro: '#7fd0ff', accent: '#7fd0ff' } },
      rose: { palette: { base: '#4a2236', light: '#f0cfdc', warn: '#ff7fb0', glow: '#ffe3f0', nitro: '#ff9ccc', accent: '#ff9ccc' } },
    },
    palettes: {
      original: {},
      gold: { light: '#e2c27a', warn: '#ffb347', glow: '#fff2b0' },
      chrome: { light: '#f0f0f0', base: '#2c2c2c' },
    },
    layout: [
      { folder: 'folder.readout', children: ['gear', 'speed', 'unit'] },
      { folder: 'folder.scale', children: ['pointer', 'scale'] },
      { folder: 'folder.dial', children: ['face', 'rim'] },
      { folder: 'folder.gauges', children: ['boost', 'nitrous'] },
    ],
    parts,
  });
})();

// More colour presets (release 1: five besides the original).
Object.assign(globalThis.WidgetGarageRuntime.SETS["starlight"].palettes, {"ice":{"accent":"#9fe8ff","nitro":"#9fe8ff","glow":"#c8f4ff"},"red":{"accent":"#ff3a2a","nitro":"#ff3a2a","glow":"#ff6a3a"},"neon":{"accent":"#18e0ff","nitro":"#18e0ff","glow":"#ff3df2","warn":"#ff2bd6"}});
