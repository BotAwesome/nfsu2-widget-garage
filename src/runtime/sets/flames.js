// Flames: the game's custom gauge pack 01, redrawn from scratch in SVG. A grey disc with a light rim, dark flames
// licking up from the lower right, a ring of round dots for the thousands and a tapered needle.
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
  const BOOST = 'translate(-114 386) scale(0.917)';
  const B0 = 101.8, B1 = 318.3;
  const N0 = 178, N1 = 290, NR = 300;
  const FONT = 'font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-style="italic"';
  const dot = (cx, cy, r, a, size, fill) => { const [x, y] = pt(cx, cy, r, a); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${size}" fill="${fill}"/>`; };
  // A needle along +x from r0 (width w0) to r1 (width w1), both ends round.
  const needle = (r0, r1, w0, w1) => {
    const d = `M${r0} ${-w0 / 2} L${r1} ${-w1 / 2} A${w1 / 2} ${w1 / 2} 0 0 1 ${r1} ${w1 / 2} L${r0} ${w0 / 2} A${w0 / 2} ${w0 / 2} 0 0 1 ${r0} ${-w0 / 2} Z`;
    return `<path d="${d}" fill="var(--needle)"/><path d="${d}" fill="url(#fl-needle)"/>`;
  };

  // Independent flame silhouettes for the face and the smaller turbo gauge.
  const flames = `M55 150C39 117 45 100 59 92C53 114 82 114 86 95C90 76 63 54 39 45
    C108 60 112 90 93 126C78 158 99 180 119 165C134 152 108 129 123 112
    C121 146 154 144 150 117C146 90 118 70 107 56C151 66 178 87 189 122
    C204 118 215 111 231 111C218 104 210 89 210 72C221 94 245 99 249 84
    C255 60 212 54 189 48C215 40 242 42 261 54C288 71 295 91 309 87
    C332 80 310 50 287 50C302 44 322 63 319 45C311 20 279 17 264 21
    C336 14 330 57 355 86C353 72 355 58 366 53C359 79 383 99 400 96
    L546 98V520H104C92 478 76 447 96 412C90 438 105 450 111 450
    C111 412 132 406 115 379C102 357 72 348 70 324C88 344 109 339 99 319
    C90 299 63 279 80 248C79 267 114 274 117 253C120 228 73 210 85 169
    C87 162 89 155 94 151C83 178 119 184 121 161C123 129 99 114 74 105Z`;
  const fireFront = `M158 459C145 439 136 402 157 368Q151 393 167 401Q170 369 179 354Q170 335 155 326L164 326
    Q138 295 158 270C156 292 186 287 181 267C175 245 137 239 163 199
    C158 222 196 221 194 193C193 172 180 161 164 152C190 153 229 179 205 214
    C187 243 199 263 221 260C247 257 229 209 235 202C248 227 244 251 258 244
    C274 233 252 192 219 164Q275 178 288 226Q304 216 318 214Q303 202 303 181
    C315 200 337 210 338 185C340 162 306 153 275 151C342 131 365 184 393 194
    C415 203 413 168 383 161C397 161 414 176 404 156C395 141 371 141 354 141
    C432 110 423 193 457 213Q462 195 472 191Q463 220 488 228V507H161Z`;
  const turboFire = `M-51 -94C-27 -77 -29 -53 -52 -55C-64 -56 -64 -67 -60 -72
    C-91 -46 -46 -36 -48 -13C-49 -1 -64 0 -70 -12Q-79 7 -64 20Q-70 20 -76 17
    Q-47 41 -52 69L-40 125H134V-64Q107 -44 90 -71Q91 -50 107 -37Q81 -32 63 -19
    C54 -55 37 -66 -9 -82C4 -62 35 -47 31 -21C29 -3 13 -7 8 -28L2 -47
    C-1 -31 10 -3 -12 -3C-40 -3 -30 -35 -21 -48C-9 -69 -31 -84 -51 -94Z`;

  const DEFS = `
    <linearGradient id="fl-needle" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.3"/></linearGradient>
    <clipPath id="fl-clip"><circle cx="254" cy="254" r="232"/></clipPath>
    <clipPath id="fl-bclip"><circle r="125"/></clipPath>`;

  const parts = {
    face: part({
      kind: 'deco', box: [0, 0, 508, 508],
      colors: { face: ['base', '#3d3d40'], rim: ['line', '#555559'], panel: ['dark', '#1c1c1e'], fill: ['line', '#555559'] },
      svg: () => `<circle cx="254" cy="254" r="232" fill="var(--rim)"/>
        <circle cx="254" cy="254" r="219" fill="var(--face)"/>
        <circle cx="254" cy="254" r="196" fill="var(--fill)" opacity=".74"/>
        <g clip-path="url(#fl-clip)"><path d="${flames}" transform="translate(48 75) scale(.9)" fill="var(--face)"/>
          <path d="${fireFront}" fill="var(--panel)"/>
          <path d="${arc(C,C,207,70,152)}" stroke="#000" stroke-opacity=".27" stroke-width="22" fill="none"/></g>`,
    }),
    scale: part({
      kind: 'rpm', box: [19, 19, 412, 470],
      colors: { ring: ['light', '#ffffff'], red: ['warn', '#e0321e'], glow: ['glow', '#ff7a1e'] },
      svg: () => `<g data-p="dots"></g><g data-p="hot"></g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          let t = '', h = '';
          for (let k = 0; k <= top / 1000; k++) {
            const hot = k * 1000 >= c.redline - 1;
            const s = dot(C, C, 235, angle(k * 1000, top), 14, hot ? 'var(--red)' : 'var(--ring)');
            if (hot) h += s; else t += s;
          }
          p.dots.innerHTML = t;
          p.hot.innerHTML = h;
        }
        attr(v, 'h', p.hot, 'style', c.shift ? 'filter: drop-shadow(0 0 7px var(--glow)) brightness(1.4)' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [16, 16, 476, 476],
      colors: { needle: [null, '#9a9999'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(2px 3px 3px rgb(0 0 0 / 0.6))">${needle(98, 232, 19, 25)}</g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const a = clamp(angle(c.rpm, top), A0, angle(top + 500, top));
        attr(v, 'n', p.n, 'transform', `translate(${C} ${C}) rotate(${f1(a)})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [410, 196, 44, 46], minText: 56,
      colors: { text: ['text', '#f0f0f0'] },
      svg: () => `<text data-p="t" x="451" y="240" fill="var(--text)" font-size="56" text-anchor="end" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [294, 290, 172, 62], minText: 80,
      colors: { text: ['text', '#f0f0f0'] },
      svg: () => `<text data-p="t" x="380" y="350" fill="var(--text)" font-size="80" letter-spacing="2" text-anchor="middle" ${FONT}>000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [330, 380, 110, 27], minText: 34,
      colors: { text: ['text', '#f0f0f0'] },
      svg: () => `<text data-p="t" x="385" y="405" fill="var(--text)" font-size="34" text-anchor="middle" ${FONT}>MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-64, -104, 500, 372], minText: 30,
      colors: { band: ['nitro', '#ff9a2e'], off: ['dark', '#2e2e2e'], ring: ['text', '#ffffff'] },
      svg: () => {
        let d = '';
        for (let i = 0; i < 12; i++) d += dot(C, C, NR, N0 + 4 + ((N1 - N0 - 8) * i) / 11, 11, 'var(--off)').replace('<circle', `<circle data-p="d${i}" stroke="var(--ring)" stroke-width="3"`);
        const [tx, ty] = pt(C, C, NR, N1 + 12);
        return `${d}<text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 102)})" text-anchor="middle" dominant-baseline="central" font-size="30" fill="var(--ring)" ${FONT}>N2O</text>
          <text data-p="pct" x="${C}" y="${C - NR - 24}" text-anchor="middle" font-size="30" fill="var(--ring)" ${FONT}></text>`;
      },
      update(p, c, v) {
        const n = Math.round(c.nos * 12);
        for (let i = 0; i < 12; i++) attr(v, `d${i}`, p[`d${i}`], 'fill', i < n ? 'var(--band)' : 'var(--off)');
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-179, 325]), box: [-230, 270, 232, 232],
      colors: { face: ['base', '#3d3d40'], panel: ['dark', '#1c1c1e'], fill: ['line', '#555559'], ring: ['light', '#ffffff'], needle: [null, '#9a9999'] },
      svg: () => {
        let t = '';
        for (let k = 0; k <= 7; k++) t += dot(0, 0, 106, B0 + ((B1 - B0) * k) / 7, 8, 'var(--ring)');
        return `<g transform="${BOOST}">
          <circle r="125" fill="var(--face)"/>
          <g clip-path="url(#fl-bclip)"><path d="${turboFire}" fill="var(--panel)"/></g>${t}
          <g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.6))">${needle(0, 121, 21, 6)}</g></g>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#3d3d40', dark: '#1c1c1e', line: '#555559', light: '#ffffff', text: '#f0f0f0', accent: '#ff9a2e', warn: '#e0321e', glow: '#ff7a1e', nitro: '#ff9a2e' };

  R.addSet({
    id: 'flames',
    name: 'Flames',
    order: 21,
    defs: DEFS,
    palette,
    themes: {
      original: {},
      red: { palette: { base: '#4e2412', dark: '#180604', line: '#8e3a18', warn: '#ffd34d', glow: '#ffe98a' } },
      blue: { palette: { base: '#1e3048', dark: '#0a1220', line: '#33587e', nitro: '#5fd0ff', accent: '#5fd0ff' } },
    },
    palettes: {
      original: {},
      black: { base: '#2a2a2a', dark: '#0a0a0a', line: '#363636' },
      gold: { base: '#4e4020', dark: '#171104', line: '#7a6226', nitro: '#ffcf3d', accent: '#ffcf3d' },
      neon: { base: '#2a1838', dark: '#12061c', line: '#5a2a78', nitro: '#18e0ff', accent: '#18e0ff', glow: '#ff3df2' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["flames"].palettes, {"ice":{"accent":"#9fe8ff","nitro":"#9fe8ff","glow":"#c8f4ff"},"red":{"accent":"#ff3a2a","nitro":"#ff3a2a","glow":"#ff6a3a"}});
