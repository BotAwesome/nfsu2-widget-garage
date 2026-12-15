// Classic: an original analogue cluster in the style of an old sports car. Cream face in a chrome bezel, black
// numerals, a thin orange needle, a drum-style speed window and two small dials for boost and nitrous.
// Drawn in reference pixels (k = 1); the shift lamp lights steadily.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const ORIGIN = [1495, 725];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const CX = 240, CY = 160, A0 = 150, SWEEP = 240;
  const FONT = 'font-family="Century Gothic, Futura, Arial, sans-serif"';
  const angleOf = (c, rpm) => A0 + SWEEP * clamp(rpm / c.dialMax, 0, 1);

  const DEFS = `
    <linearGradient id="cl-chrome" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.05"/>
      <stop offset="0.55" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#fff" stop-opacity="0.35"/></linearGradient>
    <radialGradient id="cl-face" cx="0.5" cy="0.42" r="0.6">
      <stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.22"/></radialGradient>`;

  // A round instrument: chrome ring, face and shading.
  const bezel = (cx, cy, r, ring) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--chrome)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#cl-chrome)"/>
    <circle cx="${cx}" cy="${cy}" r="${r - ring}" fill="var(--face)"/><circle cx="${cx}" cy="${cy}" r="${r - ring}" fill="url(#cl-face)"/>
    <circle cx="${cx}" cy="${cy}" r="${r - ring}" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="1.5"/>`;
  // A small dial with a scale over the top from `a0` to `a1`, labels at both ends and a name below.
  const small = (cx, cy, l0, l1, name) => {
    let t = '';
    for (let i = 0; i <= 8; i++) {
      const a = 210 + i * 15, [x0, y0] = pt(cx, cy, 33, a), [x1, y1] = pt(cx, cy, i % 4 === 0 ? 25 : 29, a);
      t += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="var(--ink)" stroke-width="${i % 4 === 0 ? 2 : 1.2}"/>`;
    }
    const [lx, ly] = pt(cx, cy, 19, 205), [rx, ry] = pt(cx, cy, 19, 335);
    return `${bezel(cx, cy, 42, 6)}<path data-p="arc" fill="none" stroke="var(--fill)" stroke-width="4"/>${t}
      <text x="${f1(lx)}" y="${f1(ly + 4)}" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="700" ${FONT}>${l0}</text>
      <text x="${f1(rx)}" y="${f1(ry + 4)}" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="700" ${FONT}>${l1}</text>
      <text x="${cx}" y="${cy + 24}" text-anchor="middle" fill="var(--ink)" font-size="10" letter-spacing="1" ${FONT}>${name}</text>
      <g data-p="n"><path d="M${cx - 6} ${cy} L${cx} ${cy - 1.6} L${cx + 31} ${cy} L${cx} ${cy + 1.6} Z" fill="var(--needle)"/></g>
      <circle cx="${cx}" cy="${cy}" r="5" fill="var(--ink)"/>`;
  };
  const smallNeedle = (v, p, cx, cy, f, from = 0) => {
    attr(v, 'n', p.n, 'transform', `rotate(${f1(210 + 120 * clamp(f, 0, 1))} ${cx} ${cy})`);
    const a = 210 + 120 * clamp(from, 0, 1), b = 210 + 120 * clamp(f, 0, 1);
    attr(v, 'arc', p.arc, 'd', Math.abs(b - a) < 0.5 ? '' : arc(cx, cy, 36, Math.min(a, b), Math.max(a, b)));
  };

  const parts = {
    bezel: part({
      kind: 'deco', box: [90, 10, 300, 300],
      colors: { chrome: ['light', '#d9dadc'], face: ['base', '#efe8d8'] },
      svg: () => bezel(CX, CY, 150, 12),
    }),
    dial: part({
      kind: 'rpm', box: [100, 20, 280, 280], minText: 10,
      colors: { ink: ['line', '#1b1a17'], red: ['warn', '#b3261e'] },
      svg: () => `<path data-p="red" fill="none" stroke="var(--red)" stroke-width="6"/><g data-p="scale"></g>
        <text x="${CX}" y="${CY + 50}" text-anchor="middle" fill="var(--ink)" font-size="10" letter-spacing="2" ${FONT}>RPM ×1000</text>`,
      update(p, c, v) {
        const key = `${c.dialMax}|${Math.round(c.redline / 50)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        p.red.setAttribute('d', arc(CX, CY, 124.5, angleOf(c, Math.min(c.redline, c.dialMax)), A0 + SWEEP));
        let s = '';
        for (let rpm = 0; rpm <= c.dialMax; rpm += 250) {
          const lvl = rpm % 1000 === 0 ? 2 : rpm % 500 === 0 ? 1 : 0;
          const a = angleOf(c, rpm), [x0, y0] = pt(CX, CY, 132, a), [x1, y1] = pt(CX, CY, 132 - [6, 10, 15][lvl], a);
          s += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="var(--ink)" stroke-width="${[1.1, 1.6, 3.2][lvl]}"/>`;
          if (lvl === 2) {
            const [tx, ty] = pt(CX, CY, 104, a);
            s += `<text x="${f1(tx)}" y="${f1(ty + 8)}" text-anchor="middle" fill="var(--ink)" font-size="22" ${FONT}>${rpm / 1000}</text>`;
          }
        }
        p.scale.innerHTML = s;
      },
    }),
    shiftlamp: part({
      kind: 'shift', box: [CX - 20, CY - 72, 40, 34], minText: 10,
      colors: { lamp: ['glow', '#e8421c'], ink: ['line', '#1b1a17'] },
      svg: () => `<circle cx="${CX}" cy="${CY - 62}" r="7" fill="#3a2a24" stroke="var(--ink)" stroke-width="1.5"/>
        <circle data-p="l" cx="${CX}" cy="${CY - 62}" r="5.4" fill="var(--lamp)" opacity="0"/>
        <text x="${CX}" y="${CY - 42}" text-anchor="middle" fill="var(--ink)" font-size="10" letter-spacing="1.5" ${FONT}>SHIFT</text>`,
      update(p, c, v) {
        attr(v, 'l', p.l, 'opacity', c.shift ? '1' : '0');
        attr(v, 'l', p.l, 'style', c.shift ? 'filter: drop-shadow(0 0 4px var(--lamp))' : '');
      },
    }),
    lamps: part({
      kind: 'lamps', box: [CX - 40, CY + 22, 80, 20],
      colors: { on: [null, '#2f9e44'], beam: ['nitro', '#2f6db3'], off: ['line', '#1b1a17'] },
      svg: () => `<path data-p="l" d="M${CX - 36} ${CY + 32} L${CX - 24} ${CY + 25} L${CX - 24} ${CY + 39} Z"/>
        <path data-p="b" d="M${CX - 7} ${CY + 26} Q${CX + 3} ${CY + 26} ${CX + 3} ${CY + 32} Q${CX + 3} ${CY + 38} ${CX - 7} ${CY + 38} Z M${CX + 6} ${CY + 27} H${CX + 11} M${CX + 6} ${CY + 32} H${CX + 11} M${CX + 6} ${CY + 37} H${CX + 11}" stroke-width="1.8"/>
        <path data-p="r" d="M${CX + 36} ${CY + 32} L${CX + 24} ${CY + 25} L${CX + 24} ${CY + 39} Z"/>`,
      update(p, c, v) {
        for (const [k, on, col] of [['l', c.sigL, 'var(--on)'], ['r', c.sigR, 'var(--on)'], ['b', c.beam >= 2, 'var(--beam)']]) {
          attr(v, k, p[k], 'fill', on ? col : 'var(--off)');
          attr(v, k, p[k], 'stroke', on ? col : 'var(--off)');
          attr(v, k, p[k], 'opacity', on ? '1' : '0.12');
        }
      },
    }),
    speed: part({
      kind: 'speed', box: [CX - 46, CY + 60, 92, 36], minText: 24,
      colors: { win: ['dark', '#16140f'], digits: ['text', '#f4f1e8'], chrome: ['light', '#d9dadc'] },
      svg: () => `<rect x="${CX - 44}" y="${CY + 62}" width="88" height="32" rx="3" fill="var(--win)" stroke="var(--chrome)" stroke-width="2"/>
        <path d="M${CX - 15} ${CY + 63} V${CY + 93} M${CX + 15} ${CY + 63} V${CY + 93}" stroke="#fff" stroke-opacity="0.12"/>
        <rect x="${CX - 43}" y="${CY + 63}" width="86" height="10" fill="#fff" fill-opacity="0.07"/>
        <text data-p="t" x="${CX}" y="${CY + 87}" text-anchor="middle" fill="var(--digits)" font-size="24" font-weight="700" letter-spacing="9" font-family="Courier New, Consolas, monospace">000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(Math.min(999, c.speed)).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [CX - 30, CY + 98, 60, 16], minText: 10,
      colors: { ink: ['line', '#1b1a17'] },
      svg: () => `<text data-p="t" x="${CX}" y="${CY + 110}" text-anchor="middle" fill="var(--ink)" font-size="10" letter-spacing="2" ${FONT}>KM/H</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    gear: part({
      kind: 'gear', box: [CX + 34, CY - 18, 40, 40], minText: 20,
      colors: { face: ['base', '#efe8d8'], ink: ['line', '#1b1a17'], chrome: ['light', '#d9dadc'] },
      svg: () => `<circle cx="${CX + 54}" cy="${CY + 2}" r="17" fill="var(--face)" stroke="var(--chrome)" stroke-width="3"/>
        <circle cx="${CX + 54}" cy="${CY + 2}" r="17" fill="none" stroke="#000" stroke-opacity="0.4" stroke-width="1"/>
        <text data-p="t" x="${CX + 54}" y="${CY + 10}" text-anchor="middle" fill="var(--ink)" font-size="21" font-weight="700" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    needle: part({
      kind: 'rpm', box: [CX - 130, CY - 130, 260, 260],
      colors: { needle: ['accent', '#d9541e'], hub: ['dark', '#16140f'], chrome: ['light', '#d9dadc'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.35))">
        <path d="M${CX - 24} ${CY} L${CX} ${CY - 3.4} L${CX + 128} ${CY - 0.8} L${CX + 128} ${CY + 0.8} L${CX} ${CY + 3.4} Z" fill="var(--needle)"/></g>
        <circle cx="${CX}" cy="${CY}" r="11" fill="var(--hub)"/><circle cx="${CX}" cy="${CY}" r="4" fill="var(--chrome)"/>`,
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(angleOf(c, c.rpm))} ${CX} ${CY})`); },
    }),
    boost: part({
      kind: 'boost', box: [4, 124, 88, 88], minText: 10,
      colors: { chrome: ['light', '#d9dadc'], face: ['base', '#efe8d8'], ink: ['line', '#1b1a17'], needle: ['accent', '#d9541e'], fill: ['accent', '#d9541e'] },
      svg: () => small(48, 168, '−', '+', 'BOOST'),
      update(p, c, v) { smallNeedle(v, p, 48, 168, c.boost, 0.5); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [4, 218, 88, 88], minText: 10,
      colors: { chrome: ['light', '#d9dadc'], face: ['base', '#efe8d8'], ink: ['line', '#1b1a17'], needle: ['accent', '#d9541e'], fill: ['nitro', '#2f6db3'] },
      svg: () => small(48, 262, 'E', 'F', 'N₂O'),
      update(p, c, v) { smallNeedle(v, p, 48, 262, c.nos); },
      when: (c) => c.hasNos,
    }),
  };

  const palette = { base: '#efe8d8', dark: '#16140f', line: '#1b1a17', light: '#d9dadc', text: '#f4f1e8', accent: '#d9541e', warn: '#b3261e', glow: '#e8421c', nitro: '#2f6db3' };

  R.addSet({
    id: 'classic',
    name: 'Classic',
    order: 5,
    defs: DEFS,
    palette,
    themes: {
      cream: { palette: {} },
      black: { palette: { base: '#1c1c1c', line: '#eeeae0', text: '#f4f1e8', accent: '#f2a33a', dark: '#0b0b0b' } },
      green: { palette: { base: '#1f3b2d', line: '#efe8d8', accent: '#f0c75e', dark: '#0d1a13', warn: '#d9541e' } },
    },
    palettes: {
      original: {},
      silver: { light: '#e6e8ea' },
      brass: { light: '#c9a55c', accent: '#8c2f1b' },
    },
    layout: [
      { folder: 'folder.readout', children: ['needle', 'gear', 'unit', 'speed', 'lamps', 'shiftlamp', 'dial'] },
      { folder: 'folder.housing', children: ['bezel'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
    ],
    parts,
  });
})();
