// Time Machine: the speedometer of the time machine HUD widget (nfsu2-xyz/hud-stile/back-to-the-future), cut into parts.
// Brushed steel box with screws, LED digits over unlit eights, a rev bar, a flux charge for the nitrous.
// Drawn in reference pixels (k = 1); nothing blinks and nothing runs: the flux charge glows by the nitrous level.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, attr, text } = R.h;

  // Top left corner of the box on the 1920x1080 picture: 35 from the right, 50 from the bottom.
  const ORIGIN = [1525, 825];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const LED = 'font-family="Consolas, Lucida Console, Courier New, monospace" font-weight="700" font-style="italic"';
  const SANS = 'font-family="Arial Narrow, Helvetica Neue, Arial, sans-serif" font-weight="700"';

  const DEFS = `
    <linearGradient id="tm-shade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.14"/><stop offset="0.55" stop-color="#000" stop-opacity="0.12"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.5"/></linearGradient>
    <pattern id="tm-brush" width="3" height="4" patternUnits="userSpaceOnUse"><rect width="1" height="4" fill="#fff" fill-opacity="0.035"/></pattern>
    <linearGradient id="tm-sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

  // A black window with an inner shadow, like the LED windows of the original.
  const win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="var(--win)" stroke="#000" stroke-width="1.2"/>
    <rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="1.5" fill="none" stroke="#000" stroke-opacity="0.8" stroke-width="3"/>`;
  // LED digits: the lit text over unlit eights of the same length.
  const led = (key, x, y, size, n, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" letter-spacing="${f1(size * 0.06)}" ${LED} fill="var(--digits)" fill-opacity="0.09">${'8'.repeat(n)}</text>
    <text data-p="${key}" x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" letter-spacing="${f1(size * 0.06)}" ${LED} fill="var(--digits)" style="filter: drop-shadow(0 0 ${f1(size * 0.06)}px var(--digits))"></text>`;
  const screw = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#9aa0a8" stroke="#2a2d31" stroke-width="1"/><path d="M${x - 1.6} ${y + 1.6} L${x + 1.6} ${y - 1.6}" stroke="#2a2d31" stroke-width="0.8"/>`;
  // A gauge bar with a label on the left.
  const meter = (y, t, bars) => `<text x="78" y="${y + 11}" fill="var(--label)" font-size="10.5" letter-spacing="1.3" ${SANS}>${t}</text>
    ${bars.map(([key, x, w]) => `<rect x="${x}" y="${y + 1}" width="${w}" height="11.5" rx="1.5" fill="var(--win)" stroke="#000" stroke-width="1.2"/>
      <rect data-p="${key}" x="${x + 1}" y="${y + 2}" width="0" height="9.5" rx="1" fill="var(--fill)"/>
      <rect x="${x + 1}" y="${y + 2}" width="${w - 2}" height="4" rx="1" fill="url(#tm-sheen)"/>`).join('')}`;
  const setBar = (v, p, key, w, f) => attr(v, key, p[key], 'width', f1((w - 2) * clamp(f, 0, 1)));

  const SEGS = 24, SX = 17, SW = (326 - (SEGS - 1) * 2.5) / SEGS;

  const parts = {
    housing: part({
      kind: 'deco', box: [0, 0, 360, 205],
      colors: { body: ['base', '#2e3238'], edge: ['line', '#6b717a'], glow: ['warn', '#ff2b1c'] },
      svg: () => `<rect data-p="box" x="0.75" y="0.75" width="358.5" height="203.5" rx="5" fill="var(--body)" stroke="var(--edge)" stroke-width="1.5"/>
        <rect x="0.75" y="0.75" width="358.5" height="203.5" rx="5" fill="url(#tm-shade)"/>
        <rect x="0.75" y="0.75" width="358.5" height="203.5" rx="5" fill="url(#tm-brush)"/>
        <path d="M6 2 H354" stroke="#fff" stroke-opacity="0.25" stroke-width="1"/>
        ${screw(8, 8)}${screw(352, 8)}${screw(8, 197)}${screw(352, 197)}`,
      update(p, c, v) {
        // At the shift point the edge turns red and glows, steadily.
        attr(v, 'box', p.box, 'stroke', c.shift ? 'var(--glow)' : 'var(--edge)');
        attr(v, 'box', p.box, 'style', c.shift ? 'filter: drop-shadow(0 0 10px var(--glow))' : '');
      },
    }),
    rpmbar: part({
      kind: 'rpm', box: [12, 10, 336, 34], minText: 10,
      colors: { win: ['dark', '#050505'], low: ['glow', '#3dff6e'], mid: ['accent', '#ffb200'], high: ['warn', '#ff2b1c'], scale: [null, '#9aa1a9'] },
      svg: () => {
        let s = '';
        for (let i = 0; i < SEGS; i++) s += `<rect data-p="s${i}" x="${f1(SX + i * (SW + 2.5))}" y="15" width="${f1(SW)}" height="10" rx="1" fill="#1a1d1a"/>`;
        return `<rect x="14" y="12" width="332" height="16" rx="2" fill="var(--win)"/><g data-p="g" style="filter: drop-shadow(0 0 3px var(--low))">${s}</g>
          <g data-p="nums" fill="var(--scale)" font-size="10" ${SANS}></g>`;
      },
      update(p, c, v) {
        const red = Math.floor((c.redline / c.dialMax) * SEGS);
        const key = `${c.dialMax}|${red}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          v.cache.col = Array.from({ length: SEGS }, (_, i) => (i >= red ? 'var(--high)' : i >= red - 5 ? 'var(--mid)' : 'var(--low)'));
          const n = c.dialMax / 1000;
          let s = '';
          for (let k = 0; k <= n; k++) s += `<text x="${f1(SX + 2 + (322 * k) / n)}" y="39" text-anchor="${k === 0 ? 'start' : k === n ? 'end' : 'middle'}">${k}</text>`;
          p.nums.innerHTML = s;
        }
        const lit = Math.round(clamp(c.rpm / c.dialMax, 0, 1) * SEGS);
        for (let i = 0; i < SEGS; i++) attr(v, `s${i}`, p[`s${i}`], 'fill', i < lit ? v.cache.col[i] : '#1a1d1a');
      },
    }),
    speed: part({
      kind: 'speed', box: [14, 46, 190, 80], minText: 74,
      colors: { win: ['dark', '#050505'], digits: ['text', '#ff2b1c'] },
      svg: () => `${win(14, 46, 190, 80)}${led('t', 196, 113, 74, 3, 'end')}`,
      update(p, c, v) { text(v, 't', p.t, String(Math.min(999, c.speed))); },
    }),
    unit: part({
      kind: 'speed', box: [212, 66, 64, 20], minText: 16,
      colors: { text: ['light', '#ffffff'] },
      svg: () => `<text data-p="t" x="214" y="82" fill="var(--text)" font-size="16" letter-spacing="1.6" ${SANS}>KM/H</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    lamps: part({
      kind: 'lamps', box: [212, 86, 64, 18],
      colors: { on: ['glow', '#3dff6e'], beam: [null, '#6fb7ff'], off: [null, '#333333'] },
      svg: () => `<path data-p="l" d="M214 95 L225 89 L225 101 Z"/>
        <circle data-p="b" cx="240" cy="95" r="5.6" fill="none" stroke-width="2.2"/><circle data-p="bd" cx="240" cy="95" r="2.2"/>
        <path data-p="r" d="M266 95 L255 89 L255 101 Z"/>`,
      update(p, c, v) {
        const glow = (on, col) => (on ? `filter: drop-shadow(0 0 4px ${col})` : '');
        attr(v, 'l', p.l, 'fill', c.sigL ? 'var(--on)' : 'var(--off)');
        attr(v, 'l', p.l, 'style', glow(c.sigL, 'var(--on)'));
        attr(v, 'r', p.r, 'fill', c.sigR ? 'var(--on)' : 'var(--off)');
        attr(v, 'r', p.r, 'style', glow(c.sigR, 'var(--on)'));
        const beam = c.beam >= 2 ? 'var(--beam)' : c.beam >= 1 ? 'var(--on)' : 'var(--off)';
        attr(v, 'b', p.b, 'stroke', beam);
        attr(v, 'bd', p.bd, 'fill', beam);
      },
    }),
    shiftled: part({
      kind: 'shift', box: [212, 104, 64, 18], minText: 11,
      colors: { off: [null, '#3a1210'], on: ['warn', '#ff2b1c'] },
      svg: () => `<text data-p="t" x="214" y="118" fill="var(--off)" font-size="11" letter-spacing="1.65" ${SANS}>SHIFT</text>`,
      update(p, c, v) {
        attr(v, 't', p.t, 'fill', c.shift ? 'var(--on)' : 'var(--off)');
        attr(v, 't', p.t, 'style', c.shift ? 'filter: drop-shadow(0 0 4px var(--on))' : '');
      },
    }),
    gear: part({
      kind: 'gear', box: [284, 46, 62, 80], minText: 10,
      colors: { win: ['dark', '#050505'], digits: ['accent', '#ffb200'], label: ['light', '#d9dde2'] },
      svg: () => `${win(284, 46, 62, 80)}<text x="315" y="62" text-anchor="middle" fill="var(--label)" font-size="10" letter-spacing="1.2" ${SANS}>GEAR</text>${led('t', 315, 110, 46, 1, 'middle')}`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    flux: part({
      kind: 'nitrous', box: [14, 135, 52, 52],
      colors: { flux: ['nitro', '#bfe6ff'], edge: ['line', '#6b717a'] },
      svg: () => `<rect x="14.75" y="135.75" width="50.5" height="50.5" rx="3" fill="#0b0d10" stroke="var(--edge)" stroke-width="1.5"/>
        <g transform="translate(18.5 139.5) scale(0.43)" stroke-linecap="round">
          <g stroke="#2b3440" stroke-width="7"><line x1="12" y1="12" x2="50" y2="54"/><line x1="88" y1="12" x2="50" y2="54"/><line x1="50" y1="94" x2="50" y2="54"/></g>
          <g data-p="g" stroke="var(--flux)" stroke-width="3" stroke-dasharray="6 10" style="filter: drop-shadow(0 0 3px var(--flux))">
            <line x1="12" y1="12" x2="50" y2="54"/><line x1="88" y1="12" x2="50" y2="54"/><line x1="50" y1="94" x2="50" y2="54"/></g>
          <circle data-p="c" cx="50" cy="54" r="7" fill="var(--flux)"/></g>`,
      update(p, c, v) {
        // Brighter the more nitrous is left; full while it burns.
        const o = c.nosOn ? '1' : f1(0.15 + 0.85 * c.nos);
        attr(v, 'g', p.g, 'opacity', o);
        attr(v, 'c', p.c, 'opacity', o);
        attr(v, 'g', p.g, 'stroke-width', c.nosOn ? '4' : '3');
      },
      when: (c) => c.hasNos,
    }),
    nitrous: part({
      kind: 'nitrous', box: [76, 138, 272, 22], minText: 10.5,
      colors: { win: ['dark', '#050505'], fill: ['nitro', '#8cc8ff'], label: ['light', '#d9dde2'] },
      svg: () => meter(140, 'N₂O', [['a', 154, 94], ['b', 252, 94]]),
      update(p, c, v) { setBar(v, p, 'a', 94, c.nosRaw); setBar(v, p, 'b', 94, c.nosRaw - 1); },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', box: [76, 162, 272, 22], minText: 10.5,
      colors: { win: ['dark', '#050505'], fill: ['accent', '#ffb200'], label: ['light', '#d9dde2'] },
      svg: () => meter(164, 'BOOST', [['a', 154, 192]]),
      update(p, c, v) { setBar(v, p, 'a', 192, c.boostRel); },
      when: (c) => c.turbo,
    }),
    // Drag only: ten round lights up to the shift point, in their own box above the speedometer.
    shiftlights: {
      kind: 'shift', k: 1, box: [0, 0, 266, 34], at: [1604, 766],
      colors: { body: ['base', '#2e3238'], edge: ['line', '#6b717a'], green: ['glow', '#3dff6e'], mid: ['accent', '#ffb200'], red: ['warn', '#ff2b1c'] },
      svg: () => {
        let s = '';
        for (let i = 0; i < 10; i++) s += `<circle data-p="c${i}" cx="${20 + i * 25}" cy="17" r="9.2" fill="#1d1f22" stroke="#000" stroke-width="1.5"/>`;
        return `<rect x="0.75" y="0.75" width="264.5" height="32.5" rx="5" fill="var(--body)" stroke="var(--edge)" stroke-width="1.5"/>
          <rect x="0.75" y="0.75" width="264.5" height="32.5" rx="5" fill="url(#tm-shade)"/>${s}`;
      },
      update(p, c, v) {
        const lit = c.shift ? 10 : Math.round(clamp((c.rpm - 0.75 * c.shiftAt) / (0.25 * c.shiftAt), 0, 1) * 10);
        for (let i = 0; i < 10; i++) {
          const col = c.shift ? 'var(--red)' : i < 5 ? 'var(--green)' : i < 8 ? 'var(--mid)' : 'var(--red)';
          attr(v, `c${i}`, p[`c${i}`], 'fill', i < lit ? col : '#1d1f22');
          attr(v, `c${i}`, p[`c${i}`], 'style', i < lit ? `filter: drop-shadow(0 0 5px ${col})` : '');
        }
      },
      when: (c) => c.raceKind === 'drag',
    },
  };

  const palette = { base: '#2e3238', dark: '#050505', line: '#6b717a', light: '#d9dde2', text: '#ff2b1c', accent: '#ffb200', warn: '#ff2b1c', glow: '#3dff6e', nitro: '#bfe6ff' };

  R.addSet({
    id: 'timemachine',
    name: 'Time Machine',
    order: 4,
    defs: DEFS,
    palette,
    themes: { original: { palette: {} } },
    palettes: {
      original: {},
      green: { text: '#3dff6e', glow: '#ffb200' },
      amber: { text: '#ffb200', accent: '#ff2b1c' },
      ice: { base: '#6a7480', line: '#b8c0ca', text: '#bfe6ff', nitro: '#ffffff' },
    },
    layout: [
      { folder: 'folder.readout', children: ['gear', 'shiftled', 'lamps', 'unit', 'speed'] },
      { folder: 'folder.gauges', children: ['boost', 'nitrous', 'flux', 'rpmbar'] },
      { folder: 'folder.housing', children: ['housing'] },
      { folder: 'folder.extras', children: ['shiftlights'] },
    ],
    parts,
  });
})();
