// Escalade: the cluster of the Cadillac Escalade (2003-2006), redrawn from scratch in SVG after a straight front
// picture of it (2000 x 750, measured); the set is drawn in that picture's pixels at k = 0.33. A big speedometer under
// a wide light-grey arc with a second scale inside, the tach on its left, two small gauges on the right and the cyan
// gear strip. Fitted to the game: oil pressure shows boost, fuel nitrous, the strip N and the car's gears, the
// odometer the speed in digits; the speed scale follows the game's unit and the car's top speed; the end of the tach
// glows red at the shift point (steadily). Gauges the game has no values for are left out.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text, dialSpeed } = R.h;

  const K = 0.33, ORIGIN = [1343, 852];
  const part = (p) => ({ k: K, at: [+(ORIGIN[0] + p.box[0] * K).toFixed(1), +(ORIGIN[1] + p.box[1] * K).toFixed(1)], ...p });
  const S = [1042, 355], T = [545, 483], OIL = [1583, 298], FUEL = [1583, 562];
  // The printed rings sit a little off the needle hubs, as in the original: marks and numbers are found on the ray from
  // the hub (so the needle always points at them) at a distance from the middle of the ring.
  const SC = [1041, 374], SI = [1041.5, 397], TC = [533, 472];
  const ring = (h, m, r, a) => {
    const t = (a * Math.PI) / 180, ux = Math.cos(t), uy = Math.sin(t), dx = h[0] - m[0], dy = h[1] - m[1], b = dx * ux + dy * uy;
    const d = -b + Math.sqrt(b * b - dx * dx - dy * dy + r * r);
    return [h[0] + ux * d, h[1] + uy * d];
  };
  // Bahnschrift (a DIN in every Windows 10/11) at its condensed width comes closest to the original numerals.
  const FONT = 'font-family="Bahnschrift, Roboto Condensed, Arial Narrow, sans-serif" font-stretch="condensed"';
  // Speedometer: 0 at 162.7 degrees, the top of the scale 215 degrees on (measured).
  const angS = (v, max) => 162.7 + 215 * clamp(v / max, 0, 1);
  // The marks stay where they are; the numbers on them grow with what the car can do (the original is mph, 0-120).
  const speedMax = (c) => dialSpeed(c, [120, 180, 240, 300], [240, 300, 360, 420]);
  // Tach: 22.5 degrees per 1000 rpm like the original 0-6; big engines squeeze in up to the end of the grey arc.
  const tachMax = (c) => Math.max(6000, c.dialMax);
  const angT = (rpm, max) => 155 + Math.min(142, (22.5 * max) / 1000) * clamp(rpm / max, 0, 1);
  const line = (cx, cy, a, r0, r1, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  // (sx: the numerals of the original are narrower still; a transform, so an own font and size keep working)
  const words = (x, y, s, size, col, sx = 1) => `<text transform="translate(${f1(x)} ${f1(y + size * 0.35)}) scale(${sx} 1)" text-anchor="middle" fill="${col}" font-size="${size}" ${FONT}>${s}</text>`;
  // a mark and a number on a printed ring (hub, middle of the ring, radius, angle)
  const mark = (h, m, r, len, a, w, col) => {
    const [x, y] = ring(h, m, r, a), t = (a * Math.PI) / 180, ux = (Math.cos(t) * len) / 2, uy = (Math.sin(t) * len) / 2;
    return `<line x1="${f1(x - ux)}" y1="${f1(y - uy)}" x2="${f1(x + ux)}" y2="${f1(y + uy)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  const num = (h, m, r, a, s, size, col, sx) => { const [x, y] = ring(h, m, r, a); return words(x, y, s, size, col, sx); };
  // A white needle tapering from the hub, drawn pointing right and turned by update.
  const needle = (cx, cy, len, w, hub) => `<g data-p="n"><path d="M${cx - 18} ${cy - w} L${cx + len} ${cy - w * 0.35} L${cx + len} ${cy + w * 0.35} L${cx - 18} ${cy + w} Z" fill="var(--needle)"/></g>
    <circle cx="${cx}" cy="${cy}" r="${hub}" fill="var(--hub)"/>`;
  // A small round gauge: five marks from 226 to 311 degrees, labels low / middle / high, the red mark at the low end.
  const small = (c, labels, name) => {
    let t = '';
    for (let i = 0; i <= 4; i++) {
      const red = i === 0, big = i % 2 === 0;
      t += line(c[0], c[1], 226 + i * 21.25, big ? 106 : 109, big ? 133 : 131, red ? 9 : big ? 7 : 5, red ? 'var(--red)' : 'var(--ink)');
    }
    t += words(c[0] - 81, c[1] - 42, labels[0], 44, 'var(--ink)') + words(c[0], c[1] - 80, labels[1], 44, 'var(--ink)') + words(c[0] + 71, c[1] - 44, labels[2], 44, 'var(--ink)');
    return `<circle cx="${c[0]}" cy="${c[1] - 16}" r="129" fill="var(--face)"/>${t}${words(c[0], c[1] + 64, name, 40, 'var(--ink)')}`;
  };
  const smallNeedle = (c) => needle(c[0], c[1], 118, 6, 25);
  const smallTo = (v, p, c, f) => attr(v, 'n', p.n, 'transform', `rotate(${f1(226 + 85 * clamp(f, 0, 1))} ${c[0]} ${c[1]})`);
  const parts = {
    // The black bodies: speedometer and tach as one shape, cut straight at the bottom.
    panel: part({
      kind: 'deco', box: [213, -12, 1212, 668],
      colors: { body: ['dark', '#050505'] },
      svg: () => `<clipPath id="esc-cut"><path d="M150 -20 H1440 V594 L742 598 L262 652 H150 Z"/></clipPath>
        <g fill="var(--body)"><g clip-path="url(#esc-cut)"><circle cx="${SC[0]}" cy="${SC[1]}" r="382"/><circle cx="${TC[0]}" cy="${TC[1]}" r="320"/></g></g>`,
    }),
    speedo: part({
      kind: 'speed', box: [SC[0] - 367, SC[1] - 367, 734, 590], minText: 36,
      colors: { chrome: ['light', '#cacccf'], ink: ['line', '#f4f4f4'] },
      svg: () => `<path d="${arc(SC[0], SC[1], 353.7, 144.5, 396)}" fill="none" stroke="var(--chrome)" stroke-width="25.6"/><g data-p="scale"></g>`,
      update(p, c, v) {
        // Outer scale: the unit of the game. Inner scale: the other unit.
        const max = speedMax(c), key = `${c.mph}|${max}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        const toInner = c.mph ? 1.609344 : 1 / 1.609344, imax = max * toInner, istep = imax <= 200 ? 20 : imax <= 300 ? 40 : 60;
        let s = '';
        for (let i = 0; i <= 12; i++) {
          const k = (max * i) / 12, a = angS(k, max);
          s += i % 2 === 0 ? mark(S, SC, 213, 34, a, 8, 'var(--ink)') + num(S, SC, 281, a, k, 80, 'var(--ink)', k < 100 ? 0.88 : 0.82) : mark(S, SC, 277, 29, a, 6, 'var(--ink)');
        }
        // the inner scale on a thin arc, the numbers inside it
        s += `<path d="${arc(SI[0], SI[1], 177, 177, 363)}" fill="none" stroke="var(--ink)" stroke-width="3"/>`;
        for (let k = 0; k <= imax + 1e-6; k += istep) {
          const a = angS(k / toInner, max);
          s += mark(S, SI, 174, 7, a, 3, 'var(--ink)');
          if (k > 0) s += num(S, SI, 147, a, k, 36, 'var(--ink)', k < 100 ? 0.88 : 0.76);
        }
        s += words(1044, 200, c.mph ? 'MPH' : 'km/h', 38, 'var(--ink)') + words(940, 416, c.mph ? 'km/h' : 'MPH', 36, 'var(--ink)');
        p.scale.innerHTML = s;
      },
    }),
    tach: part({
      kind: 'rpm', box: [TC[0] - 307, TC[1] - 307, 466, 480], minText: 36,
      colors: { chrome: ['light', '#cacccf'], ink: ['line', '#f4f4f4'], red: ['warn', '#e8261c'] },
      svg: () => `<path d="${arc(TC[0], TC[1], 293.7, 146.5, 299)}" fill="none" stroke="var(--chrome)" stroke-width="24.6"/><g data-p="scale"></g>
        ${words(524, 352, 'RPM / 1000', 36, 'var(--ink)')}`,
      update(p, c, v) {
        const max = tachMax(c), key = `${max}|${Math.round(c.redline / 100)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        let s = '';
        for (let rpm = 0; rpm <= max; rpm += 500) {
          const a = angT(rpm, max), big = rpm % 1000 === 0, col = rpm >= c.redline ? 'var(--red)' : 'var(--ink)';
          // as in the original: the numbers out by the grey arc, the long mark further in pointing at them, short marks between
          s += big ? mark(T, TC, 202, 32, a, 8, col) + num(T, TC, 240, a, rpm / 1000, max > 8000 ? 50 : 60, col, 0.9) : mark(T, TC, 246, 18, a, 5, col);
        }
        p.scale.innerHTML = s;
      },
    }),
    // The end of the tach from the redline on glows red at the shift point and stays lit.
    shift: part({
      kind: 'shift', box: [TC[0] - 262, TC[1] - 262, 420, 330],
      colors: { glow: ['warn', '#ff3a2a'] },
      svg: () => `<path data-p="g" fill="none" stroke="var(--glow)" stroke-width="18" opacity="0"/>`,
      update(p, c, v) {
        const max = tachMax(c);
        const at = (rpm) => { const [x, y] = ring(T, TC, 273, angT(rpm, max)); return ((Math.atan2(y - TC[1], x - TC[0]) * 180) / Math.PI + 360) % 360; };
        attr(v, 'd', p.g, 'd', arc(TC[0], TC[1], 273, at(c.redline) - 1, at(max) + 1));
        attr(v, 'o', p.g, 'opacity', c.shift ? '1' : '0');
        attr(v, 's', p.g, 'style', c.shift ? 'filter: drop-shadow(0 0 14px var(--glow))' : '');
      },
    }),
    // The gear strip in the cyan of the original's PRND321, with the gears of the game: N 1 2 3 ... (no P, no R).
    gear: part({
      kind: 'gear', box: [884, 450, 314, 44], minText: 44,
      colors: { lit: ['glow', '#14f0ea'], dim: [null, '#1a5250'] },
      svg: () => `<text data-p="t" y="488" text-anchor="middle" font-size="46" font-weight="700" font-family="Arial Black, Arial, Helvetica, sans-serif"></text>`,
      update(p, c, v) {
        const key = `${c.gears}|${c.gear}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        const row = ['N', ...Array.from({ length: c.gears }, (_, i) => i + 1)], on = c.gear < 0 ? -1 : Math.min(c.gear, row.length - 1);
        p.t.innerHTML = row.map((ch, i) => `<tspan x="${f1(1041 + (i - (row.length - 1) / 2) * 39)}" fill="var(--${i === on ? 'lit' : 'dim'})">${ch}</tspan>`).join('');
      },
    }),
    // The speed in digits where the original has its odometer.
    speed: part({
      kind: 'speed', box: [956, 506, 170, 66], minText: 60,
      colors: { digits: ['glow', '#14f0ea'] },
      svg: () => `<text data-p="t" x="1041" y="568" text-anchor="middle" fill="var(--digits)" font-size="82" ${FONT}>0</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed)); },
    }),
    speedNeedle: part({
      kind: 'speed', box: [S[0] - 270, S[1] - 270, 540, 300],
      colors: { needle: ['accent', '#f6f6f6'], hub: [null, '#1b1b1b'] },
      svg: () => needle(S[0], S[1], 254, 9, 33),
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(angS(c.speedRaw, speedMax(c)))} ${S[0]} ${S[1]})`); },
    }),
    rpmNeedle: part({
      kind: 'rpm', box: [T[0] - 230, T[1] - 230, 300, 300],
      colors: { needle: ['accent', '#f6f6f6'], hub: [null, '#1b1b1b'] },
      svg: () => needle(T[0], T[1], 205, 8, 34),
      update(p, c, v) { const max = tachMax(c); attr(v, 'n', p.n, 'transform', `rotate(${f1(angT(c.rpm, max))} ${T[0]} ${T[1]})`); },
    }),
    boost: part({
      kind: 'boost', box: [OIL[0] - 130, OIL[1] - 146, 260, 260], minText: 36,
      colors: { face: ['dark', '#050505'], ink: ['line', '#f4f4f4'], red: ['warn', '#e8261c'], needle: ['accent', '#f6f6f6'], hub: [null, '#1b1b1b'] },
      svg: () => small(OIL, ['−', '0', '+'], 'BOOST') + smallNeedle(OIL),
      update(p, c, v) { smallTo(v, p, OIL, c.boost); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [FUEL[0] - 130, FUEL[1] - 146, 260, 260], minText: 36,
      colors: { face: ['dark', '#050505'], ink: ['line', '#f4f4f4'], red: ['warn', '#e8261c'], needle: ['accent', '#f6f6f6'], hub: [null, '#1b1b1b'] },
      svg: () => small(FUEL, ['E', '1/2', 'F'], 'N₂O') + smallNeedle(FUEL),
      update(p, c, v) { smallTo(v, p, FUEL, c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  R.addSet({
    id: 'escalade',
    name: 'Escalade',
    order: 74,
    palette: { base: '#050505', dark: '#050505', line: '#f4f4f4', light: '#cacccf', text: '#f4f4f4', accent: '#f6f6f6', warn: '#e8261c', glow: '#14f0ea', nitro: '#3c7fd0' },
    themes: {
      original: { palette: {} },
      blue: { palette: { line: '#9fd8ff', text: '#9fd8ff', glow: '#5fc8ff' } },
      amber: { palette: { line: '#ffcf7a', text: '#ffcf7a', glow: '#ffb347' } },
    },
    palettes: { original: {}, gold: { light: '#d4b46a' }, black: { light: '#4a4c50' } },
    layout: [
      { folder: 'folder.readout', children: ['speedNeedle', 'rpmNeedle', 'gear', 'speed', 'shift', 'speedo', 'tach'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['panel'] },
    ],
    parts,
  });
})();
