var e=`// Most Wanted (2012) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Most Wanted (2012): flache blaugrüne Platte mit Strichreihe, schrägen Siebensegment-Ziffern und zweiter Platte darunter.\r
// EN: A redraw of the NFS Most Wanted (2012) gauge: a flat teal plate with a row of strokes and slanted seven-segment digits, a second plate below it.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, attr, text, seg7, setSeg7 } = R.h;\r
  // drawn in the pixels of the model, K = size on the 1920 x 1080 picture; the right edge of the plates sits 22 px from the screen edge\r
  const ID = 'mostwanted12', K = 0.37, O = [1322, 730];\r
  const palette = { base: '#43686e', dark: '#1c3236', line: '#f5f9f9', light: '#dbe9ea', text: '#ffffff', accent: '#ff8a5c', warn: '#e8323e', glow: '#7fd1c8', nitro: '#d6f5f7' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif"';\r
  const C = { panel: ['base'], ink: ['dark'], bar: ['line'], label: ['light'], digits: ['text'], red: ['warn'], hot: ['glow'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  const SLANT = 0.475, PLATE_OP = 0.88;\r
  // a plate with a slanted left end: top-left x, top y, right x, height\r
  const plate = (x, y, r, h, extra = '') => \`<path d="M\${x} \${y}H\${r}V\${y + h}H\${f1(x + h * SLANT)}Z" fill="var(--panel)" fill-opacity="\${PLATE_OP}" \${extra}/>\`;\r
  // dark ghost digits behind the lit ones (the model shows the unlit segments)\r
  const ghost = (prefix, count, x, y, w, h, gap) => \`<g fill="var(--ink)">\${seg7(prefix, count, x, y, w, h, gap, 0.2).replace(/opacity="0.1"/g, 'opacity="0.5"')}</g>\`;\r
\r
  // 27 strokes of the rev row, left edge x, width and height\r
  const N = 27, SX = 389, SP = 23.3, SW = 15, SY = 602, SH = 97;\r
  // the slim rows on the lower plate: 18 strokes\r
  const M = 18, MX = 782, MP = 21, MW = 12, MH = 30;\r
  const row = (key, y) => Array.from({ length: M }, (_, i) => \`<rect data-p="\${key}\${i}" x="\${f1(MX + i * MP)}" y="\${y}" width="\${MW}" height="\${MH}"/>\`).join('');\r
  const label = (x, y, s, size = 30) => \`<text x="\${x}" y="\${y}" font-size="\${size}" fill="var(--label)" \${FONT}>\${s}</text>\`;\r
\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, skew: v ? 0 : -13, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--bar)', frameW: 3, tick: 'var(--label)', fill: 'var(--label)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'bar', 'label'), ...R.h.ZONE_COLORS }, svg: bar.svg, update: (p, c, vw) => { bar.update(p, c, vw); } };\r
  };\r
  const parts = {\r
    // the long upper plate and the narrower one below it\r
    panel: part({ kind: 'deco', box: [250, 561, 1310, 181], colors: pick('panel'), svg: () => plate(252, 563, 1558, 177) }),\r
    frame: part({ kind: 'deco', box: [558, 748, 1002, 120], colors: pick('panel'), svg: () => plate(560, 750, 1558, 116) }),\r
    // the strokes light up one after the other with the revs, red from the redline on\r
    rpmbar: part({\r
      kind: 'rpm', box: [387, 600, 628, 101], colors: pick('ink', 'bar', 'red'),\r
      svg: () => Array.from({ length: N }, (_, i) => \`<rect data-p="b\${i}" x="\${f1(SX + i * SP)}" y="\${SY}" width="\${SW}" height="\${SH}" fill="var(--ink)" opacity=".55"/>\`).join(''),\r
      update(p, c, v) {\r
        const max = Math.max(1000, c.dialMax), n = Math.round(clamp(c.rpm / max, 0, 1) * N), from = Math.round(clamp(c.redline / max, 0, 1) * N);\r
        const key = \`\${n}|\${from}\`;\r
        if (v.cache.barsKey === key) return;\r
        v.cache.barsKey = key;\r
        for (let i = 0; i < N; i++) {\r
          const lit = i < n, red = i >= from;\r
          attr(v, \`f\${i}\`, p[\`b\${i}\`], 'fill', red ? 'var(--red)' : lit ? 'var(--bar)' : 'var(--ink)');\r
          attr(v, \`o\${i}\`, p[\`b\${i}\`], 'opacity', lit ? '1' : red ? '0.45' : '0.55');\r
        }\r
      },\r
    }),\r
    // the numbers under the strokes, in thousands; rebuilt only when dial or redline change\r
    scale: part({\r
      kind: 'rpm', box: [350, 700, 700, 40], minText: 28, colors: pick('label'),\r
      svg: () => '<g data-p="s"></g>',\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const dm = Math.max(1000, c.dialMax), step = dm > 12000 ? 2000 : 1000, w = (N - 1) * SP + SW;\r
        let s = '';\r
        for (let r = 0; r <= dm; r += step) {\r
          const x = SX + (r / dm) * w;\r
          s += \`<text x="\${f1(x)}" y="731" text-anchor="middle" font-size="28" fill="var(--label)" \${FONT}>\${r / 1000}</text>\`;\r
        }\r
        p.s.innerHTML = s;\r
      },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [1087, 600, 258, 102], colors: pick('ink', 'digits'),\r
      svg: () => \`\${ghost('su', 3, 1089, 602, 68, 98, 15)}<g fill="var(--digits)">\${seg7('s', 3, 1089, 602, 68, 98, 15, 0.2)}</g>\`,\r
      update(p, c, v) { setSeg7(v, 's', 3, String(Math.round(clamp(c.speed, 0, 999)))); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [1360, 590, 150, 60], minText: 56, colors: pick('label'),\r
      svg: () => \`<text data-p="t" x="1362" y="637" font-size="56" fill="var(--label)" \${FONT}>KM/H</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    // GEAR in the place of the odometer\r
    gear: part({\r
      kind: 'gear', box: [1253, 770, 250, 76], minText: 52, colors: pick('ink', 'digits', 'label'),\r
      svg: () => \`\${ghost('gu', 1, 1255, 773, 44, 70, 0)}<g fill="var(--digits)">\${seg7('g', 1, 1255, 773, 44, 70, 0, 0.2)}</g><text x="1362" y="823" font-size="52" fill="var(--label)" \${FONT}>GEAR</text>\`,\r
      update(p, c, v) { setSeg7(v, 'g', 1, c.gearText); },\r
    }),\r
    // the field behind the gear is faintly red and lit steadily red at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [1174, 758, 374, 100], colors: pick('red'),\r
      svg: () => '<path data-p="l" d="M1222 760H1546V856H1176Z" fill="var(--red)" opacity=".18"/>',\r
      update(p, c, v) { attr(v, 'l', p.l, 'opacity', c.shift ? '1' : '0.18'); },\r
    }),\r
    nitrous: part({\r
      kind: 'nitrous', box: [638, 759, 515, 34], when: (c) => c.hasNos, colors: pick('ink', 'label', 'on'),\r
      svg: () => \`\${label(640, 784, 'N2O')}\${row('n', 761)}\`,\r
      update(p, c, v) { const n = Math.round(clamp(c.nos, 0, 1) * M), k = \`\${n}\`; if (v.cache.nK === k) return; v.cache.nK = k; for (let i = 0; i < M; i++) { attr(v, \`nf\${i}\`, p[\`n\${i}\`], 'fill', i < n ? 'var(--on)' : 'var(--ink)'); attr(v, \`no\${i}\`, p[\`n\${i}\`], 'opacity', i < n ? '1' : '0.55'); } },\r
    }),\r
    boost: part({\r
      kind: 'boost', box: [638, 823, 515, 34], when: (c) => c.turbo, colors: pick('ink', 'label', 'hot'),\r
      svg: () => \`\${label(640, 848, 'BOOST')}\${row('b', 825)}\`,\r
      update(p, c, v) { const n = Math.round(clamp(c.boost, 0, 1) * M), k = \`\${n}\`; if (v.cache.bK === k) return; v.cache.bK = k; for (let i = 0; i < M; i++) { attr(v, \`bf\${i}\`, p[\`b\${i}\`], 'fill', i < n ? 'var(--hot)' : 'var(--ink)'); attr(v, \`bo\${i}\`, p[\`b\${i}\`], 'opacity', i < n ? '1' : '0.55'); } },\r
    }),\r
    // time against the best lap: a small plate above the gauge, seven-segment digits; light when faster, orange when slower\r
    delta: part({\r
      kind: 'delta', box: [260, 438, 462, 86], minText: 28, colors: { ...pick('panel', 'ink', 'label'), fast: ['nitro', palette.nitro], slow: ['accent', palette.accent] }, when: (c) => c.delta !== null,\r
      svg: () => \`\${plate(262, 440, 720, 82)}\${label(545, 489, 'BEST LAP', 28)}\r
        \${ghost('xu', 1, 330, 457, 28, 50, 0)}\${ghost('yu', 1, 372, 457, 32, 50, 0)}\${ghost('zu', 2, 436, 457, 32, 50, 8)}\r
        <g data-p="d" fill="var(--fast)">\${seg7('x', 1, 330, 457, 28, 50, 0, 0.2)}\${seg7('y', 1, 372, 457, 32, 50, 0, 0.2)}<rect x="421" y="500" width="7" height="7"/>\${seg7('z', 2, 436, 457, 32, 50, 8, 0.2)}<path data-p="plus" d="M349 472V492" stroke="var(--slow)" stroke-width="5"/></g>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);\r
        setSeg7(v, 'x', 1, '-'); setSeg7(v, 'y', 1, t[0]); setSeg7(v, 'z', 2, t.slice(2));\r
        attr(v, 'd', p.d, 'fill', slow ? 'var(--slow)' : 'var(--fast)'); attr(v, 'plus', p.plus, 'opacity', slow ? '1' : '0');\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'Most Wanted (2012)', order: 27, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#3c3f78', dark: '#12132e', line: '#eceeff', light: '#c9ccf5', text: '#ffffff', accent: '#ff7ad9', warn: '#ff4570', glow: '#8f9bff', nitro: '#9fe7ff' },\r
      ice: { base: '#4a7088', dark: '#0f2230', line: '#ffffff', light: '#d5ecf8', text: '#ffffff', accent: '#4fc6ff', warn: '#e0405c', glow: '#a8e1ff', nitro: '#e6fbff' },\r
      rose: { base: '#7a3f5c', dark: '#2a0f1d', line: '#fff0f6', light: '#f6cfe0', text: '#ffffff', accent: '#ffc46b', warn: '#e0203f', glow: '#ff8fbf', nitro: '#ffd6e8' },\r
      sunset: { base: '#7a4a30', dark: '#2c1409', line: '#fff1de', light: '#f2d2b4', text: '#ffffff', accent: '#ffd23f', warn: '#e02424', glow: '#ffa24a', nitro: '#ffe3a0' },\r
      toxic: { base: '#3d6a3a', dark: '#10260f', line: '#efffe6', light: '#cdeebd', text: '#ffffff', accent: '#f4ff5e', warn: '#e01f7f', glow: '#6bf04a', nitro: '#c8ff7a' },\r
      mono: { base: '#555555', dark: '#1a1a1a', line: '#ffffff', light: '#cfcfcf', text: '#ffffff', accent: '#bdbdbd', warn: '#dc2a2a', glow: '#9a9a9a', nitro: '#e8e8e8' },\r
      candy: { base: '#7a2bd6', dark: '#1c0040', line: '#00f0ff', light: '#fff200', text: '#ff5fd2', accent: '#39ff14', warn: '#ff3d00', glow: '#fff200', nitro: '#39ff14' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.scale', children: ['shiftlamp', 'scale', 'rpmbar'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
      { folder: 'folder.housing', children: ['frame', 'panel'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};