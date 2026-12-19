var e=`// Nitro (2009) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Nitro (2009): schräge Platte mit großen gelbgrünen Ziffern, darunter die Flasche mit zwei Kammern (Nitro grün, Ladedruck gelbgrün).\r
// EN: A redraw of the NFS Nitro (2009) gauge: a slanted plate with big yellow-green digits, below it the bottle with two chambers (nitrous green, boost yellow-green).\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, attr, text } = R.h;\r
  // drawn in the pixels of the model, K = size on the 1920 x 1080 picture; only the speed has a plate, the rest floats\r
  const ID = 'nitro09', K = 0.57, O = [1072, 565];\r
  const palette = { base: '#5b5e62', dark: '#0b0d08', line: '#ffffff', light: '#e4e9bd', text: '#c8d08c', accent: '#b8d432', warn: '#e23a2e', glow: '#ffb02e', nitro: '#62a744' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const C = { ink: ['dark'], off: ['base'], frame: ['line'], label: ['light'], digits: ['text'], bar: ['accent'], yellow: ['accent'], red: ['warn'], lamp: ['glow'], green: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  const EDGE = 'stroke="var(--ink)" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';\r
\r
  // a slanted plate: top left corner, width, height; the sides lean 0.3 to the right going down, as in the model\r
  const SL = 0.3, para = (x, y, w, h) => \`M\${f1(x)} \${y}H\${f1(x + w)}L\${f1(x + w + SL * h)} \${y + h}H\${f1(x + SL * h)}Z\`;\r
  const PLATE_FILL = 'fill="var(--ink)" fill-opacity=".62"';\r
  const SPEED_PLATE = [710, 518, 530, 143], GEAR_PLATE = [1262, 518, 130, 143];\r
\r
  // rev bar above the plates, its sides in line with theirs\r
  const TY = 450, TH = 46, X0 = 710 + SL * (TY - 518), W = 682, IN = 5;\r
  const xAt = (f) => X0 + IN + (W - 2 * IN) * f;\r
  const strip = (f0, f1_) => { const y1 = TY + IN, h = TH - 2 * IN, a = xAt(f0), b = xAt(f1_); return \`M\${f1(a)} \${y1}H\${f1(b)}L\${f1(b + SL * h)} \${y1 + h}H\${f1(a + SL * h)}Z\`; };\r
\r
  // the bottle: outline along its middle line (stroke 18), valve on the left, a divider (stroke 20) in the middle\r
  const BODY = 'M1119 686H940C885 686 848 698 828 719C815 733 809 750 809 767.5C809 785 815 802 828 816C848 837 885 849 940 849H1119A81.5 81.5 0 0 0 1119 686Z';\r
  const DEFS = \`<clipPath id="\${ID}-b"><path d="\${BODY}"/></clipPath>\`;\r
  const CAP = 'x="764" y="735" width="25" height="62" rx="4"', STEM = 'x="786" y="756" width="26" height="21"';\r
  const L_END = 812, R_END = 1192;\r
  const chamber = (y, h, label, ly) => \`<g clip-path="url(#\${ID}-b)"><rect x="806" y="\${y}" width="410" height="\${h}" fill="var(--off)" fill-opacity=".5"/><rect data-p="f" x="\${R_END}" y="\${y}" width="30" height="\${h}"/></g>\r
    <text x="858" y="\${ly}" font-size="26" letter-spacing="1" fill="var(--label)" \${EDGE} \${FONT}>\${label}</text>\`;\r
\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, skew: v ? 0 : 16.7, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--frame)', frameW: 3, tick: 'var(--label)', fill: 'var(--label)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'frame', 'label'), ...R.h.ZONE_COLORS }, svg: bar.svg, update: (p, c, vw) => { bar.update(p, c, vw); } };\r
  };\r
  const fillChamber = (v, p, n) => { const x = R_END - (R_END - L_END) * clamp(n, 0, 1); attr(v, 'x', p.f, 'x', f1(x)); attr(v, 'w', p.f, 'width', f1(1216 - x)); };\r
\r
  const parts = {\r
    // the plates behind speed and gear; dark so the pale digits read on any picture\r
    panel: part({\r
      kind: 'deco', box: [709, 517, 727, 145], colors: pick('ink'),\r
      svg: () => \`<path d="\${para(...SPEED_PLATE)}" \${PLATE_FILL}/><path d="\${para(...GEAR_PLATE)}" \${PLATE_FILL}/>\`,\r
    }),\r
    // the bottle of the model: white outline and valve; the chambers are the nitrous and the boost\r
    frame: part({\r
      kind: 'deco', box: [759, 672, 455, 191], colors: pick('ink', 'frame'),\r
      svg: () => \`<g fill="none" stroke="var(--ink)" stroke-linejoin="round"><path d="\${BODY}" stroke-width="26"/><path d="M809 766H1200" stroke-width="28"/><rect \${CAP} stroke-width="8" fill="var(--ink)"/><rect \${STEM} stroke-width="8" fill="var(--ink)"/></g>\r
        <g fill="none" stroke="var(--frame)" stroke-linejoin="round"><path d="\${BODY}" stroke-width="18"/><path d="M809 766H1200" stroke-width="20"/><rect \${CAP} fill="var(--frame)" stroke="none"/><rect \${STEM} fill="var(--frame)" stroke="none"/></g>\`,\r
    }),\r
    // the revs as a slanted bar, yellow-green, red from the redline on\r
    rpmbar: part({\r
      kind: 'rpm', box: [684, 445, 708, 56], colors: pick('ink', 'frame', 'bar', 'red'),\r
      svg: () => \`<path d="\${para(X0, TY, W, TH)}" \${PLATE_FILL}/><path data-p="z" fill="var(--red)" fill-opacity=".45"/><path data-p="a" fill="var(--bar)"/><path data-p="b" fill="var(--red)"/>\r
        <path d="\${para(X0, TY, W, TH)}" fill="none" stroke="var(--frame)" stroke-width="4" stroke-linejoin="round"/>\`,\r
      update(p, c, v) {\r
        const dm = Math.max(1000, c.dialMax), f = clamp(c.rpm / dm, 0, 1), red = clamp(c.redline / dm, 0, 1), cut = Math.min(f, red);\r
        const zk = \`\${red}\`;\r
        if (v.cache.zoneKey !== zk) { v.cache.zoneKey = zk; attr(v, 'zd', p.z, 'd', red < 1 ? strip(red, 1) : ''); }\r
        attr(v, 'ad', p.a, 'd', cut > 0.002 ? strip(0, cut) : '');\r
        attr(v, 'bd', p.b, 'd', f > red + 0.002 ? strip(red, f) : '');\r
      },\r
    }),\r
    // thousands of revs above the bar; the ones from the redline on are red\r
    scale: part({\r
      kind: 'rpm', box: [676, 406, 716, 38], minText: 26, colors: pick('label', 'red', 'ink'),\r
      svg: () => '<g data-p="s"></g>',\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const dm = Math.max(1000, c.dialMax), step = dm > 12000 ? 2000 : 1000;\r
        let s = '';\r
        for (let rpm = 0; rpm <= dm + 1; rpm += step) {\r
          const x = xAt(rpm / dm) + SL * (430 - TY - IN);\r
          s += \`<text x="\${f1(x)}" y="439" text-anchor="middle" font-size="26" fill="var(\${rpm >= c.redline - 1 ? '--red' : '--label'})" \${EDGE} \${FONT}>\${rpm / 1000}</text>\`;\r
        }\r
        p.s.innerHTML = s;\r
      },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [760, 528, 268, 122], colors: pick('digits'),\r
      svg: () => \`<text data-p="t" x="1025" y="643" text-anchor="end" font-size="151" fill="var(--digits)" \${FONT}></text>\`,\r
      update(p, c, v) { text(v, 't', p.t, String(Math.round(clamp(c.speed, 0, 999)))); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [1046, 598, 140, 42], minText: 50, colors: pick('label'),\r
      svg: () => \`<text data-p="t" x="1048" y="637" font-size="50" fill="var(--label)" \${FONT}></text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [1296, 540, 104, 96], minText: 112, colors: pick('digits'),\r
      svg: () => \`<text data-p="t" x="1348.6" y="630" text-anchor="middle" font-size="112" fill="var(--digits)" \${FONT}></text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.gearText); },\r
    }),\r
    // the edge of the gear plate: faint, steadily lit at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [1256, 512, 186, 155], colors: pick('ink', 'lamp'),\r
      svg: () => \`<g data-p="l" opacity=".18"><path d="\${para(...GEAR_PLATE)}" fill="none" stroke="var(--ink)" stroke-opacity=".5" stroke-width="12" stroke-linejoin="round"/><path d="\${para(...GEAR_PLATE)}" fill="none" stroke="var(--lamp)" stroke-width="6" stroke-linejoin="round"/></g>\`,\r
      update(p, c, v) { attr(v, 'o', p.l, 'opacity', c.shift ? '1' : '0.18'); },\r
    }),\r
    // upper chamber of the bottle\r
    nitrous: part({\r
      kind: 'nitrous', box: [806, 686, 410, 76], when: (c) => c.hasNos, minText: 26, colors: pick('green', 'off', 'label', 'ink'),\r
      svg: () => chamber(686, 76, 'N2O', 735).replace('<rect data-p="f"', '<rect data-p="f" fill="var(--green)"'),\r
      update(p, c, v) { fillChamber(v, p, c.nos); },\r
    }),\r
    // lower chamber of the bottle\r
    boost: part({\r
      kind: 'boost', box: [806, 771, 410, 79], when: (c) => c.turbo, minText: 26, colors: pick('yellow', 'off', 'label', 'ink'),\r
      svg: () => chamber(771, 79, 'BOOST', 818).replace('<rect data-p="f"', '<rect data-p="f" fill="var(--yellow)"'),\r
      update(p, c, v) { fillChamber(v, p, c.boost); },\r
    }),\r
    // time against the best lap on a small plate: green when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [650, 321, 311, 64], minText: 22, colors: { ...pick('ink', 'label'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,\r
      svg: () => \`<path d="\${para(651.2, 322, 290, 62)}" \${PLATE_FILL}/><text x="677" y="361" font-size="22" letter-spacing="1" fill="var(--label)" \${FONT}>BEST LAP</text>\r
        <text data-p="d" x="932" y="369.5" text-anchor="end" font-size="46" fill="var(--fast)" \${FONT}></text>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0;\r
        text(v, 'd', p.d, \`\${slow ? '+' : '-'}\${Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2)}\`);\r
        attr(v, 'df', p.d, 'fill', \`var(--\${slow ? 'slow' : 'fast'})\`);\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'Nitro (2009)', order: 23, defs: DEFS, palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#3e4268', dark: '#05060f', line: '#e8ecff', light: '#c8d0ff', text: '#9fb0ff', accent: '#62d0ff', warn: '#ff5c8a', glow: '#ff9de0', nitro: '#8f7bff' },\r
      ice: { base: '#4d6672', dark: '#04090d', line: '#f4fbff', light: '#d6f2ff', text: '#a8e6ff', accent: '#7fe9ff', warn: '#ff6a7a', glow: '#ffffff', nitro: '#4fa8ff' },\r
      rose: { base: '#6a4860', dark: '#10050a', line: '#fff0f6', light: '#ffd0e4', text: '#ffa6cf', accent: '#ff6fae', warn: '#e0203f', glow: '#ffd98f', nitro: '#ff9ccb' },\r
      sunset: { base: '#6b4a38', dark: '#100602', line: '#fff2e0', light: '#ffe0b8', text: '#ffc27a', accent: '#ff9a2a', warn: '#e02424', glow: '#ffe14a', nitro: '#ff6a3a' },\r
      toxic: { base: '#3d5a36', dark: '#030802', line: '#eaffd8', light: '#cfffa8', text: '#b2ff8a', accent: '#e4ff2e', warn: '#ff2f8a', glow: '#7dff3a', nitro: '#22e06a' },\r
      mono: { base: '#505050', dark: '#040404', line: '#ffffff', light: '#d8d8d8', text: '#ececec', accent: '#bdbdbd', warn: '#e03030', glow: '#ffffff', nitro: '#8a8a8a' },\r
      candy: { base: '#5a2a96', dark: '#14002a', line: '#00f0ff', light: '#ff9bf0', text: '#fff200', accent: '#ff2bd6', warn: '#ff3d00', glow: '#ff9a00', nitro: '#39ff14' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.scale', children: ['shiftlamp', 'scale', 'rpmbar'] },\r
      { folder: 'folder.gauges', children: ['frame', 'nitrous', 'boost'] },\r
      { folder: 'folder.housing', children: ['panel'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};