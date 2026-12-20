var e=`// Most Wanted (2005) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Most Wanted (2005): orange Flüssigkristallfelder, grüner Nitro-Bogen, Ladedruck unten.\r
// EN: A redraw of the NFS Most Wanted (2005) gauge: orange LCD fields, a green nitrous arc, boost at the bottom.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text, seg7, setSeg7 } = R.h;\r
  const ID = 'mostwanted05', O = [1740, 900]; // the middle of the dial on the 1920 x 1080 picture; parts are drawn around 0,0\r
  const palette = { base: '#5e5c4f', dark: '#050505', line: '#ffffff', light: '#76746a', text: '#ffffff', accent: '#f9bc74', warn: '#b01f29', glow: '#ef8621', nitro: '#c4da47' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const C = { ink: ['dark'], band: ['base'], line: ['line'], hub: ['light'], text: ['text'], lcd: ['accent'], red: ['warn'], needle: ['glow'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: 1, at: [O[0] + p.box[0], O[1] + p.box[1]], ...p });\r
  // rev scale: 0 at 155 degrees, the end of the dial at 383\r
  const A0 = 155, SWEEP = 228, angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
  // nitrous: from the bottle (135 degrees) round the right side up to -34; boost: from - (131) to + (49)\r
  const N0 = 135, NSWEEP = 169, B0 = 131, BSWEEP = 82;\r
  const tick = (r1, r2, a, w, col) => { const [x, y] = pt(0, 0, r1, a), [u, v] = pt(0, 0, r2, a); return \`<path d="M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(v)}" stroke="\${col}" stroke-width="\${w}"/>\`; };\r
  const BOTTLE = '<path d="M-4 -27h8v6h-2v4c6 3 9 7 9 13v25q0 5 -5 5h-12q-5 0 -5 -5v-25c0 -6 3 -10 9 -13v-4h-2z" fill="var(--on)" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/><path d="M3 -8L-6 7H-1L-3 18L6 2H1Z" fill="var(--ink)"/>';\r
  const lcd = (x, y, w, h) => \`<rect x="\${x}" y="\${y}" width="\${w}" height="\${h}" rx="5" fill="var(--lcd)"/>\`;\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 4, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--line)', fill: 'var(--lcd)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'lcd'), ...R.h.ZONE_COLORS }, svg: bar.svg, update: (p, c, vw) => { bar.update(p, c, vw); } };\r
  };\r
  const parts = {\r
    dial: part({ kind: 'deco', box: [-136, -136, 272, 272], colors: pick('ink'), svg: () => '<circle r="135" fill="var(--ink)" fill-opacity=".5"/>' }),\r
    // the Speedbreaker arc of the original: NFSU2 has no such thing, so it stays a full frame\r
    rim: part({ kind: 'deco', box: [-151, -151, 302, 302], colors: pick('lcd'), svg: () => \`<path d="\${arc(0, 0, 144.5, 146, 315)}" fill="none" stroke="var(--lcd)" stroke-width="10.5"/>\` }),\r
    scale: part({\r
      kind: 'rpm', box: [-137, -137, 274, 206], minText: 16, colors: pick('band', 'red', 'line', 'text'),\r
      svg: () => \`<path d="\${arc(0, 0, 127.5, A0, A0 + SWEEP)}" fill="none" stroke="var(--band)" stroke-width="9"/><path data-p="red" fill="none" stroke="var(--red)" stroke-width="9"/>\r
        <path d="\${arc(0, 0, 133.5, A0 - 1, A0 + SWEEP + 1)}" fill="none" stroke="var(--line)" stroke-width="4"/><g data-p="scale"></g>\`,\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const from = angle(c, c.redline);\r
        attr(v, 'red', p.red, 'd', from < A0 + SWEEP ? arc(0, 0, 127.5, from, A0 + SWEEP) : '');\r
        let s = '';\r
        for (let rpm = 0; rpm <= c.dialMax; rpm += 500) {\r
          const a = angle(c, rpm), major = rpm % 1000 === 0;\r
          s += tick(major ? 116 : 121, 135, a, major ? 4.4 : 3.4, 'var(--line)');\r
          if (major) { const [x, y] = pt(0, 0, 99, a), fs = c.dialMax > 9000 ? 17 : 21; s += \`<text x="\${f1(x)}" y="\${f1(y + fs * 0.36)}" text-anchor="middle" font-size="\${fs}" fill="var(--text)" \${FONT}>\${rpm / 1000}</text>\`; }\r
        }\r
        p.scale.innerHTML = s;\r
      },\r
    }),\r
    needle: part({\r
      kind: 'rpm', box: [-130, -130, 260, 260], colors: pick('needle', 'hub'),\r
      svg: () => '<circle r="13" fill="var(--hub)"/><path data-p="n" d="M-15 -4.2L127 -1.5V1.5L-15 4.2Z" fill="var(--needle)"/>',\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [-25, -63, 50, 36], colors: pick('lcd', 'ink'),\r
      svg: () => \`\${lcd(-24, -62, 48, 34)}<g fill="var(--ink)">\${seg7('g', 1, 3, -57, 14, 24, 0, 0.06)}</g>\`,\r
      update(p, c, v) { setSeg7(v, 'g', 1, c.gearText); },\r
    }),\r
    // the arrow beside the gear: steadily dark at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [-21, -54, 19, 18], colors: pick('ink'), svg: () => '<path data-p="l" d="M-11.5 -52L-4 -38H-19Z" fill="var(--ink)" opacity=".14"/>',\r
      update(p, c, v) { attr(v, 'l', p.l, 'opacity', c.shift ? '1' : '0.14'); },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [-56, 26, 112, 56], colors: pick('lcd', 'ink'),\r
      svg: () => \`\${lcd(-55, 27, 110, 54)}<g fill="var(--ink)">\${seg7('s', 3, -44, 35, 24, 38, 7, 0.06)}</g>\`,\r
      update(p, c, v) { setSeg7(v, 's', 3, String(Math.round(clamp(c.speed, 0, 999)))); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [-34, 85, 68, 21], minText: 17, colors: pick('text'),\r
      svg: () => \`<text data-p="t" y="102" text-anchor="middle" font-size="17" fill="var(--text)" \${FONT}>KM/H</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    boost: part({\r
      kind: 'boost', box: [-100, 66, 200, 72], when: (c) => c.turbo, colors: pick('line', 'text', 'needle'),\r
      svg: () => \`<path d="\${arc(0, 0, 133.5, B0 - BSWEEP - 0.9, B0 + 0.9)}" fill="none" stroke="var(--line)" stroke-width="4"/>\${[0, 1, 2, 3, 4].map((i) => tick(i % 4 ? 122 : 116, 135, B0 - (BSWEEP * i) / 4, 4, 'var(--line)')).join('')}\r
        <path d="M-81.5 74h11M70.5 74h11M76 68.5v11" stroke="var(--text)" stroke-width="3.2"/><path data-p="n" d="M108 -1L136 -3.6V3.6L108 1Z" fill="var(--needle)"/>\`,\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(B0 - BSWEEP * clamp(c.boost, 0, 1))})\`); },\r
    }),\r
    nitrous: part({\r
      kind: 'nitrous', box: [-148, -92, 299, 255], when: (c) => c.hasNos, colors: pick('on', 'ink'),\r
      svg: () => \`<path d="\${arc(0, 0, 144.5, N0 - NSWEEP, N0)}" fill="none" stroke="var(--on)" stroke-width="10.5" opacity=".28"/><path data-p="fill" fill="none" stroke="var(--on)" stroke-width="10.5"/>\r
        <path d="M-108 108L-121 110L-110 121Z" fill="var(--on)"/><g transform="translate(-134 132)">\${BOTTLE}</g>\`,\r
      update(p, c, v) { const n = clamp(c.nos, 0, 1); attr(v, 'fill', p.fill, 'd', n > 0 ? arc(0, 0, 144.5, N0 - NSWEEP * n, N0) : ''); },\r
    }),\r
    // time against the best lap, in an LCD field like the speed: green when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [-312, -112, 134, 72], minText: 13, colors: { ...pick('ink', 'text'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,\r
      svg: () => \`<text x="-245" y="-98" text-anchor="middle" font-size="13" letter-spacing="1" fill="var(--text)" stroke="var(--ink)" stroke-width="2.5" paint-order="stroke" \${FONT}>BEST LAP</text>\r
        <rect data-p="b" x="-310" y="-90" width="130" height="48" rx="5" fill="var(--fast)"/>\r
        <g data-p="d" fill="var(--ink)">\${seg7('x', 1, -301, -82, 17, 32, 0, 0.06)}\${seg7('y', 1, -275, -82, 20, 32, 0, 0.06)}<rect x="-249" y="-54" width="4.5" height="4.5"/>\${seg7('z', 2, -240, -82, 20, 32, 6, 0.06)}<path data-p="plus" d="M-292 -75V-57" stroke="currentColor" stroke-width="3.5"/></g>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2), col = slow ? 'var(--text)' : 'var(--ink)';\r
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
    id: ID, name: 'Most Wanted (2005)', order: 18, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#3a3f6b', dark: '#05060f', light: '#6b70a0', accent: '#a9b4ff', warn: '#d12f55', glow: '#7a6bff', nitro: '#62d0ff' },\r
      ice: { base: '#4a6474', dark: '#04090d', light: '#7f9dad', accent: '#b8ecff', warn: '#d8405a', glow: '#3fb8f0', nitro: '#e6fbff' },\r
      rose: { base: '#6a4457', dark: '#0d0509', light: '#9a6f83', accent: '#ffb3d1', warn: '#c2203c', glow: '#ff5c9c', nitro: '#ffd98f' },\r
      sunset: { base: '#6b4632', dark: '#0d0604', light: '#946a52', accent: '#ffa45c', warn: '#c21f1f', glow: '#ff5a2a', nitro: '#ffd23f' },\r
      toxic: { base: '#47593e', dark: '#040803', light: '#6f8a62', accent: '#b6ff5a', warn: '#d11f7a', glow: '#58e03a', nitro: '#f2ff5e' },\r
      mono: { base: '#4c4c4c', dark: '#050505', light: '#808080', accent: '#dcdcdc', warn: '#d22a2a', glow: '#ffffff', nitro: '#ffffff' },\r
      candy: { base: '#6a2aa8', dark: '#12001f', line: '#fff200', light: '#c45fff', text: '#fff200', accent: '#ff5fd2', warn: '#e03a00', glow: '#00f0ff', nitro: '#39ff14' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.scale', children: ['needle', 'scale'] },\r
      { folder: 'folder.readout', children: ['unit', 'shiftlamp', 'gear', 'speed'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
      { folder: 'folder.housing', children: ['rim', 'dial'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};