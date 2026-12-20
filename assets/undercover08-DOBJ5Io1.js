var e=`// Undercover (2008) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Undercover (2008): feine Drehzahlstriche, orange Nadel, Minzfelder, Nitro- und Ladedruckbogen.\r
// EN: A redraw of the NFS Undercover (2008) gauge: fine rev strokes, orange needle, mint LCD fields, nitrous and boost arcs.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text, seg7, setSeg7 } = R.h;\r
  // drawn in the pixels of the model around the middle of the rev counter (0,0), K = size on the 1920 x 1080 picture\r
  const ID = 'undercover08', K = 0.5, O = [1722, 892];\r
  const palette = { base: '#4b615f', dark: '#0a1211', line: '#c1e3d2', light: '#bae2d7', text: '#c1e3d2', accent: '#f45132', warn: '#c4212a', glow: '#f85729', nitro: '#7ccdc6' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const C = { ink: ['dark'], lcd: ['base'], line: ['line'], rim: ['light'], text: ['text'], needle: ['glow'], red: ['warn'], orange: ['accent'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  // rev scale: 0 at 151.75 degrees, the end of the dial 238 degrees further; the inner arc runs a little beyond\r
  const A0 = 151.75, SWEEP = 238, END = A0 + SWEEP + 4.75, angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
  // left bars (centre line, radius RB): nitrous below, the frame above; the outlined boost bar on the right\r
  const RB = 321.5, N0 = 132, N1 = 177.5, T0 = 182.5, T1 = 227, B0 = 313, B1 = 406, RH = 322;\r
  const P = (r, a) => pt(0, 0, r, a).map(f1).join(' ');\r
  const bar = (a0, a1, w, extra = '') => \`<path d="\${arc(0, 0, RB, a0, a1)}" fill="none" stroke-width="\${w}" stroke-linecap="round" \${extra}/>\`;\r
  // the hook at the end of a left bar, pointing outwards\r
  const hook = (a) => \`<path d="M\${P(RB, a)}L\${P(RB + 15, a)}" fill="none" stroke-width="18" stroke-linecap="round"/>\`;\r
  // the outlined bar along the circle: outer radius ro, inner ri, both ends with a hook pointing inwards\r
  const slot = (a0, a1, ro, ri) => { const rk = ri - 13, hw = (ro - rk) / 2; return \`M\${P(ro, a0)}A\${ro} \${ro} 0 0 1 \${P(ro, a1)}A\${hw} \${hw} 0 0 1 \${P(rk, a1)}Q\${P(rk, a1 - 3)} \${P(ri, a1 - 4)}A\${ri} \${ri} 0 0 0 \${P(ri, a0 + 4)}Q\${P(rk, a0 + 3)} \${P(rk, a0)}A\${hw} \${hw} 0 0 1 \${P(ro, a0)}Z\`; };\r
  const lcd = (x, y, w, h) => \`<rect x="\${x}" y="\${y}" width="\${w}" height="\${h}" rx="8" fill="var(--lcd)"/>\`;\r
  const BOTTLE = '<path d="M-5 -43h10v7h-1v5c9 3 11 8 11 17v52q0 5 -5 5h-20q-5 0 -5 -5v-52c0 -9 2 -14 11 -17v-5h-1z" fill="var(--on)"/><path d="M3 -6L-7 14H-1L-3 30L7 8H1Z" fill="var(--ink)"/>';\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 4, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--line)', fill: 'var(--rim)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'rim'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };\r
  };\r
  const parts = {\r
    dial: part({ kind: 'deco', box: [-285, -285, 570, 570], colors: pick('ink'), svg: () => '<circle r="284" fill="var(--ink)" fill-opacity=".7"/>' }),\r
    // the Speedbreaker bar of the original: NFSU2 has no such thing, so it stays a fixed frame\r
    rim: part({\r
      kind: 'deco', box: [-348, -262, 150, 268], colors: pick('ink', 'rim'),\r
      svg: () => \`\${bar(T0, T1, 28, 'stroke="var(--ink)" stroke-opacity=".5"')}<g fill="var(--rim)" stroke="var(--rim)">\${bar(T0, T1, 22)}\${hook(T0)}\${hook(T1)}</g>\`,\r
    }),\r
    scale: part({\r
      kind: 'rpm', box: [-285, -285, 570, 570], minText: 22, colors: pick('line', 'text', 'red'),\r
      svg: () => \`<circle r="281.5" fill="none" stroke="var(--line)" stroke-width="5.5"/><path data-p="arc" fill="none" stroke="var(--line)" stroke-width="7.5"/><g data-p="scale"></g>\`,\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const dm = Math.max(1000, c.dialMax), step = dm / 250 <= 48 ? 250 : 500, red = angle(c, c.redline);\r
        attr(v, 'arc', p.arc, 'd', red - A0 > 1 ? arc(0, 0, 153.5, A0, Math.min(red, END)) : '');\r
        const t = { a: '', b: '', c: '', d: '' };\r
        let s = '';\r
        for (let rpm = 0; rpm <= dm; rpm += step) {\r
          const a = angle(c, rpm), major = rpm % 1000 === 0, hot = rpm >= c.redline - 1;\r
          const [x, y] = pt(0, 0, 200, a), [u, w] = pt(0, 0, major ? 256 : 232, a);\r
          t[hot ? (major ? 'd' : 'c') : (major ? 'b' : 'a')] += \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`;\r
          if (rpm % 2000 === 0) { const [nx, ny] = pt(0, 0, 178, a), fs = dm > 12000 ? 22 : 24; s += \`<text x="\${f1(nx)}" y="\${f1(ny + fs * 0.36)}" text-anchor="middle" font-size="\${fs}" fill="var(--text)" \${FONT}>\${rpm / 1000}</text>\`; }\r
        }\r
        p.scale.innerHTML = \`<path d="\${t.a}" stroke="var(--line)" stroke-width="8.5"/><path d="\${t.b}" stroke="var(--line)" stroke-width="9.5"/><path d="\${t.c}" stroke="var(--red)" stroke-width="8.5"/><path d="\${t.d}" stroke="var(--red)" stroke-width="9.5"/>\${s}\`;\r
      },\r
    }),\r
    // hollow needle like the model: outline with a faint fill\r
    needle: part({\r
      kind: 'rpm', box: [-226, -226, 452, 452], colors: pick('needle'),\r
      svg: () => '<path data-p="n" d="M-46 0L8 -9.5L223 0L8 9.5Z" fill="var(--needle)" fill-opacity=".25" stroke="var(--needle)" stroke-width="4.5" stroke-linejoin="round"/>',\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },\r
    }),\r
    // the red end of the inner arc: faint normally, steadily lit at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [-56, -158, 215, 249], colors: pick('red'),\r
      svg: () => '<path data-p="l" fill="none" stroke="var(--red)" stroke-width="7.5" opacity=".3"/>',\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.lampKey !== key) { v.cache.lampKey = key; attr(v, 'ld', p.l, 'd', arc(0, 0, 153.5, clamp(angle(c, c.redline), 250, END - 1), END)); }\r
        attr(v, 'lo', p.l, 'opacity', c.shift ? '1' : '0.3');\r
      },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [-31, -124, 62, 74], colors: pick('lcd', 'text'),\r
      svg: () => \`\${lcd(-30, -123, 60, 72)}<g fill="var(--text)">\${seg7('g', 1, -15, -112, 30, 50, 0, 0.06)}</g>\`,\r
      update(p, c, v) { setSeg7(v, 'g', 1, c.gearText); },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [-115, 84, 224, 98], colors: pick('lcd', 'text'),\r
      svg: () => \`\${lcd(-114, 85, 222, 96)}<g fill="var(--text)">\${seg7('s', 3, -93, 93, 50, 80, 12, 0.06)}</g>\`,\r
      update(p, c, v) { setSeg7(v, 's', 3, String(Math.round(clamp(c.speed, 0, 999)))); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [-60, 214, 120, 38], minText: 40, colors: pick('text'),\r
      svg: () => \`<text data-p="t" y="248" text-anchor="middle" font-size="40" fill="var(--text)" \${FONT}>KM/H</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    // the heroic actions bar of the original: here it is the boost, an outline that fills from the bottom up\r
    boost: part({\r
      kind: 'boost', box: [195, -262, 148, 596], when: (c) => c.turbo, colors: pick('ink', 'line', 'orange'),\r
      svg: () => \`<path d="\${slot(B0, B1, RH + 13, RH - 13)}" fill="var(--ink)" fill-opacity=".5" stroke="var(--line)" stroke-width="3.6" stroke-linejoin="round"/>\r
        <path data-p="fill" fill="none" stroke="var(--orange)" stroke-width="18" stroke-linecap="round"/>\r
        <g transform="translate(266 293)" fill="none" stroke="var(--line)" stroke-width="5" stroke-linecap="round"><circle r="30"/><path d="M0 0L16 -15"/><circle r="3" fill="var(--line)" stroke="none"/></g>\`,\r
      update(p, c, v) { const b = clamp(c.boost, 0, 1); attr(v, 'fill', p.fill, 'd', b > 0 ? arc(0, 0, RH, B1 - (B1 - B0) * b, B1) : ''); },\r
    }),\r
    nitrous: part({\r
      kind: 'nitrous', box: [-348, -4, 158, 338], when: (c) => c.hasNos, colors: pick('ink', 'on'),\r
      svg: () => \`\${bar(N0, N1, 28, 'stroke="var(--ink)" stroke-opacity=".5"')}<g fill="var(--on)" stroke="var(--on)" opacity=".28">\${bar(N0, N1, 22)}\${hook(N0)}\${hook(N1)}</g>\r
        <g data-p="fg" fill="var(--on)" stroke="var(--on)">\${hook(N0)}<path data-p="fill" fill="none" stroke-width="22" stroke-linecap="round"/><g data-p="end">\${hook(N1)}</g></g>\r
        <g transform="translate(-283 286)">\${BOTTLE}</g>\`,\r
      update(p, c, v) {\r
        const n = clamp(c.nos, 0, 1);\r
        attr(v, 'fo', p.fg, 'opacity', n > 0 ? '1' : '0'); attr(v, 'fe', p.end, 'opacity', n > 0.99 ? '1' : '0');\r
        attr(v, 'fd', p.fill, 'd', n > 0 ? arc(0, 0, RB, N0, N0 + (N1 - N0) * n) : '');\r
      },\r
    }),\r
    // time against the best lap, in an LCD field: teal when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [-642, -334, 264, 130], minText: 28, colors: { ...pick('ink', 'text'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn], shine: [null, '#ffffff'] }, when: (c) => c.delta !== null,\r
      svg: () => \`<text x="-510" y="-312" text-anchor="middle" font-size="28" letter-spacing="1" fill="var(--text)" stroke="var(--ink)" stroke-width="5" paint-order="stroke" \${FONT}>BEST LAP</text>\r
        <rect data-p="b" x="-640" y="-300" width="260" height="96" rx="10" fill="var(--fast)"/>\r
        <g data-p="d" fill="var(--ink)">\${seg7('x', 1, -618, -284, 34, 64, 0, 0.06)}\${seg7('y', 1, -568, -284, 40, 64, 0, 0.06)}<rect x="-514" y="-226" width="9" height="9"/>\${seg7('z', 2, -493, -284, 40, 64, 12, 0.06)}<path data-p="plus" d="M-601 -269V-235" stroke="currentColor" stroke-width="7"/></g>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2), col = slow ? 'var(--shine)' : 'var(--ink)';\r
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
    id: ID, name: 'Undercover (2008)', order: 22, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#3a3f6b', dark: '#05060f', line: '#b4bcff', light: '#9aa6ff', text: '#dfe3ff', accent: '#ff7ad9', warn: '#d12f55', glow: '#ff8a5a', nitro: '#62d0ff' },\r
      ice: { base: '#3f5a6b', dark: '#04090d', line: '#bfeaff', light: '#8fd8ff', text: '#eefaff', accent: '#4fc6ff', warn: '#e0405a', glow: '#ffffff', nitro: '#7fe9ff' },\r
      rose: { base: '#6a3a52', dark: '#0d0509', line: '#ffc4dc', light: '#ff9ccb', text: '#ffe6f0', accent: '#ffd98f', warn: '#c2203c', glow: '#ff5c9c', nitro: '#ff7fb0' },\r
      sunset: { base: '#5a3a2a', dark: '#0d0604', line: '#ffd2a8', light: '#ffb066', text: '#ffe9d2', accent: '#ffd23f', warn: '#c21f1f', glow: '#ff5a2a', nitro: '#ffa23f' },\r
      toxic: { base: '#2f4a2c', dark: '#040803', line: '#c8ff9a', light: '#9bf06a', text: '#eaffd8', accent: '#f2ff5e', warn: '#d11f7a', glow: '#58e03a', nitro: '#2fdc6a' },\r
      mono: { base: '#444444', dark: '#050505', line: '#dcdcdc', light: '#ffffff', text: '#f0f0f0', accent: '#bdbdbd', warn: '#d22a2a', glow: '#ffffff', nitro: '#9a9a9a' },\r
      candy: { base: '#6a2aa8', dark: '#12001f', line: '#ff5fd2', light: '#fff200', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#ffffff', nitro: '#00f0ff' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.scale', children: ['needle', 'shiftlamp', 'scale'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
      { folder: 'folder.housing', children: ['rim', 'dial'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};