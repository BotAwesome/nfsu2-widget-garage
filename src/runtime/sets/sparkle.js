// Sparkle: a redraw of the game's custom gauge pack 10 made from scratch in SVG. A dark disc in a gold ring with a
// polished gold C, glittering stars as the scale and a bronze needle with a gem on the pivot.
// Drawn in the dial's frame (centre 254,254) and placed like the game's own speedometer (see kitty.js).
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
  const BC = [-114, 386], B0 = 101.8, B1 = 318.3;
  const N0 = 178, N1 = 290, NR = 296;
  const scaleOf = (c) => { const tex = [7500, 8500, 9500, 10500].find((t) => t >= c.rpmMax - 1) || 10500; return { tex, top: tex - 500 }; };
  const angle = (rpm, top) => A0 + ((A1 - A0) * Math.max(0, rpm)) / top;
  const FONT = 'font-family="Georgia, \'Times New Roman\', serif" font-style="italic" font-weight="700"';
  const OUTLINE = 'stroke="#1c1200" stroke-width="7" paint-order="stroke" stroke-linejoin="round"';

  const DEFS = `
    <linearGradient id="sp-gold" x1="0" y1="0" x2=".83" y2=".59">
      <stop offset="0" stop-color="#fff" stop-opacity="0.45"/><stop offset="0.3" stop-color="#fff" stop-opacity="0"/><stop offset=".36" stop-color="#fff" stop-opacity=".76"/>
      <stop offset=".5" stop-color="#000" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></linearGradient>
    <linearGradient id="sp-shade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></linearGradient>
    <radialGradient id="sp-glow"><stop offset="0" stop-color="#fff" stop-opacity="0.9"/><stop offset="0.3" stop-color="#fff" stop-opacity="0.4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="sp-bronze" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0.45"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.4"/></linearGradient>`;

  // A glittering star: soft glow, a four-point burst, a smaller burst turned by 45° and a pale pink heart.
  const star = (x, y, s, col) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})" fill="${col}">
    <circle r="42" fill="url(#sp-glow)"/><circle r="21" fill="url(#sp-glow)"/>
    <path d="M0 -49 L6 -6 L49 0 L6 6 L0 49 L-6 6 L-49 0 L-6 -6 Z" opacity="0.57" transform="rotate(20)" style="filter:blur(3px)"/><path d="M0 -14 L1.5 -1.5 L14 0 L1.5 1.5 L0 14 L-1.5 1.5 L-14 0 L-1.5 -1.5 Z" transform="rotate(45)" opacity="0.7"/>
    <circle r="11" fill="#fff"/><circle r="7" fill="#e1cce8" style="filter:blur(2px)"/></g>`;
  // The gold insert joins the outside bezel on the right, with a rolled lip.
  const disc = (cx,cy,r) => `<g transform="translate(${cx} ${cy}) scale(${r/250})">
    <circle r="246" fill="var(--face)" stroke="#08080a" stroke-width="8"/>
    <circle r="239" fill="none" stroke="var(--rim)" stroke-width="11"/>
    <circle r="239" fill="none" stroke="url(#sp-shade)" stroke-width="11"/>
    <path d="M-10 -105H181Q207 -105 197 -130A237 237 0 0 1 67 227Q85 220 70 197L39 132Q34 119 15 122A115 115 0 1 1 -10 -105Z" fill="var(--fill)"/>
    <path d="M-10 -105H181Q207 -105 197 -130A237 237 0 0 1 67 227Q85 220 70 197L39 132Q34 119 15 122A115 115 0 1 1 -10 -105Z" fill="url(#sp-gold)"/>
    <path d="M-116 -32Q-86 -105 -10 -105H181Q207 -105 197 -130" fill="none" stroke="#fff9ee" stroke-width="5"/>
    <path d="${arc(0,0,244,198,312)}" fill="none" stroke="#fff9e0" stroke-width="3"/></g>`;
  // The bronze needle with the gem: drawn along +x from the pivot.
  const needle = (len, w, gem) => `<path d="M${-gem * 2} 0 L${-gem * 0.3} ${-gem * 0.2} L${-gem * 0.3} ${gem * 0.2} Z M${-gem * 1.3} ${-gem * 0.9} L${-gem * 0.5} 0 L${-gem * 1.3} ${gem * 0.9} L${-gem * 0.9} 0 Z" fill="#fff"/>
    <path d="M0 ${-w} L${len} -3 L${len} 3 L0 ${w} Z" fill="var(--needle)"/><path d="M0 ${-w} L${len} -3 L${len} 3 L0 ${w} Z" fill="url(#sp-bronze)"/>
    <circle r="${gem}" fill="#f2f2f4" stroke="#8a8a90" stroke-width="${f1(gem * 0.08)}"/>
    <path d="M${-gem * 0.6} ${-gem * 0.6} L${gem * 0.6} ${gem * 0.6} M${gem * 0.6} ${-gem * 0.6} L${-gem * 0.6} ${gem * 0.6} M0 ${-gem} V${gem} M${-gem} 0 H${gem}" stroke="#a8a8b4" stroke-width="${f1(gem * 0.08)}"/>
    <circle r="${f1(gem * 0.83)}" fill="none" stroke="#beb8bc" stroke-width="${gem*.24}" stroke-dasharray="2 3"/><circle r="${f1(gem * 0.39)}" fill="#fff"/>`;

  const parts = {
    face: part({
      kind: 'deco', box: [-4, -4, 516, 516],
      colors: { face: ['dark', '#161616'], fill: ['accent', '#d9a92e'], rim: ['accent', '#d9a92e'] },
      svg: () => disc(C, C, 254),
    }),
    scale: part({
      kind: 'rpm', box: [-6, -6, 520, 520],
      colors: { ring: ['light', '#ffffff'], red: ['warn', '#ff6a6a'], glow: ['glow', '#ff3b26'] },
      svg: () => `<g data-p="stars"></g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}|${c.shift ? 1 : 0}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        let t = '';
        for (let k = 0; k <= top / 1000; k++) {
          const [x, y] = pt(C, C, 218, angle(k * 1000, top));
          const red = k * 1000 >= c.redline - 1;
          t += star(x, y, 1, red ? (c.shift ? 'var(--glow)' : 'var(--red)') : 'var(--ring)');
        }
        p.stars.innerHTML = t;
      },
    }),
    pointer: part({
      kind: 'rpm', box: [30, 30, 448, 448],
      colors: { needle: ['base', '#9a6a2c'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.45))">${needle(244, 14, 27)}</g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `translate(${C} ${C}) rotate(${f1(clamp(angle(c.rpm, top), A0, angle(top + 500, top)))})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 66, 64], minText: 58,
      colors: { text: ['text', '#fff4d0'] },
      svg: () => `<text data-p="t" x="451" y="240" fill="var(--text)" ${FONT} ${OUTLINE} font-size="58" text-anchor="end">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [290, 284, 180, 74], minText: 84,
      colors: { text: ['text', '#fff4d0'] },
      svg: () => `<text data-p="t" x="380" y="350" fill="var(--text)" ${FONT} ${OUTLINE} font-size="84" letter-spacing="2" text-anchor="middle">000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [334, 376, 104, 38], minText: 38,
      colors: { text: ['text', '#fff4d0'] },
      svg: () => `<text data-p="t" x="385" y="407" fill="var(--text)" ${FONT} ${OUTLINE} font-size="38" text-anchor="middle">MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-62, -98, 545, 370], minText: 26,
      colors: { band: ['nitro', '#7fd4ff'], rim: ['accent', '#d9a92e'], face: ['dark', '#161616'] },
      svg: () => {
        let dots = '';
        const n = 10;
        for (let i = 0; i < n; i++) {
          const [x, y] = pt(C, C, NR, N0 + ((N1 - N0) * (i + 0.5)) / n);
          dots += `<g data-p="d${i}" opacity="0.18">${star(x, y, 0.55, 'var(--band)')}</g>`;
        }
        const [tx, ty] = pt(C, C, NR + 2, N1 + 13);
        return `<path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--rim)" stroke-width="40" stroke-linecap="round"/>
          <path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--face)" stroke-width="32" stroke-linecap="round"/>${dots}
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 13 + 90)})" text-anchor="middle" ${FONT} ${OUTLINE} font-size="30" fill="var(--rim)">N2O</text>
          <text data-p="pct" x="${C}" y="${C - NR - 30}" text-anchor="middle" ${FONT} ${OUTLINE} font-size="26" fill="var(--rim)"></text>`;
      },
      update(p, c, v) {
        for (let i = 0; i < 10; i++) attr(v, `d${i}`, p[`d${i}`], 'opacity', c.nos * 10 > i + 0.01 ? '1' : '0.18');
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-179, 325]), box: [-230, 270, 232, 232],
      colors: { face: ['dark', '#161616'], fill: ['accent', '#d9a92e'], rim: ['accent', '#d9a92e'], ring: ['light', '#ffffff'], needle: ['base', '#9a6a2c'] },
      svg: () => {
        const [x, y] = BC;
        let stars = '';
        for (let k = 0; k <= 4; k++) { const [sx, sy] = pt(x, y, 98, B0 + ((B1 - B0) * k) / 4); stars += star(sx, sy, 0.6, 'var(--ring)'); }
        return `${disc(x, y, 119)}${stars}<g data-p="n" style="filter: drop-shadow(1px 2px 1px rgb(0 0 0 / 0.45))">${needle(116, 7, 14)}</g>`;
      },
      update(p, c, v) {
        attr(v, 'n', p.n, 'transform', `translate(${BC[0]} ${BC[1]}) rotate(${f1(B0 + (B1 - B0) * c.boost)})`);
      },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#9a6a2c', dark: '#161616', line: '#1c1200', light: '#ffffff', text: '#fff4d0', accent: '#d9a92e', warn: '#ff6a6a', glow: '#ff3b26', nitro: '#7fd4ff' };

  R.addSet({
    id: 'sparkle',
    name: 'Sparkle',
    order: 29,
    defs: DEFS,
    palette,
    themes: {
      original: {},
      rose: { palette: { accent: '#e8a0a8', base: '#a05a68', text: '#ffe6ea', light: '#fff0f6', nitro: '#ff9ad0' } },
      white: { palette: { accent: '#d8dde4', base: '#8a8f99', dark: '#232629', text: '#f4f8ff', light: '#eaf6ff', nitro: '#9ae0ff' } },
    },
    palettes: {
      original: {},
      silver: { accent: '#c8ccd2', base: '#7d828b' },
      midnight: { dark: '#141a33', accent: '#c9a54a', nitro: '#8f7bff' },
    },
    layout: [
      { folder: 'folder.readout', children: ['gear', 'speed', 'unit'] },
      { folder: 'folder.scale', children: ['pointer', 'scale'] },
      { folder: 'folder.dial', children: ['face'] },
      { folder: 'folder.gauges', children: ['boost', 'nitrous'] },
    ],
    parts,
  });
})();

// More colour presets (release 1: five besides the original).
Object.assign(globalThis.WidgetGarageRuntime.SETS["sparkle"].palettes, {"ice":{"accent":"#9fe8ff","nitro":"#9fe8ff","glow":"#c8f4ff"},"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"},"red":{"accent":"#ff3a2a","nitro":"#ff3a2a","glow":"#ff6a3a"}});
