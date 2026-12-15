// Smoke: the game's custom gauge pack 00, redrawn from scratch in SVG. A grey disc with two broken rings and a dark
// panel on the right, white italic numbers with a single tick per thousand, a tapered grey needle.
// Drawn like Kitty in the dial's own frame (centre 254,254) at the size and place of the game's speedometer.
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
  // The boost dial: its own frame around 0,0 (radius 125), placed where the game puts it.
  const BOOST = 'translate(-114 386) scale(0.917)';
  const B0 = 101.8, B1 = 318.3;
  const N0 = 178, N1 = 290, NR = 300;
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-style="italic"';
  const seg = (cx, cy, r0, r1, a, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  // A needle along +x from the pivot: wide round foot, thin tip.
  const needle = (len, w) => `<path d="M0 ${-w / 2} L${len} -1.6 L${len} 1.6 L0 ${w / 2} A${w / 2} ${w / 2} 0 0 1 0 ${-w / 2} Z" fill="var(--needle)"/>
    <path d="M0 ${-w / 2} L${len} -1.6 L${len} 0 L0 0 Z" fill="url(#sm-sheen)"/>`;

  const DEFS = `
    <radialGradient id="sm-turbo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#000" stop-opacity="0.7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <linearGradient id="sm-sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

  const parts = {
    face: part({
      kind: 'deco', box: [0, 0, 508, 508],
      colors: { face: ['base', '#212226'], rim: [null, '#333333'], panel: ['dark', '#0d0e10'], line: ['line', '#333439'] },
      svg: () => `<circle cx="254" cy="254" r="251" fill="var(--face)"/>
        <circle cx="254" cy="254" r="249" fill="#000" opacity=".25"/>
        <path d="${arc(C,C,222,80,327)}" stroke="var(--line)" fill="none" stroke-width="33"/>
        <circle cx="254" cy="254" r="115" fill="var(--line)" opacity=".36"/>
        <path d="${arc(C,C,115,105,308)}" stroke="var(--line)" stroke-width="15" fill="none"/>
        <circle cx="254" cy="254" r="63" fill="var(--panel)"/>
        <path d="M296 249L338 170 352 181H481A238 238 0 0 1 492 249Z M292 257H492A238 238 0 0 1 337 477L286 371H230Z" fill="var(--panel)"/>
        <path d="M236 366L333 179 341 183 243 368Z" fill="#000" opacity=".17"/>`,
    }),
    scale: part({
      kind: 'rpm', box: [-4, -4, 452, 516], minText: 48,
      colors: { ring: ['light', '#ffffff'], red: ['warn', '#d22d22'], glow: ['glow', '#ff4a2a'] },
      svg: () => `<g data-p="ticks"></g><g data-p="hot"></g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          let t = '', h = '';
          for (let k = 0; k <= top / 1000; k++) {
            const a = angle(k * 1000, top), hot = k * 1000 >= c.redline - 1;
            const s = seg(C, C, 225, 258, a, 8, hot ? 'var(--red)' : 'var(--ring)');
            if (hot) h += s; else t += s;
            const [x, y] = pt(C, C, 186, a);
            t += `<text x="${f1(x)}" y="${f1(y + 17)}" text-anchor="middle" fill="var(--ring)" font-size="48" textLength="${k===10?55:32}" lengthAdjust="spacingAndGlyphs" ${FONT}>${k}</text>`;
          }
          p.ticks.innerHTML = t;
          p.hot.innerHTML = h;
        }
        // Lit at the shift point and stays lit: no blinking.
        attr(v, 'h', p.hot, 'style', c.shift ? 'filter: drop-shadow(0 0 6px var(--glow)) brightness(1.4)' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [16, 16, 476, 476],
      colors: { needle: [null, '#a8a8a8'], hub: ['light', '#ffffff'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(2px 3px 3px rgb(0 0 0 / 0.45))">${needle(248, 28)}</g>
        <circle cx="${C}" cy="${C}" r="20" fill="var(--needle)" stroke="var(--hub)" stroke-width="6"/>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const a = clamp(angle(c.rpm, top), A0, angle(top + 500, top));
        attr(v, 'n', p.n, 'transform', `translate(${C} ${C}) rotate(${f1(a)})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [412, 196, 42, 46], minText: 58,
      colors: { text: ['text', '#ececec'] },
      svg: () => `<text data-p="t" x="451" y="240" fill="var(--text)" font-size="58" text-anchor="end" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [300, 284, 160, 68], minText: 88,
      colors: { text: ['text', '#ececec'] },
      svg: () => `<text data-p="t" x="380" y="350" fill="var(--text)" font-size="88" letter-spacing="2" text-anchor="middle" ${FONT}>000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [333, 376, 104, 31], minText: 38,
      colors: { text: ['text', '#ececec'] },
      svg: () => `<text data-p="t" x="385" y="405" fill="var(--text)" font-size="38" text-anchor="middle" ${FONT}>MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-64, -104, 500, 372], minText: 30,
      colors: { band: ['nitro', '#7fb6d6'], dark: ['dark', '#3a3a3a'], ring: ['text', '#ffffff'] },
      svg: () => {
        const [tx, ty] = pt(C, C, NR, N1 + 10);
        return `<path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--dark)" stroke-opacity="0.85" stroke-width="30"/>
          <path data-p="fill" d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--band)" stroke-width="22" pathLength="1000" stroke-dasharray="0 1000"/>
          <path d="${arc(C, C, NR + 15, N0, N1)}${arc(C, C, NR - 15, N0, N1)}" fill="none" stroke="var(--ring)" stroke-width="3"/>
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 100)})" text-anchor="middle" dominant-baseline="central" font-size="30" fill="var(--ring)" ${FONT}>N2O</text>
          <text data-p="pct" x="${C}" y="${C - NR - 24}" text-anchor="middle" font-size="30" fill="var(--ring)" ${FONT}></text>`;
      },
      update(p, c, v) {
        attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-179, 325]), box: [-230, 270, 232, 232], minText: 34,
      colors: { face: ['base', '#212226'], rim: [null, '#333333'], line: ['line', '#333439'], ring: ['light', '#ffffff'], needle: [null, '#a8a8a8'] },
      svg: () => {
        let t = '';
        for (let k = 0; k <= 7; k++) t += seg(0, 0, 94, 124, B0 + ((B1 - B0) * k) / 7, 6, 'var(--ring)');
        const lbl = (s, a) => { const [x, y] = pt(0, 0, 62, a); return `<text x="${f1(x)}" y="${f1(y + 12)}" text-anchor="middle" font-size="34" fill="var(--ring)" ${FONT}>${s}</text>`; };
        return `<g transform="${BOOST}">
          <circle r="126" fill="var(--rim)"/><circle r="119" fill="var(--face)"/>
          <path d="${arc(0, 0, 106, 100, 322)}" fill="none" stroke="var(--line)" stroke-width="18"/>
          <circle r="104" fill="url(#sm-turbo)"/>${t}${lbl('-30', 118)}${lbl('0', 196)}${lbl('30', 312)}
          <g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.45))">${needle(120, 21)}</g>
          <circle r="12" fill="var(--needle)" stroke="var(--ring)" stroke-width="5"/></g>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#212226', dark: '#0d0e10', line: '#333439', light: '#ffffff', text: '#ececec', accent: '#7fb6d6', warn: '#d22d22', glow: '#ff4a2a', nitro: '#7fb6d6' };

  R.addSet({
    id: 'smoke',
    name: 'Smoke',
    order: 20,
    defs: DEFS,
    palette,
    themes: {
      original: {},
      blue: { palette: { base: '#1c2a36', dark: '#0b131a', line: '#34506a', text: '#e6f2ff', nitro: '#8fe0ff', accent: '#8fe0ff' } },
      red: { palette: { base: '#2e1c1a', dark: '#140a09', line: '#5a302b', text: '#fff0ee', warn: '#ffb02e', glow: '#ffd36b' } },
    },
    palettes: {
      original: {},
      silver: { base: '#8f8f8f', dark: '#4a4a4a', line: '#a6a6a6' },
      ice: { base: '#5a7486', dark: '#23323d', line: '#7f9cb0', nitro: '#bff0ff', accent: '#bff0ff' },
      gold: { light: '#ffe2a0', text: '#ffe7b0', nitro: '#d4a017', accent: '#d4a017' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["smoke"].palettes, {"red":{"accent":"#ff3a2a","nitro":"#ff3a2a","glow":"#ff6a3a"},"neon":{"accent":"#18e0ff","nitro":"#18e0ff","glow":"#ff3df2","warn":"#ff2bd6"}});
