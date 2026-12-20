var e=`// Carbon (2006) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Carbon (2006): offenes Layout mit Spitzbalken für Nitro und Ladedruck, großer Segmentzahl, grünem Drehzahlbogen.\r
// EN: A redraw of the NFS Carbon (2006) gauge: an open layout with pointed nitrous and boost bars, big segment digits, a curved green rev bar.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, attr, text, seg7, setSeg7 } = R.h;\r
  // drawn in the pixels of the model (bars and readout at the left, rev bar at the right), K = size on the 1920 x 1080 picture\r
  const ID = 'carbon06', K = 1.25, O = [890, 543.5];\r
  const palette = { base: '#808285', dark: '#050000', line: '#9aa0a5', light: '#fcfcfa', text: '#59b5c0', accent: '#81a285', warn: '#9a3326', glow: '#c9f4f8', nitro: '#77cbd3' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const C = { ink: ['dark'], off: ['base'], line: ['line'], digits: ['light'], text: ['text'], green: ['accent'], red: ['warn'], lamp: ['glow'], bar: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  // rev bar: a circle round (612, 253), radius 141; 0 at 80 degrees (bottom), the end of the dial at -6 (top)\r
  const CX = 612, CY = 253, RB = 141, A0 = 80, A1 = -6;\r
  const ang = (f) => A0 + (A1 - A0) * f;\r
  const half = (a) => 8.5 - 3 * ((A0 - a) / (A0 - A1)); // the bar gets narrower towards the top\r
  const P = (r, a) => pt(CX, CY, r, a).map(f1).join(' ');\r
  // the bar from share f0 to f1 of the dial; the full bar ends in a point\r
  const band = (f0, f1) => {\r
    const a0 = ang(f0), a1 = ang(f1), n = Math.max(2, Math.ceil((a0 - a1) / 3));\r
    let o = '', i = '';\r
    for (let j = 0; j <= n; j++) { const a = a0 + ((a1 - a0) * j) / n; o += \`\${j ? 'L' : 'M'}\${P(RB + half(a), a)}\`; i = \`L\${P(RB - half(a), a)}\${i}\`; }\r
    return \`\${o}\${f1 >= 1 ? \`L\${P(RB, a1 - 4.8)}\` : ''}\${i}Z\`;\r
  };\r
  // a bar with the point at the left, from x to 665; lit from the right end\r
  const barPoly = (y, xl) => {\r
    const m = y + 11.5, t = Math.max(xl, 488);\r
    return xl < 488 ? \`M665 \${y}H488L\${f1(xl)} \${f1(m - (xl - 475) * (11.5 / 13))}V\${f1(m + (xl - 475) * (11.5 / 13))}L488 \${y + 23}H665Z\` : \`M665 \${y}H\${f1(t)}V\${y + 23}H665Z\`;\r
  };\r
  const barSvg = (y, key) => \`<path d="M475 \${y + 11.5}L488 \${y}H665V\${y + 23}H488Z" fill="var(--ink)" fill-opacity=".6" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/>\r
    <path d="M475 \${y + 11.5}L488 \${y}H665V\${y + 23}H488Z" fill="var(--bar)" opacity=".26"/><path data-p="\${key}" fill="var(--bar)"/>\r
    <path d="M475 \${y + 11.5}L488 \${y}H665V\${y + 23}H488Z" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/>\`;\r
  const BOTTLE = '<path d="M-5 -28H5V-22H3.5V-19C10 -16 14 -11 14 -4V24Q14 29 9 29H-9Q-14 29 -14 24V-4C-14 -11 -10 -16 -3.5 -19V-22H-5Z" fill="var(--bar)" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/><path d="M2.5 -10L-6 5H-1L-3 18L6 1H1Z" fill="var(--ink)"/>';\r
  // the round boost gauge in place of the watch: ring, dark face, needle\r
  const BOOSTICON = '<circle r="18" fill="var(--bar)" stroke="var(--ink)" stroke-width="2.4"/><circle r="12" fill="var(--ink)"/><path d="M0 0L6.5 -7.5" stroke="var(--bar)" stroke-width="3" stroke-linecap="round"/><circle r="3" fill="var(--bar)"/>';\r
  const COG = (() => {\r
    let s = '';\r
    for (let i = 0; i < 8; i++) s += \`<rect x="-3.2" y="-15.5" width="6.4" height="8" transform="rotate(\${i * 45})"/>\`;\r
    return \`<g transform="translate(483 342)"><g fill="var(--text)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round">\${s}</g><circle r="11" fill="var(--text)" stroke="var(--ink)" stroke-width="2"/><circle r="11" fill="var(--text)"/><circle r="4.6" fill="var(--ink)"/></g>\`;\r
  })();\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, skew: v ? 0 : -20, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--line)', fill: 'var(--digits)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'digits'), ...R.h.ZONE_COLORS }, svg: bar.svg, update: (p, c, vw) => { bar.update(p, c, vw); } };\r
  };\r
  const parts = {\r
    // the numbers 2, 4, ... beside the bar, rebuilt only when the end of the dial changes\r
    scale: part({\r
      kind: 'rpm', box: [676, 220, 130, 206], minText: 20, colors: pick('text', 'ink'),\r
      svg: () => '<g data-p="scale"></g>',\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const fs = c.dialMax > 12000 ? 20 : c.dialMax > 9500 ? 22 : 24;\r
        let s = '';\r
        for (let rpm = 2000; rpm <= c.dialMax; rpm += 2000) {\r
          const a = ang(rpm / Math.max(1000, c.dialMax)), [dx, dy] = pt(CX, CY, 154, a), [x, y] = pt(CX, CY, 172, a);\r
          s += \`<circle cx="\${f1(dx)}" cy="\${f1(dy)}" r="2.6" fill="var(--text)" stroke="var(--ink)" stroke-width="1.4" paint-order="stroke"/><text x="\${f1(x)}" y="\${f1(y + fs * 0.36)}" text-anchor="middle" font-size="\${fs}" fill="var(--text)" stroke="var(--ink)" stroke-width="3" paint-order="stroke" \${FONT}>\${rpm / 1000}</text>\`;\r
        }\r
        p.scale.innerHTML = s;\r
      },\r
    }),\r
    // the curved bar: faint green and red as the track, lit from the bottom; red from the redline on\r
    rpmbar: part({\r
      kind: 'rpm', box: [626, 220, 144, 188], colors: pick('ink', 'green', 'red'),\r
      svg: () => \`<path d="\${band(0, 1)}" fill="var(--ink)" fill-opacity=".6" stroke="var(--ink)" stroke-width="4.4" stroke-linejoin="round"/>\r
        <path data-p="tg" fill="var(--green)" opacity=".3"/><path data-p="tr" fill="var(--red)" opacity=".38"/><path data-p="lg" fill="var(--green)"/><path data-p="lr" fill="var(--red)"/>\r
        <path d="\${band(0, 1)}" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/>\`,\r
      update(p, c, v) {\r
        const max = Math.max(1000, c.dialMax), rf = clamp(c.redline / max, 0, 1), f = clamp(c.rpm / max, 0, 1);\r
        const key = \`\${rf}\`;\r
        if (v.cache.rbKey !== key) {\r
          v.cache.rbKey = key;\r
          attr(v, 'tg', p.tg, 'd', rf > 0 ? band(0, rf) : ''); attr(v, 'tr', p.tr, 'd', rf < 1 ? band(rf, 1) : '');\r
        }\r
        const q = Math.round(f * 400) / 400;\r
        attr(v, 'lg', p.lg, 'd', q > 0 ? band(0, Math.min(q, rf)) : '');\r
        attr(v, 'lr', p.lr, 'd', q > rf ? band(rf, q) : '');\r
      },\r
    }),\r
    // three chevrons above the bar: faint, steadily lit at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [736, 182, 32, 42], colors: pick('lamp', 'off', 'ink'),\r
      svg: () => '<g data-p="l" fill="none" stroke-linecap="butt" stroke-linejoin="miter" opacity=".7" stroke="var(--off)" style="--c:var(--off)">' + [192, 203, 214].map((y) => \`<path d="M740 \${y + 5}L752 \${y - 5}L764 \${y + 5}" stroke-width="5.6"/>\`).join('') + '</g>',\r
      update(p, c, v) {\r
        attr(v, 'ls', p.l, 'stroke', c.shift ? 'var(--lamp)' : 'var(--off)'); attr(v, 'lo', p.l, 'opacity', c.shift ? '1' : '0.7');\r
      },\r
    }),\r
    nitrous: part({\r
      kind: 'nitrous', box: [472, 178, 246, 63], when: (c) => c.hasNos, colors: pick('bar', 'ink'),\r
      svg: () => \`\${barSvg(204, 'f')}<g transform="translate(694 209)">\${BOTTLE}</g>\`,\r
      update(p, c, v) { const n = clamp(c.nos, 0, 1); attr(v, 'f', p.f, 'd', n > 0 ? barPoly(204, 665 - n * 190) : ''); },\r
    }),\r
    boost: part({\r
      kind: 'boost', box: [472, 250, 246, 42], when: (c) => c.turbo, colors: pick('bar', 'ink'),\r
      svg: () => \`\${barSvg(258, 'f')}<g transform="translate(694 271)">\${BOOSTICON}</g>\`,\r
      update(p, c, v) { const n = clamp(c.boost, 0, 1); attr(v, 'f', p.f, 'd', n > 0 ? barPoly(258, 665 - n * 190) : ''); },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [434, 322, 68, 40], minText: 38, colors: pick('text', 'ink'),\r
      svg: () => \`<text data-p="g" x="455" y="357" text-anchor="middle" font-size="38" fill="var(--text)" stroke="var(--ink)" stroke-width="3" paint-order="stroke" \${FONT}>N</text>\${COG}\`,\r
      update(p, c, v) { text(v, 'g', p.g, c.gearText); },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [506, 312, 140, 64], colors: pick('digits', 'ink'),\r
      svg: () => \`<g fill="var(--digits)" stroke="var(--ink)" stroke-width="1.2" stroke-linejoin="round">\${seg7('s', 3, 511, 317, 37, 54, 9, 0.05)}</g>\`,\r
      update(p, c, v) { setSeg7(v, 's', 3, String(Math.round(clamp(c.speed, 0, 999)))); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [540, 376, 82, 28], minText: 23, colors: pick('digits', 'ink'),\r
      svg: () => \`<text data-p="t" x="581" y="397" text-anchor="middle" font-size="23" fill="var(--digits)" stroke="var(--ink)" stroke-width="2.4" paint-order="stroke" font-family="Arial, Helvetica, sans-serif">MPH</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    // time against the best lap, in a bar field with the pointed end: cyan when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [432, 92, 152, 72], minText: 13, colors: { ...pick('ink', 'digits', 'text'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,\r
      svg: () => \`<text x="508" y="107" text-anchor="middle" font-size="13" letter-spacing="1" fill="var(--text)" stroke="var(--ink)" stroke-width="3" paint-order="stroke" \${FONT}>BEST LAP</text>\r
        <path data-p="b" d="M436 138L452 114H580V162H452Z" fill="var(--fast)" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/>\r
        <g data-p="d" fill="var(--ink)">\${seg7('x', 1, 460, 122, 20, 32, 0, 0.05)}\${seg7('y', 1, 486, 122, 20, 32, 0, 0.05)}<rect x="511" y="150" width="5" height="5"/>\${seg7('z', 2, 521, 122, 20, 32, 6, 0.05)}<path data-p="plus" d="M470 130V144" stroke="currentColor" stroke-width="4"/></g>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2), col = slow ? 'var(--digits)' : 'var(--ink)';\r
        setSeg7(v, 'x', 1, '-'); setSeg7(v, 'y', 1, t[0]); setSeg7(v, 'z', 2, t.slice(2));\r
        attr(v, 'b', p.b, 'fill', slow ? 'var(--slow)' : 'var(--fast)'); attr(v, 'd', p.d, 'fill', col);\r
        attr(v, 'pc', p.plus, 'stroke', col); attr(v, 'plus', p.plus, 'opacity', slow ? '1' : '0');\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'Carbon (2006)', order: 20, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#5a5f8a', dark: '#05060f', line: '#8f96d6', light: '#eef0ff', text: '#a9b4ff', accent: '#7f8cff', warn: '#c4264e', glow: '#d8ccff', nitro: '#62d0ff' },\r
      ice: { base: '#6a8494', dark: '#04090d', line: '#9ad4ea', light: '#ffffff', text: '#8fe2ff', accent: '#bfeeff', warn: '#d23a56', glow: '#ffffff', nitro: '#4fc6ff' },\r
      rose: { base: '#83667a', dark: '#0d0509', line: '#d99bb8', light: '#fff0f6', text: '#ff9ccb', accent: '#ff7fb2', warn: '#c9203f', glow: '#ffe0ee', nitro: '#ffc46b' },\r
      sunset: { base: '#80685a', dark: '#0d0604', line: '#d4966a', light: '#fff2e0', text: '#ffb066', accent: '#ffa45c', warn: '#c21f1f', glow: '#ffe08a', nitro: '#ff7a3a' },\r
      toxic: { base: '#667a60', dark: '#040803', line: '#8ab876', light: '#f3ffe0', text: '#9dff7a', accent: '#58e03a', warn: '#d11f7a', glow: '#f2ff5e', nitro: '#d6ff5a' },\r
      mono: { base: '#6a6a6a', dark: '#050505', line: '#9a9a9a', light: '#ffffff', text: '#dcdcdc', accent: '#bdbdbd', warn: '#d22a2a', glow: '#ffffff', nitro: '#e6e6e6' },\r
      candy: { base: '#7a3ac0', dark: '#14002a', line: '#ff5fd2', light: '#fff200', text: '#00f0ff', accent: '#39ff14', warn: '#ff3d00', glow: '#ffffff', nitro: '#ff2bd6' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.scale', children: ['shiftlamp', 'scale', 'rpmbar'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};