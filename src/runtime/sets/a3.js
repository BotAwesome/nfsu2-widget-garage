// A3: the cluster of the Audi A3 8P (2004), redrawn from scratch in SVG. Two dark dials in thin chrome rings with clear
// white numerals, block ticks and red needles, two small dials above a display between them. Fitted to the game: the
// small dials show boost and nitrous, the display the gear, the red LCD in the speedometer the speed; the red zone of
// the tach glows at the shift point (steadily). The speed scale follows the game's unit and the car's top speed.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text, dialSpeed } = R.h;

  const K = 0.8, ORIGIN = [1430, 854];
  const part = (p) => ({ k: K, at: [+(ORIGIN[0] + p.box[0] * K).toFixed(1), +(ORIGIN[1] + p.box[1] * K).toFixed(1)], ...p });
  const T = [122, 146], S = [478, 146], M1 = [254, 52], M2 = [346, 52], RB = 108, RM = 40, A0 = 135, SW = 270;
  const FONT = 'font-family="Segoe UI Semibold, Segoe UI, Arial, Helvetica, sans-serif" font-weight="600"';
  const LCD = 'font-family="Consolas, Courier New, monospace" font-weight="700"';
  const ang = (v, max) => A0 + SW * clamp(v / max, 0, 1);
  const tachMax = (c) => Math.max(6000, c.dialMax);
  const speedMax = (c) => dialSpeed(c, [160, 200, 240, 280], [240, 280, 320, 400]);
  const line = (cx, cy, a, r0, r1, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  const words = (x, y, s, size, col, sx = 1) => `<text transform="translate(${f1(x)} ${f1(y + size * 0.36)}) scale(${sx} 1)" text-anchor="middle" fill="${col}" font-size="${size}" ${FONT}>${s}</text>`;
  const label = (c, a, r, s, size, col, sx) => { const [x, y] = pt(c[0], c[1], r, a); return words(x, y, s, size, col, sx); };
  const DEFS = `
    <linearGradient id="a3-ring" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.75"/>
      <stop offset="0.5" stop-color="#000" stop-opacity="0.05"/><stop offset="1" stop-color="#000" stop-opacity="0.4"/></linearGradient>
    <radialGradient id="a3-face" cx="0.5" cy="0.5" r="0.5"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></radialGradient>
    <radialGradient id="a3-hub" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#4a4b4e"/><stop offset="1" stop-color="#141516"/></radialGradient>`;
  const dial = (c, r, w) => `<circle cx="${c[0]}" cy="${c[1]}" r="${r + w}" fill="var(--chrome)"/><circle cx="${c[0]}" cy="${c[1]}" r="${r + w}" fill="url(#a3-ring)"/>
    <circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="var(--face)"/><circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="url(#a3-face)"/>`;
  const needle = ([cx, cy], len, hub, w) => `<g data-p="n" style="filter: drop-shadow(0 1.5px 1.5px rgb(0 0 0 / 0.6))"><path d="M${cx} ${cy - w} L${cx + len} ${cy - w * 0.4} L${cx + len} ${cy + w * 0.4} L${cx} ${cy + w} Z" fill="var(--needle)"/></g>
    <circle cx="${cx}" cy="${cy}" r="${hub}" fill="url(#a3-hub)"/>`;
  // A small dial: five marks from 215 to 325 degrees, the letters below their ends, the name at the bottom.
  const small = (c, l0, l1, name) => {
    let t = '';
    for (let i = 0; i <= 8; i++) t += line(c[0], c[1], 215 + i * 13.75, RM - 3, RM - (i % 4 ? 8 : 13), i % 4 ? 2 : 3.4, 'var(--ink)');
    return `${dial(c, RM, 4)}${t}${label(c, 186, 26, l0, 15, 'var(--ink)')}${label(c, 354, 26, l1, 15, 'var(--ink)')}${words(c[0], c[1] + 25, name, 13.5, 'var(--ink)')}${needle(c, RM - 7, 8, 2.2)}`;
  };
  const smallTo = (v, p, c, f) => attr(v, 'n', p.n, 'transform', `rotate(${f1(215 + 110 * clamp(f, 0, 1))} ${c[0]} ${c[1]})`);

  const parts = {
    // The dark housing follows the dials.
    panel: part({
      kind: 'deco', box: [0, 0, 600, 268],
      colors: { panel: ['dark', '#141516'] },
      svg: () => `<g fill="var(--panel)"><circle cx="${T[0]}" cy="${T[1]}" r="121"/><circle cx="${S[0]}" cy="${S[1]}" r="121"/>
        <circle cx="${M1[0]}" cy="${M1[1]}" r="51"/><circle cx="${M2[0]}" cy="${M2[1]}" r="51"/><path d="M${M1[0]} 1 H${M2[0]} L${S[0]} 25 V267 H${T[0]} V25 Z"/></g>`,
    }),
    tach: part({
      kind: 'rpm', box: [T[0] - 113, T[1] - 113, 226, 226], minText: 13,
      colors: { chrome: ['light', '#c9cbce'], face: ['base', '#232426'], ink: ['line', '#f1f1ef'], red: ['warn', '#f0331f'] },
      svg: () => `${dial(T, RB, 5)}<g data-p="scale"></g>${words(T[0], T[1] + 80, '1/min x 1000', 13.5, 'var(--ink)')}`,
      update(p, c, v) {
        const max = tachMax(c), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        let s = `<path d="${arc(T[0], T[1], 103, ang(c.redline, max), ang(max, max))}" fill="none" stroke="var(--red)" stroke-width="2.5"/>`;
        for (let rpm = 0; rpm <= max; rpm += 250) {
          const a = ang(rpm, max), lvl = rpm % 1000 === 0 ? 2 : rpm % 500 === 0 ? 1 : 0, col = rpm >= c.redline ? 'var(--red)' : 'var(--ink)';
          s += line(T[0], T[1], a, 104, [97, 93, 89][lvl], [2, 3, 4.6][lvl], col);
          if (lvl === 2) s += label(T, a, 73, rpm / 1000, 27, col, 1.08);
        }
        p.scale.innerHTML = s;
      },
    }),
    // The red zone of the tach glows at the shift point and stays lit.
    shift: part({
      kind: 'shift', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { glow: ['glow', '#ff3a22'] },
      svg: () => `<path data-p="g" fill="none" stroke="var(--glow)" stroke-width="13" opacity="0"/>`,
      update(p, c, v) {
        const max = tachMax(c);
        attr(v, 'd', p.g, 'd', arc(T[0], T[1], 97, ang(c.redline, max) - 1, ang(max, max) + 1.3));
        attr(v, 'o', p.g, 'opacity', c.shift ? '1' : '0');
        attr(v, 's', p.g, 'style', c.shift ? 'filter: drop-shadow(0 0 7px var(--glow))' : '');
      },
    }),
    speedo: part({
      kind: 'speed', box: [S[0] - 113, S[1] - 113, 226, 226], minText: 13,
      colors: { chrome: ['light', '#c9cbce'], face: ['base', '#232426'], ink: ['line', '#f1f1ef'] },
      svg: () => `${dial(S, RB, 5)}<g data-p="scale"></g>`,
      update(p, c, v) {
        const max = speedMax(c), key = `${c.mph}|${max}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        const every = max <= 160 ? 20 : max <= 320 ? 40 : 80;
        let s = '';
        for (let i = 0; i <= (max / every) * 4; i++) {
          const k = (i * every) / 4, a = ang(k, max), lvl = i % 4 === 0 ? 2 : i % 2 === 0 ? 1 : 0;
          s += line(S[0], S[1], a, 104, [97, 93, 89][lvl], [2, 3, 4.6][lvl], 'var(--ink)');
          if (lvl === 2) s += label(S, a, 70, k, 21, 'var(--ink)', 1.04);
        }
        p.scale.innerHTML = `${s}${words(S[0], S[1] - 37, c.mph ? 'mph' : 'km/h', 14.5, 'var(--ink)')}`;
      },
    }),
    // The speed on the red LCD of the speedometer.
    speed: part({
      kind: 'speed', box: [S[0] - 33, S[1] + 58, 66, 34], minText: 28,
      colors: { win: [null, '#1d0706'], digits: ['glow', '#ff3a22'] },
      svg: () => `<rect x="${S[0] - 32}" y="${S[1] + 59}" width="64" height="32" rx="3" fill="var(--win)" stroke="#3a3b3d"/>
        <text data-p="t" x="${S[0]}" y="${S[1] + 85}" text-anchor="middle" fill="var(--digits)" font-size="29" ${LCD}>0</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed)); },
    }),
    // The display between the dials shows the gear.
    gear: part({
      kind: 'gear', box: [257, 112, 86, 124], minText: 60,
      colors: { win: [null, '#08090a'], digits: ['glow', '#ff3a22'] },
      svg: () => `<rect x="258" y="113" width="84" height="122" rx="5" fill="var(--win)" stroke="#2d2e31" stroke-width="2"/>
        <text data-p="t" x="300" y="206" text-anchor="middle" fill="var(--digits)" font-size="92" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    rpmNeedle: part({
      kind: 'rpm', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#f0331f'] },
      svg: () => needle(T, 98, 17, 3.2),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.rpm, tachMax(c)))} ${T[0]} ${T[1]})`); },
    }),
    speedNeedle: part({
      kind: 'speed', box: [S[0] - RB, S[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#f0331f'] },
      svg: () => needle(S, 98, 17, 3.2),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.speedRaw, speedMax(c)))} ${S[0]} ${S[1]})`); },
    }),
    boost: part({
      kind: 'boost', box: [M1[0] - 44, M1[1] - 44, 88, 88], minText: 13,
      colors: { chrome: ['light', '#c9cbce'], face: ['base', '#232426'], ink: ['line', '#f1f1ef'], needle: ['warn', '#f0331f'] },
      svg: () => small(M1, '−', '+', 'BOOST'),
      update(p, c, v) { smallTo(v, p, M1, c.boost); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [M2[0] - 44, M2[1] - 44, 88, 88], minText: 13,
      colors: { chrome: ['light', '#c9cbce'], face: ['base', '#232426'], ink: ['line', '#f1f1ef'], needle: ['warn', '#f0331f'] },
      svg: () => small(M2, 'E', 'F', 'N₂O'),
      update(p, c, v) { smallTo(v, p, M2, c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  R.addSet({
    id: 'a3',
    name: 'A3 8P',
    order: 72,
    defs: DEFS,
    palette: { base: '#232426', dark: '#141516', line: '#f1f1ef', light: '#c9cbce', text: '#f1f1ef', accent: '#f0331f', warn: '#f0331f', glow: '#ff3a22', nitro: '#3c7fd0' },
    themes: {
      original: { palette: {} },
      red: { palette: { line: '#ff5a3c', text: '#ff5a3c' } },
      white: { palette: { base: '#e9e9e6', line: '#151515', text: '#151515' } },
    },
    palettes: { original: {}, chrome: { light: '#eef0f2' }, black: { light: '#3a3b3e' } },
    layout: [
      { folder: 'folder.readout', children: ['speedNeedle', 'rpmNeedle', 'speed', 'gear', 'shift', 'speedo', 'tach'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['panel'] },
    ],
    parts,
  });
})();
