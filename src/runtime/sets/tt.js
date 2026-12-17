// TT: the cluster of the Audi TT 8N (2004), redrawn from scratch in SVG. Two black dials in wide aluminium rings, light
// grey numerals, broad red needles on studded aluminium hubs, two small dials and a lit red display between them. Fitted
// to the game: the small dials show boost and nitrous, the display the gear, the red LCD the speed, the arrows the turn
// signals; the red block of the tach glows at the shift point (steadily). The speed scale follows the game's unit and
// the car's top speed, the small red numbers show the other unit.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, attr, text, dialSpeed } = R.h;

  const K = 0.66, ORIGIN = [1434, 855];
  const part = (p) => ({ k: K, at: [+(ORIGIN[0] + p.box[0] * K).toFixed(1), +(ORIGIN[1] + p.box[1] * K).toFixed(1)], ...p });
  const T = [146, 180], S = [574, 180], M1 = [308, 60], M2 = [412, 60], RB = 122, RM = 42;
  const FONT = 'font-family="DIN Alternate, Bahnschrift, Arial Narrow, Arial, sans-serif"';
  const LCD = 'font-family="Consolas, Courier New, monospace" font-weight="700"';
  // Tach: 0 at 152 degrees, 32.5 degrees per 1000 rpm like the original 0-7; big engines squeeze in up to 412 degrees.
  const tachMax = (c) => Math.max(7000, c.dialMax);
  const angT = (rpm, max) => 152 + Math.min(260, (32.5 * max) / 1000) * clamp(rpm / max, 0, 1);
  const speedMax = (c) => dialSpeed(c, [160, 200, 240, 280], [240, 280, 320, 400]);
  const angS = (v, max) => 140 + 260 * clamp(v / max, 0, 1);
  const line = (cx, cy, a, r0, r1, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  const words = (x, y, s, size, col) => `<text x="${f1(x)}" y="${f1(y + size * 0.35)}" text-anchor="middle" fill="${col}" font-size="${size}" ${FONT}>${s}</text>`;
  const label = (c, a, r, s, size, col) => { const [x, y] = pt(c[0], c[1], r, a); return words(x, y, s, size, col); };
  const DEFS = `
    <linearGradient id="tt-chrome" x1="0.15" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.9"/>
      <stop offset="0.4" stop-color="#fff" stop-opacity="0.1"/><stop offset="0.7" stop-color="#000" stop-opacity="0.3"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0.25"/></linearGradient>
    <radialGradient id="tt-face" cx="0.5" cy="0.5" r="0.5"><stop offset="0.7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
    <radialGradient id="tt-alu" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#f6f6f6"/><stop offset="0.7" stop-color="#b4b6b9"/>
      <stop offset="1" stop-color="#75777a"/></radialGradient>
    <linearGradient id="tt-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.09"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></linearGradient>
    <linearGradient id="tt-lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="1" stop-color="#000" stop-opacity="0.18"/></linearGradient>`;
  const dial = (c, r, ring) => `<circle cx="${c[0]}" cy="${c[1]}" r="${r + ring}" fill="var(--chrome)"/><circle cx="${c[0]}" cy="${c[1]}" r="${r + ring}" fill="url(#tt-chrome)"/>
    <circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="var(--face)"/><circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="url(#tt-face)"/>
    <circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="none" stroke="#000" stroke-opacity="0.7" stroke-width="2"/>`;
  // The studded aluminium hub of the TT.
  const hub = (cx, cy, r) => {
    let studs = '';
    for (let i = 0; i < 10; i++) { const [x, y] = pt(cx, cy, r * 0.76, i * 36); studs += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.07)}" fill="#808286"/>`; }
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#tt-alu)" stroke="#5c5e61" stroke-width="1.2"/>${studs}`;
  };
  const needle = ([cx, cy], len, r, w) => `<g data-p="n" style="filter: drop-shadow(1px 3px 2px rgb(0 0 0 / 0.55))">
      <path d="M${cx} ${cy - w} L${cx + len} ${cy - w * 0.5} L${cx + len} ${cy + w * 0.5} L${cx} ${cy + w} Z" fill="var(--needle)"/></g>${hub(cx, cy, r)}`;
  const small = (c, l0, l1, name) => {
    let t = '';
    for (let i = 0; i <= 4; i++) t += line(c[0], c[1], 215 + i * 27.5, RM - 4, RM - (i % 2 ? 10 : 14), i % 2 ? 2.4 : 3.6, 'var(--ink)');
    return `${dial(c, RM, 7)}${t}${label(c, 184, 28, l0, 18, 'var(--ink)')}${label(c, 356, 28, l1, 18, 'var(--ink)')}${words(c[0], c[1] + 27, name, 16, 'var(--ink)')}${needle(c, RM - 8, 10, 2.6)}`;
  };
  const smallTo = (v, p, c, f) => attr(v, 'n', p.n, 'transform', `rotate(${f1(215 + 110 * clamp(f, 0, 1))} ${c[0]} ${c[1]})`);
  // The red block at the end of the tach as in the original: its outer edge runs along the rim of the face, its inner
  // edge is straight, it ends a little past the last number; the marks and numbers on it are printed dark grey; the mark of the redline stays white above it.
  const block = (c, max) => {
    const per = angT(1000, max) - angT(0, max), a0 = angT(c.redline, max) + 0.06 * per, a1 = angT(max, max) + 0.42 * per, r0 = 66, r1 = RB;
    const [x0, y0] = pt(T[0], T[1], r1, a0), [x1, y1] = pt(T[0], T[1], r1, a1), [x2, y2] = pt(T[0], T[1], r0, a1), [x3, y3] = pt(T[0], T[1], r0, a0);
    return `M${f1(x0)} ${f1(y0)} A${r1} ${r1} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f1(x1)} ${f1(y1)} L${f1(x2)} ${f1(y2)} L${f1(x3)} ${f1(y3)} Z`;
  };
  const rpmMarks = (max, from, to, col) => {
    let s = '';
    for (let rpm = 0; rpm <= max; rpm += 500) {
      if (rpm < from || rpm >= to) continue;
      const a = angT(rpm, max), big = rpm % 1000 === 0;
      s += line(T[0], T[1], a, 118, big ? 105 : 110, big ? 4 : 2.6, col);
      if (big) s += label(T, a, 88, rpm / 100, max > 9000 ? 23 : 28, col);
    }
    return s;
  };
  const DARK = '#474747';

  const parts = {
    // The grey housing: an arch over the small dials, round at both ends.
    panel: part({
      kind: 'deco', box: [0, 0, 720, 326],
      colors: { panel: ['dark', '#36383b'] },
      svg: () => {
        const d = `M146 36 Q240 1 320 1 H400 Q480 1 574 36 A144 144 0 0 1 574 324 H146 A144 144 0 0 1 146 36 Z`;
        return `<path d="${d}" fill="var(--panel)"/><path d="${d}" fill="url(#tt-body)"/>`;
      },
    }),
    tach: part({
      kind: 'rpm', box: [T[0] - 132, T[1] - 132, 264, 264], minText: 16,
      colors: { chrome: ['light', '#cfd1d4'], face: ['base', '#1b1c1e'], ink: ['line', '#dcdddf'], red: ['warn', '#ec2418'] },
      svg: () => `${dial(T, RB, 10)}<g data-p="scale"></g>${words(T[0], T[1] + 62, '1/min', 17, 'var(--ink)')}${words(T[0], T[1] + 80, 'x100', 17, 'var(--ink)')}`,
      update(p, c, v) {
        const max = tachMax(c), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        p.scale.innerHTML = `<path d="${block(c, max)}" fill="var(--red)"/>${rpmMarks(max, 0, c.redline + 1, 'var(--ink)')}${rpmMarks(max, c.redline + 1, Infinity, DARK)}`;
      },
    }),
    // The red block glows at the shift point and stays lit.
    shift: part({
      kind: 'shift', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB], minText: 23,
      colors: { glow: ['glow', '#ff4030'] },
      svg: () => `<g data-p="g" opacity="0"><path data-p="b" fill="var(--glow)" style="filter: drop-shadow(0 0 9px var(--glow))"/><g data-p="t"></g></g>`,
      update(p, c, v) {
        const max = tachMax(c), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key !== key) { v.cache.key = key; p.b.setAttribute('d', block(c, max)); p.t.innerHTML = rpmMarks(max, c.redline + 1, Infinity, DARK); }
        attr(v, 'o', p.g, 'opacity', c.shift ? '1' : '0');
      },
    }),
    speedo: part({
      kind: 'speed', box: [S[0] - 132, S[1] - 132, 264, 264], minText: 16,
      colors: { chrome: ['light', '#cfd1d4'], face: ['base', '#1b1c1e'], ink: ['line', '#dcdddf'], red: ['warn', '#ff4a3c'] },
      svg: () => `${dial(S, RB, 10)}<g data-p="scale"></g>`,
      update(p, c, v) {
        const max = speedMax(c), key = `${c.mph}|${max}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        const every = max <= 160 ? 20 : max <= 320 ? 40 : 80, toInner = c.mph ? 1.609344 : 1 / 1.609344, imax = max * toInner, ievery = imax <= 160 ? 20 : imax <= 330 ? 40 : 80;
        let s = '';
        for (let i = 0; i <= (max / every) * 4; i++) {
          const k = (i * every) / 4, a = angS(k, max), lvl = i % 4 === 0 ? 2 : i % 2 === 0 ? 1 : 0;
          s += line(S[0], S[1], a, 118, [112, 109, 105][lvl], [2, 2.6, 4][lvl], 'var(--ink)');
          if (lvl === 2) s += label(S, a, 86, k, 26, 'var(--ink)');
        }
        for (let k = ievery; k <= imax + 1e-6; k += ievery) s += label(S, angS(k / toInner, max), 47, k, 15.5, 'var(--red)');
        p.scale.innerHTML = `${s}${words(S[0] - 25, S[1] + 51, c.mph ? 'MPH' : 'km/h', 18, 'var(--ink)')}${words(S[0] + 22, S[1] + 51, c.mph ? 'km/h' : 'mph', 16, 'var(--red)')}`;
      },
    }),
    speed: part({
      kind: 'speed', box: [S[0] - 40, S[1] + 64, 80, 40], minText: 34,
      colors: { win: [null, '#240807'], digits: ['glow', '#ff4030'] },
      svg: () => `<rect x="${S[0] - 39}" y="${S[1] + 65}" width="78" height="38" rx="3" fill="var(--win)" stroke="#3a3b3d"/>
        <text data-p="t" x="${S[0]}" y="${S[1] + 96}" text-anchor="middle" fill="var(--digits)" font-size="35" ${LCD}>0</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed)); },
    }),
    // The lit display between the dials: the gear, dark on red.
    gear: part({
      kind: 'gear', box: [306, 130, 108, 168], minText: 90,
      colors: { lit: ['glow', '#f0281c'], digits: [null, '#3d0502'] },
      svg: () => `<rect x="307" y="131" width="106" height="166" rx="7" fill="#1c1d1f" stroke="#0c0c0d" stroke-width="2"/><rect x="314" y="138" width="92" height="152" rx="3" fill="var(--lit)"/>
        <rect x="314" y="138" width="92" height="152" rx="3" fill="url(#tt-lit)"/><path d="M314 162 H406 M314 266 H406" stroke="var(--digits)" stroke-opacity="0.55" stroke-width="2"/>
        <text data-p="t" x="360" y="250" text-anchor="middle" fill="var(--digits)" font-size="104" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    lamps: part({
      kind: 'lamps', box: [218, 22, 284, 32],
      colors: { on: [null, '#3fd468'], off: [null, '#4d6b58'] },
      svg: () => `<path data-p="l" d="M220 38 L235 25 V32 H251 V44 H235 V51 Z"/><path data-p="r" d="M500 38 L485 25 V32 H469 V44 H485 V51 Z"/>`,
      update(p, c, v) {
        for (const [k, on] of [['l', c.sigL], ['r', c.sigR]]) {
          attr(v, k, p[k], 'fill', on ? 'var(--on)' : 'var(--off)');
          attr(v, `${k}o`, p[k], 'opacity', on ? '1' : '0.6');
        }
      },
    }),
    rpmNeedle: part({
      kind: 'rpm', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#ff2a1c'] },
      svg: () => needle(T, 108, 21, 4.6),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(angT(c.rpm, tachMax(c)))} ${T[0]} ${T[1]})`); },
    }),
    speedNeedle: part({
      kind: 'speed', box: [S[0] - RB, S[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#ff2a1c'] },
      svg: () => needle(S, 108, 21, 4.6),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(angS(c.speedRaw, speedMax(c)))} ${S[0]} ${S[1]})`); },
    }),
    boost: part({
      kind: 'boost', box: [M1[0] - 49, M1[1] - 49, 98, 98], minText: 16,
      colors: { chrome: ['light', '#cfd1d4'], face: ['base', '#1b1c1e'], ink: ['line', '#dcdddf'], needle: ['warn', '#ff2a1c'] },
      svg: () => small(M1, '−', '+', 'BOOST'),
      update(p, c, v) { smallTo(v, p, M1, c.boost); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [M2[0] - 49, M2[1] - 49, 98, 98], minText: 16,
      colors: { chrome: ['light', '#cfd1d4'], face: ['base', '#1b1c1e'], ink: ['line', '#dcdddf'], needle: ['warn', '#ff2a1c'] },
      svg: () => small(M2, 'E', 'F', 'N₂O'),
      update(p, c, v) { smallTo(v, p, M2, c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  R.addSet({
    id: 'tt',
    name: 'TT 8N',
    order: 73,
    defs: DEFS,
    palette: { base: '#1b1c1e', dark: '#36383b', line: '#dcdddf', light: '#cfd1d4', text: '#dcdddf', accent: '#ff2a1c', warn: '#ff2a1c', glow: '#ff4030', nitro: '#3c7fd0' },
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
