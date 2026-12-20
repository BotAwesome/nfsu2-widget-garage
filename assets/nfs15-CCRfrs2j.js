var e=`// Need for Speed (2015) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS (2015): drei freie Rundinstrumente ohne Rand, grosser Drehzahlmesser mit blauem LCD-Feld, kleine Ladedruck- und Nitro-Anzeige.\r
// EN: A redraw of the NFS (2015) gauge: three floating dials without rims, a big rev counter with a blue LCD field, a small boost gauge and a nitrous gauge.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text, seg7, setSeg7 } = R.h;\r
  // drawn in the pixels of the model around the hub of the rev counter (0,0), K = size on the 1920 x 1080 picture; no ground, as in the game\r
  const ID = 'nfs15', K = 0.5, O = [1744, 899];\r
  const palette = { base: '#8cc7ed', dark: '#0a0c0e', line: '#7fc9f4', light: '#ffffff', text: '#8cd0f8', accent: '#ea4a38', warn: '#e8302d', glow: '#ff2a1f', nitro: '#8cccf7' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const C = { ink: ['dark'], lcd: ['base'], line: ['line'], label: ['light'], text: ['text'], needle: ['accent'], red: ['warn'], lamp: ['glow'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  const EDGE = 'stroke="var(--ink)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"';\r
  // rev scale: 0 at 150 degrees, the end of the dial 240 degrees further\r
  const A0 = 150, SWEEP = 240, angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
  const P = (cx, cy, r, a) => pt(cx, cy, r, a).map(f1).join(' ');\r
  // small boost gauge and nitrous gauge, centres relative to the hub of the rev counter\r
  const BX = -500, BY = -120, NX = -499, NY = 173, NR = 108;\r
  const needle = (tail, tip, w) => \`M\${-tail} \${-w}L0 \${-w * 1.4}L\${tip} -1.5L\${tip} 1.5L0 \${w * 1.4}L\${-tail} \${w}Z\`;\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 4, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--line)', fill: 'var(--label)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'label'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };\r
  };\r
  // a ring of marks with a dark edge: path d, width w\r
  const strokes = (d, w, col) => (d ? \`<path d="\${d}" fill="none" stroke="var(--ink)" stroke-width="\${w + 4}"/><path d="\${d}" fill="none" stroke="var(\${col})" stroke-width="\${w}"/>\` : '');\r
  const bArc = (a0, a1, r, w, col) => \`<path d="\${arc(NX, NY, r, a0, a1)}" fill="none" stroke="var(--ink)" stroke-width="\${w + 5}"/><path d="\${arc(NX, NY, r, a0, a1)}" fill="none" stroke="var(\${col})" stroke-width="\${w}"/>\`;\r
\r
  const parts = {\r
    scale: part({\r
      kind: 'rpm', box: [-312, -312, 624, 478], minText: 22, colors: pick('line', 'text', 'red', 'label', 'ink'),\r
      svg: () => \`<text x="2" y="-136" text-anchor="middle" font-size="26" fill="var(--label)" \${EDGE} \${FONT}>RPM</text><text x="2" y="-112" text-anchor="middle" font-size="22" fill="var(--label)" \${EDGE} \${FONT}>x1000</text><g data-p="scale"></g>\`,\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const dm = Math.max(1000, c.dialMax), numStep = dm <= 10000 ? 1000 : 2000, minor = dm / 500 <= 30 ? 500 : 1000;\r
        const t = { a: '', b: '', c: '', d: '' };\r
        let s = '';\r
        for (let rpm = 0; rpm <= dm + 1; rpm += minor) {\r
          const a = angle(c, rpm), major = rpm % 1000 === 0, hot = rpm >= c.redline - 1;\r
          const [x, y] = pt(0, 0, major ? 255 : 280, a), [u, w] = pt(0, 0, 309, a);\r
          t[hot ? (major ? 'd' : 'c') : (major ? 'b' : 'a')] += \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`;\r
          if (major && rpm % numStep === 0) {\r
            const [nx, ny] = pt(0, 0, 216, a), fs = 40;\r
            s += \`<text transform="translate(\${f1(nx)} \${f1(ny + fs * 0.36)}) scale(1.15 1)" text-anchor="middle" font-size="\${fs}" fill="var(\${hot ? '--red' : '--text'})" \${EDGE} \${FONT}>\${rpm / 1000}</text>\`;\r
          }\r
        }\r
        p.scale.innerHTML = \`\${strokes(t.a, 5, '--line')}\${strokes(t.b, 8, '--line')}\${strokes(t.c, 5, '--red')}\${strokes(t.d, 8, '--red')}\${s}\`;\r
      },\r
    }),\r
    needle: part({\r
      kind: 'rpm', box: [-295, -295, 590, 590], colors: pick('needle', 'ink'),\r
      svg: () => \`<path data-p="n" d="\${needle(52, 292, 5.5)}" fill="var(--needle)" \${EDGE} stroke-width="3"/>\`,\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },\r
    }),\r
    // the black hub of the needle: lit steadily red at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [-38, -38, 76, 76], colors: pick('ink', 'lamp'),\r
      svg: () => '<circle data-p="l" r="34" fill="var(--ink)" stroke="var(--ink)" stroke-width="3"/>',\r
      update(p, c, v) { attr(v, 'l', p.l, 'fill', c.shift ? 'var(--lamp)' : 'var(--ink)'); },\r
    }),\r
    // the thin red gear digit between hub and LCD\r
    gear: part({\r
      kind: 'gear', box: [-24, 60, 48, 98], colors: pick('red', 'ink'),\r
      svg: () => \`<g fill="var(--red)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" paint-order="stroke">\${seg7('g', 1, -17, 66, 34, 84, 0, 0)}</g>\`,\r
      update(p, c, v) { setSeg7(v, 'g', 1, c.gearText); },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [-135, 164, 276, 113], colors: pick('lcd', 'ink'),\r
      svg: () => \`<rect x="-131" y="168" width="268" height="105" rx="18" fill="var(--lcd)" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/><g fill="var(--ink)">\${seg7('s', 3, -73, 184, 44, 74, 10, 0)}</g>\`,\r
      update(p, c, v) { setSeg7(v, 's', 3, String(Math.round(clamp(c.speed, 0, 999)))); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [-55, 279, 116, 43], minText: 34, colors: pick('label', 'ink'),\r
      svg: () => \`<text data-p="t" x="3" y="318" text-anchor="middle" font-size="34" fill="var(--label)" \${EDGE} \${FONT}>KM/H</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    // the small gauge upper left: the boost, 0 at the top, + at the right end\r
    boost: part({\r
      kind: 'boost', box: [-626, -246, 252, 232], when: (c) => c.turbo, minText: 22, colors: pick('line', 'red', 'needle', 'label', 'ink'),\r
      svg: () => {\r
        let a = '', b = '', r = '', q = '';\r
        for (let ang = 160; ang <= 380; ang += 10) {\r
          const major = ang % 90 === 0, [x, y] = pt(BX, BY, major ? 100 : 104, ang), [u, w] = pt(BX, BY, major ? 122 : 114, ang), d = \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`;\r
          if (ang < 175 || ang > 365) { if (major) q += d; else r += d; } else if (major) b += d; else a += d;\r
        }\r
        return \`\${strokes(a, 3, '--line')}\${strokes(b, 4, '--line')}\${strokes(r, 3, '--red')}\${strokes(q, 4, '--red')}\r
        <g fill="var(--line)" \${EDGE} stroke-width="3" \${FONT} font-size="22" text-anchor="middle"><text x="\${BX}" y="\${BY - 75}">0</text><text x="\${BX - 60}" y="\${BY + 44}">-</text><text x="\${BX + 59}" y="\${BY + 44}">+</text></g>\r
        <text x="\${BX}" y="\${BY + 100}" text-anchor="middle" font-size="22" letter-spacing="1" fill="var(--label)" \${EDGE} \${FONT}>BOOST</text>\r
        <g data-p="n" transform="translate(\${BX} \${BY}) rotate(270)"><path d="\${needle(26, 100, 3)}" fill="var(--needle)" \${EDGE} stroke-width="2.5"/></g><circle cx="\${BX}" cy="\${BY}" r="17" fill="var(--ink)" stroke="var(--ink)" stroke-width="2"/>\`;\r
      },\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`translate(\${BX} \${BY}) rotate(\${f1(270 + 95 * clamp(c.boost, 0, 1))})\`); },\r
    }),\r
    // the lower left gauge: the nitrous; the needle runs from the red empty end to the full end\r
    nitrous: part({\r
      kind: 'nitrous', box: [-618, 55, 238, 232], when: (c) => c.hasNos, minText: 22, colors: pick('on', 'red', 'needle', 'label', 'ink'),\r
      svg: () => \`\${bArc(150, 186, NR, 15, '--red')}\${bArc(190, 233, NR, 15, '--on')}\${bArc(237, 298, NR, 15, '--on')}\${bArc(302, 383, NR, 15, '--on')}\r
        <text x="\${NX}" y="\${NY + 106}" text-anchor="middle" font-size="26" fill="var(--label)" \${EDGE} \${FONT}>N<tspan font-size="19" dy="6">2</tspan><tspan dy="-6">O</tspan></text>\r
        <g data-p="n" transform="translate(\${NX} \${NY}) rotate(150)"><path d="\${needle(22, 100, 3.5)}" fill="var(--needle)" \${EDGE} stroke-width="2.5"/></g><circle cx="\${NX}" cy="\${NY}" r="17" fill="var(--ink)" stroke="var(--ink)" stroke-width="2"/>\`,\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`translate(\${NX} \${NY}) rotate(\${f1(150 + 233 * clamp(c.nos, 0, 1))})\`); },\r
    }),\r
    // time against the best lap, in the LCD of the gauge: blue when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [-624, -382, 202, 98], minText: 22, colors: { ...pick('ink', 'label'), fast: ['base', palette.base], slow: ['warn', palette.warn], shine: [null, '#ffffff'] }, when: (c) => c.delta !== null,\r
      svg: () => \`<text x="-620" y="-362" font-size="22" letter-spacing="1" fill="var(--label)" \${EDGE} \${FONT}>BEST LAP</text>\r
        <rect data-p="b" x="-620" y="-352" width="195" height="64" rx="12" fill="var(--fast)" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\r
        <g data-p="d" fill="var(--ink)">\${seg7('x', 1, -606, -340, 20, 40, 0, 0)}\${seg7('y', 1, -576, -340, 24, 40, 0, 0)}<rect x="-546" y="-305" width="7" height="7"/>\${seg7('z', 2, -530, -340, 24, 40, 8, 0)}<path data-p="plus" d="M-596 -332V-308" stroke="currentColor" stroke-width="5"/></g>\`,\r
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
    id: ID, name: 'Need for Speed (2015)', order: 29, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#9aa6ff', dark: '#05060f', line: '#8f9bff', light: '#e6e8ff', text: '#a9b4ff', accent: '#ff7ad9', warn: '#ff4f6e', glow: '#ff7ad9', nitro: '#62d0ff' },\r
      ice: { base: '#dff6ff', dark: '#04090d', line: '#bfeeff', light: '#ffffff', text: '#eaffff', accent: '#4fc6ff', warn: '#ff5a6e', glow: '#4fc6ff', nitro: '#7fe9ff' },\r
      rose: { base: '#ffc4dc', dark: '#0d0509', line: '#ff9ccb', light: '#ffe6f0', text: '#ffb3d6', accent: '#ffc46b', warn: '#e0203f', glow: '#ffd98f', nitro: '#ff7fb0' },\r
      sunset: { base: '#ffc27a', dark: '#0d0604', line: '#ffb066', light: '#fff0dc', text: '#ffc27a', accent: '#ff6a3a', warn: '#e02424', glow: '#ffd23f', nitro: '#ffa23f' },\r
      toxic: { base: '#b2ff8a', dark: '#040803', line: '#8dff6a', light: '#eaffd8', text: '#b2ff8a', accent: '#f4ff5e', warn: '#e01f7f', glow: '#f4ff5e', nitro: '#58e03a' },\r
      mono: { base: '#d8d8d8', dark: '#050505', line: '#e6e6e6', light: '#ffffff', text: '#f2f2f2', accent: '#bdbdbd', warn: '#dc2a2a', glow: '#ffffff', nitro: '#cfcfcf' },\r
      candy: { base: '#fff200', dark: '#14002a', line: '#ff5fd2', light: '#00f0ff', text: '#39ff14', accent: '#ff2bd6', warn: '#ff3d00', glow: '#fff200', nitro: '#00f0ff' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.scale', children: ['shiftlamp', 'needle', 'scale'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};