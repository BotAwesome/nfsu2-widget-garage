var e=`// High Stakes (1999) | Widget Garage
// DE: Nachgebauter Tacho aus NFS High Stakes (1999): zwei offene Skalen untereinander, oben die Drehzahl, unten ein Tacho mit weißen und orangen Zahlen, rote Zeiger.
// EN: A redraw of the NFS High Stakes (1999) gauge: two open scales one above the other, revs on top, below a speed dial with white and orange numbers, red needles.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text, dialSpeed } = R.h;
  // drawn in the pixels of the model around the middle of the speed dial (0,0), K = size on the 1920 x 1080 picture;
  // no ground behind it, as in the game: everything carries a thin dark edge
  const ID = 'highstakes99', K = 0.3, O = [1777, 979];
  const palette = { base: '#808285', dark: '#000000', line: '#ffffff', light: '#ffffff', text: '#ffffff', accent: '#e16b25', warn: '#ee3a23', glow: '#ed1b24', nitro: '#f39c2b' };
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const THIN = 'font-family="Arial, Helvetica, sans-serif"';
  const C = { off: ['base'], ink: ['dark'], line: ['line'], label: ['light'], text: ['text'], orange: ['accent'], red: ['warn'], needle: ['glow'], on: ['nitro'] };
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });
  const EDGE = 'stroke="var(--ink)" stroke-width="8" stroke-linejoin="round" paint-order="stroke"';
  const TE = [80, -567], TR = 265, TA0 = 128, TSW = 272;      // rev counter: middle, band radius, 0 rpm angle, sweep to the end of the dial
  const SR = 332.5, SA0 = 130, SSW = 250, OVER = 1.08;          // speed dial: band radius, 0 angle, sweep up to the number at its end (the band runs 8 % further)
  const KMH = 1.609344;
  const tAngle = (c, rpm) => TA0 + TSW * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);
  const sAngle = (max, v) => SA0 + SSW * clamp(v / max, 0, OVER);
  const speedMax = (c) => dialSpeed(c, [160, 200, 250, 300], [240, 320, 400, 480]);
  const nice = (list, max, n) => list.find((s) => max / s <= n) ?? list[list.length - 1];
  // one tick as a trapezoid along the radius r0..r1, half widths w0 and w1, turned to angle a
  const tick = (a, r0, r1, w0, w1) => \`<path d="M\${r0} \${-w0}L\${r1} \${-w1}V\${w1}L\${r0} \${w0}Z" transform="rotate(\${f1(a)})"/>\`;
  const word = (x, y, s, fs, sx, extra = '') => \`<text transform="translate(\${f1(x)} \${f1(y + fs * 0.36)}) scale(\${sx} 1)" text-anchor="middle" font-size="\${fs}" \${extra}>\${s}</text>\`;

  // a slim bar along a circle: dark edge, white rim, empty inside, end strokes; the fill follows
  const slot = (cx, cy, r, a0, a1) => {
    const d = arc(cx, cy, r, a0, a1), cap = (a) => { const [x0, y0] = pt(cx, cy, r - 15, a), [x1, y1] = pt(cx, cy, r + 15, a); return \`M\${f1(x0)} \${f1(y0)}L\${f1(x1)} \${f1(y1)}\`; };
    return \`<path d="\${d}" fill="none" stroke="var(--ink)" stroke-width="24"/><path d="\${cap(a0)}\${cap(a1)}" stroke="var(--ink)" stroke-width="15"/><path d="\${cap(a0)}\${cap(a1)}" stroke="var(--line)" stroke-width="7"/>
      <path d="\${d}" fill="none" stroke="var(--line)" stroke-width="17"/><path d="\${d}" fill="none" stroke="var(--off)" stroke-width="9"/><path data-p="f" fill="none" stroke-width="9"/>\`;
  };
  const NX = 0, NY = 0, NR = 380, N0 = 334, N1 = 394, BR = 305, B0 = 150, B1 = 240;
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;
  const dragBar = (pos, v) => {
    const th = 22, pad = 60;
    const bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--label)', fill: 'var(--label)', marker: mark(th) });
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'label'), ...R.h.ZONE_COLORS }, svg: bar.svg, update: (p, c, vw) => { bar.update(p, c, vw); } };
  };

  const parts = {
    // the rev counter: white band and chunky ticks with a dark edge, outlined numbers, red from the redline on
    scale: part({
      kind: 'rpm', box: [-205, -852, 570, 570], minText: 30, colors: pick('ink', 'line', 'red'),
      svg: () => \`<g transform="translate(\${TE[0]} \${TE[1]})"><path data-p="e" fill="none" stroke="var(--ink)" stroke-width="20"/><path data-p="w" fill="none" stroke="var(--line)" stroke-width="9"/><path data-p="r" fill="none" stroke="var(--red)" stroke-width="9"/><g data-p="s"></g></g>\`,
      update(p, c, v) {
        const dm = Math.max(1000, c.dialMax), key = \`\${dm}|\${c.redline}\`;
        if (v.cache.scaleKey === key) return;
        v.cache.scaleKey = key;
        const end = TA0 + TSW, red = clamp(tAngle(c, c.redline), TA0 + 5, end);
        attr(v, 'e', p.e, 'd', arc(0, 0, TR, TA0, end));
        attr(v, 'w', p.w, 'd', red < end - 0.5 ? arc(0, 0, TR, TA0, red) : arc(0, 0, TR, TA0, end));
        attr(v, 'r', p.r, 'd', red < end - 0.5 ? arc(0, 0, TR, red, end) : '');
        const big = dm > 10000, fs = big ? 64 : 74, every = big ? 2 : 1;
        let cold = '', hot = '', s = '';
        for (let rpm = 0; rpm <= dm + 1; rpm += 500) {
          const a = tAngle(c, rpm), isRed = rpm >= c.redline - 1, major = rpm % 1000 === 0;
          if (!major && dm > 10000) continue;
          const t = major ? tick(a, 207, 269, 7.5, 9) : tick(a, 243, 261, 2.6, 2.6);
          if (isRed) hot += t; else cold += t;
          if (major && (rpm / 1000) % every === 0) { const [x, y] = pt(0, 0, 163, a); s += word(x, y, rpm / 1000, fs, 0.78, \`\${THIN} fill="var(--ink)" stroke="var(--\${isRed ? 'red' : 'line'})" stroke-width="3.6" stroke-linejoin="round"\`); }
        }
        const ed = 'stroke="var(--ink)" stroke-width="9" stroke-linejoin="round" paint-order="stroke"';
        p.s.innerHTML = \`<g fill="var(--line)" \${ed}>\${cold}</g><g fill="var(--red)" \${ed}>\${hot}</g>\${s}\`;
      },
    }),
    needle: part({
      kind: 'rpm', box: [-145, -792, 450, 450], colors: pick('ink', 'needle'),
      svg: () => \`<g transform="translate(\${TE[0]} \${TE[1]})"><path data-p="n" d="M-36 -14L217 0L-36 14Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/></g>\`,
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(tAngle(c, c.rpm))})\`); },
    }),
    // the speed dial: numbers in the unit shown (white), the other unit small and orange inside, both at the needle's position
    speedo: part({
      kind: 'speed', box: [-348, -348, 696, 696], minText: 30, colors: pick('ink', 'line', 'text', 'orange'),
      svg: () => '<path data-p="e" fill="none" stroke="var(--ink)" stroke-width="22"/><path data-p="w" fill="none" stroke="var(--line)" stroke-width="11.5"/><g data-p="s"></g>',
      update(p, c, v) {
        const max = speedMax(c), key = \`\${c.mph}|\${max}\`;
        if (v.cache.scaleKey === key) return;
        v.cache.scaleKey = key;
        const a1 = sAngle(max, max * OVER);
        attr(v, 'e', p.e, 'd', arc(0, 0, SR, SA0, a1)); attr(v, 'w', p.w, 'd', arc(0, 0, SR, SA0, a1));
        const step = nice([10, 20, 25, 40, 50, 60, 80, 100], max, 5.5), minor = step / 5;
        let t = '', s = '';
        for (let k = 0; k <= max * OVER + 0.001; k += minor) { const a = sAngle(max, k), m = Math.abs(k / step - Math.round(k / step)) < 0.001; t += m ? tick(a, 292, 335, 4.8, 4.8) : tick(a, 307, 335, 4, 4); }
        t += tick(a1, 307, 335, 4, 4);
        for (let k = step; k <= max + 0.001; k += step) { const [x, y] = pt(0, 0, 244, sAngle(max, k)); s += word(x, y, k, 70, 0.85, \`\${FONT} fill="var(--text)" \${EDGE}\`); }
        const f = c.mph ? KMH : 1 / KMH, omax = max * f, ostep = nice([20, 40, 50, 80, 100, 200], omax, 5.5);
        for (let o = ostep; o <= omax + 0.001; o += ostep) { const [x, y] = pt(0, 0, 134, sAngle(max, o / f)); s += word(x, y, o, 47, 0.85, \`\${FONT} fill="var(--orange)" \${EDGE}\`); }
        p.s.innerHTML = \`<g fill="var(--line)" stroke="var(--ink)" stroke-width="9" stroke-linejoin="round" paint-order="stroke">\${t}</g>\${s}\`;
      },
    }),
    speedNeedle: part({
      kind: 'speed', box: [-250, -250, 500, 500], colors: pick('ink', 'needle'),
      svg: () => '<path data-p="n" d="M-58 -14L245 -2V2L-58 14Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/><circle r="11" fill="var(--ink)"/>',
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(sAngle(speedMax(c), c.speedRaw))})\`); },
    }),
    // the speed in digits inside the lower dial, the other unit small and orange above it
    speed: part({
      kind: 'speed', box: [-190, 122, 215, 118], minText: 40, colors: pick('text', 'orange', 'ink'),
      svg: () => \`<text data-p="o" transform="translate(-50 162) scale(0.85 1)" text-anchor="middle" font-size="47" fill="var(--orange)" \${EDGE} \${FONT}></text>
        <text data-p="d" transform="translate(-60 230) scale(0.85 1)" text-anchor="end" font-size="72" fill="var(--text)" \${EDGE} \${FONT}>0</text>\`,
      update(p, c, v) {
        text(v, 'd', p.d, String(Math.round(clamp(c.speed, 0, 999))));
        text(v, 'o', p.o, \`\${Math.round(clamp(c.mph ? c.speed * KMH : c.speed / KMH, 0, 1999))} \${c.mph ? 'kph' : 'mph'}\`);
      },
    }),
    unit: part({
      kind: 'speed', box: [-52, 180, 160, 62], minText: 60, colors: pick('label', 'ink'),
      svg: () => \`<text data-p="t" transform="translate(-46 230) scale(0.85 1)" font-size="62" fill="var(--label)" \${EDGE} \${FONT}>mph</text>\`,
      update(p, c, v) { text(v, 't', p.t, String(c.unitText).toLowerCase()); },
    }),
    // the gear on its black disc
    gear: part({
      kind: 'gear', box: [220, -370, 116, 116], minText: 80, colors: pick('ink', 'red'),
      svg: () => '<circle cx="278" cy="-312" r="57" fill="var(--ink)"/><text data-p="t" x="278" y="-285" text-anchor="middle" font-size="80" fill="var(--red)" font-family="Arial, Helvetica, sans-serif" font-weight="700">N</text>',
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    // a red ring round the gear disc: faint normally, steadily lit at the shift point
    shiftlamp: part({
      kind: 'shift', box: [204, -386, 148, 148], colors: pick('ink', 'red'),
      svg: () => '<circle cx="278" cy="-312" r="66" fill="none" stroke="var(--ink)" stroke-width="15" opacity=".6"/><circle data-p="l" cx="278" cy="-312" r="66" fill="none" stroke="var(--red)" stroke-width="8" opacity=".3"/>',
      update(p, c, v) { attr(v, 'lo', p.l, 'opacity', c.shift ? '1' : '0.3'); },
    }),
    // not in the model: a slim bar right of the lower dial, filling from the bottom up
    nitrous: part({
      kind: 'nitrous', box: [294, -180, 102, 455], when: (c) => c.hasNos, minText: 40, colors: pick('ink', 'line', 'off', 'on', 'label'),
      svg: () => \`<g fill="none">\${slot(NX, NY, NR, N0, N1)}</g><text x="334" y="262" text-anchor="middle" font-size="42" fill="var(--label)" \${EDGE} \${FONT}>N2O</text>\`,
      update(p, c, v) { const n = clamp(c.nos, 0, 1); attr(v, 'fd', p.f, 'd', n > 0 ? arc(NX, NY, NR, N1 - (N1 - N0) * n, N1) : ''); attr(v, 'fs', p.f, 'stroke', 'var(--on)'); },
    }),
    // not in the model: a slim bar left of the rev counter, filling from the bottom up
    boost: part({
      kind: 'boost', box: [-335, -846, 283, 504], when: (c) => c.turbo, minText: 40, colors: pick('ink', 'line', 'off', 'orange', 'label'),
      svg: () => \`<g fill="none">\${slot(TE[0], TE[1], BR, B0, B1)}</g><text x="-262" y="-382" text-anchor="middle" font-size="42" fill="var(--label)" \${EDGE} \${FONT}>BOOST</text>\`,
      update(p, c, v) { const b = clamp(c.boost, 0, 1); attr(v, 'fd', p.f, 'd', b > 0 ? arc(TE[0], TE[1], BR, B1 - (B1 - B0) * b, B1) : ''); attr(v, 'fs', p.f, 'stroke', 'var(--orange)'); },
    }),
    // time against the best lap: orange when faster, red when slower
    delta: part({
      kind: 'delta', box: [-505, -830, 255, 115], minText: 36, when: (c) => c.delta !== null, colors: { ...pick('ink', 'label'), fast: ['accent', palette.accent], slow: ['warn', palette.warn] },
      svg: () => \`<text x="-500" y="-796" font-size="36" fill="var(--label)" \${EDGE} \${FONT}>BEST LAP</text>
        <text data-p="d" transform="translate(-500 -722) scale(0.85 1)" font-size="72" fill="var(--fast)" \${EDGE} \${FONT}>+0.00</text>\`,
      update(p, c, v) {
        if (c.delta === null) return;
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);
        text(v, 'd', p.d, \`\${slow ? '+' : '-'}\${t}\`); attr(v, 'df', p.d, 'fill', \`var(--\${slow ? 'slow' : 'fast'})\`);
      },
    }),
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown
    shift: dragBar(R.h.DRAG_TOP, false),
    shiftleft: dragBar(R.h.DRAG_LEFT, true),
  };
  R.addSet({
    id: ID, name: 'High Stakes (1999)', order: 15, defs: '', palette, parts,
    themes: { original: { palette: {} } },
    palettes: {
      original: {},
      midnight: { base: '#2a2f5c', dark: '#02030a', line: '#cfd6ff', light: '#a9b6ff', text: '#e8ecff', accent: '#7aa0ff', warn: '#ff4f8b', glow: '#ff4f8b', nitro: '#62d0ff' },
      ice: { base: '#3d5a6b', dark: '#03090d', line: '#eaf9ff', light: '#bfeaff', text: '#ffffff', accent: '#4fc6ff', warn: '#ff5a6e', glow: '#7fe3ff', nitro: '#9ff0ff' },
      rose: { base: '#6a3a52', dark: '#0d0509', line: '#ffe4ef', light: '#ffb3d6', text: '#fff0f6', accent: '#ff8fc0', warn: '#e0204a', glow: '#ff3d7f', nitro: '#ffd98f' },
      sunset: { base: '#5a3a2a', dark: '#0d0604', line: '#ffe9d2', light: '#ffd0a0', text: '#fff4e6', accent: '#ffb347', warn: '#e02a1f', glow: '#ff6a2a', nitro: '#ffe066' },
      toxic: { base: '#2f4a2c', dark: '#040803', line: '#e9ffd2', light: '#c8ff9a', text: '#f2ffe6', accent: '#b6ff3a', warn: '#e01f7f', glow: '#58e03a', nitro: '#f4ff5e' },
      mono: { base: '#4a4a4a', dark: '#050505', line: '#ffffff', light: '#d0d0d0', text: '#ffffff', accent: '#b8b8b8', warn: '#ff3b3b', glow: '#ffffff', nitro: '#9a9a9a' },
      candy: { base: '#5a2a96', dark: '#14002a', line: '#ff5fd2', light: '#00f0ff', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#00f0ff', nitro: '#ff2bd6' },
    },
    // top of a list = drawn last
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.scale', children: ['needle', 'shiftlamp', 'scale'] },
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed', 'speedNeedle', 'speedo'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
    ],
  });
})();
`;export{e as default};