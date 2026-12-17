// AE86: the cluster of the Toyota Corolla GT 16V (AE86) of the 80s, redrawn from scratch in SVG. Two open scales with
// fine white ticks on one flat dark panel, long yellow needles, green turn arrows, bar gauges with orange needles.
// Fitted to the game: the odometer shows the speed in digits, the trip counter the gear, the bar gauges boost and
// nitrous, PWR lights (steadily) at the shift point. The speed scale follows the game's unit and the car's top speed.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, attr, text, dialSpeed } = R.h;

  const ORIGIN = [1362, 870];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const W = 548, H = 198, T = [132, 112], S = [352, 112], RS = 94, A0 = 180, SW = 215;
  // The plain grotesque numerals of the original.
  const FONT = 'font-family="Helvetica Neue, Helvetica, Arial, sans-serif"';
  // Depth: the hood shades the top of the faces, the glass throws a soft band of light, windows and drums are set in.
  const DEFS = `
    <linearGradient id="ae-hood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.55"/>
      <stop offset="0.28" stop-color="#000" stop-opacity="0.12"/><stop offset="0.6" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0.05"/></linearGradient>
    <linearGradient id="ae-glass" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0.18" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.3" stop-color="#fff" stop-opacity="0.06"/><stop offset="0.42" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.7" stop-color="#fff" stop-opacity="0"/><stop offset="0.78" stop-color="#fff" stop-opacity="0.035"/>
      <stop offset="0.86" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="ae-drum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.85"/>
      <stop offset="0.3" stop-color="#000" stop-opacity="0.1"/><stop offset="0.55" stop-color="#fff" stop-opacity="0.07"/>
      <stop offset="0.75" stop-color="#000" stop-opacity="0.1"/><stop offset="1" stop-color="#000" stop-opacity="0.85"/></linearGradient>
    <linearGradient id="ae-well" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.7"/>
      <stop offset="0.3" stop-color="#000" stop-opacity="0"/></linearGradient>
    <radialGradient id="ae-hub" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stop-color="#3a3a3c"/><stop offset="0.7" stop-color="#151516"/>
      <stop offset="1" stop-color="#050505"/></radialGradient>`;
  const ang = (v, max) => A0 + SW * clamp(v / max, 0, 1);
  const tachMax = (c) => Math.max(8000, c.dialMax);
  const speedMax = (c) => dialSpeed(c, [160, 200, 240, 280], [240, 320, 400]);
  const line = (cx, cy, a, r0, r1, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  const words = (x, y, s, size, col = 'var(--ink)', sx = 1, more = '') => `<text transform="translate(${f1(x)} ${f1(y + size * 0.36)}) scale(${sx} 1)" text-anchor="middle" fill="${col}" font-size="${size}" ${more} ${FONT}>${s}</text>`;
  const label = (cx, cy, a, r, s, size, col, sx) => { const [x, y] = pt(cx, cy, r, a); return words(x, y, s, size, col, sx); };
  // A long needle with a tail behind the hub; drawn pointing right, turned by update.
  const needle = (cx, cy) => `<g data-p="n" style="filter: drop-shadow(0 1.5px 1px rgb(0 0 0 / 0.5))"><path d="M${cx - 33} ${cy - 2.2} L${cx + 89} ${cy - 1.3} L${cx + 89} ${cy + 1.3} L${cx - 33} ${cy + 2.2} Z" fill="var(--needle)"/>
    <path d="M${cx - 33} ${cy - 0.4} L${cx + 89} ${cy - 0.25} V${cy + 0.1} L${cx - 33} ${cy + 0.2} Z" fill="#fff" opacity="0.35"/></g>
    <circle cx="${cx}" cy="${cy}" r="16" fill="#000" opacity="0.45"/><circle cx="${cx}" cy="${cy}" r="15" fill="var(--hub)"/><circle cx="${cx}" cy="${cy}" r="15" fill="url(#ae-hub)" opacity="0.85"/>
    <circle cx="${cx}" cy="${cy}" r="14.3" fill="none" stroke="#fff" stroke-opacity="0.12" stroke-width="1"/>`;
  // A bar gauge in its own dark window: a row of white bars on top, an orange needle swinging below it.
  const BW = 84, BH = 44;
  const bar = (x, y, l0, l1, name) => {
    let t = '';
    for (let i = 0; i < 4; i++) t += `<rect x="${x + 9 + i * 17}" y="${y + 7}" width="15" height="3.5" fill="var(--ink)"/>`;
    for (let i = 0; i <= 4; i++) t += `<rect x="${x + 8.2 + i * 17}" y="${y + 7}" width="1.6" height="${i % 2 ? 6 : 8}" fill="var(--ink)"/>`;
    return `<rect x="${x - 1}" y="${y - 1}" width="${BW + 2}" height="${BH + 2}" rx="4" fill="#000" opacity="0.6"/><rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="3" fill="var(--win)"/>
      <rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="3" fill="url(#ae-well)"/><path d="M${x + 3} ${y + BH + 0.6} H${x + BW - 3}" stroke="#fff" stroke-opacity="0.12"/>${t}
      ${words(x + 10, y + 20, l0, 11)}${words(x + BW - 10, y + 20, l1, 11)}${words(x + BW / 2, y + BH + 10, name, 11, 'var(--ink)', 1.1, 'letter-spacing="0.5"')}
      <clipPath id="ae-${l0}${l1}"><rect x="${x}" y="${y + 4}" width="${BW}" height="${BH - 5}"/></clipPath>
      <g clip-path="url(#ae-${l0}${l1})"><g data-p="n"><path d="M${x + BW / 2 + 10} ${y + BH + 10 - 1.8} l44 0.7 v2.2 l-44 0.7 Z" fill="var(--needle)"/></g></g>`;
  };
  const barTo = (v, p, x, y, f) => attr(v, 'n', p.n, 'transform', `rotate(${f1(233 + 74 * clamp(f, 0, 1))} ${x + BW / 2} ${y + BH + 10})`);
  const BOOST = [12, 132], NOS = [W - BW - 12, 132];
  // A counter window with one drum per digit.
  const drums = (x, y, w, h, n) => {
    let s = `<rect x="${x}" y="${y}" width="${w * n}" height="${h}" rx="2" fill="var(--win)" stroke="#000" stroke-width="1.2"/>`;
    for (let i = 1; i < n; i++) s += `<path d="M${x + i * w} ${y + 1} v${h - 2}" stroke="#fff" stroke-opacity="0.14" stroke-width="1"/>`;
    return s;
  };
  // The curve of the drums, drawn over the digits.
  const drumShade = (x, y, w, h, n) => `<rect x="${x}" y="${y}" width="${w * n}" height="${h}" rx="2" fill="url(#ae-drum)" pointer-events="none"/>
    <rect x="${x - 1.5}" y="${y - 1.5}" width="${w * n + 3}" height="${h + 3}" rx="3" fill="none" stroke="#000" stroke-opacity="0.8" stroke-width="1.6"/>`;
  const DRUM = `fill="var(--digits)" font-weight="700" text-anchor="middle" font-family="Arial, Helvetica, sans-serif"`;

  const parts = {
    panel: part({
      kind: 'deco', box: [0, 0, W, H],
      colors: { panel: ['base', '#29292a'], frame: ['dark', '#101011'] },
      svg: () => `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="9" fill="var(--panel)" stroke="var(--frame)" stroke-width="4"/>
        <rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="7" fill="url(#ae-hood)"/>
        <path d="M248 5 V${H - 5}" stroke="var(--frame)" stroke-width="2.4"/><path d="M249.8 5 V${H - 5}" stroke="#fff" stroke-opacity="0.08"/>
        <rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="7" fill="none" stroke="#fff" stroke-opacity="0.06"/>`,
    }),
    tach: part({
      kind: 'rpm', box: [T[0] - 95, T[1] - 95, 190, 160], minText: 11,
      colors: { ink: ['line', '#f2f2ee'], red: ['warn', '#f0452f'], amber: ['accent', '#f2a21b'] },
      svg: () => `<g data-p="scale"></g>${words(T[0] + 6, T[1] + 34, 'x1000r/min', 11.5)}`,
      update(p, c, v) {
        const max = tachMax(c), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        let s = '';
        // as on the original: a tick every 100 rpm, the last stretch before the redline yellow, then orange into red
        const step = max > 9000 ? 200 : 100;
        for (let rpm = 0; rpm <= max; rpm += step) {
          const a = ang(rpm, max), lvl = rpm % 1000 === 0 ? 2 : rpm % 500 === 0 ? 1 : 0;
          const col = rpm >= c.redline ? 'var(--red)' : rpm >= c.redline - 400 ? '#ff8a1e' : rpm >= c.redline - 800 ? 'var(--amber)' : 'var(--ink)';
          s += line(T[0], T[1], a, RS, RS - [6.5, 9, 12][lvl], [1, 1.6, 3.2][lvl], col);
          if (lvl === 2) s += label(T[0], T[1], a, 74, rpm / 1000, 17);
        }
        p.scale.innerHTML = s;
      },
    }),
    speedo: part({
      kind: 'speed', box: [S[0] - 95, S[1] - 95, 190, 160], minText: 12,
      colors: { ink: ['line', '#f2f2ee'] },
      svg: () => `<g data-p="scale"></g>`,
      update(p, c, v) {
        const max = speedMax(c), key = `${c.mph}|${max}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        const every = max <= 240 ? 20 : max <= 480 ? 40 : 80, step = every / 2;
        let s = '';
        for (let k = 0; k <= max; k += step) {
          const a = ang(k, max), big = k % every === 0;
          s += line(S[0], S[1], a, RS, RS - (big ? 12 : 7), big ? 3.8 : 2.4, 'var(--ink)');
          if (big) s += label(S[0], S[1], a, k >= 100 ? 71 : 74, k, k >= 100 ? 13 : 14, 'var(--ink)', k >= 100 ? 0.86 : 1);
        }
        p.scale.innerHTML = `${s}${words(S[0] - 54, S[1] + 36, c.mph ? 'mph' : 'km/h', 13)}`;
      },
    }),
    // The speed on the drums of the odometer.
    speed: part({
      kind: 'speed', box: [S[0] - 29, S[1] - 48, 58, 26], minText: 20,
      colors: { win: ['dark', '#101011'], digits: ['text', '#f2f2ee'] },
      svg: () => `${drums(S[0] - 28.5, S[1] - 47, 19, 24, 3)}${[0, 1, 2].map((i) => `<text data-p="d${i}" x="${S[0] - 19 + i * 19}" y="${S[1] - 27.5}" font-size="20" ${DRUM}></text>`).join('')}${drumShade(S[0] - 28.5, S[1] - 47, 19, 24, 3)}`,
      update(p, c, v) {
        const t = String(Math.min(999, c.speed)).padStart(3, ' ');
        for (let i = 0; i < 3; i++) text(v, `d${i}`, p[`d${i}`], t[i].trim());
      },
    }),
    // The gear on the trip counter.
    gear: part({
      kind: 'gear', box: [S[0] - 15, S[1] + 22, 30, 30], minText: 24,
      colors: { win: ['dark', '#101011'], digits: ['accent', '#f2c21a'] },
      svg: () => `${drums(S[0] - 14, S[1] + 23, 28, 28, 1)}<text data-p="t" x="${S[0]}" y="${S[1] + 46}" font-size="25" ${DRUM}>N</text>${drumShade(S[0] - 14, S[1] + 23, 28, 28, 1)}`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    lamps: part({
      kind: 'lamps', box: [214, 14, 70, 24],
      colors: { on: [null, '#46d67a'], off: [null, '#5d8a72'] },
      svg: () => `<path data-p="l" d="M216 26 L228 16 V21.5 H240 V30.5 H228 V36 Z"/><path data-p="r" d="M282 26 L270 16 V21.5 H258 V30.5 H270 V36 Z"/>`,
      update(p, c, v) {
        for (const [k, on] of [['l', c.sigL], ['r', c.sigR]]) {
          attr(v, k, p[k], 'fill', on ? 'var(--on)' : 'var(--off)');
          attr(v, k, p[k], 'opacity', on ? '1' : '0.5');
        }
      },
    }),
    // ECON and PWR: ECON is lit while driving gently, PWR lights at the shift point and stays lit.
    shift: part({
      kind: 'shift', box: [T[0] - 38, T[1] - 47, 76, 15], minText: 10,
      colors: { econ: [null, '#4f9a84'], pwr: ['glow', '#ff3d33'], ink: [null, '#c9cfcc'] },
      svg: () => `<rect x="${T[0] - 37.5}" y="${T[1] - 46.5}" width="75" height="14" rx="1.5" fill="#000" opacity="0.5"/>
        <rect data-p="e" x="${T[0] - 36}" y="${T[1] - 45}" width="34" height="12" rx="1" fill="var(--econ)"/>${words(T[0] - 19, T[1] - 39, 'ECON', 10, 'var(--ink)', 0.92, 'font-weight="700"')}
        <rect data-p="w" x="${T[0] + 2}" y="${T[1] - 45}" width="34" height="12" rx="1" fill="var(--pwr)"/>${words(T[0] + 19, T[1] - 39, 'PWR', 10, 'var(--ink)', 0.95, 'font-weight="700"')}`,
      update(p, c, v) {
        const econ = c.gear > 0 && !c.shift && (c.c.throttle ?? 1) < 0.35;
        attr(v, 'e', p.e, 'opacity', econ ? '1' : '0.45');
        attr(v, 'w', p.w, 'opacity', c.shift ? '1' : '0.4');
        attr(v, 'ws', p.w, 'style', c.shift ? 'filter: drop-shadow(0 0 6px var(--pwr))' : '');
      },
    }),
    rpmNeedle: part({
      kind: 'rpm', box: [T[0] - 92, T[1] - 92, 184, 184],
      colors: { needle: ['accent', '#f2c21a'], hub: ['dark', '#19191a'] },
      svg: () => needle(T[0], T[1]),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.rpm, tachMax(c)))} ${T[0]} ${T[1]})`); },
    }),
    speedNeedle: part({
      kind: 'speed', box: [S[0] - 92, S[1] - 92, 184, 184],
      colors: { needle: ['accent', '#f2c21a'], hub: ['dark', '#19191a'] },
      svg: () => `${needle(S[0], S[1])}<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="7" fill="url(#ae-glass)" pointer-events="none"/>`,
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.speedRaw, speedMax(c)))} ${S[0]} ${S[1]})`); },
    }),
    boost: part({
      kind: 'boost', box: [BOOST[0], BOOST[1], BW, BH + 17], minText: 11,
      colors: { win: ['dark', '#101011'], ink: ['line', '#f2f2ee'], needle: [null, '#ff7a22'] },
      svg: () => bar(BOOST[0], BOOST[1], 'L', 'H', 'BOOST'),
      update(p, c, v) { barTo(v, p, BOOST[0], BOOST[1], c.boost); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [NOS[0], NOS[1], BW, BH + 17], minText: 11,
      colors: { win: ['dark', '#101011'], ink: ['line', '#f2f2ee'], needle: [null, '#ff7a22'] },
      svg: () => bar(NOS[0], NOS[1], 'E', 'F', 'N₂O'),
      update(p, c, v) { barTo(v, p, NOS[0], NOS[1], c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  R.addSet({
    id: 'ae86',
    name: 'AE86',
    order: 70,
    defs: DEFS,
    palette: { base: '#29292a', dark: '#101011', line: '#f2f2ee', light: '#c9c9c6', text: '#f2f2ee', accent: '#f2c21a', warn: '#f0452f', glow: '#ff3d33', nitro: '#3c7fd0' },
    themes: {
      original: { palette: {} },
      green: { palette: { line: '#b8f5c8', text: '#b8f5c8', accent: '#f6d34a' } },
      red: { palette: { line: '#ff8a70', text: '#ff8a70', accent: '#ffd24a' } },
    },
    palettes: { original: {}, white: { base: '#3a3a3b' }, black: { base: '#161617' } },
    layout: [
      { folder: 'folder.readout', children: ['gear', 'speed', 'speedNeedle', 'rpmNeedle', 'shift', 'lamps', 'speedo', 'tach'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['panel'] },
    ],
    parts,
  });
})();
