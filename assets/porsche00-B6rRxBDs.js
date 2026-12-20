var e=`// Porsche Unleashed (2000) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Porsche Unleashed (2000): zwei überlappende Rundinstrumente mit dicken schwarzen Rändern, gelbe Skalen, schlanke rote Nadeln.\r
// EN: A redraw of the NFS Porsche Unleashed (2000) gauge: two overlapping round dials with thick black rims, yellow scales, slim red needles.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text, dialSpeed } = R.h;\r
  // drawn in the pixels of the model (1920 wide), K = size on the 1920 x 1080 picture; OX/OY put the model's origin on the screen\r
  const ID = 'porsche00', K = 0.34, OX = 1333, OY = 633;\r
  const SC = [678, 880], RC = [1300, 636]; // middle of the speed dial and of the rev counter\r
  const palette = { base: '#1c1d20', dark: '#050505', line: '#e9a61d', light: '#e8aa2c', text: '#f0b323', accent: '#ffc62e', warn: '#d8232a', glow: '#ee5646', nitro: '#ffd23a' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const EDGE = 'stroke="var(--ink)" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';\r
  const C = { ink: ['dark'], dial: ['base'], rim: ['dark'], hub: ['dark'], tick: ['line'], label: ['light'], num: ['text'], digits: ['accent'], hot: ['accent'], red: ['warn'], lamp: ['warn'], needle: ['glow'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [OX + p.box[0] * K, OY + p.box[1] * K], ...p });\r
\r
  // rev counter: the model's 0 sits at 141 degrees, 8000 rpm 259 degrees further; speed dial: 0 at 138.4, the end 263.2 further\r
  const rpmAngle = (c, rpm) => 141 + 259 * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
  const speedMax = (c) => dialSpeed(c, [160, 200, 240], [240, 280, 320, 400]);\r
  const spdAngle = (max, v) => 138.4 + 263.2 * clamp(v / max, 0, 1);\r
  // a number of the scales: wide digits with a dark edge, x = stretch\r
  const num = (x, y, s, fs, sx) => \`<text transform="translate(\${f1(x)} \${f1(y + fs * 0.36)}) scale(\${sx} 1)" text-anchor="middle" font-size="\${fs}" fill="var(--num)" \${EDGE} \${FONT}>\${s}</text>\`;\r
  const tick = (cx, cy, a, r0, r1) => { const [x, y] = pt(cx, cy, r0, a), [u, w] = pt(cx, cy, r1, a); return \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`; };\r
  // a slim arc of marks on the lower inner edge: 6 marks left of the label, 6 right of it, filling from the left\r
  const MARK_A = Array.from({ length: 12 }, (_, i) => (i < 6 ? 128 - i * 4.6 : 75 - (i - 6) * 4.6));\r
  const marks = (cx, cy) => MARK_A.map((a, i) => \`<path data-p="m\${i}" d="\${tick(cx, cy, a, 256, 290)}" stroke-width="8"/>\`).join('');\r
  const setMarks = (v, p, f, col) => { for (let i = 0; i < 12; i++) attr(v, \`m\${i}\`, p[\`m\${i}\`], 'opacity', f > i / 12 + 0.001 ? '1' : '0.3'); };\r
\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 3, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--tick)', frameW: 3, tick: 'var(--tick)', fill: 'var(--tick)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'tick'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };\r
  };\r
\r
  const needlePath = (r0, r1) => \`<path d="M\${-r0} -9L\${r1} -2.4V2.4L\${-r0} 9Z" fill="var(--needle)"/>\`;\r
  const parts = {\r
    // the dark glass inside both rims\r
    dial: part({\r
      kind: 'deco', box: [368, 328, 1245, 851], colors: pick('dial'),\r
      svg: () => \`<g fill="var(--dial)" fill-opacity=".78"><circle cx="678.5" cy="868.5" r="310"/><circle cx="1302.5" cy="638.5" r="310"/></g>\`,\r
    }),\r
    // the thick black rims\r
    rim: part({\r
      kind: 'deco', box: [349, 309, 1283, 889], colors: pick('rim'),\r
      svg: () => \`<g fill="none" stroke="var(--rim)" stroke-width="21"><circle cx="678.5" cy="868.5" r="319"/><circle cx="1302.5" cy="638.5" r="319"/></g>\`,\r
    }),\r
    scale: part({\r
      kind: 'rpm', box: [992, 328, 621, 621], minText: 30, colors: pick('tick', 'red', 'num', 'label', 'ink'),\r
      svg: () => \`<g data-p="scale"></g><text x="\${RC[0]}" y="745" text-anchor="middle" font-size="40" fill="var(--label)" \${EDGE} \${FONT}>RPM</text><text x="\${RC[0]}" y="780" text-anchor="middle" font-size="30" fill="var(--label)" \${EDGE} \${FONT}>x1000</text>\`,\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const dm = Math.max(1000, c.dialMax), step = dm <= 10000 ? 200 : 500, every = dm <= 10000 ? 1000 : 2000;\r
        const t = { a: '', b: '', c: '', d: '' };\r
        let s = '';\r
        for (let rpm = 0; rpm <= dm; rpm += step) {\r
          if (rpm < dm * 0.07 || rpm > dm * 0.965) continue;\r
          const a = rpmAngle(c, rpm), major = rpm % every === 0, hot = rpm >= c.redline - 1;\r
          t[hot ? (major ? 'd' : 'c') : (major ? 'b' : 'a')] += tick(RC[0], RC[1], a, 307, major ? 270 : 286);\r
          if (major) { const [nx, ny] = pt(RC[0], RC[1], 236, a), lab = rpm / 1000; s += num(nx, ny, lab, lab >= 10 ? 42 : 50, lab >= 10 ? 1 : 1.2); }\r
        }\r
        p.scale.innerHTML = \`<path d="\${t.a}" stroke="var(--tick)" stroke-width="5.5" fill="none"/><path d="\${t.b}" stroke="var(--tick)" stroke-width="9.5" fill="none"/><path d="\${t.c}" stroke="var(--red)" stroke-width="5.5" fill="none"/><path d="\${t.d}" stroke="var(--red)" stroke-width="9.5" fill="none"/>\${s}\`;\r
      },\r
    }),\r
    needle: part({\r
      kind: 'rpm', box: [1000, 336, 600, 600], colors: pick('needle'),\r
      svg: () => \`<g data-p="n">\${needlePath(30, 295)}</g>\`,\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`translate(\${RC[0]} \${RC[1]}) rotate(\${f1(rpmAngle(c, c.rpm))})\`); },\r
    }),\r
    // the hub of the rev counter: black, steadily lit red at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [1251, 587, 98, 98], colors: pick('hub', 'lamp'),\r
      svg: () => \`<circle data-p="h" cx="\${RC[0]}" cy="\${RC[1]}" r="49" fill="var(--hub)"/>\`,\r
      update(p, c, v) { attr(v, 'h', p.h, 'fill', c.shift ? 'var(--lamp)' : 'var(--hub)'); },\r
    }),\r
    // the speed dial: numbers follow the unit and the top speed of the car, rebuilt only when they change\r
    speedo: part({\r
      kind: 'speed', box: [368, 570, 620, 620], minText: 30, colors: pick('tick', 'num', 'red', 'ink'),\r
      svg: () => '<g data-p="scale"></g>',\r
      update(p, c, v) {\r
        const max = speedMax(c), key = \`\${c.mph}|\${max}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const step = max <= 280 ? 20 : 40;\r
        let a = '', b = '', s = '';\r
        for (let k = 0; k <= max + 0.1; k += step / 2) {\r
          const ang = spdAngle(max, k), major = k % step === 0;\r
          (major ? (b += tick(SC[0], SC[1], ang, 307, 272)) : (a += tick(SC[0], SC[1], ang, 307, 288)));\r
          if (major && k > 0) {\r
            const big = (k / step) % 2 === 1, [nx, ny] = pt(SC[0], SC[1], big ? 212 : 240, ang);\r
            s += big ? num(nx, ny, k, 50, 1.2) : num(nx, ny, k, 30, 1);\r
          }\r
        }\r
        // the red mark at 50 km/h (30 mph)\r
        const m = spdAngle(max, c.mph ? 30 : 50);\r
        p.scale.innerHTML = \`<path d="\${arc(SC[0], SC[1], 289, m - 3.2, m + 3.2)}" stroke="var(--red)" stroke-width="36" fill="none"/><path d="\${a}" stroke="var(--tick)" stroke-width="5.5" fill="none"/><path d="\${b}" stroke="var(--tick)" stroke-width="9.5" fill="none"/>\${s}\`;\r
      },\r
    }),\r
    speedNeedle: part({\r
      kind: 'speed', box: [378, 580, 600, 600], colors: pick('needle', 'hub'),\r
      svg: () => \`<circle cx="\${SC[0]}" cy="\${SC[1]}" r="49" fill="var(--hub)"/><g data-p="n">\${needlePath(46, 300)}</g>\`,\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`translate(\${SC[0]} \${SC[1]}) rotate(\${f1(spdAngle(speedMax(c), c.speedRaw))})\`); },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [596, 972, 164, 78], minText: 84, colors: pick('digits', 'ink'),\r
      svg: () => \`<text data-p="t" transform="translate(\${SC[0]} 1030) scale(1.1 1)" text-anchor="middle" font-size="84" fill="var(--digits)" \${EDGE} \${FONT}>0</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, String(Math.round(clamp(c.speed, 0, 999)))); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [620, 1052, 116, 34], minText: 32, colors: pick('label', 'ink'),\r
      svg: () => \`<text data-p="t" x="\${SC[0]}" y="1080" text-anchor="middle" font-size="32" fill="var(--label)" \${EDGE} \${FONT}>KM/H</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [1258, 824, 84, 64], minText: 76, colors: pick('digits', 'ink'),\r
      svg: () => \`<text data-p="t" transform="translate(\${RC[0]} 882) scale(1.1 1)" text-anchor="middle" font-size="76" fill="var(--digits)" \${EDGE} \${FONT}>N</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.gearText); },\r
    }),\r
    // slim arcs of yellow marks on the lower edge of the dials: nitrous in the speed dial, boost in the rev counter\r
    nitrous: part({\r
      kind: 'nitrous', box: [488, 1076, 380, 92], minText: 30, when: (c) => c.hasNos, colors: pick('on', 'label', 'ink'),\r
      svg: () => \`<g data-p="g" stroke="var(--on)" fill="none">\${marks(SC[0], SC[1] - 2)}</g><text x="\${SC[0]}" y="1160" text-anchor="middle" font-size="30" fill="var(--label)" \${EDGE} \${FONT}>N2O</text>\`,\r
      update(p, c, v) { setMarks(v, p, clamp(c.nos, 0, 1)); },\r
    }),\r
    boost: part({\r
      kind: 'boost', box: [1118, 832, 364, 94], minText: 30, when: (c) => c.turbo, colors: pick('hot', 'label', 'ink'),\r
      svg: () => \`<g stroke="var(--hot)" fill="none">\${marks(RC[0], RC[1])}</g><text x="\${RC[0]}" y="918" text-anchor="middle" font-size="30" fill="var(--label)" \${EDGE} \${FONT}>BOOST</text>\`,\r
      update(p, c, v) { setMarks(v, p, clamp(c.boost, 0, 1)); },\r
    }),\r
    // time against the best lap, in the digits of the gauge: yellow when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [362, 388, 232, 116], minText: 30, colors: { ...pick('ink', 'label'), fast: ['accent', palette.accent], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,\r
      svg: () => \`<text x="372" y="418" font-size="30" fill="var(--label)" \${EDGE} \${FONT}>BEST LAP</text>\r
        <text data-p="t" transform="translate(372 492) scale(1.1 1)" font-size="76" fill="var(--fast)" \${EDGE} \${FONT}>-0.00</text>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0;\r
        text(v, 't', p.t, \`\${slow ? '+' : '-'}\${Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2)}\`);\r
        attr(v, 'f', p.t, 'fill', slow ? 'var(--slow)' : 'var(--fast)');\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'Porsche Unleashed (2000)', order: 16, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#14173a', dark: '#03040c', line: '#8fa0ff', light: '#aab6ff', text: '#bcc6ff', accent: '#ff8ad9', warn: '#ff4b7a', glow: '#62d0ff', nitro: '#62e6ff' },\r
      ice: { base: '#16262e', dark: '#03080b', line: '#9fe4ff', light: '#c9f1ff', text: '#e6f9ff', accent: '#ffffff', warn: '#ff5470', glow: '#4fc6ff', nitro: '#7fe9ff' },\r
      rose: { base: '#2c121f', dark: '#0b0307', line: '#ff9ccb', light: '#ffb8d8', text: '#ffc4dc', accent: '#ffe2a8', warn: '#ff2f55', glow: '#ff5c9c', nitro: '#ff9ccb' },\r
      sunset: { base: '#2a160c', dark: '#0b0503', line: '#ff9a3c', light: '#ffb766', text: '#ffc27a', accent: '#ffe066', warn: '#e02424', glow: '#ff5a2a', nitro: '#ffd23f' },\r
      toxic: { base: '#102412', dark: '#030803', line: '#8dff6a', light: '#b2ff8a', text: '#c8ff9a', accent: '#f2ff5e', warn: '#e01f7f', glow: '#d9ff3a', nitro: '#2fdc6a' },\r
      mono: { base: '#262626', dark: '#050505', line: '#d8d8d8', light: '#bdbdbd', text: '#f0f0f0', accent: '#ffffff', warn: '#e02a2a', glow: '#ffffff', nitro: '#e6e6e6' },\r
      candy: { base: '#3a0f6e', dark: '#12001f', line: '#ff5fd2', light: '#00f0ff', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#ffffff', nitro: '#00f0ff' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.scale', children: ['needle', 'speedNeedle', 'shiftlamp', 'scale', 'speedo'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
      { folder: 'folder.housing', children: ['rim', 'dial'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};