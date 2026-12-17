// RSX: the cluster of the Acura RSX Type-S (2003), redrawn from scratch in SVG. Silver faces in chrome rings, dark
// red italic numerals and red needles; a dashed inner scale in the other unit. For the game: the temperature gauge
// shows boost, the fuel gauge nitrous, the red LCD the gear; the red band of the tach lights at the shift point
// (steadily). Drawn in reference pixels (k = 1).
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const ORIGIN = [1385, 845];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const T = [160, 106], S = [365, 106], RB = 100, A0 = 100, SW = 260;
  const SL = [48, 158], SR = [477, 158], RSM = 40;
  const FONT = 'font-family="Arial, Helvetica, sans-serif"';
  const ang = (v, max) => A0 + SW * clamp(v / max, 0, 1);
  const line = (cx, cy, a, r0, r1, w, col, extra = '') => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"${extra}/>`;
  };
  const label = (cx, cy, a, r, s, size, col, more = '') => {
    const [x, y] = pt(cx, cy, r, a);
    return `<text x="${f1(x)}" y="${f1(y + size * 0.36)}" text-anchor="middle" fill="${col}" font-size="${size}" ${more} ${FONT}>${s}</text>`;
  };
  const DEFS = `
    <radialGradient id="rsx-face" cx="0.45" cy="0.4" r="0.65"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/>
      <stop offset="0.7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></radialGradient>
    <linearGradient id="rsx-chrome" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.9"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="0.6" stop-color="#000" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0.5"/></linearGradient>
    <radialGradient id="rsx-hub" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#fafafa"/><stop offset="0.6" stop-color="#9a9b9d"/>
      <stop offset="1" stop-color="#5a5b5e"/></radialGradient>`;
  // A round instrument: chrome ring and silver face.
  const dial = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="var(--chrome)"/><circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="url(#rsx-chrome)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--face)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#rsx-face)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#000" stroke-opacity="0.45" stroke-width="2"/>`;
  const needle = (cx, cy, len, hub) => `<g data-p="n" style="filter: drop-shadow(1px 2px 1.5px rgb(0 0 0 / 0.45))">
      <path d="M${cx} ${cy - 3} L${cx + len} ${cy - 1} L${cx + len} ${cy + 1} L${cx} ${cy + 3} Z" fill="var(--needle)"/></g>
    <circle cx="${cx}" cy="${cy}" r="${hub}" fill="url(#rsx-hub)"/><circle cx="${cx}" cy="${cy}" r="${hub}" fill="none" stroke="#3a3b3d" stroke-width="1.5"/>`;
  // A small gauge: scale over the upper left from 170 to 290 degrees, a dark segment below with the name.
  const small = (cx, cy, l0, l1, name) => {
    let t = '';
    for (let i = 0; i <= 12; i++) t += line(cx, cy, 170 + i * 10, RSM - 4, RSM - (i % 6 === 0 ? 12 : 8), i % 6 === 0 ? 2.4 : 1.4, i % 6 === 0 ? 'var(--ink)' : 'var(--red)');
    return `${dial(cx, cy, RSM)}<path d="M${f1(pt(cx, cy, RSM, 5)[0])} ${f1(pt(cx, cy, RSM, 5)[1])} ${arc(cx, cy, RSM, 5, 150).replace(/^M[^A]*/, '')} L${cx} ${cy} Z" fill="var(--seg)"/>
      ${t}${label(cx, cy, 168, RSM - 21, l0, 12, 'var(--ink)', 'font-weight="700"')}${label(cx, cy, 292, RSM - 21, l1, 12, 'var(--ink)', 'font-weight="700"')}
      <text x="${cx + 4}" y="${cy + 28}" text-anchor="middle" fill="#f2f2f2" font-size="10" letter-spacing="0.5" ${FONT}>${name}</text>
      ${needle(cx, cy, RSM - 8, 11)}`;
  };
  const smallTo = (v, p, cx, cy, f) => attr(v, 'n', p.n, 'transform', `rotate(${f1(170 + 120 * clamp(f, 0, 1))} ${cx} ${cy})`);

  const parts = {
    panel: part({
      kind: 'deco', box: [0, 0, 525, 215],
      colors: { panel: ['dark', '#0e0e0f'] },
      svg: () => `<path d="M6 120 Q6 64 52 60 L74 30 Q160 -6 262 26 Q365 -6 452 30 L474 60 Q520 64 520 120 L520 200 Q520 212 506 212 L20 212 Q6 212 6 200 Z" fill="var(--panel)"/>`,
    }),
    tach: part({
      kind: 'rpm', box: [T[0] - RB - 7, T[1] - RB - 7, 2 * RB + 14, 2 * RB + 14], minText: 10,
      colors: { chrome: ['light', '#d7d8da'], face: ['base', '#e9e9e6'], ink: ['line', '#3b0d0d'], num: ['accent', '#8e1b1b'], red: ['warn', '#c81e1e'] },
      svg: () => `${dial(T[0], T[1], RB)}<g data-p="scale"></g>
        <text x="${T[0]}" y="${T[1] - 34}" text-anchor="middle" fill="#3a3a3a" font-size="13" ${FONT}>x1000r/min</text>`,
      update(p, c, v) {
        const max = Math.max(9000, c.dialMax), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        let s = `<path d="${arc(T[0], T[1], RB - 9, ang(c.redline, max), A0 + SW)}" fill="none" stroke="var(--red)" stroke-width="7"/>`;
        for (let rpm = 0; rpm <= max; rpm += 250) {
          const a = ang(rpm, max), lvl = rpm % 1000 === 0 ? 2 : rpm % 500 === 0 ? 1 : 0;
          s += line(T[0], T[1], a, RB - 3, RB - [7, 10, 14][lvl], [1.2, 1.8, 3][lvl], lvl === 2 ? 'var(--ink)' : 'var(--num)');
          if (lvl === 2) s += label(T[0], T[1], a, RB - 31, rpm / 1000, 25, 'var(--num)', 'font-weight="700" font-style="italic"');
        }
        p.scale.innerHTML = s;
      },
    }),
    // The red band of the tach glows at the shift point and stays lit.
    shift: part({
      kind: 'shift', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { glow: ['glow', '#ff2a1a'] },
      svg: () => `<path data-p="g" fill="none" stroke="var(--glow)" stroke-width="8" opacity="0"/>`,
      update(p, c, v) {
        const max = Math.max(9000, c.dialMax);
        attr(v, 'd', p.g, 'd', arc(T[0], T[1], RB - 9, ang(c.redline, max), A0 + SW));
        attr(v, 'o', p.g, 'opacity', c.shift ? '1' : '0');
        attr(v, 's', p.g, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : '');
      },
    }),
    speedo: part({
      kind: 'speed', box: [S[0] - RB - 7, S[1] - RB - 7, 2 * RB + 14, 2 * RB + 14], minText: 10,
      colors: { chrome: ['light', '#d7d8da'], face: ['base', '#e9e9e6'], ink: ['line', '#3b0d0d'], num: ['accent', '#8e1b1b'] },
      svg: () => `${dial(S[0], S[1], RB)}<g data-p="scale"></g>`,
      update(p, c, v) {
        if (v.cache.key === c.mph) return;
        v.cache.key = c.mph;
        // Outer: the chosen unit; inner, dashed: the other one.
        const [max, step, every] = c.mph ? [160, 2.5, 20] : [260, 5, 20];
        const [imax, ievery] = c.mph ? [260 / 1.609344, 20 / 1.609344] : [160 * 1.609344, 20 * 1.609344];
        let s = '';
        for (let k = 0; k <= max + 1e-6; k += step) {
          const a = ang(k, max), lvl = k % every === 0 ? 2 : k % 10 === 0 ? 1 : 0;
          s += line(S[0], S[1], a, RB - 3, RB - [6, 9, 13][lvl], [1.1, 1.8, 3][lvl], lvl === 2 ? 'var(--ink)' : 'var(--num)');
          if (lvl === 2 && k > 0) s += label(S[0], S[1], a, RB - 30, k, c.mph ? 23 : 18, 'var(--num)', 'font-weight="700" font-style="italic"');
        }
        s += `<path d="${arc(S[0], S[1], 58, A0, ang(imax, max))}" fill="none" stroke="#6a6a6a" stroke-width="1.2" stroke-dasharray="3 3"/>`;
        for (let i = 1; ; i++) {
          const k = i * ievery;
          if (k > imax + 1e-6) break;
          s += label(S[0], S[1], ang(k, max), 47, i * 20, 10, '#555');
        }
        s += `<text x="${S[0] + 62}" y="${S[1] + 36}" text-anchor="middle" fill="#3a3a3a" font-size="14" ${FONT}>${c.mph ? 'mph' : 'km/h'}</text>`;
        s += `<text x="${S[0] + 26}" y="${S[1] + 60}" text-anchor="middle" fill="#666" font-size="10" ${FONT}>${c.mph ? 'km/h' : 'mph'}</text>`;
        p.scale.innerHTML = s;
      },
    }),
    gear: part({
      kind: 'gear', box: [474, 84, 46, 28], minText: 16,
      colors: { win: ['dark', '#0e0e0f'], digits: ['glow', '#ff2a1a'] },
      svg: () => `<rect x="476" y="86" width="42" height="24" rx="3" fill="#1a0505" stroke="#2a2a2a"/>
        <text data-p="t" x="497" y="105" text-anchor="middle" fill="var(--digits)" font-size="20" font-family="Consolas, Courier New, monospace" style="filter: drop-shadow(0 0 2px var(--digits))">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    rpmNeedle: part({
      kind: 'rpm', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#d81f1f'] },
      svg: () => needle(T[0], T[1], RB - 8, 24),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.rpm, Math.max(9000, c.dialMax)))} ${T[0]} ${T[1]})`); },
    }),
    speedNeedle: part({
      kind: 'speed', box: [S[0] - RB, S[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#d81f1f'] },
      svg: () => needle(S[0], S[1], RB - 8, 24),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.speed, c.mph ? 160 : 260))} ${S[0]} ${S[1]})`); },
    }),
    boost: part({
      kind: 'boost', box: [SL[0] - RSM - 7, SL[1] - RSM - 7, 2 * RSM + 14, 2 * RSM + 14], minText: 10,
      colors: { chrome: ['light', '#d7d8da'], face: ['base', '#e9e9e6'], ink: ['line', '#3b0d0d'], red: ['accent', '#8e1b1b'], seg: [null, '#5b5c5e'], needle: ['warn', '#d81f1f'] },
      svg: () => small(SL[0], SL[1], 'L', 'H', 'BOOST'),
      update(p, c, v) { smallTo(v, p, SL[0], SL[1], c.boost); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [SR[0] - RSM - 7, SR[1] - RSM - 7, 2 * RSM + 14, 2 * RSM + 14], minText: 10,
      colors: { chrome: ['light', '#d7d8da'], face: ['base', '#e9e9e6'], ink: ['line', '#3b0d0d'], red: ['accent', '#8e1b1b'], seg: [null, '#5b5c5e'], needle: ['warn', '#d81f1f'] },
      svg: () => small(SR[0], SR[1], 'E', 'F', 'N₂O'),
      update(p, c, v) { smallTo(v, p, SR[0], SR[1], c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  R.addSet({
    id: 'rsx',
    name: 'RSX Type-S',
    order: 71,
    defs: DEFS,
    palette: { base: '#e9e9e6', dark: '#0e0e0f', line: '#3b0d0d', light: '#d7d8da', text: '#f2f2f2', accent: '#8e1b1b', warn: '#d81f1f', glow: '#ff2a1a', nitro: '#3c7fd0' },
    themes: {
      original: { palette: {} },
      black: { palette: { base: '#2a2b2d', line: '#f2f2f2', accent: '#ff4a3a' } },
      blue: { palette: { base: '#dfe6ee', accent: '#1d3f8e', line: '#0d1b3b', warn: '#e0301e' } },
    },
    palettes: { original: {}, chrome: { light: '#eef0f2' }, gold: { light: '#d4b46a' } },
    layout: [
      { folder: 'folder.readout', children: ['speedNeedle', 'rpmNeedle', 'gear', 'shift', 'speedo', 'tach'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['panel'] },
    ],
    parts,
  });
})();
