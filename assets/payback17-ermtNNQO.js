var e=`// Payback (2017) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Payback (2017): dicker weißer Drehzahlbogen mit orangen Strichen und rotem Ende, hellblauer Nitro-Bogen, große Zahlen.\r
// EN: A redraw of the NFS Payback (2017) gauge: a thick white rev arc with orange dashes and a red end, a light blue nitrous arc, big condensed digits.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text } = R.h;\r
  // drawn in the pixels of the model around the middle of the arcs (0,0), K = size on the 1920 x 1080 picture; no ground, as in the game\r
  const ID = 'payback17', K = 0.5, O = [1738, 912];\r
  const palette = { base: '#ffffff', dark: '#0a0c0e', line: '#ffffff', light: '#ffffff', text: '#ffffff', accent: '#f26722', warn: '#ea2829', glow: '#f8991a', nitro: '#5fc3e4' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const C = { off: ['base'], ink: ['dark'], line: ['line'], label: ['light'], digits: ['text'], bar: ['text'], orange: ['accent'], amber: ['glow'], red: ['warn'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  const EDGE = 'stroke="var(--ink)" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';\r
  // rev scale: 0 at 180 degrees (left), the end of the dial 240 degrees further; the arcs stop a little before it\r
  const A0 = 180, SWEEP = 240, A_ST = 180.5, A_END = 418.5;\r
  const ang = (rpm, dm) => A0 + SWEEP * clamp(rpm / dm, 0, 1);\r
  const RW = 258, WW = 22;\r
  const seg = (r, a, b) => (b - a > 0.2 ? arc(0, 0, r, a, b) : '');\r
  // dashes before the redline: [start, end] in degrees before it (the model: 372 degrees red, dashes 358.5-367.5 ...)\r
  const DASH = [[-41.5, -37], [-34.5, -28], [-25, -17], [-13.5, -4.5]], DASHC = ['amber', 'orange', 'orange', 'red'];\r
  // nitrous: four pieces of one thin arc\r
  const RN = 224.5, WN = 13, PIECES = [[183, 239.5], [241, 298.5], [301, 359], [361, 418.5]];\r
  const NF = PIECES[0][0], NT = PIECES[3][1];\r
  // boost: a short thin arc inside at the lower right, with a small round gauge\r
  const RB = 202, WB = 9, B0 = 2, B1 = 58;\r
  const FLAME = 'M0 0C-22 0-32-14-32-30C-32-44-24-52-20-64C-18-58-16-52-12-50C-14-64-6-74 6-81C4-66 12-58 20-48C28-38 32-30 32-22C32-10 20 0 0 0ZM0-8C-8-8-12-14-10-22C-8-30 0-34-2-44C6-38 12-28 12-20C12-12 8-8 0-8Z';\r
\r
  const num = (x, y, fs, s, extra = '') => \`<text transform="translate(\${f1(x)} \${f1(y)}) scale(.86 1)" text-anchor="middle" font-style="italic" font-size="\${fs}" fill="var(--label)" \${EDGE} \${FONT}\${extra}>\${s}</text>\`;\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--label)', fill: 'var(--label)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'label'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };\r
  };\r
  const parts = {\r
    // the thick arc: white up to the revs, a few orange dashes, red from the redline on; unlit parts faint\r
    rpmbar: part({\r
      kind: 'rpm', box: [-275, -275, 550, 515], colors: pick('off', 'ink', 'bar', 'amber', 'orange', 'red'),\r
      svg: () => \`<path data-p="ink" fill="none" stroke="var(--ink)" stroke-width="\${WW + 5}"/>\r
        <path data-p="wf" fill="none" stroke="var(--off)" stroke-opacity=".4" stroke-width="\${WW}"/><path data-p="wl" fill="none" stroke="var(--bar)" stroke-width="\${WW}"/>\r
        \${DASH.map((d, i) => \`<path data-p="d\${i}" fill="none" stroke="var(--\${DASHC[i]})" stroke-width="\${WW}" opacity=".4"/>\`).join('')}\r
        <path data-p="rf" fill="none" stroke="var(--red)" stroke-opacity=".4" stroke-width="\${WW}"/><path data-p="rl" fill="none" stroke="var(--red)" stroke-width="\${WW}"/>\`,\r
      update(p, c, v) {\r
        const dm = Math.max(1000, c.dialMax), ra = clamp(ang(c.redline, dm), A0 + 50, A_END - 6), rv = ang(c.rpm, dm), we = ra - 45;\r
        const key = \`\${dm}|\${c.redline}\`;\r
        if (v.cache.rbKey !== key) {\r
          v.cache.rbKey = key;\r
          attr(v, 'wf', p.wf, 'd', seg(RW, A_ST, we));\r
          attr(v, 'rf', p.rf, 'd', seg(RW, ra - 1, A_END));\r
          let ink = \`\${seg(RW, A_ST - 1.2, we + 1.2)}\${seg(RW, ra - 2.2, A_END + 1.2)}\`;\r
          DASH.forEach(([a, b], i) => { const d = seg(RW, ra + a, ra + b); ink += seg(RW, ra + a - 1.2, ra + b + 1.2); attr(v, \`dd\${i}\`, p[\`d\${i}\`], 'd', d); });\r
          attr(v, 'ink', p.ink, 'd', ink);\r
        }\r
        attr(v, 'wl', p.wl, 'd', seg(RW, A_ST, Math.min(rv, we)));\r
        attr(v, 'rl', p.rl, 'd', seg(RW, ra - 1, Math.min(rv, A_END)));\r
        DASH.forEach(([a], i) => attr(v, \`do\${i}\`, p[\`d\${i}\`], 'opacity', rv >= ra + a ? '1' : '0.4'));\r
      },\r
    }),\r
    // bold italic revs numbers outside the arc, in thousands\r
    scale: part({\r
      kind: 'rpm', box: [-335, -330, 670, 610], minText: 56, colors: pick('label', 'ink'),\r
      svg: () => '<g data-p="s"></g>',\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}\`;\r
        if (v.cache.scKey === key) return;\r
        v.cache.scKey = key;\r
        const dm = Math.max(1000, c.dialMax), step = dm <= 8000 ? 1000 : dm <= 14000 ? 2000 : 4000;\r
        let s = '';\r
        for (let rpm = 0; rpm <= dm; rpm += step) { const [x, y] = pt(0, 0, rpm >= 10000 ? 312 : 300, ang(rpm, dm)); s += num(x, y + 20, 56, rpm / 1000); }\r
        p.s.innerHTML = s;\r
      },\r
    }),\r
    // big condensed speed, "KM/H" under it\r
    speed: part({\r
      kind: 'speed', box: [-95, -100, 170, 106], minText: 130, colors: pick('digits', 'ink'),\r
      svg: () => \`<text data-p="t" transform="translate(70 1) scale(.72 1)" text-anchor="end" font-size="134" fill="var(--digits)" \${EDGE} \${FONT}>0</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, String(Math.round(clamp(c.speed, 0, 999)))); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [-24, 28, 104, 46], minText: 48, colors: pick('label', 'ink'),\r
      svg: () => \`<text data-p="t" transform="translate(26.5 68) scale(.72 1)" text-anchor="middle" font-size="48" fill="var(--label)" \${EDGE} \${FONT}>KM/H</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [118, -56, 60, 76], minText: 92, colors: pick('digits', 'ink'),\r
      svg: () => \`<text data-p="t" transform="translate(148 15) scale(.72 1)" text-anchor="middle" font-size="92" fill="var(--digits)" \${EDGE} \${FONT}>N</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.gearText); },\r
    }),\r
    // the thick vertical line between speed and gear: red from the shift point on\r
    shiftlamp: part({\r
      kind: 'shift', box: [84, -119, 22, 200], colors: pick('line', 'red', 'ink'),\r
      svg: () => \`<path data-p="l" d="M88 -114H102V76H88Z" fill="var(--line)" \${EDGE}/>\`,\r
      update(p, c, v) { attr(v, 'l', p.l, 'fill', c.shift ? 'var(--red)' : 'var(--line)'); },\r
    }),\r
    // light blue arc in four pieces, fills from the left; the flame belongs to it\r
    nitrous: part({\r
      kind: 'nitrous', box: [-236, -236, 472, 445], when: (c) => c.hasNos, colors: pick('on', 'ink'),\r
      svg: () => \`<g fill="none">\${PIECES.map(([a, b]) => \`<path d="\${arc(0, 0, RN, a - 1.2, b + 1.2)}" stroke="var(--ink)" stroke-width="\${WN + 5}"/>\`).join('')}\r
        \${PIECES.map(([a, b]) => \`<path d="\${arc(0, 0, RN, a, b)}" stroke="var(--on)" stroke-opacity=".4" stroke-width="\${WN}"/>\`).join('')}\r
        \${PIECES.map((_, i) => \`<path data-p="n\${i}" stroke="var(--on)" stroke-width="\${WN}"/>\`).join('')}</g>\r
        <path transform="translate(-168 9)" d="\${FLAME}" fill="var(--on)" fill-rule="evenodd" \${EDGE}/>\`,\r
      update(p, c, v) {\r
        const fa = NF + (NT - NF) * clamp(c.nos, 0, 1);\r
        PIECES.forEach(([a, b], i) => attr(v, \`n\${i}\`, p[\`n\${i}\`], 'd', seg(RN, a, Math.min(b, fa))));\r
      },\r
    }),\r
    // not in the model: a short orange arc inside at the lower right, fills from the bottom up, with a small gauge\r
    boost: part({\r
      kind: 'boost', box: [95, -5, 118, 190], when: (c) => c.turbo, colors: pick('orange', 'ink'),\r
      svg: () => \`<path d="\${arc(0, 0, RB, B0 - 1.2, B1 + 1.2)}" fill="none" stroke="var(--ink)" stroke-width="\${WB + 5}"/>\r
        <path d="\${arc(0, 0, RB, B0, B1)}" fill="none" stroke="var(--orange)" stroke-opacity=".4" stroke-width="\${WB}"/>\r
        <path data-p="f" fill="none" stroke="var(--orange)" stroke-width="\${WB}"/>\r
        <g transform="translate(124 106)" fill="none"><circle r="23" stroke="var(--ink)" stroke-width="10"/><circle r="23" stroke="var(--orange)" stroke-width="5"/>\r
          <path d="M0 0L13 -12" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/><path d="M0 0L13 -12" stroke="var(--orange)" stroke-width="4.5" stroke-linecap="round"/><circle r="3.5" fill="var(--orange)" stroke="none"/></g>\`,\r
      update(p, c, v) { const b = clamp(c.boost, 0, 1); attr(v, 'f', p.f, 'd', b > 0.005 ? arc(0, 0, RB, B1 - (B1 - B0) * b, B1) : ''); },\r
    }),\r
    // time against the best lap, left above the gauge: blue when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [-454, -338, 216, 80], minText: 28, colors: { ...pick('ink', 'label'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,\r
      svg: () => \`<text x="-450" y="-314" font-size="28" fill="var(--label)" \${EDGE} \${FONT}>BEST LAP</text>\r
        <text data-p="d" transform="translate(-450 -268) scale(.8 1)" font-style="italic" font-size="52" fill="var(--fast)" \${EDGE} \${FONT}>-0.00</text>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);\r
        text(v, 'd', p.d, \`\${slow ? '+' : '-'}\${t}\`);\r
        attr(v, 'dc', p.d, 'fill', slow ? 'var(--slow)' : 'var(--fast)');\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'Payback (2017)', order: 30, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#b8bfff', dark: '#05060f', line: '#c9ceff', light: '#a9b4ff', text: '#eef0ff', accent: '#ff7ad9', warn: '#e0305a', glow: '#ffb36b', nitro: '#62d0ff' },\r
      ice: { base: '#d8f3ff', dark: '#04090d', line: '#ffffff', light: '#bfeaff', text: '#ffffff', accent: '#4fc6ff', warn: '#e0405c', glow: '#9fe6ff', nitro: '#7fe9ff' },\r
      rose: { base: '#ffd6e8', dark: '#0d0509', line: '#ffc4dc', light: '#ff9ccb', text: '#ffe6f0', accent: '#ff8fb8', warn: '#e0203f', glow: '#ffc46b', nitro: '#ff5c9c' },\r
      sunset: { base: '#ffe3c4', dark: '#0d0604', line: '#ffd2a8', light: '#ffb066', text: '#fff0dc', accent: '#ff6a3a', warn: '#e02424', glow: '#ffd23f', nitro: '#ff9a4a' },\r
      toxic: { base: '#d6ffc4', dark: '#040803', line: '#c8ff9a', light: '#9bf06a', text: '#f0ffe0', accent: '#f4ff5e', warn: '#e01f7f', glow: '#a8ff3a', nitro: '#2fdc6a' },\r
      mono: { base: '#dcdcdc', dark: '#050505', line: '#ffffff', light: '#bdbdbd', text: '#ffffff', accent: '#bdbdbd', warn: '#e83030', glow: '#9a9a9a', nitro: '#f2f2f2' },\r
      candy: { base: '#ff9df2', dark: '#14002a', line: '#00f0ff', light: '#fff200', text: '#ffffff', accent: '#ff2bd6', warn: '#ff3d00', glow: '#39ff14', nitro: '#00f0ff' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.readout', children: ['shiftlamp', 'unit', 'gear', 'speed'] },\r
      { folder: 'folder.scale', children: ['scale', 'rpmbar'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};