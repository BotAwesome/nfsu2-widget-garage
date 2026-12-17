// Escalade: the cluster of the Cadillac Escalade (2003-2006), redrawn from scratch in SVG. A big half-round
// speedometer under a chrome arc with a second scale inside, a tach on the left with its own chrome arc, small dials on
// the right and the cyan PRND strip. For the game: the small dials show boost and nitrous, the strip the gear (R, N, D
// and the gear in drive); the red end of the tach glows at the shift point (steadily). Drawn at 0.8 of its size.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr } = R.h;

  const K = 0.8, ORIGIN = [1392, 850];
  const part = (p) => ({ k: K, at: [+(ORIGIN[0] + p.box[0] * K).toFixed(1), +(ORIGIN[1] + p.box[1] * K).toFixed(1)], ...p });
  const S = [318, 150], RS = 122, T = [112, 178], RT = 94, G1 = [548, 92], G2 = [548, 196], RG = 46;
  const FONT = 'font-family="Arial Narrow, Roboto Condensed, Arial, sans-serif"';
  const angS = (v, max) => 180 + 180 * clamp(v / max, 0, 1);
  const tachMax = (c) => Math.max(6000, c.dialMax);
  const angT = (rpm, max) => 110 + 170 * clamp(rpm / max, 0, 1);
  const line = (cx, cy, a, r0, r1, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  const label = (cx, cy, a, r, s, size, col) => {
    const [x, y] = pt(cx, cy, r, a);
    return `<text x="${f1(x)}" y="${f1(y + size * 0.36)}" text-anchor="middle" fill="${col}" font-size="${size}" ${FONT}>${s}</text>`;
  };
  const DEFS = `
    <linearGradient id="esc-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.45" stop-color="#9da0a4"/>
      <stop offset="0.55" stop-color="#55585c"/><stop offset="1" stop-color="#d9dbde"/></linearGradient>`;
  // A chrome band along an arc.
  const chrome = (cx, cy, r, a0, a1, w) => `<path d="${arc(cx, cy, r, a0, a1)}" fill="none" stroke="var(--chrome)" stroke-width="${w}" stroke-linecap="round"/>
    <path d="${arc(cx, cy, r, a0, a1)}" fill="none" stroke="url(#esc-chrome)" stroke-opacity="0.6" stroke-width="${w}" stroke-linecap="round"/>`;
  const needle = (cx, cy, len, hub) => `<g data-p="n" style="filter: drop-shadow(1px 2px 1.5px rgb(0 0 0 / 0.6))">
      <path d="M${cx - 10} ${cy - 2.4} L${cx + len} ${cy - 1} L${cx + len} ${cy + 1} L${cx - 10} ${cy + 2.4} Z" fill="var(--needle)"/></g>
    <circle cx="${cx}" cy="${cy}" r="${hub}" fill="#1c1d1f" stroke="#38393c" stroke-width="2"/>`;
  const small = (cx, cy, l0, l1, name) => {
    let t = '';
    for (let i = 0; i <= 4; i++) t += line(cx, cy, 215 + i * 27.5, RG - 2, RG - (i % 2 ? 8 : 12), i % 2 ? 2 : 3, i === 4 ? 'var(--red)' : 'var(--ink)');
    return `${t}${label(cx, cy, 200, RG - 22, l0, 16, 'var(--ink)')}${label(cx, cy, 340, RG - 22, l1, 16, 'var(--ink)')}
      <text x="${cx}" y="${cy + 26}" text-anchor="middle" fill="var(--ink)" font-size="14" ${FONT}>${name}</text>${needle(cx, cy, RG - 6, 8)}`;
  };
  const smallTo = (v, p, cx, cy, f) => attr(v, 'n', p.n, 'transform', `rotate(${f1(215 + 110 * clamp(f, 0, 1))} ${cx} ${cy})`);

  const parts = {
    panel: part({
      kind: 'deco', box: [0, 0, 630, 262],
      colors: { panel: ['dark', '#16181a'], face: ['base', '#1d2023'] },
      svg: () => `<rect x="2" y="2" width="626" height="258" rx="26" fill="var(--panel)"/>
        <circle cx="${S[0]}" cy="${S[1]}" r="${RS}" fill="var(--face)"/><circle cx="${T[0]}" cy="${T[1]}" r="${RT}" fill="var(--face)"/>
        <rect x="490" y="40" width="116" height="206" rx="20" fill="var(--face)"/>`,
    }),
    speedo: part({
      kind: 'speed', box: [S[0] - RS - 10, S[1] - RS - 10, 2 * RS + 20, RS + 70], minText: 14,
      colors: { chrome: ['light', '#c7cacd'], ink: ['line', '#eef1f2'] },
      svg: () => `${chrome(S[0], S[1], RS + 2, 180, 360, 12)}<g data-p="scale"></g>`,
      update(p, c, v) {
        if (v.cache.key === c.mph) return;
        v.cache.key = c.mph;
        const [max, step, every, size] = c.mph ? [120, 5, 20, 34] : [200, 10, 40, 30];
        const [imax, ievery, istep] = c.mph ? [180 / 1.609344, 40 / 1.609344, 40] : [120 * 1.609344, 20 * 1.609344, 20];
        let s = '';
        for (let k = 0; k <= max; k += step) {
          const a = angS(k, max), big = k % every === 0, mid = !big && k % 10 === 0;
          s += line(S[0], S[1], a, RS - 8, RS - (big ? 22 : mid ? 18 : 14), big ? 3.5 : 2, 'var(--ink)');
          if (big) s += label(S[0], S[1], a, RS - 42, k, size, 'var(--ink)');
        }
        s += `<path d="${arc(S[0], S[1], 64, 180, angS(imax, max))}" fill="none" stroke="var(--ink)" stroke-opacity="0.7" stroke-width="1.5"/>`;
        for (let i = 1; ; i++) {
          const k = i * ievery;
          if (k > imax + 1e-6) break;
          s += line(S[0], S[1], angS(k, max), 64, 70, 1.5, 'var(--ink)') + label(S[0], S[1], angS(k, max), 54, i * istep, 14, 'var(--ink)');
        }
        s += `<text x="${S[0]}" y="${S[1] + 22}" text-anchor="middle" fill="var(--ink)" font-size="18" ${FONT}>${c.mph ? 'MPH' : 'km/h'}</text>`;
        s += `<text x="${S[0]}" y="${S[1] - 26}" text-anchor="middle" fill="var(--ink)" font-size="14" ${FONT}>${c.mph ? 'km/h' : 'MPH'}</text>`;
        p.scale.innerHTML = s;
      },
    }),
    tach: part({
      kind: 'rpm', box: [T[0] - RT - 10, T[1] - RT - 10, RT + 40, 2 * RT + 6], minText: 14,
      colors: { chrome: ['light', '#c7cacd'], ink: ['line', '#eef1f2'], red: ['warn', '#e03a2a'] },
      svg: () => `${chrome(T[0], T[1], RT + 2, 112, 282, 10)}<g data-p="scale"></g>
        <text x="${T[0] + 30}" y="${T[1] + 36}" text-anchor="middle" fill="var(--ink)" font-size="15" ${FONT}>RPM / 1000</text>`,
      update(p, c, v) {
        const max = tachMax(c), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        let s = '';
        for (let rpm = 0; rpm <= max; rpm += 500) {
          const a = angT(rpm, max), big = rpm % 1000 === 0, col = rpm >= c.redline ? 'var(--red)' : 'var(--ink)';
          s += line(T[0], T[1], a, RT - 8, RT - (big ? 20 : 14), big ? 3.5 : 2, col);
          if (big) s += label(T[0], T[1], a, RT - 34, rpm / 1000, 21, col);
        }
        p.scale.innerHTML = s;
      },
    }),
    shift: part({
      kind: 'shift', box: [T[0] - RT, T[1] - RT, RT, 2 * RT],
      colors: { glow: ['warn', '#ff3a2a'] },
      svg: () => `<path data-p="g" fill="none" stroke="var(--glow)" stroke-width="8" opacity="0"/>`,
      update(p, c, v) {
        const max = tachMax(c);
        attr(v, 'd', p.g, 'd', arc(T[0], T[1], RT - 12, angT(c.redline, max), angT(max, max)));
        attr(v, 'o', p.g, 'opacity', c.shift ? '1' : '0');
        attr(v, 's', p.g, 'style', c.shift ? 'filter: drop-shadow(0 0 6px var(--glow))' : '');
      },
    }),
    // The PRND strip: R, N or D lights; in drive the gear stands lit after the D.
    gear: part({
      kind: 'gear', box: [S[0] - 70, S[1] + 26, 140, 34], minText: 22,
      colors: { lit: ['glow', '#38e0d2'], dim: [null, '#2c5552'] },
      svg: () => `<text x="${S[0]}" y="${S[1] + 52}" text-anchor="middle" font-size="24" font-weight="700" letter-spacing="3" font-family="Consolas, Courier New, monospace">
        <tspan data-p="r">R</tspan><tspan data-p="nn">N</tspan><tspan data-p="d">D</tspan><tspan data-p="g">1</tspan></text>`,
      update(p, c, v) {
        const on = (k, lit) => attr(v, k, p[k], 'fill', lit ? 'var(--lit)' : 'var(--dim)');
        on('r', c.gear < 0); on('nn', c.gear === 0); on('d', c.gear > 0); on('g', c.gear > 0);
        if (v.cache.g !== c.gear) { v.cache.g = c.gear; p.g.textContent = c.gear > 0 ? String(c.gear) : '1'; }
      },
    }),
    speedNeedle: part({
      kind: 'speed', box: [S[0] - RS, S[1] - RS, 2 * RS, RS + 20],
      colors: { needle: ['accent', '#f2f2ee'] },
      svg: () => needle(S[0], S[1], RS - 12, 14),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(angS(c.speed, c.mph ? 120 : 200))} ${S[0]} ${S[1]})`); },
    }),
    rpmNeedle: part({
      kind: 'rpm', box: [T[0] - RT, T[1] - RT, RT + 20, 2 * RT],
      colors: { needle: ['accent', '#f2f2ee'] },
      svg: () => needle(T[0], T[1], RT - 12, 12),
      update(p, c, v) { const max = tachMax(c); attr(v, 'n', p.n, 'transform', `rotate(${f1(angT(c.rpm, max))} ${T[0]} ${T[1]})`); },
    }),
    boost: part({
      kind: 'boost', box: [G1[0] - RG, G1[1] - RG, 2 * RG, RG + 34], minText: 14,
      colors: { ink: ['line', '#eef1f2'], red: ['warn', '#e03a2a'], needle: ['accent', '#f2f2ee'] },
      svg: () => small(G1[0], G1[1], '−', '+', 'BOOST'),
      update(p, c, v) { smallTo(v, p, G1[0], G1[1], c.boost); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [G2[0] - RG, G2[1] - RG, 2 * RG, RG + 34], minText: 14,
      colors: { ink: ['line', '#eef1f2'], red: ['warn', '#e03a2a'], needle: ['accent', '#f2f2ee'] },
      svg: () => small(G2[0], G2[1], 'E', 'F', 'N₂O'),
      update(p, c, v) { smallTo(v, p, G2[0], G2[1], c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  R.addSet({
    id: 'escalade',
    name: 'Escalade',
    order: 74,
    defs: DEFS,
    palette: { base: '#1d2023', dark: '#16181a', line: '#eef1f2', light: '#c7cacd', text: '#eef1f2', accent: '#f2f2ee', warn: '#e03a2a', glow: '#38e0d2', nitro: '#3c7fd0' },
    themes: {
      original: { palette: {} },
      blue: { palette: { line: '#9fd8ff', text: '#9fd8ff', glow: '#5fc8ff' } },
      amber: { palette: { line: '#ffcf7a', text: '#ffcf7a', glow: '#ffb347' } },
    },
    palettes: { original: {}, gold: { light: '#d4b46a' }, black: { light: '#4a4c50' } },
    layout: [
      { folder: 'folder.readout', children: ['speedNeedle', 'rpmNeedle', 'gear', 'shift', 'speedo', 'tach'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['panel'] },
    ],
    parts,
  });
})();
