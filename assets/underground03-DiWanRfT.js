var e=`// Underground (2003) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Underground (2003): blaue Skala, grüner Nitro-Fächer, orange Ganganzeige, Turbo-Uhr.\r
// EN: A redraw of the NFS Underground (2003) gauge: blue scale, green nitrous fan, orange gear digit, turbo dial.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text, seg7, setSeg7 } = R.h;\r
  // drawn in the pixels of the model around the middle of the rev counter (0,0), K = size on the 1920 x 1080 picture\r
  const ID = 'underground03', K = 0.55, O = [1744, 925];\r
  const palette = { base: '#6a6a68', dark: '#0b0d10', line: '#78a3ba', light: '#b4cbd6', text: '#1fb0e0', accent: '#f08a45', warn: '#b01f29', glow: '#8fb0e6', nitro: '#5ebd42' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-style="italic"';\r
  const C = { ink: ['dark'], panel: ['base'], line: ['line'], needle: ['light'], text: ['text'], orange: ['accent'], red: ['warn'], label: ['glow'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  const A0 = 135, SWEEP = 181, angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
  const N0 = 118, N1 = 332, T = [-384, 90], B0 = 113, B1 = 311;\r
  const tick = (cx, cy, r1, r2, a, w) => { const [x, y] = pt(cx, cy, r1, a), [u, v] = pt(cx, cy, r2, a); return \`<path d="M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(v)}" stroke="var(--line)" stroke-width="\${w}"/>\`; };\r
  const P = (r, a, cx = 0, cy = 0) => pt(cx, cy, r, a).map(f1).join(' ');\r
  // a field of the housing: dark glass with the grey of the model on it\r
  const glass = (d) => \`<path d="\${d}" fill="var(--ink)" fill-opacity=".7"/><path d="\${d}" fill="var(--panel)" fill-opacity=".34"/>\`;\r
  const hub = (cx, cy, r1, w1, r2, w2) => \`<circle cx="\${cx}" cy="\${cy}" r="\${r1}" fill="none" stroke="var(--text)" stroke-width="\${w1}"/><circle cx="\${cx}" cy="\${cy}" r="\${r2}" fill="none" stroke="var(--line)" stroke-width="\${w2}"/>\`;\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, skew: v ? 0 : -20, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--needle)', fill: 'var(--orange)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'needle', 'orange'), ...R.h.ZONE_COLORS }, svg: bar.svg, update: (p, c, vw) => { bar.update(p, c, vw); } };\r
  };\r
  const parts = {\r
    dial: part({ kind: 'deco', box: [-263, -263, 480, 480], colors: pick('ink'), svg: () => { const d = arc(0, 0, 251, 135, 316); return \`<path d="\${d}l28 28L\${f1(pt(0, 0, 251, 135)[0] + 28)} \${f1(pt(0, 0, 251, 135)[1] + 28)}Z" fill="var(--ink)" fill-opacity=".55"/>\`; } }),\r
    // number field: gear above the gap, speed below, cut along the diagonal of the rev counter\r
    panel: part({\r
      kind: 'deco', box: [-156, -150, 425, 380], colors: pick('ink', 'panel'),\r
      svg: () => glass('M221 -147L267 -98V58H16Z') + glass('M8 66H267V182L227 228H-154Z'),\r
    }),\r
    scale: part({\r
      kind: 'rpm', box: [-263, -263, 452, 452], minText: 40, colors: pick('ink', 'panel', 'red', 'line', 'text'),\r
      svg: () => \`<path d="\${arc(0, 0, 238, A0, A0 + SWEEP)}" fill="none" stroke="var(--panel)" stroke-width="26" opacity=".7"/><path data-p="red" fill="none" stroke="var(--red)" stroke-width="26"/>\r
        <path d="\${arc(0, 0, 256, A0 - 1, A0 + SWEEP + 1)}" fill="none" stroke="var(--line)" stroke-width="10"/><g data-p="scale"></g>\`,\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const from = angle(c, c.redline);\r
        attr(v, 'red', p.red, 'd', from < A0 + SWEEP ? arc(0, 0, 238, from, A0 + SWEEP) : '');\r
        let s = '';\r
        for (let rpm = 0; rpm <= c.dialMax; rpm += 500) {\r
          const a = angle(c, rpm), major = rpm % 1000 === 0;\r
          s += tick(0, 0, major ? 225 : 242, 256, a, 4);\r
          if (major) { const [x, y] = pt(0, 0, 194, a), fs = c.dialMax > 10000 ? 36 : 44; s += \`<text x="\${f1(x)}" y="\${f1(y + fs * 0.36)}" text-anchor="middle" font-size="\${fs}" fill="var(--text)" \${FONT}>\${rpm / 1000}</text>\`; }\r
        }\r
        p.scale.innerHTML = s;\r
      },\r
    }),\r
    needle: part({\r
      kind: 'rpm', box: [-246, -246, 492, 492], colors: pick('needle', 'ink', 'line', 'text'),\r
      svg: () => \`<path data-p="n" d="M42 -8L240 -3.5V3.5L42 8Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="2"/>\${hub(0, 0, 21.5, 7, 37, 7)}\`,\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },\r
    }),\r
    // the middle of the hub, steadily lit at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [-18, -18, 36, 36], colors: pick('red'), svg: () => '<circle data-p="l" r="15" fill="var(--red)" opacity=".16"/>',\r
      update(p, c, v) { attr(v, 'l', p.l, 'opacity', c.shift ? '1' : '0.16'); },\r
    }),\r
    // fan around the hub, filling clockwise; the gaps mark six equal shares\r
    nitrous: part({\r
      kind: 'nitrous', box: [-136, -136, 262, 264], minText: 36, when: (c) => c.hasNos, colors: { ...pick('on', 'ink'), shine: [null, '#ffffff'] },\r
      svg: () => \`<g clip-path="url(#\${ID}-fan)"><g opacity=".24"><path d="\${arc(0, 0, 92, N0, N1)}" fill="none" stroke="var(--on)" stroke-width="52" opacity=".6"/><path d="\${arc(0, 0, 126, N0, N1)}" fill="none" stroke="var(--on)" stroke-width="16"/></g>\r
        <path data-p="in" fill="none" stroke="var(--on)" stroke-width="52" opacity=".62"/><path data-p="out" fill="none" stroke="var(--on)" stroke-width="16"/>\r
        \${[1, 2, 3, 4, 5].map((i) => { const a = N0 + ((N1 - N0) * i) / 6; return \`<path d="M\${P(66, a)}L\${P(134, a)}" stroke="var(--ink)" stroke-width="3" opacity=".7"/>\`; }).join('')}</g>\r
        <path d="\${arc(0, 0, 82, 307, 362)}M\${arc(0, 0, 82, 72, 138).slice(1)}" fill="none" stroke="var(--on)" stroke-width="4.5"/>\r
        <text transform="translate(66 52) rotate(-45)" text-anchor="middle" font-size="38" fill="var(--shine)" font-family="Arial, Helvetica, sans-serif">N2O</text>\`,\r
      update(p, c, v) {\r
        const n = clamp(c.nos, 0, 1), a = N0 + (N1 - N0) * n;\r
        attr(v, 'in', p.in, 'd', n > 0 ? arc(0, 0, 92, N0, a) : ''); attr(v, 'out', p.out, 'd', n > 0 ? arc(0, 0, 126, N0, a) : '');\r
      },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [158, -84, 98, 128], colors: pick('orange', 'ink'),\r
      svg: () => \`<g fill="var(--orange)" stroke="var(--ink)" stroke-width="2">\${seg7('g', 1, 166, -78, 64, 116, 0, 0.12)}</g>\`,\r
      update(p, c, v) { setSeg7(v, 'g', 1, c.gearText); },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [-46, 134, 178, 82], colors: pick('text'),\r
      svg: () => \`<g fill="var(--text)">\${seg7('s', 3, -40, 139, 44, 72, 13, 0.08)}</g>\`,\r
      update(p, c, v) { setSeg7(v, 's', 3, String(Math.round(clamp(c.speed, 0, 999)))); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [120, 86, 130, 50], minText: 44, colors: pick('label'),\r
      svg: () => \`<text data-p="t" x="240" y="126" text-anchor="end" font-size="44" fill="var(--label)" \${FONT}>KM/H</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    boost: part({\r
      kind: 'boost', box: [-530, -58, 376, 290], minText: 36, when: (c) => c.turbo, colors: pick('ink', 'panel', 'line', 'red', 'needle', 'text', 'label'),\r
      svg: () => {\r
        const [x, y] = T, rim = arc(x, y, 135, B0, B1);\r
        let s = \`<path d="\${rim}L\${x} \${y}Z" fill="var(--ink)" fill-opacity=".5"/><path d="\${arc(x, y, 120, B0, B1)}" fill="none" stroke="var(--panel)" stroke-width="30" opacity=".7"/>\`;\r
        s += \`<path d="\${arc(x, y, 120, B0, 139.5)}M\${arc(x, y, 120, 283, B1).slice(1)}" fill="none" stroke="var(--red)" stroke-width="30"/><path d="\${arc(x, y, 139, B0 - 1, B1 + 1)}" fill="none" stroke="var(--line)" stroke-width="8"/>\`;\r
        s += tick(x, y, 126, 144, 164, 4) + tick(x, y, 126, 144, 212, 4) + tick(x, y, 126, 144, 259, 4);\r
        s += glass('M-307 41L-284 22Q-277 96 -243 152H-356Q-306 118 -307 41Z') + glass('M-359 161H-237Q-206 202 -172 228H-397Z');\r
        s += \`<path d="M-434 136h20M-334 33h20M-324 23v20" stroke="var(--text)" stroke-width="5"/><text x="-285" y="213" text-anchor="middle" font-size="42" letter-spacing="2" fill="var(--label)" font-weight="700" \${FONT}>Turbo</text>\`;\r
        return \`\${s}<g transform="translate(\${x} \${y})"><path data-p="n" d="M22 -5L128 -2.5V2.5L22 5Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="2"/></g>\${hub(x, y, 12, 5, 20, 4)}\`;\r
      },\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(B0 + (B1 - B0) * clamp(c.boost, 0, 1))})\`); },\r
    }),\r
    // time against the best lap, in a field with the cut corner of the number field: green when faster, orange when slower\r
    delta: part({\r
      kind: 'delta', box: [-560, -236, 254, 138], minText: 28, colors: { ...pick('ink', 'panel', 'label'), fast: ['nitro', palette.nitro], slow: ['accent', palette.accent] }, when: (c) => c.delta !== null,\r
      svg: () => \`\${glass('M-518 -232H-338L-310 -200V-102H-556V-190Z')}<text x="-432" y="-199" text-anchor="middle" font-size="28" letter-spacing="1" fill="var(--label)" font-weight="700" \${FONT}>Best Lap</text>\r
        <g data-p="d" fill="var(--fast)">\${seg7('x', 1, -546, -182, 34, 66, 0, 0.08)}\${seg7('y', 1, -496, -182, 40, 66, 0, 0.08)}<rect x="-446" y="-124" width="9" height="9"/>\${seg7('z', 2, -426, -182, 40, 66, 12, 0.08)}<path data-p="plus" d="M-526 -167V-131" stroke="var(--slow)" stroke-width="7"/></g>\`,\r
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
    id: ID, name: 'Underground (2003)', order: 19, defs: \`<clipPath id="\${ID}-fan"><path d="M-200 -200H248L-200 248Z"/></clipPath>\`, palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#5a5f8a', dark: '#070814', line: '#7f86d6', light: '#d5d9ff', text: '#a9b4ff', accent: '#ff7ad9', warn: '#c4264e', glow: '#b39bff', nitro: '#4fc3ff' },\r
      ice: { base: '#6a8494', dark: '#060d12', line: '#8fd0ea', light: '#f0fbff', text: '#c6f2ff', accent: '#4fc6ff', warn: '#d23a56', glow: '#e2f7ff', nitro: '#7fe9ff' },\r
      rose: { base: '#83667a', dark: '#120710', line: '#d98bb2', light: '#ffe3f0', text: '#ff9ccb', accent: '#ffc46b', warn: '#c9203f', glow: '#ffc0dc', nitro: '#ff5c9c' },\r
      sunset: { base: '#80685a', dark: '#120806', line: '#d08a5a', light: '#ffe9d2', text: '#ffb066', accent: '#ff5f3a', warn: '#c21f1f', glow: '#ffd08a', nitro: '#ffd23f' },\r
      toxic: { base: '#667a60', dark: '#060b05', line: '#76b060', light: '#eaffd8', text: '#8dff6a', accent: '#f4ff5e', warn: '#d11f7a', glow: '#c8ff9a', nitro: '#2fdc6a' },\r
      mono: { base: '#6a6a6a', dark: '#080808', line: '#9a9a9a', light: '#f2f2f2', text: '#e6e6e6', accent: '#ffffff', warn: '#d22a2a', glow: '#c9c9c9', nitro: '#bdbdbd' },\r
      candy: { base: '#7a3ac0', dark: '#14002a', line: '#ff5fd2', light: '#ffffff', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#00f0ff', nitro: '#ff2bd6' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.scale', children: ['shiftlamp', 'needle', 'scale'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
      { folder: 'folder.housing', children: ['panel', 'dial'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};