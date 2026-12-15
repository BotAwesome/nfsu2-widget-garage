// Cluster: an original three-panel instrument cluster in an 80s style. Two dials with rounded-square black faces and
// bold white numerals (speed left, revs right), a grey LCD in the middle for the gear, a shift bar, a dot row for
// nitrous and a boost arc inside the rev dial. Drawn in reference pixels (k = 1); the shift bar lights steadily.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const ORIGIN = [1280, 800];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const FONT = 'font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900"';
  const LCD = 'font-family="DS-Digital, Consolas, Courier New, monospace" font-weight="700"';
  const A0 = 140, SWEEP = 260;
  const L = { cx: 138, cy: 124 }, Rv = { cx: 482, cy: 124 };
  const face = (x) => `<rect x="${x}" y="22" width="220" height="200" rx="46" fill="var(--face)"/>
    <rect x="${x}" y="22" width="220" height="200" rx="46" fill="none" stroke="#000" stroke-opacity="0.6" stroke-width="2"/>`;

  // A dial scale: ticks every `minor`, labels every `major`, numbers divided by `div`.
  const scale = (g, max, minor, major, div) => {
    let s = '';
    for (let v = 0; v <= max + 1e-6; v += minor) {
      const big = Math.abs(v / major - Math.round(v / major)) < 1e-6;
      const a = A0 + SWEEP * (v / max), [x0, y0] = pt(g.cx, g.cy, 98, a), [x1, y1] = pt(g.cx, g.cy, big ? 80 : 88, a);
      s += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="var(--ink)" stroke-width="${big ? 5 : 2.5}"/>`;
      if (big) {
        const [tx, ty] = pt(g.cx, g.cy, 64, a);
        s += `<text x="${f1(tx)}" y="${f1(ty + 6)}" text-anchor="middle" fill="var(--ink)" font-size="16" ${FONT}>${Math.round(v / div)}</text>`;
      }
    }
    return s;
  };
  const needle = (g) => `<g data-p="n" style="filter: drop-shadow(1px 2px 2px rgb(0 0 0 / 0.5))">
      <path d="M${g.cx - 22} ${g.cy - 2} L${g.cx + 100} ${g.cy - 1.4} L${g.cx + 100} ${g.cy + 1.4} L${g.cx - 22} ${g.cy + 2} Z" fill="var(--needle)"/></g>
    <circle cx="${g.cx}" cy="${g.cy}" r="10" fill="var(--hub)"/><circle cx="${g.cx - 2}" cy="${g.cy - 2}" r="4" fill="#fff" fill-opacity="0.25"/>`;

  const parts = {
    caseleft: part({
      kind: 'deco', box: [4, 0, 268, 244],
      colors: { frame: [null, '#060607'], panel: ['base', '#2b2c2f'], face: ['dark', '#0d0d0e'] },
      svg: () => `<rect x="4" y="0" width="268" height="244" rx="24" fill="var(--frame)"/>
        <rect x="5" y="1" width="266" height="242" rx="23" fill="none" stroke="#fff" stroke-opacity="0.08" stroke-width="2"/>
        <rect x="12" y="10" width="252" height="224" rx="16" fill="var(--panel)"/>${face(28)}`,
    }),
    casemid: part({
      kind: 'deco', box: [268, 0, 84, 244],
      colors: { frame: [null, '#060607'], panel: ['base', '#2b2c2f'] },
      svg: () => `<rect x="268" y="0" width="84" height="244" rx="16" fill="var(--frame)"/>
        <rect x="269" y="1" width="82" height="242" rx="15" fill="none" stroke="#fff" stroke-opacity="0.08" stroke-width="2"/>
        <rect x="276" y="10" width="68" height="224" rx="8" fill="var(--panel)"/>`,
    }),
    caseright: part({
      kind: 'deco', box: [348, 0, 268, 244],
      colors: { frame: [null, '#060607'], panel: ['base', '#2b2c2f'], face: ['dark', '#0d0d0e'] },
      svg: () => `<rect x="348" y="0" width="268" height="244" rx="24" fill="var(--frame)"/>
        <rect x="349" y="1" width="266" height="242" rx="23" fill="none" stroke="#fff" stroke-opacity="0.08" stroke-width="2"/>
        <rect x="356" y="10" width="252" height="224" rx="16" fill="var(--panel)"/>${face(372)}`,
    }),
    scale: part({
      kind: 'speed', box: [36, 22, 204, 200], minText: 10,
      colors: { ink: ['line', '#f2f2ef'], red: ['warn', '#e0352b'] },
      svg: () => `<g data-p="scale"></g><text data-p="u" x="${L.cx}" y="${L.cy + 40}" text-anchor="middle" fill="var(--ink)" font-size="10" ${FONT}>km/h</text>`,
      update(p, c, v) {
        if (v.cache.mph === c.mph) return;
        v.cache.mph = c.mph;
        p.scale.innerHTML = c.mph ? scale(L, 160, 10, 20, 1) : scale(L, 240, 10, 40, 1);
        p.u.textContent = c.mph ? 'mph' : 'km/h';
      },
    }),
    pointer: part({
      kind: 'speed', box: [L.cx - 104, L.cy - 104, 208, 208],
      colors: { needle: ['accent', '#f4f4f1'], hub: ['base', '#2b2c2f'] },
      svg: () => needle(L),
      update(p, c, v) {
        const f = clamp(c.speed / (c.mph ? 160 : 240), 0, 1);
        attr(v, 'n', p.n, 'transform', `rotate(${f1(A0 + SWEEP * f)} ${L.cx} ${L.cy})`);
      },
    }),
    speed: part({
      kind: 'speed', box: [L.cx - 44, 176, 88, 30], minText: 10,
      colors: { screen: ['light', '#d7d9d3'], digits: ['text', '#1c1d1b'] },
      svg: () => `<rect x="${L.cx - 42}" y="178" width="84" height="26" rx="4" fill="var(--screen)"/>
        <rect x="${L.cx - 42}" y="178" width="84" height="26" rx="4" fill="none" stroke="#000" stroke-opacity="0.35"/>
        <text data-p="t" x="${L.cx + 12}" y="198" text-anchor="end" fill="var(--digits)" font-size="19" ${LCD}>0</text>
        <text data-p="u" x="${L.cx + 16}" y="197" fill="var(--digits)" font-size="10" font-family="Arial, sans-serif">km/h</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed)); text(v, 'u', p.u, c.mph ? 'mph' : 'km/h'); },
    }),
    gear: part({
      kind: 'gear', box: [276, 22, 68, 64], minText: 10,
      colors: { screen: ['light', '#d7d9d3'], digits: ['text', '#1c1d1b'] },
      svg: () => `<rect x="278" y="24" width="64" height="60" rx="5" fill="var(--screen)"/>
        <rect x="278" y="24" width="64" height="60" rx="5" fill="none" stroke="#000" stroke-opacity="0.35"/>
        <text x="284" y="37" fill="var(--digits)" font-size="10" font-family="Arial, sans-serif" opacity="0.75">GEAR</text>
        <text data-p="t" x="310" y="76" text-anchor="middle" fill="var(--digits)" font-size="36" ${LCD}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    shift: part({
      kind: 'shift', box: [278, 92, 64, 16],
      colors: { off: ['base', '#2b2c2f'], lamp: ['glow', '#ffae1a'] },
      svg: () => `<rect x="280" y="94" width="60" height="12" rx="3" fill="#000" fill-opacity="0.35"/>
        <rect data-p="l" x="280" y="94" width="60" height="12" rx="3" fill="var(--lamp)" opacity="0"/>
        <rect x="280" y="94" width="60" height="5" rx="2" fill="#fff" fill-opacity="0.1"/>`,
      update(p, c, v) {
        attr(v, 'l', p.l, 'opacity', c.shift ? '1' : '0');
        attr(v, 'l', p.l, 'style', c.shift ? 'filter: drop-shadow(0 0 4px var(--lamp))' : '');
      },
    }),
    nitrous: part({
      kind: 'nitrous', box: [278, 114, 64, 46], minText: 10,
      colors: { led: ['nitro', '#47a6dc'], ink: ['line', '#f2f2ef'] },
      svg: () => {
        let s = '';
        for (let i = 0; i < 8; i++) s += `<circle data-p="d${i}" cx="${287 + (i % 4) * 15.3}" cy="${122 + Math.floor(i / 4) * 15}" r="4.6" fill="#0b0b0c" stroke="#000" stroke-opacity="0.5"/>`;
        return `${s}<text x="310" y="157" text-anchor="middle" fill="var(--ink)" font-size="10" font-family="Arial, sans-serif" opacity="0.8">N₂O</text>`;
      },
      update(p, c, v) {
        const lit = Math.round(c.nos * 8);
        for (let i = 0; i < 8; i++) attr(v, `d${i}`, p[`d${i}`], 'fill', i < lit ? 'var(--led)' : '#0b0b0c');
      },
      when: (c) => c.hasNos,
    }),
    lamps: part({
      kind: 'lamps', box: [278, 172, 64, 50],
      colors: { box: ['dark', '#0d0d0e'], on: [null, '#3cc65a'], beam: ['nitro', '#47a6dc'], off: ['line', '#f2f2ef'] },
      svg: () => `<rect x="278" y="172" width="64" height="50" rx="6" fill="var(--box)"/>
        <path data-p="l" d="M284 188 L294 181 L294 195 Z"/>
        <path data-p="r" d="M336 188 L326 181 L326 195 Z"/>
        <path data-p="b" d="M306 198 Q316 198 316 205 Q316 212 306 212 Z M298 199 H303 M298 205 H303 M298 211 H303" stroke-width="1.8"/>`,
      update(p, c, v) {
        for (const [k, on, col] of [['l', c.sigL, 'var(--on)'], ['r', c.sigR, 'var(--on)'], ['b', c.beam >= 2, 'var(--beam)']]) {
          attr(v, k, p[k], 'fill', on ? col : 'var(--off)');
          attr(v, k, p[k], 'stroke', on ? col : 'var(--off)');
          attr(v, k, p[k], 'opacity', on ? '1' : '0.15');
        }
      },
    }),
    dial: part({
      kind: 'rpm', box: [380, 22, 204, 200], minText: 10,
      colors: { ink: ['line', '#f2f2ef'], red: ['warn', '#e0352b'] },
      svg: () => `<path data-p="red" fill="none" stroke="var(--red)" stroke-width="7"/><g data-p="scale"></g>
        <text x="${Rv.cx}" y="${Rv.cy + 40}" text-anchor="middle" fill="var(--ink)" font-size="10" ${FONT}>×1000</text>`,
      update(p, c, v) {
        const key = `${c.dialMax}|${Math.round(c.redline / 50)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        const ar = A0 + SWEEP * clamp(Math.min(c.redline, c.dialMax) / c.dialMax, 0, 1);
        p.red.setAttribute('d', arc(Rv.cx, Rv.cy, 94, ar, A0 + SWEEP));
        p.scale.innerHTML = scale(Rv, c.dialMax, 500, 1000, 1000);
      },
    }),
    boost: part({
      kind: 'boost', box: [Rv.cx - 50, Rv.cy - 50, 100, 54],
      colors: { fill: ['nitro', '#47a6dc'], bar: ['base', '#2b2c2f'] },
      svg: () => `<path d="${arc(Rv.cx, Rv.cy, 44, 190, 350)}" fill="none" stroke="var(--bar)" stroke-width="9"/>
        <path data-p="a" fill="none" stroke="var(--fill)" stroke-width="9"/>`,
      update(p, c, v) {
        const b = 190 + 160 * clamp(c.boostRel, 0, 1);
        attr(v, 'a', p.a, 'd', b - 190 < 0.5 ? '' : arc(Rv.cx, Rv.cy, 44, 190, b));
      },
      when: (c) => c.turbo,
    }),
    needle: part({
      kind: 'rpm', box: [Rv.cx - 104, Rv.cy - 104, 208, 208],
      colors: { needle: ['accent', '#f4f4f1'], hub: ['base', '#2b2c2f'] },
      svg: () => needle(Rv),
      update(p, c, v) {
        attr(v, 'n', p.n, 'transform', `rotate(${f1(A0 + SWEEP * clamp(c.rpm / c.dialMax, 0, 1))} ${Rv.cx} ${Rv.cy})`);
      },
    }),
  };

  const palette = { base: '#2b2c2f', dark: '#0d0d0e', line: '#f2f2ef', light: '#d7d9d3', text: '#1c1d1b', accent: '#f4f4f1', warn: '#e0352b', glow: '#ffae1a', nitro: '#47a6dc' };

  R.addSet({
    id: 'cluster',
    name: 'Cluster',
    order: 10,
    palette,
    themes: {
      original: { palette: {} },
      amber: { palette: { line: '#ffb340', accent: '#ff8a1f', light: '#e3b25a', text: '#2a1a05', glow: '#ff5a1f' } },
      white: { palette: { dark: '#eeeeea', line: '#141414', accent: '#d8401c', base: '#3a3b3e', light: '#1d1f1c', text: '#9be27a' } },
    },
    palettes: {
      original: {},
      green: { light: '#a9c79a', text: '#132410' },
      blue: { light: '#9fc2e0', text: '#0c1a28' },
    },
    layout: [
      { folder: 'folder.left', children: ['pointer', 'speed', 'scale', 'caseleft'] },
      { folder: 'folder.middle', children: ['gear', 'shift', 'nitrous', 'lamps', 'casemid'] },
      { folder: 'folder.right', children: ['needle', 'boost', 'dial', 'caseright'] },
    ],
    // Version 1 of this set had one housing; old designs get the three parts in its place.
    split: { housing: { at: ORIGIN, parts: ['caseleft', 'casemid', 'caseright'] } },
    parts,
  });
})();
