var e=`// High Stakes (1999) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS High Stakes (1999): zwei offene Skalen untereinander, oben die Drehzahl, unten ein Tacho mit weißen und orangen Zahlen, rote Zeiger.\r
// EN: A redraw of the NFS High Stakes (1999) gauge: two open scales one above the other, revs on top, below a speed dial with white and orange numbers, red needles.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text, dialSpeed } = R.h;\r
  // drawn in the pixels of the model around the middle of the speed dial (0,0), K = size on the 1920 x 1080 picture;\r
  // no ground behind it, as in the game: everything carries a thin dark edge\r
  const ID = 'highstakes99', K = 0.3, O = [1777, 979];\r
  const palette = { base: '#808285', dark: '#000000', line: '#ffffff', light: '#ffffff', text: '#ffffff', accent: '#e16b25', warn: '#ee3a23', glow: '#ed1b24', nitro: '#f39c2b' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const THIN = 'font-family="Arial, Helvetica, sans-serif"';\r
  const C = { off: ['base'], ink: ['dark'], line: ['line'], label: ['light'], text: ['text'], orange: ['accent'], red: ['warn'], needle: ['glow'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  const EDGE = 'stroke="var(--ink)" stroke-width="8" stroke-linejoin="round" paint-order="stroke"';\r
  const TE = [80, -567], TR = 265, TA0 = 128, TSW = 272;      // rev counter: middle, band radius, 0 rpm angle, sweep to the end of the dial\r
  const SR = 332.5, SA0 = 130, SSW = 250, OVER = 1.08;          // speed dial: band radius, 0 angle, sweep up to the number at its end (the band runs 8 % further)\r
  const KMH = 1.609344;\r
  const tAngle = (c, rpm) => TA0 + TSW * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
  const sAngle = (max, v) => SA0 + SSW * clamp(v / max, 0, OVER);\r
  const speedMax = (c) => dialSpeed(c, [160, 200, 250, 300], [240, 320, 400, 480]);\r
  const nice = (list, max, n) => list.find((s) => max / s <= n) ?? list[list.length - 1];\r
  // one tick as a trapezoid along the radius r0..r1, half widths w0 and w1, turned to angle a\r
  const tick = (a, r0, r1, w0, w1) => \`<path d="M\${r0} \${-w0}L\${r1} \${-w1}V\${w1}L\${r0} \${w0}Z" transform="rotate(\${f1(a)})"/>\`;\r
  const word = (x, y, s, fs, sx, extra = '') => \`<text transform="translate(\${f1(x)} \${f1(y + fs * 0.36)}) scale(\${sx} 1)" text-anchor="middle" font-size="\${fs}" \${extra}>\${s}</text>\`;\r
\r
  // a slim bar along a circle: dark edge, white rim, empty inside, end strokes; the fill follows\r
  const slot = (cx, cy, r, a0, a1) => {\r
    const d = arc(cx, cy, r, a0, a1), cap = (a) => { const [x0, y0] = pt(cx, cy, r - 15, a), [x1, y1] = pt(cx, cy, r + 15, a); return \`M\${f1(x0)} \${f1(y0)}L\${f1(x1)} \${f1(y1)}\`; };\r
    return \`<path d="\${d}" fill="none" stroke="var(--ink)" stroke-width="24"/><path d="\${cap(a0)}\${cap(a1)}" stroke="var(--ink)" stroke-width="15"/><path d="\${cap(a0)}\${cap(a1)}" stroke="var(--line)" stroke-width="7"/>\r
      <path d="\${d}" fill="none" stroke="var(--line)" stroke-width="17"/><path d="\${d}" fill="none" stroke="var(--off)" stroke-width="9"/><path data-p="f" fill="none" stroke-width="9"/>\`;\r
  };\r
  const NX = 0, NY = 0, NR = 380, N0 = 334, N1 = 394, BR = 305, B0 = 150, B1 = 240;\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--label)', fill: 'var(--label)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'label'), ...R.h.ZONE_COLORS }, svg: bar.svg, update: (p, c, vw) => { bar.update(p, c, vw); } };\r
  };\r
\r
  const parts = {\r
    // the rev counter: white band and chunky ticks with a dark edge, outlined numbers, red from the redline on\r
    scale: part({\r
      kind: 'rpm', box: [-205, -852, 570, 570], minText: 30, colors: pick('ink', 'line', 'red'),\r
      svg: () => \`<g transform="translate(\${TE[0]} \${TE[1]})"><path data-p="e" fill="none" stroke="var(--ink)" stroke-width="20"/><path data-p="w" fill="none" stroke="var(--line)" stroke-width="9"/><path data-p="r" fill="none" stroke="var(--red)" stroke-width="9"/><g data-p="s"></g></g>\`,\r
      update(p, c, v) {\r
        const dm = Math.max(1000, c.dialMax), key = \`\${dm}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const end = TA0 + TSW, red = clamp(tAngle(c, c.redline), TA0 + 5, end);\r
        attr(v, 'e', p.e, 'd', arc(0, 0, TR, TA0, end));\r
        attr(v, 'w', p.w, 'd', red < end - 0.5 ? arc(0, 0, TR, TA0, red) : arc(0, 0, TR, TA0, end));\r
        attr(v, 'r', p.r, 'd', red < end - 0.5 ? arc(0, 0, TR, red, end) : '');\r
        const big = dm > 10000, fs = big ? 64 : 74, every = big ? 2 : 1;\r
        let cold = '', hot = '', s = '';\r
        for (let rpm = 0; rpm <= dm + 1; rpm += 500) {\r
          const a = tAngle(c, rpm), isRed = rpm >= c.redline - 1, major = rpm % 1000 === 0;\r
          if (!major && dm > 10000) continue;\r
          const t = major ? tick(a, 207, 269, 7.5, 9) : tick(a, 243, 261, 2.6, 2.6);\r
          if (isRed) hot += t; else cold += t;\r
          if (major && (rpm / 1000) % every === 0) { const [x, y] = pt(0, 0, 163, a); s += word(x, y, rpm / 1000, fs, 0.78, \`\${THIN} fill="var(--ink)" stroke="var(--\${isRed ? 'red' : 'line'})" stroke-width="3.6" stroke-linejoin="round"\`); }\r
        }\r
        const ed = 'stroke="var(--ink)" stroke-width="9" stroke-linejoin="round" paint-order="stroke"';\r
        p.s.innerHTML = \`<g fill="var(--line)" \${ed}>\${cold}</g><g fill="var(--red)" \${ed}>\${hot}</g>\${s}\`;\r
      },\r
    }),\r
    needle: part({\r
      kind: 'rpm', box: [-145, -792, 450, 450], colors: pick('ink', 'needle'),\r
      svg: () => \`<g transform="translate(\${TE[0]} \${TE[1]})"><path data-p="n" d="M-36 -14L217 0L-36 14Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/></g>\`,\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(tAngle(c, c.rpm))})\`); },\r
    }),\r
    // the speed dial: numbers in the unit shown (white), the other unit small and orange inside, both at the needle's position\r
    speedo: part({\r
      kind: 'speed', box: [-348, -348, 696, 696], minText: 30, colors: pick('ink', 'line', 'text', 'orange'),\r
      svg: () => '<path data-p="e" fill="none" stroke="var(--ink)" stroke-width="22"/><path data-p="w" fill="none" stroke="var(--line)" stroke-width="11.5"/><g data-p="s"></g>',\r
      update(p, c, v) {\r
        const max = speedMax(c), key = \`\${c.mph}|\${max}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const a1 = sAngle(max, max * OVER);\r
        attr(v, 'e', p.e, 'd', arc(0, 0, SR, SA0, a1)); attr(v, 'w', p.w, 'd', arc(0, 0, SR, SA0, a1));\r
        const step = nice([10, 20, 25, 40, 50, 60, 80, 100], max, 5.5), minor = step / 5;\r
        let t = '', s = '';\r
        for (let k = 0; k <= max * OVER + 0.001; k += minor) { const a = sAngle(max, k), m = Math.abs(k / step - Math.round(k / step)) < 0.001; t += m ? tick(a, 292, 335, 4.8, 4.8) : tick(a, 307, 335, 4, 4); }\r
        t += tick(a1, 307, 335, 4, 4);\r
        for (let k = step; k <= max + 0.001; k += step) { const [x, y] = pt(0, 0, 244, sAngle(max, k)); s += word(x, y, k, 70, 0.85, \`\${FONT} fill="var(--text)" \${EDGE}\`); }\r
        const f = c.mph ? KMH : 1 / KMH, omax = max * f, ostep = nice([20, 40, 50, 80, 100, 200], omax, 5.5);\r
        for (let o = ostep; o <= omax + 0.001; o += ostep) { const [x, y] = pt(0, 0, 134, sAngle(max, o / f)); s += word(x, y, o, 47, 0.85, \`\${FONT} fill="var(--orange)" \${EDGE}\`); }\r
        p.s.innerHTML = \`<g fill="var(--line)" stroke="var(--ink)" stroke-width="9" stroke-linejoin="round" paint-order="stroke">\${t}</g>\${s}\`;\r
      },\r
    }),\r
    speedNeedle: part({\r
      kind: 'speed', box: [-250, -250, 500, 500], colors: pick('ink', 'needle'),\r
      svg: () => '<path data-p="n" d="M-58 -14L245 -2V2L-58 14Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/><circle r="11" fill="var(--ink)"/>',\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(sAngle(speedMax(c), c.speedRaw))})\`); },\r
    }),\r
    // the speed in digits inside the lower dial, the other unit small and orange above it\r
    speed: part({\r
      kind: 'speed', box: [-190, 122, 215, 118], minText: 40, colors: pick('text', 'orange', 'ink'),\r
      svg: () => \`<text data-p="o" transform="translate(-50 162) scale(0.85 1)" text-anchor="middle" font-size="47" fill="var(--orange)" \${EDGE} \${FONT}></text>\r
        <text data-p="d" transform="translate(-60 230) scale(0.85 1)" text-anchor="end" font-size="72" fill="var(--text)" \${EDGE} \${FONT}>0</text>\`,\r
      update(p, c, v) {\r
        text(v, 'd', p.d, String(Math.round(clamp(c.speed, 0, 999))));\r
        text(v, 'o', p.o, \`\${Math.round(clamp(c.mph ? c.speed * KMH : c.speed / KMH, 0, 1999))} \${c.mph ? 'kph' : 'mph'}\`);\r
      },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [-52, 180, 160, 62], minText: 60, colors: pick('label', 'ink'),\r
      svg: () => \`<text data-p="t" transform="translate(-46 230) scale(0.85 1)" font-size="62" fill="var(--label)" \${EDGE} \${FONT}>mph</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, String(c.unitText).toLowerCase()); },\r
    }),\r
    // the gear on its black disc\r
    gear: part({\r
      kind: 'gear', box: [220, -370, 116, 116], minText: 80, colors: pick('ink', 'red'),\r
      svg: () => '<circle cx="278" cy="-312" r="57" fill="var(--ink)"/><text data-p="t" x="278" y="-285" text-anchor="middle" font-size="80" fill="var(--red)" font-family="Arial, Helvetica, sans-serif" font-weight="700">N</text>',\r
      update(p, c, v) { text(v, 't', p.t, c.gearText); },\r
    }),\r
    // a red ring round the gear disc: faint normally, steadily lit at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [204, -386, 148, 148], colors: pick('ink', 'red'),\r
      svg: () => '<circle cx="278" cy="-312" r="66" fill="none" stroke="var(--ink)" stroke-width="15" opacity=".6"/><circle data-p="l" cx="278" cy="-312" r="66" fill="none" stroke="var(--red)" stroke-width="8" opacity=".3"/>',\r
      update(p, c, v) { attr(v, 'lo', p.l, 'opacity', c.shift ? '1' : '0.3'); },\r
    }),\r
    // not in the model: a slim bar right of the lower dial, filling from the bottom up\r
    nitrous: part({\r
      kind: 'nitrous', box: [294, -180, 102, 455], when: (c) => c.hasNos, minText: 40, colors: pick('ink', 'line', 'off', 'on', 'label'),\r
      svg: () => \`<g fill="none">\${slot(NX, NY, NR, N0, N1)}</g><text x="334" y="262" text-anchor="middle" font-size="42" fill="var(--label)" \${EDGE} \${FONT}>N2O</text>\`,\r
      update(p, c, v) { const n = clamp(c.nos, 0, 1); attr(v, 'fd', p.f, 'd', n > 0 ? arc(NX, NY, NR, N1 - (N1 - N0) * n, N1) : ''); attr(v, 'fs', p.f, 'stroke', 'var(--on)'); },\r
    }),\r
    // not in the model: a slim bar left of the rev counter, filling from the bottom up\r
    boost: part({\r
      kind: 'boost', box: [-335, -846, 283, 504], when: (c) => c.turbo, minText: 40, colors: pick('ink', 'line', 'off', 'orange', 'label'),\r
      svg: () => \`<g fill="none">\${slot(TE[0], TE[1], BR, B0, B1)}</g><text x="-262" y="-382" text-anchor="middle" font-size="42" fill="var(--label)" \${EDGE} \${FONT}>BOOST</text>\`,\r
      update(p, c, v) { const b = clamp(c.boost, 0, 1); attr(v, 'fd', p.f, 'd', b > 0 ? arc(TE[0], TE[1], BR, B1 - (B1 - B0) * b, B1) : ''); attr(v, 'fs', p.f, 'stroke', 'var(--orange)'); },\r
    }),\r
    // time against the best lap: orange when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [-505, -830, 255, 115], minText: 36, when: (c) => c.delta !== null, colors: { ...pick('ink', 'label'), fast: ['accent', palette.accent], slow: ['warn', palette.warn] },\r
      svg: () => \`<text x="-500" y="-796" font-size="36" fill="var(--label)" \${EDGE} \${FONT}>BEST LAP</text>\r
        <text data-p="d" transform="translate(-500 -722) scale(0.85 1)" font-size="72" fill="var(--fast)" \${EDGE} \${FONT}>+0.00</text>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);\r
        text(v, 'd', p.d, \`\${slow ? '+' : '-'}\${t}\`); attr(v, 'df', p.d, 'fill', \`var(--\${slow ? 'slow' : 'fast'})\`);\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'High Stakes (1999)', order: 15, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#2a2f5c', dark: '#02030a', line: '#cfd6ff', light: '#a9b6ff', text: '#e8ecff', accent: '#7aa0ff', warn: '#ff4f8b', glow: '#ff4f8b', nitro: '#62d0ff' },\r
      ice: { base: '#3d5a6b', dark: '#03090d', line: '#eaf9ff', light: '#bfeaff', text: '#ffffff', accent: '#4fc6ff', warn: '#ff5a6e', glow: '#7fe3ff', nitro: '#9ff0ff' },\r
      rose: { base: '#6a3a52', dark: '#0d0509', line: '#ffe4ef', light: '#ffb3d6', text: '#fff0f6', accent: '#ff8fc0', warn: '#e0204a', glow: '#ff3d7f', nitro: '#ffd98f' },\r
      sunset: { base: '#5a3a2a', dark: '#0d0604', line: '#ffe9d2', light: '#ffd0a0', text: '#fff4e6', accent: '#ffb347', warn: '#e02a1f', glow: '#ff6a2a', nitro: '#ffe066' },\r
      toxic: { base: '#2f4a2c', dark: '#040803', line: '#e9ffd2', light: '#c8ff9a', text: '#f2ffe6', accent: '#b6ff3a', warn: '#e01f7f', glow: '#58e03a', nitro: '#f4ff5e' },\r
      mono: { base: '#4a4a4a', dark: '#050505', line: '#ffffff', light: '#d0d0d0', text: '#ffffff', accent: '#b8b8b8', warn: '#ff3b3b', glow: '#ffffff', nitro: '#9a9a9a' },\r
      candy: { base: '#5a2a96', dark: '#14002a', line: '#ff5fd2', light: '#00f0ff', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#00f0ff', nitro: '#ff2bd6' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.scale', children: ['needle', 'shiftlamp', 'scale'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed', 'speedNeedle', 'speedo'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};