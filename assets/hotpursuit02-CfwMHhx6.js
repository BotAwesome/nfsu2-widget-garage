var e=`// Hot Pursuit 2 (2002) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Hot Pursuit 2 (2002): breites dunkles Drehzahlband mit blauer Nadel, runde Nabe mit Gang und Schaltlicht, orange Digitalanzeige.\r
// EN: A redraw of the NFS Hot Pursuit 2 (2002) gauge: a wide dark rev band with a light blue needle, a round hub with gear and shift light, orange digital speed.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text } = R.h;\r
  // drawn in the pixels of the model around the middle of the hub (0,0), K = size on the 1920 x 1080 picture\r
  const ID = 'hotpursuit02', K = 0.43, O = [1706, 952];\r
  const palette = { base: '#525053', dark: '#231f20', line: '#60b9d1', light: '#818386', text: '#60b9d1', accent: '#f98d21', warn: '#cb212a', glow: '#60b9d1', nitro: '#6fc4ee' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const C = { band: ['base'], ink: ['dark'], tick: ['line'], ring: ['light'], num: ['text'], needle: ['glow'], red: ['warn'], lamp: ['warn'], orange: ['accent'], hot: ['accent'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  const P = (cx, cy, r, a) => pt(cx, cy, r, a).map(f1).join(' ');\r
  // a piece of a ring between two radii and two angles (degrees clockwise, a1 > a0)\r
  const sector = (cx, cy, ri, ro, a0, a1) => \`M\${P(cx, cy, ro, a0)}A\${ro} \${ro} 0 0 1 \${P(cx, cy, ro, a1)}L\${P(cx, cy, ri, a1)}A\${ri} \${ri} 0 0 0 \${P(cx, cy, ri, a0)}Z\`;\r
\r
  // The rev band is a ring a little below the hub: 0 rpm at 148.5 degrees, the end of the dial 160 degrees further.\r
  const BC = [0, 8.5], BI = 319.5, BO = 431, BR = 445, A0 = 148.5, SWEEP = 160, END = A0 + SWEEP;\r
  const angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
\r
  // The slanted techno digits and letters of the model as lines in a field of w x h, with cut corners.\r
  const shape = (ch, w, h, s) => {\r
    const l = s / 2, r = w - l, b = h - l, m = h / 2, q = s * 0.5, n = (...a) => a.map(f1).join(' ');\r
    switch (ch) {\r
      case '0': return \`M\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, l + q)}Z\`;\r
      case '1': return \`M\${n(r - s * 1.6, l)}L\${n(r - s * 0.35, l)}L\${n(r - s * 0.35, h + s)}\`;\r
      case '2': return \`M\${n(l, h * 0.3)}L\${n(l, l + q)}L\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(l, h * 0.7)}L\${n(l, b)}L\${n(w, b)}\`;\r
      case '3': return \`M\${n(l, h * 0.28)}L\${n(l, l + q)}L\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(r - q, m)}L\${n(w * 0.34, m)}M\${n(r - q, m)}L\${n(r, m + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, h * 0.72)}\`;\r
      case '4': return \`M\${n(r - s * 0.4, l)}L\${n(l, h * 0.62)}L\${n(l, h * 0.74)}L\${n(w, h * 0.74)}M\${n(r, h * 0.4)}L\${n(r, h + s)}\`;\r
      case '5': return \`M\${n(w, l)}L\${n(l, l)}L\${n(l, m)}L\${n(r - q, m)}L\${n(r, m + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, h * 0.74)}\`;\r
      case '6': return \`M\${n(w * 0.94, l)}L\${n(l + q, l)}L\${n(l, l + q)}L\${n(l, b - q)}L\${n(l + q, b)}L\${n(r - q, b)}L\${n(r, b - q)}L\${n(r, m + q)}L\${n(r - q, m)}L\${n(l, m)}\`;\r
      case '7': return \`M\${n(l, h * 0.3)}L\${n(l, l)}L\${n(r, l)}L\${n(r, h * 0.2)}L\${n(w * 0.3 - (r - w * 0.3) * 0.25, h * 1.2)}\`;\r
      case '8': return \`M\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, l + q)}ZM\${n(l, m)}L\${n(r, m)}\`;\r
      case '9': return \`M\${n(w * 0.06, b)}L\${n(r - q, b)}L\${n(r, b - q)}L\${n(r, l + q)}L\${n(r - q, l)}L\${n(l + q, l)}L\${n(l, l + q)}L\${n(l, m - q)}L\${n(l + q, m)}L\${n(r, m)}\`;\r
      case 'N': return \`M\${n(l, h + s)}L\${n(l, l * 0.7)}L\${n(r, h - l * 0.7)}L\${n(r, -s)}\`;\r
      case 'R': return \`M\${n(l, h + s)}L\${n(l, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(r - q, m)}L\${n(l, m)}M\${n(w * 0.5, m)}L\${n(r + (r - w * 0.5) * 0.4, h * 1.2)}\`;\r
      case 'K': return \`M\${n(l, l)}L\${n(l, b)}M\${n(r, l)}L\${n(l + s * 0.6, m)}L\${n(r, b)}\`;\r
      case 'M': return \`M\${n(l, b)}L\${n(l, l)}L\${n(w / 2, m * 1.1)}L\${n(r, l)}L\${n(r, b)}\`;\r
      case 'P': return \`M\${n(l, b)}L\${n(l, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(r - q, m)}L\${n(l, m)}\`;\r
      case 'H': return \`M\${n(l, l)}L\${n(l, b)}M\${n(r, l)}L\${n(r, b)}M\${n(l, m)}L\${n(r, m)}\`;\r
      case '/': return \`M\${n(r, l)}L\${n(l, b)}\`;\r
      case '-': return \`M\${n(0, m)}L\${n(w, m)}\`;\r
      case '+': return \`M\${n(0, m)}L\${n(w, m)}M\${n(w / 2, m - w / 2)}L\${n(w / 2, m + w / 2)}\`;\r
      default: return '';\r
    }\r
  };\r
  // Every glyph is drawn twice: the dark edge below, the colour on top; both cut at the height of the field so slanted\r
  // lines end level. The group leans 13 degrees around the middle of the field.\r
  const SLANT = 0.2309;\r
  const lean = (x, y, h) => \`matrix(1 0 -\${SLANT} 1 \${f1(x + (SLANT * h) / 2)} \${f1(y)})\`;\r
  const HS = [32, 38, 47];\r
  const CLIPS = HS.map((h) => \`<clipPath id="\${ID}-c\${h}"><path d="M-20 0H300V\${h}H-20Z"/></clipPath><clipPath id="\${ID}-e\${h}"><path d="M-20 -2.5H300V\${h + 2.5}H-20Z"/></clipPath>\`).join('');\r
  // glyph fields that are filled with new characters while driving: o = { x, y, w, h, s, step, e (edge, 0 = none), col }\r
  const cells = (key, count, o) => \`<g transform="\${lean(o.x, o.y, o.h)}" fill="none" stroke-miterlimit="3">\${(o.e ? ['e', 'c'] : ['c']).map((l) => \`<g clip-path="url(#\${ID}-\${l}\${o.h})">\${Array.from({ length: count }, (_, i) =>\r
    \`<path data-p="\${key}\${l}\${i}" transform="translate(\${f1(i * o.step)} 0)" stroke="var(--\${l === 'e' ? 'ink' : o.col})" stroke-width="\${l === 'e' ? o.s + o.e : o.s}"/>\`).join('')}</g>\`).join('')}</g>\`;\r
  const setCells = (v, p, key, count, o, str) => {\r
    const t = String(str).padEnd(count, ' ').slice(0, count);\r
    if (v.cache[\`t\${key}\`] === t) return;\r
    v.cache[\`t\${key}\`] = t;\r
    for (let i = 0; i < count; i++) { const d = shape(t[i], o.w, o.h, o.s); if (o.e) attr(v, \`\${key}e\${i}\`, p[\`\${key}e\${i}\`], 'd', d); attr(v, \`\${key}c\${i}\`, p[\`\${key}c\${i}\`], 'd', d); }\r
  };\r
  const rightAlign = (v, str, count) => String(str).padStart(count, ' ').slice(-count);\r
  // fixed text in the same glyphs, centred on (cx, cy): the numbers of the rev scale\r
  const glyphs = (str, cx, cy, o) => {\r
    const wc = str.length > 1 ? o.w2 : o.w, pitch = wc + (str.length > 1 ? 10 : 5), x0 = cx - (pitch * (str.length - 1) + wc) / 2, y0 = cy - o.h / 2;\r
    const one = (l, col, sw) => [...str].map((ch, i) => \`<g transform="\${lean(x0 + i * pitch, y0, o.h)}" fill="none" stroke-miterlimit="3"><g clip-path="url(#\${ID}-\${l}\${o.h})"><path d="\${shape(ch, wc, o.h, o.s)}" stroke="\${col}" stroke-width="\${sw}"/></g></g>\`).join('');\r
    return one('e', 'var(--ink)', o.s + o.e) + one('c', 'var(--num)', o.s);\r
  };\r
  const NUM = { w: 36, w2: 28, h: 38, s: 6.5, e: 3.6 };\r
  const SPD = { x: -175, y: 196, w: 44, h: 47, s: 11, step: 62, e: 6, col: 'orange' };\r
  const UNIT = { x: 49, y: 196, w: 44, h: 47, s: 11, step: 62.5, e: 6, col: 'orange' };\r
  const GEAR = { x: 75, y: -127.5, w: 54, h: 47, s: 11, step: 0, e: 0, col: 'num' };\r
  const SIGN = { x: -410, y: -440, w: 22, h: 32, s: 6, step: 0, e: 0, col: 'lap' }, LAP = { ...SIGN, step: 30 };\r
\r
  // Nitrous and boost: two slim bands on the circle of the rev band, at its right, with a thin black rim outside.\r
  const XA0 = -44;\r
  const slim = (r, a1, label, fill) => {\r
    const [tx, ty] = pt(BC[0], BC[1], r, a1 + (label.length > 3 ? 5.5 : 5));\r
    return \`<path d="\${sector(BC[0], BC[1], r - 17, r + 17, XA0, a1)}" fill="var(--band)" fill-opacity=".8"/><path d="\${sector(BC[0], BC[1], r + 17, r + 24, XA0, a1)}" fill="var(--ink)"/>\r
      <path data-p="f" fill="none" stroke="var(--\${fill})" stroke-width="20"/>\r
      <text x="\${f1(tx)}" y="\${f1(ty + 10)}" text-anchor="middle" font-size="28" fill="var(--num)" stroke="var(--ink)" stroke-width="5" paint-order="stroke" stroke-linejoin="round" \${FONT}>\${label}</text>\`;\r
  };\r
  // filled from the lower end up\r
  const slimFill = (v, p, r, a1, n) => attr(v, 'f', p.f, 'd', n > 0.01 ? arc(BC[0], BC[1], r, a1 - 1.5 - (a1 - XA0 - 3) * n, a1 - 1.5) : '');\r
\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 4, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--ring)', frameW: 3, tick: 'var(--ring)', fill: 'var(--orange)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'ring', 'orange'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };\r
  };\r
  const parts = {\r
    // the wide dark band of the rev scale with its thin black rim on the outside\r
    panel: part({\r
      kind: 'deco', box: [-447, -438, 726, 681], colors: pick('band', 'ink'),\r
      svg: () => \`<path d="\${sector(BC[0], BC[1], BI, BO, A0, END)}" fill="var(--band)" fill-opacity=".8"/><path d="\${sector(BC[0], BC[1], BO, BR, A0, END)}" fill="var(--ink)"/>\`,\r
    }),\r
    // round hub plate with the quarter plate for the gear, the black hub and its grey ring\r
    dial: part({\r
      kind: 'deco', box: [-131, -214, 345, 344], colors: pick('band', 'ink', 'ring'),\r
      svg: () => \`<g fill="var(--band)" fill-opacity=".8"><circle r="129"/><path d="M-80 -197A213 213 0 0 1 212.8 -8.6L0 -8.6L-43 -126Z"/></g><circle r="57" fill="var(--ink)"/><circle r="61" fill="none" stroke="var(--ring)" stroke-width="8"/>\`,\r
    }),\r
    // blue marks every 250 revs (long ones at the numbers), the numbers, the red arc from the redline on\r
    scale: part({\r
      kind: 'rpm', box: [-447, -438, 726, 681], colors: pick('tick', 'num', 'red', 'ink'),\r
      svg: () => '<path data-p="arc" fill="none" stroke="var(--ink)" stroke-width="16"/><path data-p="arc2" fill="none" stroke="var(--red)" stroke-width="12"/><g data-p="scale"></g>',\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const dm = Math.max(1000, c.dialMax), maj = dm / 1000 <= 12 ? 1000 : 2000, mn = maj / 4, red = angle(c, c.redline);\r
        const d = red < END - 0.5 ? arc(BC[0], BC[1], 313.5, Math.max(A0, red), END) : '';\r
        attr(v, 'a1', p.arc, 'd', d); attr(v, 'a2', p.arc2, 'd', d);\r
        let ta = '', tb = '', num = '', edge = '';\r
        for (let rpm = mn; rpm < dm - 1; rpm += mn) {\r
          const a = angle(c, rpm), major = rpm % maj === 0, [x, y] = pt(BC[0], BC[1], 426, a), [u, w] = pt(BC[0], BC[1], major ? 396 : 410, a);\r
          if (major) tb += \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`; else ta += \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`;\r
        }\r
        for (let rpm = maj; rpm <= dm - maj / 2; rpm += maj) { const [x, y] = pt(BC[0], BC[1], 352, angle(c, rpm)); num += glyphs(String(rpm / 1000), x, y, NUM); }\r
        p.scale.innerHTML = \`<path d="\${ta}" stroke="var(--tick)" stroke-width="4.2"/><path d="\${tb}" stroke="var(--tick)" stroke-width="6.5"/>\${num}\${edge}\`;\r
      },\r
    }),\r
    // light blue needle over band and hub, with a thin dark edge\r
    needle: part({\r
      kind: 'rpm', box: [-367, -367, 610, 566], colors: pick('needle', 'ink'),\r
      svg: () => '<path data-p="n" d="M-12 -5L364 -2.6V2.6L-12 5Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/>',\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },\r
    }),\r
    // the red dot on the quarter plate: faint normally, steadily lit at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [-8, -185, 50, 50], colors: pick('lamp'),\r
      svg: () => '<circle data-p="l" cx="17" cy="-160" r="24" fill="var(--lamp)" opacity=".35"/>',\r
      update(p, c, v) { attr(v, 'lo', p.l, 'opacity', c.shift ? "1" : "0.35"); },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [68, -132, 70, 56], colors: pick('num'),\r
      svg: () => cells('g', 1, GEAR),\r
      update(p, c, v) { setCells(v, p, 'g', 1, GEAR, c.gearText); },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [-185, 192, 189, 56], colors: pick('orange', 'ink'),\r
      svg: () => cells('s', 3, SPD),\r
      update(p, c, v) { setCells(v, p, 's', 3, SPD, rightAlign(v, Math.round(clamp(c.speed, 0, 999)), 3)); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [40, 192, 251, 56], colors: pick('orange', 'ink'),\r
      svg: () => cells('u', 4, UNIT),\r
      update(p, c, v) { setCells(v, p, 'u', 4, UNIT, String(c.unitText).toUpperCase()); },\r
    }),\r
    // the circle of the rev band goes on at the right as two slim bands: nitrous inside, filled in blue\r
    nitrous: part({\r
      kind: 'nitrous', box: [240, -266, 150, 416], when: (c) => c.hasNos, minText: 24, colors: pick('band', 'ink', 'num', 'on'),\r
      svg: () => slim(362, 12, 'N2O', 'on'),\r
      update(p, c, v) { slimFill(v, p, 362, 12, clamp(c.nos, 0, 1)); },\r
    }),\r
    // and the boost, one band further out, filled in orange\r
    boost: part({\r
      kind: 'boost', box: [280, -308, 168, 490], when: (c) => c.turbo, minText: 24, colors: pick('band', 'ink', 'num', 'hot'),\r
      svg: () => slim(419, 17, 'BOOST', 'hot'),\r
      update(p, c, v) { slimFill(v, p, 419, 17, clamp(c.boost, 0, 1)); },\r
    }),\r
    // time against the best lap, in the digits of the gauge on a dark slab above the band: blue when faster, orange when slower\r
    delta: part({\r
      kind: 'delta', box: [-453, -485, 204, 96], minText: 24, colors: { ...pick('ink', 'band', 'num'), fast: ['nitro', palette.nitro], slow: ['accent', palette.accent] }, when: (c) => c.delta !== null,\r
      svg: () => \`<rect x="-450" y="-482" width="200" height="90" rx="8" fill="var(--band)" fill-opacity=".8" stroke="var(--ink)" stroke-width="5"/>\r
        <text x="-350" y="-452" text-anchor="middle" font-size="24" fill="var(--num)" \${FONT}>BEST LAP</text>\r
        <g data-p="d" style="--lap:var(--fast)">\${cells('x', 1, SIGN)}\${cells('y', 1, { ...LAP, x: -380 })}<path d="M-354 -418h7v7h-7Z" fill="var(--lap)"/>\${cells('z', 2, { ...LAP, x: -342 })}</g>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);\r
        setCells(v, p, 'x', 1, SIGN, slow ? '+' : '-'); setCells(v, p, 'y', 1, LAP, t[0]); setCells(v, p, 'z', 2, LAP, t.slice(2));\r
        attr(v, 'd', p.d, 'style', \`--lap:var(--\${slow ? 'slow' : 'fast'})\`);\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'Hot Pursuit 2 (2002)', order: 17, defs: CLIPS, palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#2a2d57', dark: '#07081a', line: '#9aa6ff', light: '#6b73c9', text: '#c4caff', accent: '#ff7ad9', warn: '#ff3d6b', glow: '#8fe0ff', nitro: '#5cf0ff' },\r
      ice: { base: '#3b5566', dark: '#06121a', line: '#bfeaff', light: '#9fd2ea', text: '#ffffff', accent: '#4fc6ff', warn: '#ff4f6a', glow: '#e8faff', nitro: '#7fe9ff' },\r
      rose: { base: '#5c3347', dark: '#16060e', line: '#ffa6d0', light: '#c97a9f', text: '#ffd0e6', accent: '#ffd27a', warn: '#ff2e5a', glow: '#ff8cc0', nitro: '#ff6fb0' },\r
      sunset: { base: '#5a3a2a', dark: '#150804', line: '#ffb066', light: '#c98a5a', text: '#ffd9b0', accent: '#ffe14a', warn: '#ff3a1a', glow: '#ff9a4a', nitro: '#ffc84a' },\r
      toxic: { base: '#2f4a2c', dark: '#050a03', line: '#8dff6a', light: '#6fb85a', text: '#caff9e', accent: '#f4ff5e', warn: '#ff2f8a', glow: '#58e03a', nitro: '#2fe08a' },\r
      mono: { base: '#3c3c3c', dark: '#050505', line: '#e6e6e6', light: '#9a9a9a', text: '#ffffff', accent: '#cfcfcf', warn: '#e03030', glow: '#ffffff', nitro: '#bdbdbd' },\r
      candy: { base: '#5a2a96', dark: '#14002a', line: '#00f0ff', light: '#ff5fd2', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#ff2bd6', nitro: '#00f0ff' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.scale', children: ['needle', 'shiftlamp', 'scale'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
      { folder: 'folder.housing', children: ['dial', 'panel'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};