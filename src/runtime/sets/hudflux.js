// Flux HUD: the first heads-up display. A wide, flat readout for the bottom middle of the screen, drawn from scratch
// after a picture of an electric car's HUD (2000 x 667 px; the set is drawn in that picture's pixels at k = 0.36).
// Fitted to the game: the big number is the speed (leading zeros grey), the cyan crescent and the number on the left
// the revs (red past the red line, all red and steady at the shift point), the orange crescent and the number on the
// right nitrous, the word under the arc the gear and the green arrows the turn signals. The digits are drawn as shapes
// in the rounded, wide style of the picture, so they look the same on every PC.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, attr } = R.h;

  const ID = 'hudflux', K = 0.36, ORIGIN = [600, 872];
  const part = (p) => ({ k: K, at: [+(ORIGIN[0] + p.box[0] * K).toFixed(1), +(ORIGIN[1] + p.box[1] * K).toFixed(1)], ...p });
  const LETTERS = 'font-family="Bahnschrift, Eurostile, Arial, sans-serif" font-weight="400"';

  // Digits in a 120 x 100 box, drawn with a round stroke 14 wide (rounded corners, wide like the original).
  const G = {
    0: 'M29 7H91Q113 7 113 29V71Q113 93 91 93H29Q7 93 7 71V29Q7 7 29 7Z',
    1: 'M40 25L64 7V93',
    2: 'M7 29Q7 7 29 7H91Q113 7 113 29V31Q113 50 91 50H29Q7 50 7 71V93H113',
    3: 'M7 7H91Q113 7 113 28Q113 50 91 50H40M91 50Q113 50 113 72Q113 93 91 93H7',
    4: 'M86 93V7L7 66H113',
    5: 'M113 7H7V48H91Q113 48 113 70Q113 93 91 93H7',
    6: 'M106 7H29Q7 7 7 29V71Q7 93 29 93H91Q113 93 113 71Q113 50 91 50H7',
    7: 'M7 7H113L50 93',
    8: 'M29 7H91Q113 7 113 28Q113 50 91 50H29Q7 50 7 28Q7 7 29 7ZM29 50H91Q113 50 113 71Q113 93 91 93H29Q7 93 7 71Q7 50 29 50Z',
    9: 'M7 93H91Q113 93 113 71V29Q113 7 91 7H29Q7 7 7 29Q7 50 29 50H113',
    '.': 'M57 90h6',
    '-': 'M24 50H96',
    '+': 'M24 50H96M60 18V82',
  };
  // a row of digit slots; each slot holds every digit, the one shown gets opacity 1 (cheap to update)
  const slots = (x, y, s, n, step) => Array.from({ length: n }, (_, i) =>
    `<g data-p="d${i}" transform="translate(${x + i * step} ${y}) scale(${s})" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"><path data-p="g${i}" d="${G[0]}"/></g>`).join('');
  // writes a number: zeros in front are grey, the rest bright. With `at` [x, y, scale, step, right edge] the digits are
  // placed anew: a dot takes less room and the row ends at the right edge.
  const show = (p, v, str, n, at) => {
    const lead = str.length > 1 ? str.match(/^0*(?=.)/)[0].length : 0;
    let x = 0;
    if (at) { const w = [...str].reduce((a, ch) => a + (ch === '.' ? at[3] * 0.42 : at[3]), 0) - (at[3] - 120 * at[2]); x = at[4] - w; }
    for (let i = 0; i < n; i++) {
      const ch = str[i] ?? ' ';
      attr(v, `g${i}`, p[`g${i}`], 'd', G[ch] || '');
      attr(v, `c${i}`, p[`d${i}`], 'stroke', i < lead ? 'var(--dim)' : 'var(--digits)');
      if (at) {
        const dx = ch === '.' ? x - at[3] * 0.29 : x;
        attr(v, `x${i}`, p[`d${i}`], 'transform', `translate(${dx.toFixed(1)} ${at[1]}) scale(${at[2]})`);
        x += ch === '.' ? at[3] * 0.42 : at[3];
      }
    }
  };
  const pad = (x, n) => String(Math.round(clamp(x, 0, 10 ** n - 1))).padStart(n, '0');

  // The crescent: the band between two circles, cut into slices along rays from a point to its right; lit from the bottom.
  const C1 = [490, 348, 120], C2 = [545, 348, 122.6], P = [600, 348], N = 10, A0 = 126.8, A1 = 233.2, GAP = 1.7;
  const crescent = `M511.8 230A${C1[2]} ${C1[2]} 0 1 0 511.8 466A${C2[2]} ${C2[2]} 0 0 1 511.8 230Z`;
  const wedge = (i) => {
    const a = A0 + ((A1 - A0) * i) / N + GAP / 2, b = A0 + ((A1 - A0) * (i + 1)) / N - GAP / 2, r = 400;
    const pt = (d) => `${(P[0] + r * Math.cos((d * Math.PI) / 180)).toFixed(1)} ${(P[1] + r * Math.sin((d * Math.PI) / 180)).toFixed(1)}`;
    return `M${P[0]} ${P[1]}L${pt(a)}L${pt(b)}Z`;
  };
  // the right crescent is the left one mirrored about the middle of the picture
  const bar = (mirror) => `<g ${mirror ? 'transform="translate(2000 0) scale(-1 1)"' : ''}>${Array.from({ length: N }, (_, i) =>
    `<path data-p="s${i}" d="${wedge(i)}" clip-path="url(#${ID}-cres)" fill="var(--dim)" fill-opacity=".35"/>`).join('')}</g>`;
  const light = (p, v, level, col) => {
    const lit = Math.round(clamp(level, 0, 1) * N);
    for (let i = 0; i < N; i++) {
      const c = typeof col === 'function' ? col(i) : col;
      attr(v, `f${i}`, p[`s${i}`], 'fill', i < lit ? c : 'var(--dim)');
      attr(v, `o${i}`, p[`s${i}`], 'fill-opacity', i < lit ? '1' : '.35');
    }
  };
  const label = (x, y, anchor, size, col, s) => `<text data-p="t" x="${x}" y="${y}" text-anchor="${anchor}" fill="var(--${col})" font-size="${size}" letter-spacing="${size * 0.22}" ${LETTERS} transform="translate(${x} 0) scale(1.25 1) translate(${-x} 0)">${s}</text>`;
  const ORD = { 1: '1ST', 2: '2ND', 3: '3RD' };

  const parts = {
    // speed: three big digits in the middle
    speed: part({ kind: 'speed', box: [650, 160, 690, 180], minText: 10, colors: { digits: ['text', '#f4f4f4'], dim: ['base', '#5d6478'] },
      svg: () => slots(655, 165, 1.6, 3, 233),
      update(p, c, v) { show(p, v, pad(c.speed, 3), 3); } }),
    unit: part({ kind: 'speed', box: [1190, 425, 140, 45], minText: 10, colors: { label: ['base', '#5d6478'] },
      svg: () => label(1300, 465, 'end', 30, 'label', 'KM/H'),
      update(p, c, v) { if (p.t.textContent !== c.unitText) p.t.textContent = c.unitText; } }),
    // the thin arc under the speed
    frame: part({ kind: 'deco', box: [555, 375, 890, 62], colors: { line: ['line', '#f4f4f4'] },
      svg: () => '<path d="M565 430Q565 385 610 383H1390Q1435 385 1438 430" fill="none" stroke="var(--line)" stroke-width="7" stroke-linecap="round"/>' }),
    // gear under the arc: N, R, 1ST, 2ND …; red and steady at the shift point
    gear: part({ kind: 'gear', box: [880, 420, 240, 60], minText: 10, colors: { text: ['text', '#f4f4f4'], red: ['warn', '#ff3b3b'] },
      svg: () => `<text data-p="t" x="1000" y="474" text-anchor="middle" fill="var(--text)" font-size="52" letter-spacing="10" ${LETTERS} transform="translate(1000 0) scale(1.25 1) translate(-1000 0)">N</text>`,
      update(p, c, v) {
        const g = c.gear < 0 ? 'R' : c.gear === 0 ? 'N' : ORD[c.gear] || `${c.gear}TH`;
        if (p.t.textContent !== g) p.t.textContent = g;
        attr(v, 'c', p.t, 'fill', c.shift ? 'var(--red)' : 'var(--text)');
      } }),
    // turn signals: the green arrows beside the gear
    lamps: part({ kind: 'lamps', box: [630, 425, 740, 60], colors: { lamp: ['accent', '#1fd67e'] },
      svg: () => `<path data-p="l" d="M668 432L645 455L668 478" fill="none" stroke="var(--lamp)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <path data-p="r" d="M1332 432L1355 455L1332 478" fill="none" stroke="var(--lamp)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
      update(p, c, v) { attr(v, 'l', p.l, 'opacity', c.sigL ? '1' : '.22'); attr(v, 'r', p.r, 'opacity', c.sigR ? '1' : '.22'); } }),
    // revs: the cyan crescent, red past the red line
    rpmbar: part({ kind: 'rpm', box: [365, 225, 175, 245], colors: { bar: ['glow', '#19d9f3'], red: ['warn', '#ff3b3b'], dim: ['base', '#5d6478'] },
      svg: () => bar(false),
      update(p, c, v) {
        const max = Math.max(1000, c.dialMax), red = Math.floor((c.redline / max) * N);
        light(p, v, c.rpm / max, (i) => (c.shift || i >= red ? 'var(--red)' : 'var(--bar)'));
      } }),
    // revs in thousands, e.g. 6.2
    tach: part({ kind: 'rpm', box: [55, 245, 275, 150], minText: 10, colors: { digits: ['text', '#f4f4f4'], dim: ['base', '#5d6478'], label: ['text', '#f4f4f4'] },
      svg: () => slots(60, 250, 0.65, 3, 88) + label(305, 388, 'end', 46, 'label', 'RPM'),
      update(p, c, v) { const k = clamp(c.rpm, 0, 99000) / 1000; show(p, v, k < 10 ? k.toFixed(1) : String(Math.round(k)), 3, [60, 250, 0.65, 88, 320]); } }),
    // nitrous: the orange crescent and the per cent on the right
    nosbar: part({ kind: 'nitrous', box: [1460, 225, 175, 245], when: (c) => c.hasNos, colors: { bar: ['nitro', '#f7a90c'], dim: ['base', '#5d6478'] },
      svg: () => bar(true),
      update(p, c, v) { light(p, v, c.nos, 'var(--bar)'); } }),
    nitrous: part({ kind: 'nitrous', box: [1690, 245, 260, 150], minText: 10, when: (c) => c.hasNos, colors: { digits: ['text', '#f4f4f4'], dim: ['base', '#5d6478'], label: ['text', '#f4f4f4'] },
      svg: () => slots(1695, 250, 0.65, 3, 88) + label(1700, 388, 'start', 46, 'label', 'N₂O'),
      update(p, c, v) { show(p, v, pad(c.nos * 100, 3), 3); } }),
  };

  // a row of glyphs centred on x (a dot and a sign take less room); every slot is moved to its place
  const centre = (p, v, str, n, cx, y, s, step, col) => {
    const adv = (ch) => (ch === '.' ? step * 0.42 : step);
    const w = [...str].reduce((a, ch) => a + adv(ch), 0) - (step - 120 * s);
    let x = cx - w / 2;
    for (let i = 0; i < n; i++) {
      const ch = str[i] ?? ' ';
      attr(v, `g${i}`, p[`g${i}`], 'd', G[ch] || '');
      attr(v, `c${i}`, p[`d${i}`], 'stroke', col);
      attr(v, `x${i}`, p[`d${i}`], 'transform', `translate(${(ch === '.' ? x - step * 0.29 : x).toFixed(1)} ${y}) scale(${s})`);
      x += adv(ch);
    }
  };

  // Time against the best lap, above the speed: green when faster, red when slower.
  parts.delta = part({ kind: 'delta', box: [760, -110, 480, 145], minText: 10,
    colors: { label: ['base', '#5d6478'], fast: ['accent', '#1fd67e'], slow: ['warn', '#ff3b3b'] },
    svg: () => label(1000, -78, 'middle', 32, 'label', 'BEST LAP') + slots(0, -54, 0.72, 6, 96),
    update(p, c, v) {
      if (c.delta == null) return;
      const d = clamp(c.delta, -99.99, 99.99), str = (d < 0 ? '-' : '+') + Math.abs(d).toFixed(2);
      centre(p, v, str, 6, 1000, -54, 0.72, 96, d <= 0 ? 'var(--fast)' : 'var(--slow)');
    },
    when: (c) => c.delta != null });

  // Shift light for drag races, at the top middle of the screen (picture pixels, top edge at 20 %): two rows of
  // slanted segments fill from the outside in, cyan, then orange; then all of them and the word under them glow in
  // the game's rating colour: blue GOOD, green PERFECT, red OVER REV and stay lit (nothing blinks).
  const SEG = 7, SX = 700, SW = 30, SS = 36;
  const segs = () => {
    let out = '';
    for (let i = 0; i < SEG; i++) for (const side of [0, 1]) {
      const x = side ? 1920 - SX - i * SS - SW : SX + i * SS;
      out += `<path data-p="${side ? 'r' : 'l'}${i}" d="M${x + 6} 216H${x + SW + 6}L${x + SW} 236H${x}Z" fill="var(--dim)" fill-opacity=".35"/>`;
    }
    return out;
  };
  parts.shift = { kind: 'shift', k: 1, at: [700, 216], box: [700, 216, 520, 58], show: 'drag', minText: 10,
    // the rating colours follow no preset (blue good, green perfect, red over rev); set by hand if wanted
    colors: { bar: ['glow', '#19d9f3'], mid: ['nitro', '#f7a90c'], ...R.h.ZONE_COLORS, dim: ['base', '#5d6478'] },
    svg: () => segs() + `<text data-p="t" x="960" y="268" text-anchor="middle" fill="var(--dim)" font-size="24" letter-spacing="6" ${LETTERS} transform="translate(960 0) scale(1.25 1) translate(-960 0)">SHIFT</text>`,
    update(p, c, v) {
      const { zone, fill } = R.h.shiftZone(c), lit = Math.ceil(fill * SEG);
      for (let i = 0; i < SEG; i++) {
        const on = zone || i < lit, col = zone ? `var(--${zone})` : i >= 3 ? 'var(--mid)' : 'var(--bar)';
        for (const k of ['l', 'r']) {
          attr(v, `f${k}${i}`, p[`${k}${i}`], 'fill', on ? col : 'var(--dim)');
          attr(v, `o${k}${i}`, p[`${k}${i}`], 'fill-opacity', on ? '1' : '.35');
        }
      }
      // the word under the light names the rating, as the game does
      const word = { good: 'GOOD', perfect: 'PERFECT', over: 'OVER REV' }[zone] || 'SHIFT';
      if (p.t.textContent !== word) p.t.textContent = word;
      attr(v, 'tc', p.t, 'fill', zone ? `var(--${zone})` : 'var(--dim)');
    } };

  R.addSet({
    id: ID, name: 'Flux HUD', order: 80,
    defs: `<clipPath id="${ID}-cres"><path d="${crescent}"/></clipPath>`,
    palette: { base: '#5d6478', dark: '#000000', line: '#f4f4f4', light: '#f4f4f4', text: '#f4f4f4', accent: '#1fd67e', warn: '#ff3b3b', glow: '#19d9f3', nitro: '#f7a90c' },
    palettes: {
      original: {},
      ice: { base: '#4f6a7d', line: '#d8f6ff', text: '#e8fbff', light: '#e8fbff', accent: '#7fe3ff', warn: '#ff5f7a', glow: '#7fe3ff', nitro: '#b8f1ff' },
      midnight: { base: '#4a4f7a', line: '#dcdcff', text: '#eeeeff', light: '#eeeeff', accent: '#8f7bff', warn: '#ff4f9a', glow: '#8f7bff', nitro: '#ff7ad9' },
      sunset: { base: '#7a5a4f', line: '#ffe3c4', text: '#fff1dc', light: '#fff1dc', accent: '#ffc23d', warn: '#ff3b3b', glow: '#ff7a1a', nitro: '#ffd23f' },
      toxic: { base: '#4f6a52', line: '#eaffea', text: '#eaffea', light: '#eaffea', accent: '#7dff6a', warn: '#ff3dbb', glow: '#7dff6a', nitro: '#f4ff5e' },
      gold: { base: '#6a5a3c', line: '#ffe7b0', text: '#ffe7b0', light: '#ffe7b0', accent: '#d4a017', warn: '#ff4a2a', glow: '#ffc23d', nitro: '#ff9354' },
      mono: { base: '#5a5a5a', line: '#ffffff', text: '#ffffff', light: '#ffffff', accent: '#ffffff', warn: '#ff2a2a', glow: '#ffffff', nitro: '#bdbdbd' },
      // the last one is the crazy one
      candy: { base: '#7a3aa0', line: '#00f0ff', text: '#fff200', light: '#fff200', accent: '#39ff14', warn: '#ff2bd6', glow: '#ff5fd2', nitro: '#39ff14' },
    },
    themes: { original: { palette: {} } },
    // Bottom of a list is drawn first.
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.readout', children: ['speed', 'unit', 'gear', 'lamps', 'frame'] },
      { folder: 'folder.gauges', children: ['tach', 'rpmbar', 'nitrous', 'nosbar'] },
    ],
    parts,
  });
})();
