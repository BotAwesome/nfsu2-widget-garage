// TT: the cluster of the Audi TT 8N (2004), redrawn from scratch in SVG. Black dials in wide chrome rings, grey
// numerals, red needles on studded aluminium hubs, a red block at the end of the tach (x100) and a red display in the
// middle. For the game: the small dials show boost and nitrous, the display the gear, the red LCD of the speedometer
// the speed; the red block glows at the shift point (steadily). Drawn at 0.68 of its size.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const K = 0.68, ORIGIN = [1428, 865];
  const part = (p) => ({ k: K, at: [+(ORIGIN[0] + p.box[0] * K).toFixed(1), +(ORIGIN[1] + p.box[1] * K).toFixed(1)], ...p });
  const T = [150, 150], S = [560, 150], RB = 122, M1 = [298, 62], M2 = [412, 62], RM = 46;
  const FONT = 'font-family="DIN Alternate, Bahnschrift, Arial Narrow, Arial, sans-serif"';
  // Tach: 0 at 170 degrees, 7000 rpm 205 degrees on; more rpm go on at the same pace (at most 270 degrees).
  const tachMax = (c) => Math.max(7000, c.dialMax);
  const angT = (rpm, max) => 170 + Math.min(270, (205 * max) / 7000) * clamp(rpm / max, 0, 1);
  const angS = (v, max) => 140 + 260 * clamp(v / max, 0, 1);
  const line = (cx, cy, a, r0, r1, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  const label = (cx, cy, a, r, s, size, col) => {
    const [x, y] = pt(cx, cy, r, a);
    return `<text x="${f1(x)}" y="${f1(y + size * 0.36)}" text-anchor="middle" fill="${col}" font-size="${size}" ${FONT}>${s}</text>`;
  };
  const DEFS = `
    <linearGradient id="tt-chrome" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/>
      <stop offset="0.45" stop-color="#fff" stop-opacity="0.05"/><stop offset="0.55" stop-color="#000" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0.45"/></linearGradient>
    <radialGradient id="tt-alu" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#f4f4f4"/><stop offset="0.7" stop-color="#a9abae"/>
      <stop offset="1" stop-color="#6c6e71"/></radialGradient>`;
  const dial = (cx, cy, r, ring) => `<circle cx="${cx}" cy="${cy}" r="${r + ring}" fill="var(--chrome)"/><circle cx="${cx}" cy="${cy}" r="${r + ring}" fill="url(#tt-chrome)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--face)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#000" stroke-width="2"/>`;
  // The studded aluminium hub of the TT.
  const hub = (cx, cy, r) => {
    let studs = '';
    for (let i = 0; i < 8; i++) { const [x, y] = pt(cx, cy, r * 0.72, i * 45 + 22.5); studs += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.08)}" fill="#7a7c80"/>`; }
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#tt-alu)" stroke="#55575a" stroke-width="1.5"/>${studs}`;
  };
  const needle = (cx, cy, len, r) => `<g data-p="n" style="filter: drop-shadow(1px 2px 1.5px rgb(0 0 0 / 0.5))">
      <path d="M${cx} ${cy - 4} L${cx + len} ${cy - 1.4} L${cx + len} ${cy + 1.4} L${cx} ${cy + 4} Z" fill="var(--needle)"/></g>${hub(cx, cy, r)}`;
  const small = (cx, cy, l0, l1, name) => {
    let t = '';
    for (let i = 0; i <= 4; i++) t += line(cx, cy, 215 + i * 27.5, RM - 4, RM - (i % 2 ? 11 : 15), i % 2 ? 2.4 : 3.4, 'var(--ink)');
    return `${dial(cx, cy, RM, 9)}${t}${label(cx, cy, 190, RM - 20, l0, 16, 'var(--ink)')}${label(cx, cy, 350, RM - 20, l1, 16, 'var(--ink)')}
      <text x="${cx}" y="${cy + 30}" text-anchor="middle" fill="var(--ink)" font-size="15" ${FONT}>${name}</text>${needle(cx, cy, RM - 8, 13)}`;
  };
  const smallTo = (v, p, cx, cy, f) => attr(v, 'n', p.n, 'transform', `rotate(${f1(215 + 110 * clamp(f, 0, 1))} ${cx} ${cy})`);
  const redBlock = (c, max, r0, r1) => {
    const a0 = angT(c.redline, max), a1 = angT(max, max);
    const [x0, y0] = pt(T[0], T[1], r1, a0), [x1, y1] = pt(T[0], T[1], r1, a1), [x2, y2] = pt(T[0], T[1], r0, a1), [x3, y3] = pt(T[0], T[1], r0, a0);
    return `M${f1(x0)} ${f1(y0)} A${r1} ${r1} 0 0 1 ${f1(x1)} ${f1(y1)} L${f1(x2)} ${f1(y2)} A${r0} ${r0} 0 0 0 ${f1(x3)} ${f1(y3)} Z`;
  };

  const parts = {
    panel: part({
      kind: 'deco', box: [0, 0, 712, 300],
      colors: { panel: ['dark', '#232426'] },
      svg: () => `<path d="M8 160 Q8 20 150 14 L560 14 Q704 20 704 160 Q704 290 560 292 L150 292 Q8 290 8 160 Z" fill="var(--panel)"/>`,
    }),
    tach: part({
      kind: 'rpm', box: [T[0] - RB - 14, T[1] - RB - 14, 2 * RB + 28, 2 * RB + 28], minText: 15,
      colors: { chrome: ['light', '#cfd1d4'], face: ['base', '#1b1c1e'], ink: ['line', '#d9dadc'], red: ['warn', '#e4261c'] },
      svg: () => `${dial(T[0], T[1], RB, 14)}<g data-p="scale"></g>
        <text x="${T[0] - 46}" y="${T[1] + 34}" text-anchor="middle" fill="var(--ink)" font-size="16" ${FONT}>1/min</text>
        <text x="${T[0] - 46}" y="${T[1] + 52}" text-anchor="middle" fill="var(--ink)" font-size="16" ${FONT}>x100</text>
        <rect x="${T[0] - 4}" y="${T[1] + 62}" width="70" height="32" rx="2" fill="#0a0a0b" stroke="#3a3b3d"/>`,
      update(p, c, v) {
        const max = tachMax(c), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        let s = `<path d="${redBlock(c, max, RB - 36, RB - 2)}" fill="var(--red)"/>`;
        for (let rpm = 0; rpm <= max; rpm += 500) {
          const a = angT(rpm, max), big = rpm % 1000 === 0;
          s += line(T[0], T[1], a, RB - 2, RB - (big ? 16 : 9), big ? 4 : 2.5, 'var(--ink)');
          if (big) s += label(T[0], T[1], a, RB - 38, rpm / 100, 28, 'var(--ink)');
        }
        p.scale.innerHTML = s;
      },
    }),
    // The red block at the end of the tach glows at the shift point and stays lit.
    shift: part({
      kind: 'shift', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { glow: ['glow', '#ff3324'] },
      svg: () => `<path data-p="g" fill="var(--glow)" opacity="0"/>`,
      update(p, c, v) {
        attr(v, 'd', p.g, 'd', redBlock(c, tachMax(c), RB - 36, RB - 2));
        attr(v, 'o', p.g, 'opacity', c.shift ? '1' : '0');
        attr(v, 's', p.g, 'style', c.shift ? 'filter: drop-shadow(0 0 8px var(--glow))' : '');
      },
    }),
    speedo: part({
      kind: 'speed', box: [S[0] - RB - 14, S[1] - RB - 14, 2 * RB + 28, 2 * RB + 28], minText: 15,
      colors: { chrome: ['light', '#cfd1d4'], face: ['base', '#1b1c1e'], ink: ['line', '#d9dadc'], red: ['warn', '#e4261c'] },
      svg: () => `${dial(S[0], S[1], RB, 14)}<g data-p="scale"></g>
        <rect x="${S[0] - 36}" y="${S[1] + 62}" width="80" height="32" rx="2" fill="#0a0a0b" stroke="#3a3b3d"/>`,
      update(p, c, v) {
        if (v.cache.key === c.mph) return;
        v.cache.key = c.mph;
        const [max, step, every, size] = c.mph ? [160, 10, 20, 30] : [260, 10, 20, 21];
        const [imax, ievery] = c.mph ? [260 / 1.609344, 40 / 1.609344] : [160 * 1.609344, 20 * 1.609344];
        let s = '';
        for (let k = 0; k <= max; k += step) {
          const a = angS(k, max), big = k % every === 0;
          s += line(S[0], S[1], a, RB - 2, RB - (big ? 16 : 9), big ? 4 : 2.5, 'var(--ink)');
          if (big) s += label(S[0], S[1], a, RB - 36, k, size, 'var(--ink)');
        }
        // the other unit, small and red, further in
        for (let i = 1; ; i++) {
          const k = i * ievery;
          if (k > imax + 1e-6) break;
          s += line(S[0], S[1], angS(k, max), RB - 52, RB - 58, 2.5, 'var(--red)') + label(S[0], S[1], angS(k, max), RB - 70, c.mph ? i * 40 : i * 20, 15, 'var(--red)');
        }
        s += `<text x="${S[0] + 4}" y="${S[1] + 54}" text-anchor="middle" fill="var(--ink)" font-size="20" ${FONT}>${c.mph ? 'MPH' : 'km/h'}</text>`;
        p.scale.innerHTML = s;
      },
    }),
    speed: part({
      kind: 'speed', box: [S[0] - 36, S[1] + 62, 80, 32], minText: 18,
      colors: { digits: ['glow', '#ff3324'] },
      svg: () => `<text data-p="t" x="${S[0] + 38}" y="${S[1] + 86}" text-anchor="end" fill="var(--digits)" font-size="22" font-family="Consolas, Courier New, monospace">0</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed)); },
    }),
    gear: part({
      kind: 'gear', box: [306, 140, 98, 140], minText: 30,
      colors: { digits: ['glow', '#ff3324'] },
      svg: () => `<rect x="308" y="142" width="94" height="136" rx="4" fill="#b8140e"/>
        <rect x="314" y="148" width="82" height="124" rx="2" fill="#e01d14"/>
        <path d="M314 196 H396 M314 256 H396" stroke="#8a0d08" stroke-width="2"/>
        <text data-p="t" x="355" y="242" text-anchor="middle" fill="#5c0704" font-size="56" font-weight="700" font-family="Consolas, Courier New, monospace">N</text>
        <text x="355" y="180" text-anchor="middle" fill="#5c0704" font-size="20" font-family="Consolas, Courier New, monospace">GEAR</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    lamps: part({
      kind: 'lamps', box: [298, 112, 116, 32],
      colors: { on: [null, '#3fbf5f'], off: [null, '#3c5a46'] },
      svg: () => `<path data-p="l" d="M302 128 L318 116 V122 H332 V134 H318 V140 Z"/><path data-p="r" d="M408 128 L392 116 V122 H378 V134 H392 V140 Z"/>`,
      update(p, c, v) {
        for (const [k, on] of [['l', c.sigL], ['r', c.sigR]]) {
          attr(v, k, p[k], 'fill', on ? 'var(--on)' : 'var(--off)');
          attr(v, k, p[k], 'opacity', on ? '1' : '0.5');
        }
      },
    }),
    rpmNeedle: part({
      kind: 'rpm', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#e4261c'] },
      svg: () => needle(T[0], T[1], RB - 10, 24),
      update(p, c, v) { const max = tachMax(c); attr(v, 'n', p.n, 'transform', `rotate(${f1(angT(c.rpm, max))} ${T[0]} ${T[1]})`); },
    }),
    speedNeedle: part({
      kind: 'speed', box: [S[0] - RB, S[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#e4261c'] },
      svg: () => needle(S[0], S[1], RB - 10, 24),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(angS(c.speed, c.mph ? 160 : 260))} ${S[0]} ${S[1]})`); },
    }),
    boost: part({
      kind: 'boost', box: [M1[0] - RM - 9, M1[1] - RM - 9, 2 * RM + 18, 2 * RM + 18], minText: 15,
      colors: { chrome: ['light', '#cfd1d4'], face: ['base', '#1b1c1e'], ink: ['line', '#d9dadc'], needle: ['warn', '#e4261c'] },
      svg: () => small(M1[0], M1[1], '−', '+', 'BOOST'),
      update(p, c, v) { smallTo(v, p, M1[0], M1[1], c.boost); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [M2[0] - RM - 9, M2[1] - RM - 9, 2 * RM + 18, 2 * RM + 18], minText: 15,
      colors: { chrome: ['light', '#cfd1d4'], face: ['base', '#1b1c1e'], ink: ['line', '#d9dadc'], needle: ['warn', '#e4261c'] },
      svg: () => small(M2[0], M2[1], 'E', 'F', 'N₂O'),
      update(p, c, v) { smallTo(v, p, M2[0], M2[1], c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  R.addSet({
    id: 'tt',
    name: 'TT 8N',
    order: 73,
    defs: DEFS,
    palette: { base: '#1b1c1e', dark: '#232426', line: '#d9dadc', light: '#cfd1d4', text: '#d9dadc', accent: '#e4261c', warn: '#e4261c', glow: '#ff3324', nitro: '#3c7fd0' },
    themes: {
      original: { palette: {} },
      red: { palette: { line: '#ff6a4a', text: '#ff6a4a' } },
      white: { palette: { base: '#e6e6e3', line: '#1b1b1b', text: '#1b1b1b' } },
    },
    palettes: { original: {}, black: { light: '#3c3d40' }, gold: { light: '#d4b46a' } },
    layout: [
      { folder: 'folder.readout', children: ['speedNeedle', 'rpmNeedle', 'speed', 'gear', 'lamps', 'shift', 'speedo', 'tach'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['panel'] },
    ],
    parts,
  });
})();
