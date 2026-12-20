var e=`// Underground 2 (2004) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Underground 2 (2004): dickes Drehzahlband, Nitro-Bogen mit N2O-Fahne, Ladedruck-Rundinstrument, schräge Anzeigetafel.\r
// EN: A redraw of the NFS Underground 2 (2004) gauge: thick rev band, nitrous arc with an N2O flag, round boost dial, slanted readout panel.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text } = R.h;\r
  // drawn in the pixels of the model around the hub of the rev counter (0,0); the rev band is centred a little left and below it\r
  const ID = 'underground04', K = 0.44, O = [1756, 920], CB = [-8.5, 4.5];\r
  const palette = { base: '#505858', dark: '#0a0d0e', line: '#ffffff', light: '#4c4a46', text: '#ffffff', accent: '#ee8621', warn: '#9e1c24', glow: '#ee8621', nitro: '#1a6e8a' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700" font-style="italic"';\r
  const C = { ink: ['dark'], band: ['base'], panel: ['base'], ring: ['light'], rim: ['light'], line: ['line'], text: ['text'], needle: ['glow'], orange: ['accent'], red: ['warn'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  // rev scale: 0 at the bottom, the dial runs 232.6 degrees clockwise, the band a little beyond\r
  const A0 = 86.2, SWEEP = 232.6, A_BEG = 78.5, A_END = A0 + SWEEP + 6.9, angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
  const P = (r, a) => pt(0, 0, r, a).map(f1).join(' ');\r
  // ring segment between radii r0 < r1 and angles a0 < a1\r
  const seg = (r0, r1, a0, a1) => { const lg = a1 - a0 > 180 ? 1 : 0; return \`M\${P(r1, a0)}A\${r1} \${r1} 0 \${lg} 1 \${P(r1, a1)}L\${P(r0, a1)}A\${r0} \${r0} 0 \${lg} 0 \${P(r0, a0)}Z\`; };\r
  const CT = \`translate(\${CB[0]} \${CB[1]})\`;\r
  // the readout panel is cut by the circle of the rev band\r
  const PR = 288, px = (y) => CB[0] + Math.sqrt(PR * PR - (y - CB[1]) ** 2);\r
  const PANEL = \`M105 -80.5H\${f1(px(-80.5))}A\${PR} \${PR} 0 0 1 \${f1(px(-3.5))} -3.5L60.1 -3.5ZM55.9 3.5H\${f1(px(3.5))}A\${PR} \${PR} 0 0 1 99.5 273L38 137H-21Z\`;\r
  // the dark partial ring round the hub: its ends are cut slanted\r
  const RING = \`M\${P(135, 105.6)}A135 135 0 1 1 \${P(135, 309.3)}L\${P(71, 325.5)}A71 71 0 1 0 \${P(71, 91.6)}Z\`;\r
  const NEEDLE = 'M0 -11.5L30 -11.5L100 -9.5L160 -8L220 -6L262 -5L271 0L262 5L220 6L160 8L100 9.5L30 11.5L0 11.5Z';\r
  // boost dial: centre, marks (angles), the 0 mark and the 30 mark\r
  const BC = [-426.2, 159.1], BM = Array.from({ length: 9 }, (_, i) => 105.2 + i * 25.4), B0 = 207.2, B1 = 308.3;\r
  const BNEEDLE = 'M0 -11L30 -11.5L60 -10L90 -6.8L110 -3.8L120 -2.3L133.5 0L120 2.3L110 3.8L90 6.8L60 10L30 11.5L0 11Z';\r
  // nitrous arc: lit up to NA1, then the flag with N2O\r
  const N0 = 181, N1 = 296.5;\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 4, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--line)', fill: 'var(--rim)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'rim'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };\r
  };\r
  const letters = (fill, d) => [['N', 310], ['2', 317], ['O', 324]].map(([ch, a]) => { const [x, y] = pt(0, 0, 342, a); return \`<text transform="translate(\${f1(x)} \${f1(y)}) rotate(\${a + 90}) translate(0 15)" text-anchor="middle" font-size="42" fill="\${fill}" \${FONT}>\${ch}</text>\`; }).join('');\r
  const parts = {\r
    // dark translucent glass behind the rev counter\r
    dial: part({ kind: 'deco', box: [-295, -282, 573, 573], colors: pick('ink'), svg: () => \`<circle cx="\${CB[0]}" cy="\${CB[1]}" r="286" fill="var(--ink)" fill-opacity=".7"/>\` }),\r
    ring: part({ kind: 'deco', box: [-136, -136, 272, 272], colors: pick('ring'), svg: () => \`<path d="\${RING}" fill="var(--ring)"/>\` }),\r
    panel: part({ kind: 'deco', box: [-22, -81, 303, 355], colors: pick('panel'), svg: () => \`<path d="\${PANEL}" fill="var(--panel)"/>\` }),\r
    scale: part({\r
      kind: 'rpm', box: [-295, -282, 573, 573], minText: 46, colors: pick('band', 'line', 'text', 'red'),\r
      svg: () => \`<g transform="\${CT}"><path d="\${arc(0, 0, 271, A_BEG, A_END)}" fill="none" stroke="var(--band)" stroke-width="28"/><path data-p="red" fill="none" stroke="var(--red)" stroke-width="28"/><path data-p="marks" fill="none" stroke="var(--line)" stroke-width="6.5"/><g data-p="nums"></g></g>\`,\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const dm = Math.max(1000, c.dialMax), red = angle(c, c.redline);\r
        attr(v, 'red', p.red, 'd', red < A_END - 1 ? arc(0, 0, 271, Math.max(A_BEG, red), A_END) : '');\r
        const mstep = dm > 16000 ? 2000 : 1000, nstep = dm > 12000 ? 2000 : 1000, fs = dm >= 10000 ? 46 : 52;\r
        let m = '', s = '';\r
        for (let rpm = 0; rpm <= dm + 0.5; rpm += mstep) {\r
          const a = angle(c, rpm), [x, y] = pt(0, 0, 257, a), [u, w] = pt(0, 0, 285, a);\r
          m += \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`;\r
          if (rpm % nstep === 0) { const [nx, ny] = pt(0, 0, 221, a); s += \`<text x="\${f1(nx)}" y="\${f1(ny + fs * 0.36)}" text-anchor="middle" font-size="\${fs}" fill="var(--text)" \${FONT}>\${rpm / 1000}</text>\`; }\r
        }\r
        attr(v, 'marks', p.marks, 'd', m);\r
        p.nums.innerHTML = s;\r
      },\r
    }),\r
    needle: part({\r
      kind: 'rpm', box: [-272, -272, 544, 544], colors: pick('needle'),\r
      svg: () => \`<g data-p="n" fill="var(--needle)"><path d="\${NEEDLE}"/><circle r="12"/></g>\`,\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },\r
    }),\r
    // the white hub ring: no lamp in the model, so it turns red steadily at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [-27, -27, 54, 54], colors: pick('line', 'red'),\r
      svg: () => '<circle data-p="l" r="22.5" fill="none" stroke="var(--line)" stroke-width="8"/>',\r
      update(p, c, v) { attr(v, 'l', p.l, 'stroke', c.shift ? 'var(--red)' : 'var(--line)'); },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [150, -78, 62, 70], colors: pick('orange'),\r
      svg: () => \`<text data-p="t" x="181" y="-12" text-anchor="middle" font-size="86" fill="var(--orange)" \${FONT}></text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.gearText); },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [60, 22, 190, 84], colors: pick('text'),\r
      svg: () => \`<text data-p="t" x="153" y="99.5" text-anchor="middle" font-size="100" fill="var(--text)" \${FONT}></text>\`,\r
      update(p, c, v) { text(v, 't', p.t, String(Math.round(clamp(c.speed, 0, 999)))); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [88, 128, 112, 36], minText: 36, colors: pick('text'),\r
      svg: () => '<text data-p="t" x="145" y="159.5" text-anchor="middle" font-size="36" letter-spacing="2" font-family="Arial, Helvetica, sans-serif" fill="var(--text)">MPH</text>',\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    // the N2O bar of the model: it fills with the nitrous, the flag lights when the tank is full\r
    nitrous: part({\r
      kind: 'nitrous', box: [-372, -359, 691, 371], when: (c) => c.hasNos, colors: pick('ink', 'on', 'text'),\r
      svg: () => \`<g transform="\${CT}"><path d="\${seg(311.5, 362, 179.3, 298)}\${seg(311.5, 374.5, 296, 330.5)}" fill="var(--ink)"/>\r
        <path d="\${seg(322, 351, N0, N1)}\${seg(322, 361, N1 - 0.5, 328.3)}" fill="var(--on)" fill-opacity=".22"/>\r
        <path data-p="fill" fill="none" stroke="var(--on)" stroke-width="29"/><path data-p="flag" d="\${seg(322, 361, N1 - 0.5, 328.3)}" fill="var(--on)" opacity="0"/>\r
        <path d="\${Array.from({ length: 10 }, (_, i) => { const a = 190.9 + i * 11.15, [x, y] = pt(0, 0, 322, a), [u, w] = pt(0, 0, 338, a); return \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`; }).join('')}" stroke="var(--ink)" stroke-width="6" fill="none"/>\r
        <g data-p="ld">\${letters('var(--text)')}</g><g data-p="lt" opacity="0">\${letters('var(--ink)')}</g></g>\`,\r
      update(p, c, v) {\r
        const n = clamp(c.nos, 0, 1), full = n > 0.99;\r
        attr(v, 'fd', p.fill, 'd', n > 0 ? arc(0, 0, 336.5, N0, N0 + (N1 - N0) * n) : '');\r
        attr(v, 'fo', p.flag, 'opacity', full ? '1' : '0');\r
        attr(v, 'lo', p.lt, 'opacity', full ? '1' : '0'); attr(v, 'lp', p.ld, 'opacity', full ? '0' : '1');\r
      },\r
    }),\r
    // the small round boost dial: the needle runs from the 0 mark towards 30\r
    boost: part({\r
      kind: 'boost', box: [-575, 11, 297, 297], when: (c) => c.turbo, colors: pick('ink', 'band', 'red', 'line', 'text', 'orange'),\r
      svg: () => \`<g transform="translate(\${BC[0]} \${BC[1]})"><circle r="148" fill="var(--ink)" fill-opacity=".7"/>\r
        <path d="\${arc(0, 0, 125, 95.5, 318.5)}" fill="none" stroke="var(--band)" stroke-width="22"/>\r
        <path d="\${arc(0, 0, 125, 95.5, 131)}\${arc(0, 0, 125, 287.5, 318.5)}" fill="none" stroke="var(--red)" stroke-width="22"/>\r
        <path d="\${BM.map((a) => { const [x, y] = pt(0, 0, 114, a), [u, w] = pt(0, 0, 136, a); return \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`; }).join('')}" stroke="var(--line)" stroke-width="6.3" fill="none"/>\r
        <g fill="var(--text)" font-size="41" letter-spacing="1" \${FONT} text-anchor="middle"><text x="65" y="-39.5">30</text><text x="-84" y="-33">0</text><text x="-19" y="84">-30</text></g>\r
        <circle r="22.5" fill="none" stroke="var(--line)" stroke-width="7"/>\r
        <g data-p="n" fill="var(--orange)"><path d="\${BNEEDLE}"/><circle r="12"/></g></g>\`,\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(B0 + (B1 - B0) * clamp(c.boost, 0, 1))})\`); },\r
    }),\r
    // time against the best lap: a slanted plate, teal when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [-573, -237, 206, 106], minText: 26, colors: { ...pick('text'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,\r
      svg: () => \`<path data-p="b" d="M-548 -236H-368L-392 -132H-572Z" fill="var(--fast)"/>\r
        <text x="-470" y="-211" text-anchor="middle" font-size="26" letter-spacing="1" font-family="Arial, Helvetica, sans-serif" font-weight="700" fill="var(--text)">BEST LAP</text>\r
        <text data-p="t" x="-470" y="-150" text-anchor="middle" font-size="64" fill="var(--text)" \${FONT}></text>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0;\r
        text(v, 't', p.t, \`\${slow ? '+' : '-'}\${Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2)}\`);\r
        attr(v, 'b', p.b, 'fill', slow ? 'var(--slow)' : 'var(--fast)');\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'Underground 2 (2004)', order: 19.5, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#3a3f78', dark: '#05060f', line: '#dfe3ff', light: '#2e3160', text: '#ffffff', accent: '#ff7ad9', warn: '#d12f55', glow: '#ff8a5a', nitro: '#4fb8f0' },\r
      ice: { base: '#3f6a80', dark: '#04090d', line: '#eefaff', light: '#2c4a5a', text: '#ffffff', accent: '#4fc6ff', warn: '#e0405a', glow: '#bfeeff', nitro: '#5fd4f0' },\r
      rose: { base: '#7a3a58', dark: '#0d0509', line: '#ffe6f0', light: '#5a2a41', text: '#fff0f6', accent: '#ffd98f', warn: '#c2203c', glow: '#ff5c9c', nitro: '#e0589a' },\r
      sunset: { base: '#6a4630', dark: '#0d0604', line: '#ffe9d2', light: '#4e3322', text: '#fff1e0', accent: '#ffd23f', warn: '#c21f1f', glow: '#ff5a2a', nitro: '#d9841f' },\r
      toxic: { base: '#35552f', dark: '#040803', line: '#eaffd8', light: '#27401f', text: '#f4ffe8', accent: '#f2ff5e', warn: '#d11f7a', glow: '#58e03a', nitro: '#2fb85a' },\r
      mono: { base: '#555555', dark: '#050505', line: '#f0f0f0', light: '#3a3a3a', text: '#ffffff', accent: '#bdbdbd', warn: '#d22a2a', glow: '#ffffff', nitro: '#8c8c8c' },\r
      candy: { base: '#8a2be2', dark: '#14002a', line: '#ff5fd2', light: '#00f0ff', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#ff2bd6', nitro: '#1e90ff' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.scale', children: ['needle', 'shiftlamp', 'scale'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
      { folder: 'folder.housing', children: ['panel', 'ring', 'dial'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};