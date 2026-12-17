// A3: the cluster of the Audi A3 8P (2004), redrawn from scratch in SVG. Two black dials in thin chrome rings with
// bold white numerals and red needles, two small dials on top and a display between them. For the game: the small
// dials show boost and nitrous, the display the gear, the red LCD of the speedometer the speed; the red marks of the
// tach glow at the shift point (steadily). Drawn at 0.8 of its size.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const K = 0.8, ORIGIN = [1440, 848];
  const part = (p) => ({ k: K, at: [+(ORIGIN[0] + p.box[0] * K).toFixed(1), +(ORIGIN[1] + p.box[1] * K).toFixed(1)], ...p });
  const T = [118, 132], S = [470, 132], RB = 108, A0 = 135, SW = 270;
  const M1 = [250, 48], M2 = [338, 48], RM = 38;
  const FONT = 'font-family="Arial, Helvetica, sans-serif"';
  const ang = (v, max) => A0 + SW * clamp(v / max, 0, 1);
  const line = (cx, cy, a, r0, r1, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  const label = (cx, cy, a, r, s, size, col, more = '') => {
    const [x, y] = pt(cx, cy, r, a);
    return `<text x="${f1(x)}" y="${f1(y + size * 0.36)}" text-anchor="middle" fill="${col}" font-size="${size}" ${more} ${FONT}>${s}</text>`;
  };
  const dial = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="var(--chrome)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--face)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#000" stroke-width="2"/>`;
  const needle = (cx, cy, len, hub) => `<g data-p="n"><path d="M${cx - 14} ${cy - 2.6} L${cx + len} ${cy - 1} L${cx + len} ${cy + 1} L${cx - 14} ${cy + 2.6} Z" fill="var(--needle)"/></g>
    <circle cx="${cx}" cy="${cy}" r="${hub}" fill="#1e1f21"/><circle cx="${cx}" cy="${cy}" r="${hub}" fill="none" stroke="#3c3d40" stroke-width="2"/>`;
  const small = (cx, cy, l0, l1, name) => {
    let t = '';
    for (let i = 0; i <= 4; i++) t += line(cx, cy, 225 + i * 22.5, RM - 3, RM - (i % 2 ? 8 : 11), i % 2 ? 2 : 3, i === 4 ? 'var(--red)' : 'var(--ink)');
    return `${dial(cx, cy, RM)}${t}${label(cx, cy, 200, RM - 18, l0, 13, 'var(--ink)')}${label(cx, cy, 340, RM - 18, l1, 13, 'var(--red)')}
      <text x="${cx}" y="${cy + 26}" text-anchor="middle" fill="var(--ink)" font-size="13" ${FONT}>${name}</text>${needle(cx, cy, RM - 6, 7)}`;
  };
  const smallTo = (v, p, cx, cy, f) => attr(v, 'n', p.n, 'transform', `rotate(${f1(225 + 90 * clamp(f, 0, 1))} ${cx} ${cy})`);
  const lcd = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="2" fill="#0a0a0b" stroke="#2a2b2d"/>`;

  const parts = {
    panel: part({
      kind: 'deco', box: [0, 0, 590, 250],
      colors: { panel: ['dark', '#101112'] },
      svg: () => `<rect x="2" y="2" width="586" height="246" rx="40" fill="var(--panel)"/>`,
    }),
    tach: part({
      kind: 'rpm', box: [T[0] - RB - 5, T[1] - RB - 5, 2 * RB + 10, 2 * RB + 10], minText: 10,
      colors: { chrome: ['light', '#c9cbce'], face: ['base', '#17181a'], ink: ['line', '#f1f1ef'], red: ['warn', '#e8321e'] },
      svg: () => `${dial(T[0], T[1], RB)}<g data-p="scale"></g>
        <text x="${T[0]}" y="${T[1] - 42}" text-anchor="middle" fill="var(--ink)" font-size="13" ${FONT}>1/min x 1000</text>
        ${lcd(T[0] - 32, T[1] + 58, 64)}`,
      update(p, c, v) {
        const max = Math.max(7000, c.dialMax), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        let s = '';
        for (let rpm = 0; rpm <= max; rpm += 250) {
          const a = ang(rpm, max), lvl = rpm % 1000 === 0 ? 2 : rpm % 500 === 0 ? 1 : 0, col = rpm >= c.redline ? 'var(--red)' : 'var(--ink)';
          s += line(T[0], T[1], a, RB - 2, RB - [7, 11, 17][lvl], [1.6, 2.6, 4][lvl], col);
          if (lvl === 2) s += label(T[0], T[1], a, RB - 36, rpm / 1000, 28, col, 'font-weight="700"');
        }
        p.scale.innerHTML = s;
      },
    }),
    shift: part({
      kind: 'shift', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { glow: ['glow', '#ff3a22'] },
      svg: () => `<path data-p="g" fill="none" stroke="var(--glow)" stroke-width="6" opacity="0"/>`,
      update(p, c, v) {
        attr(v, 'd', p.g, 'd', arc(T[0], T[1], RB - 10, ang(c.redline, Math.max(7000, c.dialMax)), A0 + SW));
        attr(v, 'o', p.g, 'opacity', c.shift ? '1' : '0');
        attr(v, 's', p.g, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : '');
      },
    }),
    speedo: part({
      kind: 'speed', box: [S[0] - RB - 5, S[1] - RB - 5, 2 * RB + 10, 2 * RB + 10], minText: 10,
      colors: { chrome: ['light', '#c9cbce'], face: ['base', '#17181a'], ink: ['line', '#f1f1ef'] },
      svg: () => `${dial(S[0], S[1], RB)}<g data-p="scale"></g>${lcd(S[0] - 40, S[1] + 58, 80)}`,
      update(p, c, v) {
        if (v.cache.key === c.mph) return;
        v.cache.key = c.mph;
        const [max, step, every, size] = c.mph ? [160, 5, 20, 24] : [260, 10, 20, 19];
        let s = '';
        for (let k = 0; k <= max; k += step) {
          const a = ang(k, max), big = k % every === 0;
          s += line(S[0], S[1], a, RB - 2, RB - (big ? 15 : 8), big ? 4 : 2, 'var(--ink)');
          if (big && k > 0) s += label(S[0], S[1], a, RB - 34, k, size, 'var(--ink)', 'font-weight="700"');
        }
        s += `<text x="${S[0]}" y="${S[1] - 42}" text-anchor="middle" fill="var(--ink)" font-size="13" ${FONT}>${c.mph ? 'mph' : 'km/h'}</text>`;
        p.scale.innerHTML = s;
      },
    }),
    speed: part({
      kind: 'speed', box: [S[0] - 40, S[1] + 58, 80, 24], minText: 16,
      colors: { digits: ['glow', '#ff3a22'] },
      svg: () => `<text data-p="t" x="${S[0] + 34}" y="${S[1] + 77}" text-anchor="end" fill="var(--digits)" font-size="18" font-family="Consolas, Courier New, monospace">0</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed)); },
    }),
    // The display between the dials shows the gear.
    gear: part({
      kind: 'gear', box: [262, 98, 64, 104], minText: 20,
      colors: { win: [null, '#08090a'], digits: ['glow', '#ff3a22'] },
      svg: () => `<rect x="264" y="100" width="60" height="100" rx="3" fill="var(--win)" stroke="#2a2b2d" stroke-width="2"/>
        <text data-p="t" x="294" y="168" text-anchor="middle" fill="var(--digits)" font-size="48" font-weight="700" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    rpmNeedle: part({
      kind: 'rpm', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#e8321e'] },
      svg: () => needle(T[0], T[1], RB - 10, 15),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.rpm, Math.max(7000, c.dialMax)))} ${T[0]} ${T[1]})`); },
    }),
    speedNeedle: part({
      kind: 'speed', box: [S[0] - RB, S[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#e8321e'] },
      svg: () => needle(S[0], S[1], RB - 10, 15),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.speed, c.mph ? 160 : 260))} ${S[0]} ${S[1]})`); },
    }),
    boost: part({
      kind: 'boost', box: [M1[0] - RM - 5, M1[1] - RM - 5, 2 * RM + 10, 2 * RM + 10], minText: 10,
      colors: { chrome: ['light', '#c9cbce'], face: ['base', '#17181a'], ink: ['line', '#f1f1ef'], red: ['warn', '#e8321e'], needle: ['warn', '#e8321e'] },
      svg: () => small(M1[0], M1[1], '−', '+', 'BOOST'),
      update(p, c, v) { smallTo(v, p, M1[0], M1[1], c.boost); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [M2[0] - RM - 5, M2[1] - RM - 5, 2 * RM + 10, 2 * RM + 10], minText: 10,
      colors: { chrome: ['light', '#c9cbce'], face: ['base', '#17181a'], ink: ['line', '#f1f1ef'], red: ['warn', '#e8321e'], needle: ['warn', '#e8321e'] },
      svg: () => small(M2[0], M2[1], 'E', 'F', 'N₂O'),
      update(p, c, v) { smallTo(v, p, M2[0], M2[1], c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  R.addSet({
    id: 'a3',
    name: 'A3 8P',
    order: 72,
    palette: { base: '#17181a', dark: '#101112', line: '#f1f1ef', light: '#c9cbce', text: '#f1f1ef', accent: '#e8321e', warn: '#e8321e', glow: '#ff3a22', nitro: '#3c7fd0' },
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
