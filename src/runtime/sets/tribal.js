// Tribal: the game's custom gauge pack 02, redrawn from scratch in SVG. A dark disc with a light rim on the left, a
// jagged beast's head outlined in white over grooved rings, round dots for the thousands and a short arrow needle.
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
  // Recessed concentric grooves, the open jaw and the separate boost insignia.
  const crest = `M408 174H431L455 146H404A182 182 0 1 0 218 432
    Q193 401 240 347L212 355Q259 316 283 279L214 307Q258 260 304 237
    C255 251 135 241 157 294C91 286 81 258 148 231L126 220
    C216 186 285 146 324 110Q319 129 291 150Q340 129 366 109Q348 143 308 174Z`;
  const teeth = `M139 313Q173 319 184 289Q193 263 231 256
    Q207 269 199 288C184 324 172 327 139 313Z`;

  const needle = (r0, r1, w) => `<path d="M${r0} ${-w / 2} L${r1} 0 L${r0} ${w / 2} Z" fill="var(--needle)"/><path d="M${r0} ${-w / 2} L${r1} 0 L${r0} 0 Z" fill="#fff" fill-opacity="0.35"/>`;

  const DEFS = '';

  const parts = {
    face: part({
      kind: 'deco', box: [12, 12, 484, 496],
      colors: { panel: ['dark', '#1b1b1c'], rim: ['base', '#707174'], fill: ['base', '#707174'], line: ['line', '#4a4a4a'], ring: ['light', '#ffffff'] },
      svg: () => `<circle cx="254" cy="254" r="251" fill="var(--panel)"/>
        <path d="${arc(C,C,240,92,329)}" fill="none" stroke="var(--rim)" stroke-width="22"/>
        <path d="M235 503V472Q235 456 251 456H269L332 492Q290 508 235 503" fill="var(--rim)"/>
        <path d="M404 146A182 182 0 1 0 218 432Q208 402 243 340L361 151Z" fill="var(--line)"/>
        <g fill="none" stroke="var(--fill)" opacity=".55">
          <path d="${arc(C,C,165,108,322)}" stroke-width="11"/><path d="${arc(C,C,144,110,317)}" stroke-width="15"/>
          <path d="${arc(C,C,119,112,298)}" stroke-width="18"/><path d="${arc(C,C,95,115,290)}" stroke-width="11"/></g>
        <path d="M406 149L441 149L423 170L304 170L364 114L271 157L323 107L125 220L144 231
          C76 259 100 292 157 294Q128 266 287 240L208 309L279 279L210 357L235 349Q197 397 218 432L358 353Z" fill="var(--panel)"/>
        <path d="${crest}" fill="none" stroke="#08080a" stroke-width="20" stroke-linejoin="round" opacity=".7"/>
        <path d="${crest}" fill="none" stroke="var(--ring)" stroke-width="7" stroke-linejoin="miter" stroke-miterlimit="3.3"/>
        <path d="${teeth}" fill="var(--ring)" stroke="var(--panel)" stroke-width="3"/>
        <path d="M178 225L262 185Q195 221 247 221Z" fill="var(--ring)"/>`,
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
            const s = dot(C, C, 240, angle(k * 1000, top), 14, hot ? 'var(--red)' : 'var(--ring)');
            if (hot) h += s; else t += s;
          }
          p.dots.innerHTML = t;
          p.hot.innerHTML = h;
        }
        attr(v, 'h', p.hot, 'style', c.shift ? 'filter: drop-shadow(0 0 7px var(--glow)) brightness(1.4)' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [26, 26, 456, 456],
      colors: { needle: [null, '#9c9c9c'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(2px 3px 3px rgb(0 0 0 / 0.5))">${needle(159, 247, 41)}</g>`,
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
      colors: { band: ['nitro', '#ff9a2e'], off: ['dark', '#1b1b1c'], ring: ['text', '#ffffff'] },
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
      colors: { face: ['base', '#707174'], panel: ['dark', '#1b1b1c'], ring: ['light', '#ffffff'], needle: [null, '#9c9c9c'], fill: ['base', '#707174'], line: ['line', '#4a4a4a'] },
      svg: () => {
        let t = '';
        for (let k = 0; k <= 7; k++) t += dot(0, 0, 105, B0 + ((B1 - B0) * k) / 7, 10, 'var(--ring)');
        return `<g transform="${BOOST}">
          <circle r="130" fill="var(--panel)"/><path d="${arc(0, 0, 104, 92, 335)}" fill="none" stroke="var(--face)" stroke-width="16"/>
          <path d="M-19 69A72 72 0 1 1 42 -57L-25 0L45 -30L-25 47L-5 41Z" fill="var(--line)" stroke="#060607" stroke-width="15"/>
          <path d="M-19 69A72 72 0 1 1 42 -57L-25 0L45 -30L-25 47L-5 41Z" fill="none" stroke="var(--ring)" stroke-width="8"/>${t}
          <g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.5))">${needle(46, 122, 34)}</g></g>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#707174', dark: '#1b1b1c', line: '#4a4a4a', light: '#ffffff', text: '#f0f0f0', accent: '#ff9a2e', warn: '#e0321e', glow: '#ff7a1e', nitro: '#ff9a2e' };

  R.addSet({
    id: 'tribal',
    name: 'Tribal',
    order: 22,
    defs: DEFS,
    palette,
    themes: {
      original: {},
      green: { palette: { base: '#7fb08a', dark: '#14261a', line: '#2c4a34', nitro: '#7dff9a', accent: '#7dff9a' } },
      red: { palette: { base: '#c07a6e', dark: '#2a0e0c', line: '#5a1e18', nitro: '#ff6a3d', accent: '#ff6a3d' } },
    },
    palettes: {
      original: {},
      ice: { base: '#b8d4e4', line: '#3a5a70', nitro: '#9fe8ff', accent: '#9fe8ff' },
      gold: { base: '#d4b46a', line: '#5a4214', light: '#fff1c8', nitro: '#ffcf3d', accent: '#ffcf3d' },
      mono: { base: '#cfcfcf', dark: '#0a0a0a', line: '#3a3a3a' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["tribal"].palettes, {"red":{"accent":"#ff3a2a","nitro":"#ff3a2a","glow":"#ff6a3a"},"neon":{"accent":"#18e0ff","nitro":"#18e0ff","glow":"#ff3df2","warn":"#ff2bd6"}});
