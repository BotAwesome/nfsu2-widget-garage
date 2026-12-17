// AE86: the cluster of the Toyota Corolla GT 16V (AE86) of the 80s, redrawn from scratch in SVG. Two equal black
// dials with fine white ticks and yellow needles. For the game: the small temperature gauge shows boost, the fuel
// gauge nitrous, the odometer drum the speed and the trip window the gear; PWR lights at the shift point (steadily).
// Drawn in reference pixels (k = 1).
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, attr, text } = R.h;

  const ORIGIN = [1405, 845];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const T = [125, 112], S = [345, 112], RS = 92, A0 = 180, SW = 215;
  const FONT = 'font-family="Arial Narrow, Roboto Condensed, Arial, sans-serif"';
  const ang = (v, max) => A0 + SW * clamp(v / max, 0, 1);
  const line = (cx, cy, a, r0, r1, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  const label = (cx, cy, a, r, s, size) => {
    const [x, y] = pt(cx, cy, r, a);
    return `<text x="${f1(x)}" y="${f1(y + size * 0.36)}" text-anchor="middle" fill="var(--ink)" font-size="${size}" ${FONT}>${s}</text>`;
  };
  // A needle from the hub to the scale, with a short tail; drawn pointing right, turned by update.
  const needle = (cx, cy, len) => `<g data-p="n"><path d="M${cx - 18} ${cy - 2.4} L${cx + len} ${cy - 1.2} L${cx + len} ${cy + 1.2} L${cx - 18} ${cy + 2.4} Z" fill="var(--needle)"/></g>
    <circle cx="${cx}" cy="${cy}" r="16" fill="var(--hub)"/><circle cx="${cx}" cy="${cy}" r="16" fill="none" stroke="#000" stroke-opacity="0.5" stroke-width="2"/>`;
  // A small fan gauge with its pivot below (like the temperature and fuel gauges), 0..1 from left to right; the name
  // stands beside it (side 1: right, -1: left).
  const fan = (px, py, l0, l1, name, side) => {
    let t = '';
    for (let i = 0; i <= 4; i++) t += line(px, py, 235 + i * 17.5, 30, i % 2 ? 35 : 38, i % 2 ? 1.6 : 2.6, 'var(--ink)');
    const [ax, ay] = pt(px, py, 44, 232), [bx, by] = pt(px, py, 44, 308);
    return `${t}<text x="${f1(ax)}" y="${f1(ay + 4)}" text-anchor="middle" fill="var(--ink)" font-size="10" ${FONT}>${l0}</text>
      <text x="${f1(bx)}" y="${f1(by + 4)}" text-anchor="middle" fill="var(--ink)" font-size="10" ${FONT}>${l1}</text>
      <text x="${px + side * 34}" y="${py - 2}" text-anchor="${side > 0 ? 'start' : 'end'}" fill="var(--ink)" font-size="10" letter-spacing="0.5" ${FONT}>${name}</text>
      <g data-p="n"><path d="M${px + 14} ${py - 1.5} L${px + 36} ${py - 0.8} L${px + 36} ${py + 0.8} L${px + 14} ${py + 1.5} Z" fill="var(--needle)"/></g>`;
  };
  const fanTo = (v, p, px, py, f) => attr(v, 'n', p.n, 'transform', `rotate(${f1(235 + 70 * clamp(f, 0, 1))} ${px} ${py})`);

  const parts = {
    panel: part({
      kind: 'deco', box: [0, 0, 500, 215],
      colors: { panel: ['base', '#2a2a2b'], frame: ['dark', '#121213'] },
      svg: () => `<rect x="2" y="2" width="496" height="211" rx="8" fill="var(--panel)" stroke="var(--frame)" stroke-width="4"/>
        <path d="M235 8 V207" stroke="var(--frame)" stroke-width="3"/><path d="M237 8 V207" stroke="#fff" stroke-opacity="0.06" stroke-width="1"/>
        <rect x="4" y="4" width="492" height="18" rx="6" fill="#fff" fill-opacity="0.035"/>`,
    }),
    tach: part({
      kind: 'rpm', box: [25, 12, 200, 200], minText: 10,
      colors: { ink: ['line', '#f2f2ee'], red: ['warn', '#e2452a'], amber: ['accent', '#f2a21b'] },
      svg: () => `<g data-p="scale"></g><text x="${T[0] + 34}" y="${T[1] + 62}" text-anchor="middle" fill="var(--ink)" font-size="12" ${FONT}>x1000r/min</text>`,
      update(p, c, v) {
        const max = Math.max(8000, c.dialMax), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        let s = '';
        for (let rpm = 0; rpm <= max; rpm += 125) {
          const a = ang(rpm, max), lvl = rpm % 1000 === 0 ? 2 : rpm % 500 === 0 ? 1 : 0;
          const col = rpm >= c.redline ? 'var(--red)' : rpm >= c.redline - 500 ? 'var(--amber)' : 'var(--ink)';
          s += line(T[0], T[1], a, RS, RS - [7, 10, 14][lvl], [1.2, 2, 3.4][lvl], col);
          if (lvl === 2) s += label(T[0], T[1], a, RS - 26, rpm / 1000, 21);
        }
        p.scale.innerHTML = s;
      },
    }),
    speedo: part({
      kind: 'speed', box: [245, 12, 200, 200], minText: 10,
      colors: { ink: ['line', '#f2f2ee'] },
      svg: () => `<g data-p="scale"></g><text data-p="u" x="${S[0] - 30}" y="${S[1] + 50}" text-anchor="middle" fill="var(--ink)" font-size="14" ${FONT}>km/h</text>`,
      update(p, c, v) {
        if (v.cache.key === c.mph) return;
        v.cache.key = c.mph;
        const [max, step, every] = c.mph ? [150, 5, 20] : [240, 10, 20];
        let s = '';
        for (let k = 0; k <= max; k += step) {
          const a = ang(k, max), big = k % every === 0;
          s += line(S[0], S[1], a, RS, RS - (big ? 13 : 8), big ? 4 : 3, 'var(--ink)');
          if (big) s += label(S[0], S[1], a, RS - 29, k, 15);
        }
        p.scale.innerHTML = s;
        p.u.textContent = c.mph ? 'mph' : 'km/h';
      },
    }),
    speed: part({
      kind: 'speed', box: [S[0] - 30, S[1] - 50, 60, 22], minText: 12,
      colors: { win: ['dark', '#121213'], digits: ['text', '#f2f2ee'] },
      svg: () => `<rect x="${S[0] - 28}" y="${S[1] - 48}" width="56" height="18" rx="2" fill="var(--win)" stroke="#000" stroke-width="1"/>
        <rect x="${S[0] - 27}" y="${S[1] - 47}" width="54" height="6" fill="#fff" fill-opacity="0.08"/>
        <text data-p="t" x="${S[0]}" y="${S[1] - 34}" text-anchor="middle" fill="var(--digits)" font-size="14" letter-spacing="3" font-family="Courier New, Consolas, monospace">000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(Math.min(999, c.speed)).padStart(3, '0')); },
    }),
    gear: part({
      kind: 'gear', box: [S[0] + 6, S[1] + 34, 46, 24], minText: 14,
      colors: { win: ['dark', '#121213'], digits: ['text', '#f2f2ee'] },
      svg: () => `<rect x="${S[0] + 8}" y="${S[1] + 36}" width="42" height="20" rx="2" fill="var(--win)" stroke="#000" stroke-width="1"/>
        <text data-p="t" x="${S[0] + 29}" y="${S[1] + 52}" text-anchor="middle" fill="var(--digits)" font-size="16" font-weight="700" font-family="Courier New, Consolas, monospace">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    lamps: part({
      kind: 'lamps', box: [200, 18, 76, 26],
      colors: { on: [null, '#46c46e'], off: [null, '#5d8a72'] },
      svg: () => `<path data-p="l" d="M208 31 L220 21 V27 H230 V35 H220 V41 Z"/><path data-p="r" d="M268 31 L256 21 V27 H246 V35 H256 V41 Z"/>`,
      update(p, c, v) {
        for (const [k, on] of [['l', c.sigL], ['r', c.sigR]]) {
          attr(v, k, p[k], 'fill', on ? 'var(--on)' : 'var(--off)');
          attr(v, k, p[k], 'opacity', on ? '1' : '0.45');
        }
      },
    }),
    // ECON and PWR: ECON is lit while driving gently, PWR lights at the shift point and stays lit.
    shift: part({
      kind: 'shift', box: [T[0] - 46, T[1] - 52, 92, 20], minText: 10,
      colors: { econ: [null, '#4f8a78'], pwr: ['glow', '#d24a4a'], ink: ['line', '#f2f2ee'] },
      svg: () => `<rect data-p="e" x="${T[0] - 44}" y="${T[1] - 50}" width="40" height="15" rx="1.5" fill="var(--econ)" opacity="0.35"/>
        <text x="${T[0] - 24}" y="${T[1] - 38.5}" text-anchor="middle" fill="var(--ink)" font-size="10" ${FONT}>ECON</text>
        <rect data-p="w" x="${T[0] + 4}" y="${T[1] - 50}" width="40" height="15" rx="1.5" fill="var(--pwr)" opacity="0.35"/>
        <text x="${T[0] + 24}" y="${T[1] - 38.5}" text-anchor="middle" fill="var(--ink)" font-size="10" ${FONT}>PWR</text>`,
      update(p, c, v) {
        const econ = c.gear > 0 && !c.shift && (c.c.throttle ?? 1) < 0.35;
        attr(v, 'e', p.e, 'opacity', econ ? '1' : '0.35');
        attr(v, 'w', p.w, 'opacity', c.shift ? '1' : '0.35');
        attr(v, 'w', p.w, 'style', c.shift ? 'filter: drop-shadow(0 0 4px var(--pwr))' : '');
      },
    }),
    rpmNeedle: part({
      kind: 'rpm', box: [T[0] - 92, T[1] - 92, 184, 184],
      colors: { needle: ['accent', '#f2c21a'], hub: ['dark', '#121213'] },
      svg: () => needle(T[0], T[1], 86),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.rpm, Math.max(8000, c.dialMax)))} ${T[0]} ${T[1]})`); },
    }),
    speedNeedle: part({
      kind: 'speed', box: [S[0] - 92, S[1] - 92, 184, 184],
      colors: { needle: ['accent', '#f2c21a'], hub: ['dark', '#121213'] },
      svg: () => needle(S[0], S[1], 86),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(ang(c.speed, c.mph ? 150 : 240))} ${S[0]} ${S[1]})`); },
    }),
    boost: part({
      kind: 'boost', box: [14, 156, 110, 54], minText: 10,
      colors: { ink: ['line', '#f2f2ee'], needle: ['warn', '#e8742a'] },
      svg: () => fan(62, 204, 'L', 'H', 'BOOST', 1),
      update(p, c, v) { fanTo(v, p, 62, 204, c.boost); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [400, 156, 98, 54], minText: 10,
      colors: { ink: ['line', '#f2f2ee'], needle: ['warn', '#e8742a'] },
      svg: () => fan(462, 204, 'E', 'F', 'N₂O', -1),
      update(p, c, v) { fanTo(v, p, 462, 204, c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  R.addSet({
    id: 'ae86',
    name: 'AE86',
    order: 70,
    palette: { base: '#2a2a2b', dark: '#121213', line: '#f2f2ee', light: '#c9c9c6', text: '#f2f2ee', accent: '#f2c21a', warn: '#e2452a', glow: '#d24a4a', nitro: '#3c7fd0' },
    themes: {
      original: { palette: {} },
      green: { palette: { line: '#b8f5c8', text: '#b8f5c8', accent: '#f6d34a' } },
      red: { palette: { line: '#ff6a4d', text: '#ff6a4d', accent: '#ffd24a' } },
    },
    palettes: { original: {}, white: { base: '#3a3a3b' }, black: { base: '#161617' } },
    layout: [
      { folder: 'folder.readout', children: ['speedNeedle', 'rpmNeedle', 'gear', 'speed', 'shift', 'lamps', 'speedo', 'tach'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['panel'] },
    ],
    parts,
  });
})();
