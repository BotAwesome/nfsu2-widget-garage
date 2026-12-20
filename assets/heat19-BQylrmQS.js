var e=`// Heat (2019) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Heat (2019): dicker weißer Drehzahlbogen mit Lücken, breite Techno-Ziffern, feine Striche vor dem roten Ende, blauer Nitro-Bogen.\r
// EN: A redraw of the NFS Heat (2019) gauge: a thick white rev arc with gaps, wide techno digits, fine strokes before the red end, a blue nitrous arc.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text } = R.h;\r
  // drawn in the pixels of the model around the middle of the rev arc (0,0), K = size on the 1920 x 1080 picture;\r
  // no ground behind it, as in the game: a thin dark edge keeps everything readable\r
  const ID = 'heat19', K = 0.4, O = [1750, 900];\r
  const palette = { base: '#808285', dark: '#0b0d10', line: '#ffffff', light: '#ffffff', text: '#ffffff', accent: '#ed5445', warn: '#ed5445', glow: '#ffffff', nitro: '#639fd5' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const C = { off: ['base'], ink: ['dark'], line: ['line'], num: ['light'], digits: ['text'], needle: ['accent'], red: ['warn'], bar: ['glow'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  const EDGE = 'stroke="var(--ink)" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';\r
\r
  // rev scale: 0 at 138.5 degrees, 10 marks 262.75 degrees further\r
  const A0 = 138.5, SW = 262.75, RA = 296;\r
  const angle = (c, rpm) => A0 + SW * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
  // marks every 1000 revs (2000 on a long scale); the fine strokes sit between the last white mark and the red line\r
  const geo = (c) => {\r
    const dm = Math.max(1000, c.dialMax), step = dm > 12000 ? 2000 : 1000, red = clamp(c.redline, step, dm), start = red - step;\r
    const near = (a, b) => Math.abs(a - b) < step * 0.12;\r
    const marks = [];\r
    for (let r = 0; r <= dm + 1; r += step) if (r === start || r === red || (!near(r, start) && !near(r, red))) marks.push(r);\r
    for (const r of [0, start, red, dm]) if (!marks.some((m) => near(m, r))) marks.push(r);\r
    marks.sort((a, b) => a - b);\r
    return { dm, step, red, start, marks };\r
  };\r
\r
  // ---- wide techno glyphs as strokes: a polyline with rounded corners, in a field of w x h at (x, y), stroke s\r
  const rp = (pts, cr, closed) => {\r
    const n = pts.length, P = (i) => pts[(i + n) % n], q = (a, b) => \`\${f1(a)} \${f1(b)}\`;\r
    const corner = (i) => {\r
      const a = P(i - 1), b = P(i), c = P(i + 1), l1 = Math.hypot(a[0] - b[0], a[1] - b[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(cr, l1 / 2, l2 / 2);\r
      return [[b[0] + ((a[0] - b[0]) / l1) * r, b[1] + ((a[1] - b[1]) / l1) * r], b, [b[0] + ((c[0] - b[0]) / l2) * r, b[1] + ((c[1] - b[1]) / l2) * r]];\r
    };\r
    let d = '';\r
    if (closed) {\r
      for (let i = 0; i < n; i++) { const [a, b, c] = corner(i); d += \`\${i ? 'L' : 'M'}\${q(...a)}Q\${q(...b)} \${q(...c)}\`; }\r
      return \`\${d}Z\`;\r
    }\r
    d = \`M\${q(...pts[0])}\`;\r
    for (let i = 1; i < n - 1; i++) { const [a, b, c] = corner(i); d += \`L\${q(...a)}Q\${q(...b)} \${q(...c)}\`; }\r
    return \`\${d}L\${q(...pts[n - 1])}\`;\r
  };\r
  const glyph = (ch, x, y, w, h, s, cr) => {\r
    const t = s / 2, l = x + t, r = x + w - t, tp = y + t, b = y + h - t, m = y + h / 2, X = x + w, B = y + h;\r
    const L = (pts, c = cr) => rp(pts, c, false);\r
    switch (ch) {\r
      case '0': return rp([[l, tp], [r, tp], [r, b], [l, b]], cr, true);\r
      case '1': return L([[x + w * 0.2, y + h * 0.4], [x + w * 0.6, tp], [x + w * 0.6, B]], 0);\r
      case '2': return L([[l, y + h * 0.3], [l, tp], [r, tp], [r, m], [l, m], [l, b], [X, b]]);\r
      case '3': return \`\${L([[x, tp], [r, tp], [r, b], [x, b]])}\${L([[x + w * 0.3, m], [r, m]], 0)}\`;\r
      case '4': return \`\${L([[x + w * 0.74, y], [l, y + h * 0.66], [X, y + h * 0.66]], 3)}\${L([[x + w * 0.74, y], [x + w * 0.74, B]], 0)}\`;\r
      case '5': return L([[X, tp], [l, tp], [l, m], [r, m], [r, b], [x, b]]);\r
      case '6': return L([[X, tp], [l, tp], [l, b], [r, b], [r, m], [l, m]]);\r
      case '7': return L([[x, tp], [r, tp], [x + w * 0.38, B]], 3);\r
      case '8': return \`\${rp([[l, tp], [r, tp], [r, b], [l, b]], cr, true)}M\${f1(l)} \${f1(m)}H\${f1(r)}\`;\r
      case '9': return L([[x, b], [r, b], [r, tp], [l, tp], [l, m], [r, m]]);\r
      case 'N': return L([[l, B], [l, tp], [r, b], [r, y]], 2);\r
      case 'R': return \`\${L([[l, B], [l, tp], [r, tp], [r, m], [l, m]])}\${L([[x + w * 0.5, m], [r, B]], 0)}\`;\r
      case '-': return \`M\${f1(x)} \${f1(m)}H\${f1(X)}\`;\r
      case '+': return \`M\${f1(x)} \${f1(m)}H\${f1(X)}M\${f1(x + w / 2)} \${f1(m - w / 2)}V\${f1(m + w / 2)}\`;\r
      default: return '';\r
    }\r
  };\r
  // count fields for such digits; each is drawn twice: the dark edge below, the colour on top\r
  const cells = (key, count, o) => \`<g fill="none" stroke-linejoin="round">\${Array.from({ length: count }, (_, i) =>\r
    \`<g data-p="\${key}g\${i}"><path data-p="\${key}e\${i}" stroke="var(--ink)" stroke-width="\${o.s + 5}"/><path data-p="\${key}c\${i}" stroke="var(--\${o.col})" stroke-width="\${o.s}"/></g>\`).join('')}</g>\`;\r
  const setCells = (v, p, key, count, o, str, lead = 0) => {\r
    const t = String(str).padStart(count, ' ').slice(-count);\r
    for (let i = 0; i < count; i++) {\r
      if (v.cache[\`\${key}\${i}\`] !== t[i]) {\r
        v.cache[\`\${key}\${i}\`] = t[i];\r
        const d = glyph(t[i], o.x + i * o.step, o.y, o.w, o.h, o.s, o.cr);\r
        attr(v, \`\${key}ed\${i}\`, p[\`\${key}e\${i}\`], 'd', d); attr(v, \`\${key}cd\${i}\`, p[\`\${key}c\${i}\`], 'd', d);\r
      }\r
      attr(v, \`\${key}go\${i}\`, p[\`\${key}g\${i}\`], 'opacity', i < lead ? '0.3' : '1');\r
    }\r
  };\r
  const SPEED = { x: -127, y: -65.5, w: 70, h: 71, s: 15, step: 92, cr: 17, col: 'digits' };\r
  const GEAR = { x: -26.5, y: 97, w: 57, h: 49, s: 12, step: 0, cr: 12, col: 'digits' };\r
  const SIGN = { x: -642, y: -345, w: 30, h: 48, s: 10, step: 0, cr: 10, col: 'lap' }, LAP = { x: -596, y: -345, w: 38, h: 48, s: 10, step: 50, cr: 10, col: 'lap' };\r
\r
  // the rev arc: white up to the fine strokes, red from the red line, a small bar across the arc at every mark\r
  const scaleSvg = (c) => {\r
    const { dm, step, red, start, marks } = geo(c), g = 1.02;\r
    let white = '', redArc = '', rects = '', labels = '';\r
    for (let i = 0; i + 1 < marks.length; i++) {\r
      const a = marks[i], b = marks[i + 1], a0 = angle(c, a) + g, a1 = angle(c, b) - g;\r
      if (a1 - a0 < 0.3) continue;\r
      if (b <= start + 1) white += arc(0, 0, RA, a0, a1);\r
      else if (a >= red - 1) redArc += arc(0, 0, RA, a0, a1);\r
    }\r
    for (const m of marks) { const [x, y] = pt(0, 0, RA, angle(c, m)); rects += \`<rect transform="translate(\${f1(x)} \${f1(y)}) rotate(\${f1(angle(c, m))})" x="-12" y="-2.2" width="24" height="4.4"/>\`; }\r
    for (let r = 0; r <= dm; r += step) {\r
      const s = String(r / 1000), W = 30, gap = 6, tw = s.length * W + (s.length - 1) * gap, [cx, cy] = pt(0, 0, s.length > 1 ? 236 : 248, angle(c, r));\r
      for (let i = 0; i < s.length; i++) labels += glyph(s[i], cx - tw / 2 + i * (W + gap), cy - 13, W, 26, 5, 6);\r
    }\r
    const all = white + redArc;\r
    return \`<path d="\${all}" fill="none" stroke="var(--ink)" stroke-width="24.4"/><path d="\${white}" fill="none" stroke="var(--line)" stroke-width="20"/><path d="\${redArc}" fill="none" stroke="var(--red)" stroke-width="20"/>\r
      <g fill="var(--line)" stroke="var(--ink)" stroke-width="2.4" paint-order="stroke">\${rects}</g>\r
      <path d="\${labels}" fill="none" stroke="var(--ink)" stroke-width="9.4" stroke-linejoin="round"/><path d="\${labels}" fill="none" stroke="var(--num)" stroke-width="5" stroke-linejoin="round"/>\`;\r
  };\r
  // nine fine strokes between the last white mark and the red line, the middle one longer\r
  const strokes = (c) => {\r
    const { red, start } = geo(c);\r
    let d = '';\r
    for (let i = 1; i < 10; i++) {\r
      const a = angle(c, start + ((red - start) * i) / 10), [x1, y1] = pt(0, 0, i === 5 ? 275 : 288, a), [x2, y2] = pt(0, 0, 307, a);\r
      d += \`M\${f1(x1)} \${f1(y1)}L\${f1(x2)} \${f1(y2)}\`;\r
    }\r
    return d;\r
  };\r
\r
  // nitrous arc (centre line RN) and the boost bar on the left (centre line RB)\r
  const RN = 355.5, RB = 439, B0 = 143.5, B1 = 212.5;\r
  const NARC = arc(0, 0, RN, A0, A0 + SW), BARC = arc(0, 0, RB, B0, B1);\r
  const dividers = (r, angles, col) => \`<path d="\${angles.map((a) => { const [x1, y1] = pt(0, 0, r - 11.5, a), [x2, y2] = pt(0, 0, r + 11.5, a); return \`M\${f1(x1)} \${f1(y1)}L\${f1(x2)} \${f1(y2)}\`; }).join('')}" stroke="\${col}" stroke-width="2.4"/>\`;\r
  const BOTTLE = 'M-7 -99H7V-93H3.5V-84C17 -80 28 -70 28 -52V76Q28 84 20 84H-20Q-28 84 -28 76V-52C-28 -70 -17 -80 -3.5 -84V-93H-7Z M4 -19L-8 0H-1L-4 13L8 -7H1Z';\r
\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 3, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--num)', fill: 'var(--line)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'num'), ...R.h.ZONE_COLORS }, svg: bar.svg, update: (p, c, vw) => { bar.update(p, c, vw); } };\r
  };\r
  const parts = {\r
    scale: part({\r
      kind: 'rpm', box: [-312, -312, 624, 624], minText: 26, colors: pick('line', 'num', 'red', 'ink'),\r
      svg: () => \`<g data-p="g"></g><text y="-148" text-anchor="middle" font-size="26" fill="var(--num)" \${EDGE} \${FONT}>RPM</text><text y="-119" text-anchor="middle" font-size="26" fill="var(--num)" \${EDGE} \${FONT}>x1000</text>\`,\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        p.g.innerHTML = scaleSvg(c);\r
      },\r
    }),\r
    // the needle starts beside the middle, a little off the centre like the model\r
    needle: part({\r
      kind: 'rpm', box: [-262, -262, 524, 524], colors: pick('needle', 'ink'),\r
      svg: () => '<path data-p="n" d="M164 -9L258 -2.5V2.5L164 9Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="4.5" stroke-linejoin="round" paint-order="stroke"/>',\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },\r
    }),\r
    // the fine strokes before the red end: white, steadily red at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [-312, -312, 624, 624], colors: pick('line', 'red', 'ink'),\r
      svg: () => '<path data-p="e" fill="none" stroke="var(--ink)" stroke-width="9.4"/><path data-p="l" fill="none" stroke="var(--line)" stroke-width="5"/>',\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.lampKey !== key) { v.cache.lampKey = key; const d = strokes(c); attr(v, 'ed', p.e, 'd', d); attr(v, 'ld', p.l, 'd', d); }\r
        attr(v, 'lc', p.l, 'stroke', c.shift ? 'var(--red)' : 'var(--line)');\r
      },\r
    }),\r
    // leading zeros are shown faintly\r
    speed: part({\r
      kind: 'speed', box: [-130, -69, 275, 78], colors: pick('digits', 'ink'), svg: () => cells('s', 3, SPEED),\r
      update(p, c, v) {\r
        const t = String(Math.round(clamp(c.speed, 0, 999))).padStart(3, '0');\r
        setCells(v, p, 's', 3, SPEED, t, Math.min(2, t.length - t.replace(/^0+/, '').length));\r
      },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [-32, 8, 78, 32], minText: 26, colors: pick('num', 'ink'),\r
      svg: () => \`<text data-p="t" x="6.5" y="34" text-anchor="middle" font-size="26" letter-spacing="1" fill="var(--num)" \${EDGE} \${FONT}>KM/H</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [-30, 94, 64, 55], colors: pick('digits', 'ink'), svg: () => cells('g', 1, GEAR),\r
      update(p, c, v) { setCells(v, p, 'g', 1, GEAR, c.gearText); },\r
    }),\r
    // the blue arc of the model: the nitrous, filling from the lower left, with the bottle below\r
    nitrous: part({\r
      kind: 'nitrous', box: [-369, -369, 738, 766], when: (c) => c.hasNos, colors: pick('on', 'off', 'ink'),\r
      svg: () => \`<path d="\${NARC}" fill="none" stroke="var(--ink)" stroke-width="25"/><path d="\${NARC}" fill="none" stroke="var(--on)" stroke-width="21" opacity=".28"/><path data-p="f" fill="none" stroke="var(--on)" stroke-width="21"/>\r
        \${dividers(RN, Array.from({ length: 9 }, (_, i) => A0 + (SW * (i + 1)) / 10), 'var(--off)')}\r
        <g data-p="b" transform="translate(-1.5 310)"><path d="\${BOTTLE}" fill="var(--on)" fill-rule="evenodd" \${EDGE}/></g>\`,\r
      update(p, c, v) {\r
        const n = clamp(c.nos, 0, 1);\r
        attr(v, 'f', p.f, 'd', n > 0 ? arc(0, 0, RN, A0, A0 + SW * n) : '');\r
        attr(v, 'bo', p.b, 'opacity', n > 0.02 ? '1' : '0.35');\r
      },\r
    }),\r
    // the damage bar of the model: here the boost, filling from the bottom, with a small gauge instead of the tools\r
    boost: part({\r
      kind: 'boost', box: [-452, -250, 184, 594], when: (c) => c.turbo, colors: pick('bar', 'off', 'ink'),\r
      svg: () => \`<path d="\${BARC}" fill="none" stroke="var(--ink)" stroke-width="24.4"/><path d="\${BARC}" fill="none" stroke="var(--bar)" stroke-width="20" opacity=".28"/><path data-p="f" fill="none" stroke="var(--bar)" stroke-width="20"/>\r
        \${dividers(RB, [166.5, 190.8], 'var(--off)')}\r
        <g transform="translate(-299 311)" fill="none" stroke-linecap="round"><g stroke="var(--ink)" stroke-width="10"><circle r="26"/><path d="M0 0L15 -14"/></g><g stroke="var(--bar)" stroke-width="5"><circle r="26"/><path d="M0 0L15 -14"/></g><circle r="4.5" fill="var(--bar)" stroke="var(--ink)" stroke-width="2" paint-order="stroke"/></g>\`,\r
      update(p, c, v) { const b = clamp(c.boost, 0, 1); attr(v, 'f', p.f, 'd', b > 0 ? arc(0, 0, RB, B0, B0 + (B1 - B0) * b) : ''); },\r
    }),\r
    // time against the best lap, in the digits of the gauge: blue when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [-646, -383, 207, 90], minText: 26, colors: { ...pick('ink', 'num'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,\r
      svg: () => \`<text x="-642" y="-362" font-size="26" fill="var(--num)" \${EDGE} \${FONT}>BEST LAP</text>\r
        <g data-p="d" style="--lap:var(--fast)">\${cells('x', 1, SIGN)}\${cells('y', 1, LAP)}<rect x="-548.5" y="-306" width="9" height="9" fill="var(--lap)" \${EDGE}/>\${cells('z', 2, { ...LAP, x: -530 })}</g>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);\r
        setCells(v, p, 'x', 1, SIGN, slow ? '+' : '-'); setCells(v, p, 'y', 1, LAP, t[0]); setCells(v, p, 'z', 2, { ...LAP, x: -530 }, t.slice(2));\r
        attr(v, 'd', p.d, 'style', \`--lap:var(--\${slow ? 'slow' : 'fast'})\`);\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'Heat (2019)', order: 31, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#5a5f86', dark: '#05060f', line: '#dfe3ff', light: '#b9c0ff', text: '#ffffff', accent: '#ff7ad9', warn: '#ff4f7a', glow: '#8f9bff', nitro: '#62d0ff' },\r
      ice: { base: '#6a8594', dark: '#04090d', line: '#ffffff', light: '#c9efff', text: '#ffffff', accent: '#4fc6ff', warn: '#ff5f7a', glow: '#bfeeff', nitro: '#7fe9ff' },\r
      rose: { base: '#85606f', dark: '#0d0509', line: '#ffe3ef', light: '#ffb3d6', text: '#fff0f6', accent: '#ff5c9c', warn: '#e0203f', glow: '#ffc4dc', nitro: '#ff9ccb' },\r
      sunset: { base: '#86695a', dark: '#0d0604', line: '#fff0dc', light: '#ffd2a8', text: '#ffe9d2', accent: '#ff6a3a', warn: '#e02424', glow: '#ffd23f', nitro: '#ff9a4a' },\r
      toxic: { base: '#65795f', dark: '#040803', line: '#eaffd8', light: '#b2ff8a', text: '#f2ffe6', accent: '#f4ff5e', warn: '#e01f7f', glow: '#8dff6a', nitro: '#2fdc6a' },\r
      mono: { base: '#6d6d6d', dark: '#050505', line: '#ffffff', light: '#d0d0d0', text: '#ffffff', accent: '#bdbdbd', warn: '#dc2a2a', glow: '#ffffff', nitro: '#9a9a9a' },\r
      candy: { base: '#5a2a96', dark: '#14002a', line: '#ff5fd2', light: '#00f0ff', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#00f0ff', nitro: '#ff2bd6' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.scale', children: ['needle', 'shiftlamp', 'scale'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};