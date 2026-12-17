// RSX: the cluster of the Acura RSX Type-S (2003), redrawn from scratch in SVG. Two big silver dials in chrome rings
// with wide dark red numerals and needles with a black root, two small dials half below them, red LED digits. Fitted to
// the game: the water gauge shows boost, the fuel gauge nitrous, the odometer LEDs the speed, a window between the
// dials the gear; the red band of the tach glows at the shift point (steadily). The speed scale follows the game's
// unit and the car's top speed, the dashed inner scale shows the other unit.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text, dialSpeed } = R.h;

  const K = 0.86, ORIGIN = [1356, 840];
  const part = (p) => ({ k: K, at: [+(ORIGIN[0] + p.box[0] * K).toFixed(1), +(ORIGIN[1] + p.box[1] * K).toFixed(1)], ...p });
  const T = [209, 117], S = [434, 117], SL = [61, 200], SR = [582, 200], RB = 100, RSM = 44, A0 = 84, SW = 276;
  const FONT = 'font-family="Microgramma, Eurostile, Arial, Helvetica, sans-serif"';
  const LED = 'font-family="Consolas, Courier New, monospace" font-weight="700"';
  const ang = (v, max) => A0 + SW * clamp(v / max, 0, 1);
  const tachMax = (c) => Math.max(8000, c.dialMax);
  const speedMax = (c) => dialSpeed(c, [160, 200, 240, 280], [240, 280, 320, 400]);
  const line = (cx, cy, a, r0, r1, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  const words = (x, y, s, size, col, sx = 1, more = '') => `<text transform="translate(${f1(x)} ${f1(y + size * 0.36)}) scale(${sx} 1)" text-anchor="middle" fill="${col}" font-size="${size}" ${more} ${FONT}>${s}</text>`;
  const label = (c, a, r, s, size, col, sx, more) => { const [x, y] = pt(c[0], c[1], r, a); return words(x, y, s, size, col, sx, more); };
  const DEFS = `
    <radialGradient id="rsx-face" cx="0.36" cy="0.34" r="0.8"><stop offset="0" stop-color="#fff" stop-opacity="0.7"/>
      <stop offset="0.55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.3"/></radialGradient>
    <linearGradient id="rsx-chrome" x1="0.1" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.95"/>
      <stop offset="0.45" stop-color="#000" stop-opacity="0.12"/><stop offset="0.75" stop-color="#000" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0.35"/></linearGradient>
    <radialGradient id="rsx-cup" cx="0.5" cy="0.5" r="0.5"><stop offset="0.5" stop-color="#4a4b4e"/><stop offset="0.82" stop-color="#8e9093"/>
      <stop offset="1" stop-color="#c9cacb" stop-opacity="0.15"/></radialGradient>
    <radialGradient id="rsx-hub" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#fdfdfd"/><stop offset="0.6" stop-color="#b3b4b6"/>
      <stop offset="1" stop-color="#6a6b6e"/></radialGradient>`;
  // A round instrument: chrome ring and silver face.
  const dial = (c, r, w) => `<circle cx="${c[0]}" cy="${c[1]}" r="${r + w}" fill="var(--chrome)"/><circle cx="${c[0]}" cy="${c[1]}" r="${r + w}" fill="url(#rsx-chrome)"/>
    <circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="var(--face)"/><circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="url(#rsx-face)"/>
    <circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="none" stroke="#000" stroke-opacity="0.5" stroke-width="1.5"/>`;
  // The hub in its dark cup, the needle over it: black at the root, red from there on.
  const needle = ([cx, cy], len, hub, w) => `<circle cx="${cx}" cy="${cy}" r="${hub * 1.75}" fill="url(#rsx-cup)"/><circle cx="${cx}" cy="${cy}" r="${hub}" fill="url(#rsx-hub)"/>
    <g data-p="n" style="filter: drop-shadow(1px 2px 1.5px rgb(0 0 0 / 0.45))"><path d="M${cx - 3} ${cy - w} L${cx + len} ${cy - w * 0.45} L${cx + len} ${cy + w * 0.45} L${cx - 3} ${cy + w} Z" fill="var(--needle)"/>
      <path d="M${cx - 4} ${cy - w} L${cx + hub * 2} ${cy - w * 0.9} V${cy + w * 0.9} L${cx - 4} ${cy + w} Z" fill="#1a1a1b"/></g>`;
  // A small dial: scale over the upper left from 175 to 280 degrees, a dark field at the bottom with the name.
  const small = (c, l0, l1, name) => {
    let t = '';
    for (let i = 0; i <= 10; i++) t += line(c[0], c[1], 175 + i * 10.5, RSM - 3, RSM - (i % 5 === 0 ? 11 : 7), i % 5 === 0 ? 2.8 : 1.6, 'var(--red)');
    const [x0, y0] = pt(c[0], c[1], RSM - 3, 18), [x1, y1] = pt(c[0], c[1], RSM - 3, 162);
    return `${dial(c, RSM, 6)}<path d="M${f1(x0)} ${f1(y0)} A${RSM - 3} ${RSM - 3} 0 0 1 ${f1(x1)} ${f1(y1)} Z" fill="var(--seg)"/>${t}
      ${label(c, 176, 25, l0, 13, 'var(--red)', 1.1, 'font-weight="700"')}${label(c, 283, 25, l1, 13, 'var(--red)', 1.1, 'font-weight="700"')}
      ${words(c[0], c[1] + 27, name, 12, '#f2f2f2', 1, 'letter-spacing="0.4"')}${needle(c, RSM - 6, 8, 2.2)}`;
  };
  const smallTo = (v, p, c, f) => attr(v, 'n', p.n, 'transform', `rotate(${f1(175 + 105 * clamp(f, 0, 1))} ${c[0]} ${c[1]})`);
  const lcd = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#160404" stroke="#333" stroke-width="1.5"/>`;

  const parts = {
    // The black housing follows the four dials.
    panel: part({
      kind: 'deco', box: [0, 0, 643, 262],
      colors: { panel: ['dark', '#0e0e0f'] },
      svg: () => `<g fill="var(--panel)"><circle cx="${T[0]}" cy="${T[1]}" r="115"/><circle cx="${S[0]}" cy="${S[1]}" r="115"/>
        <circle cx="${SL[0]}" cy="${SL[1]}" r="58"/><circle cx="${SR[0]}" cy="${SR[1]}" r="58"/>
        <path d="M${SL[0]} 142 Q100 140 120 60 H${T[0]} L321 30 L${S[0]} 60 H523 V52 H616 Q630 52 630 66 V160 L${SR[0]} 258 H${SL[0]} Z"/></g>`,
    }),
    tach: part({
      kind: 'rpm', box: [T[0] - 107, T[1] - 107, 214, 214], minText: 13,
      colors: { chrome: ['light', '#d7d8da'], face: ['base', '#dddedd'], ink: ['line', '#4a1214'], num: ['accent', '#8a1c20'], red: ['warn', '#d81f1f'] },
      svg: () => `${dial(T, RB, 7)}<g data-p="scale"></g>${words(T[0], T[1] - 40, 'x1000r/min', 12.5, 'var(--num)', 1.05)}`,
      update(p, c, v) {
        const max = tachMax(c), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        const a0 = ang(c.redline, max), a1 = ang(max, max);
        // the red zone: two fine red arcs with hatching between them
        let s = `<path d="${arc(T[0], T[1], 94, a0, a1)}" fill="none" stroke="var(--red)" stroke-width="2"/><path d="${arc(T[0], T[1], 85, a0, a1)}" fill="none" stroke="var(--red)" stroke-width="2"/>`;
        for (let a = a0; a <= a1 + 0.01; a += (a1 - a0) / Math.max(1, Math.round((a1 - a0) / 2.6))) s += line(T[0], T[1], a, 94, 85, 1.3, 'var(--red)');
        for (let rpm = 0; rpm <= max; rpm += 100) {
          const a = ang(rpm, max), lvl = rpm % 1000 === 0 ? 2 : rpm % 500 === 0 ? 1 : 0;
          if (rpm < c.redline || lvl === 2) s += line(T[0], T[1], a, 96, [92, 89, 85][lvl], [1, 2, 3.4][lvl], lvl ? 'var(--num)' : 'var(--ink)');
          if (lvl === 2) s += label(T, a, 70, rpm / 1000, max > 9000 ? 20 : 23, 'var(--num)', 1.12, 'font-weight="700"');
        }
        p.scale.innerHTML = s;
      },
    }),
    // The red band of the tach glows at the shift point and stays lit.
    shift: part({
      kind: 'shift', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { glow: ['glow', '#ff2a1a'] },
      svg: () => `<path data-p="g" fill="none" stroke="var(--glow)" stroke-width="11" opacity="0"/>`,
      update(p, c, v) {
        const max = tachMax(c);
        attr(v, 'd', p.g, 'd', arc(T[0], T[1], 89.5, ang(c.redline, max) - 0.6, ang(max, max) + 0.6));
        attr(v, 'o', p.g, 'opacity', c.shift ? '1' : '0');
        attr(v, 's', p.g, 'style', c.shift ? 'filter: drop-shadow(0 0 6px var(--glow))' : '');
      },
    }),
    speedo: part({
      kind: 'speed', box: [S[0] - 107, S[1] - 107, 214, 214], minText: 12,
      colors: { chrome: ['light', '#d7d8da'], face: ['base', '#dddedd'], ink: ['line', '#4a1214'], num: ['accent', '#8a1c20'] },
      svg: () => `${dial(S, RB, 7)}<g data-p="scale"></g>`,
      update(p, c, v) {
        const max = speedMax(c), key = `${c.mph}|${max}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        const every = max <= 160 ? 20 : max <= 320 ? 40 : 80, toInner = c.mph ? 1.609344 : 1 / 1.609344, imax = max * toInner, ievery = imax <= 160 ? 20 : imax <= 300 ? 40 : 80;
        let s = '';
        for (let i = 0; i <= (max / every) * 8; i++) {
          const k = (i * every) / 8, a = ang(k, max), lvl = i % 8 === 0 ? 2 : i % 4 === 0 ? 1 : 0;
          s += line(S[0], S[1], a, 96, [92, 89, 85][lvl], [1, 2, 3.4][lvl], lvl ? 'var(--num)' : 'var(--ink)');
          if (lvl === 2) s += label(S, a, 69, k, 18, 'var(--num)', 1.1, 'font-weight="700"');
        }
        // the dashed inner circle with the other unit
        s += `<path d="${arc(S[0], S[1], 51, A0, A0 + SW)}" fill="none" stroke="#6f6f6f" stroke-width="1.2" stroke-dasharray="3 2.5"/>`;
        for (let k = ievery; k <= imax + 1e-6; k += ievery) s += label(S, ang(k / toInner, max), 40, k, 12, '#5a5a5a', 0.9);
        p.scale.innerHTML = `${s}${words(S[0] + 60, S[1] + 43, c.mph ? 'mph' : 'km/h', 14, 'var(--num)', 1.05)}${words(S[0] + 33, S[1] + 30, c.mph ? 'km/h' : 'mph', 12, '#5a5a5a', 0.95)}`;
      },
    }),
    // The gear in a window between the two dials.
    gear: part({
      kind: 'gear', box: [293, 196, 57, 58], minText: 44,
      colors: { digits: ['glow', '#ff2a1a'] },
      svg: () => `${lcd(294, 197, 55, 56)}<text data-p="t" x="321.5" y="242" text-anchor="middle" fill="var(--digits)" font-size="50" ${LED} style="filter: drop-shadow(0 0 3px var(--digits))">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    // The speed on the red odometer LEDs.
    speed: part({
      kind: 'speed', box: [551, 88, 74, 42], minText: 30,
      colors: { digits: ['glow', '#ff2a1a'] },
      svg: () => `${lcd(552, 89, 72, 40)}<text data-p="t" x="617" y="121" text-anchor="end" fill="var(--digits)" font-size="35" ${LED} style="filter: drop-shadow(0 0 2px var(--digits))">0</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed)); },
    }),
    rpmNeedle: part({
      kind: 'rpm', box: [T[0] - RB, T[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#d81f1f'] },
      svg: () => needle(T, 90, 17, 3.2),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.rpm, tachMax(c)))} ${T[0]} ${T[1]})`); },
    }),
    speedNeedle: part({
      kind: 'speed', box: [S[0] - RB, S[1] - RB, 2 * RB, 2 * RB],
      colors: { needle: ['warn', '#d81f1f'] },
      svg: () => needle(S, 90, 17, 3.2),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.speedRaw, speedMax(c)))} ${S[0]} ${S[1]})`); },
    }),
    boost: part({
      kind: 'boost', box: [SL[0] - 50, SL[1] - 50, 100, 100], minText: 12,
      colors: { chrome: ['light', '#d7d8da'], face: ['base', '#dddedd'], red: ['accent', '#b3181c'], seg: [null, '#4c4d50'], needle: ['warn', '#d81f1f'] },
      svg: () => small(SL, 'L', 'H', 'BOOST'),
      update(p, c, v) { smallTo(v, p, SL, c.boost); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [SR[0] - 50, SR[1] - 50, 100, 100], minText: 12,
      colors: { chrome: ['light', '#d7d8da'], face: ['base', '#dddedd'], red: ['accent', '#b3181c'], seg: [null, '#4c4d50'], needle: ['warn', '#d81f1f'] },
      svg: () => small(SR, 'E', 'F', 'N₂O'),
      update(p, c, v) { smallTo(v, p, SR, c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  R.addSet({
    id: 'rsx',
    name: 'RSX Type-S',
    order: 71,
    defs: DEFS,
    palette: { base: '#dddedd', dark: '#0e0e0f', line: '#4a1214', light: '#d7d8da', text: '#f2f2f2', accent: '#8a1c20', warn: '#d81f1f', glow: '#ff2a1a', nitro: '#3c7fd0' },
    themes: {
      original: { palette: {} },
      black: { palette: { base: '#2a2b2d', line: '#f2f2f2', accent: '#ff4a3a' } },
      blue: { palette: { base: '#dfe6ee', accent: '#1d3f8e', line: '#0d1b3b', warn: '#e0301e' } },
    },
    palettes: { original: {}, chrome: { light: '#eef0f2' }, gold: { light: '#d4b46a' } },
    layout: [
      { folder: 'folder.readout', children: ['speedNeedle', 'rpmNeedle', 'gear', 'speed', 'shift', 'speedo', 'tach'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['panel'] },
    ],
    parts,
  });
})();
