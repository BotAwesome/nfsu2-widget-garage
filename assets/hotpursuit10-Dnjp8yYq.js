var e=`// Hot Pursuit (2010) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Hot Pursuit (2010): weiße Doppelbögen, rote Gefahrenzone, kurze rote Nadel, breite Ziffern, Nitro- und Ladedruck-Balken.\r
// EN: A redraw of the NFS Hot Pursuit (2010) gauge: white double arcs, a red danger sector, a short red needle, wide digits, nitrous and boost bars.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text } = R.h;\r
  // drawn in the pixels of the model around the middle of the rev counter (0,0), K = size on the 1920 x 1080 picture\r
  const ID = 'hotpursuit10', K = 0.5, O = [1722, 904];\r
  const palette = { base: '#8b8e93', dark: '#0b0c0e', line: '#ffffff', light: '#e4e6ea', text: '#ffffff', accent: '#ea2829', warn: '#ea2829', glow: '#f32729', nitro: '#5fc3e3' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const C = { off: ['base'], ink: ['dark'], line: ['line'], label: ['light'], text: ['text'], hot: ['accent'], red: ['warn'], needle: ['glow'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  // the rev scale: 0 at 157.5 degrees, the end of the dial 225 degrees further (the outer arc is open at the bottom)\r
  const A0 = 157.5, SWEEP = 225, angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
  const P = (r, a) => pt(0, 0, r, a).map(f1).join(' ');\r
  const BR = 335, BW = 26, N0 = 157.3, N1 = 224.3, D0 = -44.3, D1 = 22.6; // bars: radius, width, angles (left = nitrous, right = boost)\r
\r
  // Wide, rounded digits of the model as strokes: a line of width s in a field of w x h.\r
  const rp = (pts, q, closed) => {\r
    const n = pts.length, at = (i) => pts[(i + n) % n];\r
    const cor = (i) => {\r
      const p = at(i - 1), c = at(i), x = at(i + 1), l1 = Math.hypot(p[0] - c[0], p[1] - c[1]), l2 = Math.hypot(x[0] - c[0], x[1] - c[1]), a = Math.min(q, l1 / 2, l2 / 2);\r
      return [[c[0] + ((p[0] - c[0]) / l1) * a, c[1] + ((p[1] - c[1]) / l1) * a], c, [c[0] + ((x[0] - c[0]) / l2) * a, c[1] + ((x[1] - c[1]) / l2) * a]];\r
    };\r
    const w = (p) => \`\${f1(p[0])} \${f1(p[1])}\`;\r
    if (closed) {\r
      let d = \`M\${w(cor(0)[2])}\`;\r
      for (let i = 1; i <= n; i++) { const [a, c, b] = cor(i); d += \`L\${w(a)}Q\${w(c)} \${w(b)}\`; }\r
      return \`\${d}Z\`;\r
    }\r
    let d = \`M\${w(pts[0])}\`;\r
    for (let i = 1; i < n - 1; i++) { const [a, c, b] = cor(i); d += \`L\${w(a)}Q\${w(c)} \${w(b)}\`; }\r
    return \`\${d}L\${w(pts[n - 1])}\`;\r
  };\r
  const shape = (ch, w, h, s) => {\r
    const l = s / 2, r = w - l, t = l, b = h - l, m = h / 2, q = s * 0.8, o = (pts, closed) => rp(pts, q, closed);\r
    switch (ch) {\r
      case '0': return o([[l, t], [r, t], [r, b], [l, b]], true);\r
      case '1': return o([[w * 0.1, h * 0.36], [w * 0.6, t], [w * 0.6, h]]);\r
      case '2': return o([[l, h * 0.3], [l, t], [r, t], [r, m], [l, m], [l, b], [w, b]]);\r
      case '3': return \`\${o([[0, t], [r, t], [r, b], [0, b]])}\${o([[w * 0.38, m], [r, m]])}\`;\r
      case '4': return \`\${o([[w * 0.72, t], [l, h * 0.68], [w, h * 0.68]])}M\${f1(w * 0.72)} \${f1(t)}V\${f1(h)}\`;\r
      case '5': return o([[w, t], [l, t], [l, m], [r, m], [r, b], [0, b]]);\r
      case '6': return o([[w, t], [l, t], [l, b], [r, b], [r, m], [l, m]]);\r
      case '7': return o([[0, t], [r, t], [w * 0.4, h]]);\r
      case '8': return \`\${o([[l, t], [r, t], [r, b], [l, b]], true)}M\${f1(l)} \${f1(m)}H\${f1(r)}\`;\r
      case '9': return o([[0, b], [r, b], [r, t], [l, t], [l, m], [r, m]]);\r
      case 'N': return o([[l, h], [l, t], [r, b], [r, 0]]);\r
      case 'R': return \`\${o([[l, h], [l, t], [r, t], [r, m], [l, m]])}\${o([[w * 0.5, m], [r, b], [r, h]])}\`;\r
      case '-': return \`M0 \${f1(m)}H\${f1(w)}\`;\r
      case '+': return \`M0 \${f1(m)}H\${f1(w)}M\${f1(w / 2)} \${f1(m - w / 2)}V\${f1(m + w / 2)}\`;\r
      default: return '';\r
    }\r
  };\r
  // count fields for such digits, every field is a path set from the cache\r
  const cells = (key, count, o, at = [0, 0]) => \`<g data-p="\${key}" transform="translate(\${at[0]} \${at[1]})" fill="none" stroke="\${o.col}" stroke-width="\${o.s}" stroke-linejoin="round">\${Array.from({ length: count }, (_, i) => \`<path data-p="\${key}\${i}" transform="translate(\${f1(i * o.pitch)} 0)"/>\`).join('')}</g>\`;\r
  const setCells = (v, p, key, count, o, str) => {\r
    const t = String(str).padStart(count, ' ').slice(-count);\r
    if (v.cache[\`t\${key}\`] === t) return;\r
    v.cache[\`t\${key}\`] = t;\r
    for (let i = 0; i < count; i++) attr(v, \`\${key}d\${i}\`, p[\`\${key}\${i}\`], 'd', shape(t[i], o.w, o.h, o.s));\r
  };\r
  const SPEED = { w: 72, h: 96, s: 18, pitch: 83, col: 'var(--text)' }, GEAR = { w: 33, h: 39, s: 9, pitch: 0, col: 'var(--hot)' };\r
  const LAP = { w: 34, h: 50, s: 11, pitch: 38, col: 'var(--lap)' }, SIGN = { w: 26, h: 50, s: 11, pitch: 0, col: 'var(--lap)' };\r
  const frame = (x, y, w, h, extra = '') => \`<rect \${extra} x="\${x}" y="\${y}" width="\${w}" height="\${h}" rx="13" fill="none" stroke="var(--off)" stroke-opacity=".75" stroke-width="4.5"/>\`;\r
\r
  const BOTTLE = '<path d="M-8 -26H8V-20C17 -17 21 -12 21 -4V38Q21 47 12 47H-12Q-21 47 -21 38V-4C-21 -12 -17 -17 -8 -20Z"/><path d="M-1 -48A11 11 0 0 1 -1 -26Z"/><path d="M-13 -40H-1V-35H-13Z"/><path d="M5 2L-9 22H-2L-5 40L9 16H1Z" fill="var(--ink)"/>';\r
  // a round gauge with a needle: the damage wrench of the model has no use here, the boost takes its place\r
  const dialIcon = (col, w = 0) => \`<g fill="none" stroke="\${col}" stroke-width="\${6 + w}" stroke-linecap="round"><path d="\${arc(0, 0, 25, 135, 405)}"/><path d="M0 4L10 -12"/></g><circle r="\${6 + w / 2}" fill="\${col}"/>\`;\r
\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 4, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--line)', fill: 'var(--text)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'text'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };\r
  };\r
  const parts = {\r
    dial: part({ kind: 'deco', box: [-310, -310, 620, 620], colors: pick('ink'), svg: () => { const a = A0 - 1, b = A0 + SWEEP + 1, o = arc(0, 0, 306, a, b); return \`<path d="\${o}L\${P(190, b)}A190 190 0 1 0 \${P(190, a)}Z" fill="var(--ink)" fill-opacity=".7"/><path d="M\${P(190, a)}A190 190 0 0 0 \${P(190, b)}Z" fill="var(--ink)" fill-opacity=".7"/><path d="M\${P(190, a)}A190 190 0 1 1 \${P(190, b)}Z" fill="var(--ink)" fill-opacity=".7"/>\`; } }),\r
    // the double arcs of the model: the outer one open at the bottom, the inner one a full circle\r
    ring: part({\r
      kind: 'deco', box: [-305, -305, 610, 610], colors: pick('line'),\r
      svg: () => \`<g fill="none" stroke="var(--line)"><path d="\${arc(0, 0, 300, A0, A0 + SWEEP)}" stroke-width="7.3"/><path d="\${arc(0, 0, 287, A0, A0 + SWEEP)}" stroke-width="3"/><circle r="177" stroke-width="7.2"/><circle r="187" stroke-width="3.3"/></g>\`,\r
    }),\r
    // ticks with the numbers between them, and the red sector from the red line to the end\r
    scale: part({\r
      kind: 'rpm', box: [-302, -302, 604, 604], minText: 10, colors: pick('line', 'label', 'red', 'ink'),\r
      svg: () => '<path data-p="sec" fill="var(--red)"/><path data-p="gap" stroke="var(--ink)" stroke-opacity=".85" stroke-width="7" fill="none"/><path data-p="ticks" stroke="var(--line)" stroke-width="3.4" fill="none"/><g data-p="nums" fill="none" stroke="var(--label)" stroke-width="4.2" stroke-linejoin="round"></g>',\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const dm = Math.max(1000, c.dialMax), count = Math.floor(dm / 1000 + 1e-6), every = count > 10 ? 2 : 1, a0 = angle(c, c.redline), a1 = A0 + SWEEP - 1.75;\r
        const on = c.redline < dm - 400 && a1 - a0 > 1;\r
        attr(v, 'sec', p.sec, 'd', on ? \`M\${P(196, a0)}L\${P(286, a0)}A286 286 0 0 1 \${P(286, a1)}L\${P(196, a1)}A196 196 0 0 0 \${P(196, a0)}Z\` : '');\r
        let t = '', g = '', s = '';\r
        for (let i = 0; i <= count; i++) {\r
          const a = angle(c, i * 1000), [lx, ly] = pt(0, 0, 268, a), [mx, my] = pt(0, 0, 296, a), [sx, sy] = pt(0, 0, 188, a), [ex, ey] = pt(0, 0, 206, a);\r
          t += \`M\${f1(lx)} \${f1(ly)}L\${f1(mx)} \${f1(my)}M\${f1(sx)} \${f1(sy)}L\${f1(ex)} \${f1(ey)}\`;\r
          if (on && a > a0 + 1 && a < a1) { const [gx, gy] = pt(0, 0, 208, a), [hx, hy] = pt(0, 0, 286, a); g += \`M\${f1(gx)} \${f1(gy)}L\${f1(hx)} \${f1(hy)}\`; }\r
          if (i % every === 0) {\r
            const [nx, ny] = pt(0, 0, 232, a), str = String(i), gw = str.length > 1 ? 21 : 26, gh = str.length > 1 ? 32 : 36, gap = 6, tw = str.length * gw + (str.length - 1) * gap;\r
            for (let k = 0; k < str.length; k++) s += \`<path transform="translate(\${f1(nx - tw / 2 + k * (gw + gap))} \${f1(ny - gh / 2)})" d="\${shape(str[k], gw, gh, 4.2)}"/>\`;\r
          }\r
        }\r
        attr(v, 'gap', p.gap, 'd', g); attr(v, 'ticks', p.ticks, 'd', t);\r
        p.nums.innerHTML = s;\r
      },\r
    }),\r
    // the short red needle between the two arcs\r
    needle: part({\r
      kind: 'rpm', box: [-272, -272, 544, 544], colors: pick('needle', 'ink'),\r
      svg: () => '<path data-p="n" d="M178 -6.8L270 -4V4L178 6.8Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/>',\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },\r
    }),\r
    // the faint frame round the gear: filled steadily red at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [-54, -161, 104, 89], colors: pick('off', 'red'),\r
      svg: () => '<rect data-p="f" x="-52" y="-159" width="99.5" height="85" rx="13" fill="none" stroke="var(--off)" stroke-opacity=".75" stroke-width="4.5"/>',\r
      update(p, c, v) {\r
        attr(v, 'ff', p.f, 'fill', c.shift ? 'var(--red)' : 'none'); attr(v, 'fs', p.f, 'stroke', c.shift ? 'var(--red)' : 'var(--off)'); attr(v, 'fo', p.f, 'stroke-opacity', c.shift ? '1' : '.75');\r
      },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [-34, -138, 36, 43], colors: pick('hot', 'text'),\r
      svg: () => cells('g', 1, GEAR, [-18, -136]),\r
      update(p, c, v) { setCells(v, p, 'g', 1, GEAR, c.gearText); attr(v, 'gc', p.g, 'stroke', c.shift ? 'var(--text)' : 'var(--hot)'); },\r
    }),\r
    speed: part({\r
      kind: 'speed', box: [-150, -71, 299, 150], colors: pick('off', 'text'),\r
      svg: () => \`\${frame(-148, -69, 295, 146)}\${cells('s', 3, SPEED, [-119, -44])}\`,\r
      update(p, c, v) { setCells(v, p, 's', 3, SPEED, Math.round(clamp(c.speed, 0, 999))); },\r
    }),\r
    // where the model has the odometer\r
    unit: part({\r
      kind: 'speed', box: [-60, 90, 120, 38], minText: 36, colors: pick('label'),\r
      svg: () => \`<text data-p="t" x="-2" y="124" text-anchor="middle" font-size="36" letter-spacing="1.5" fill="var(--label)" \${FONT}>KM/H</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    nitrous: part({\r
      kind: 'nitrous', box: [-354, -246, 144, 482], when: (c) => c.hasNos, colors: pick('ink', 'on'),\r
      svg: () => \`<path d="\${arc(0, 0, BR, N0, N1)}" fill="none" stroke="var(--ink)" stroke-opacity=".5" stroke-width="\${BW + 6}"/><path d="\${arc(0, 0, BR, N0, N1)}" fill="none" stroke="var(--on)" stroke-opacity=".25" stroke-width="\${BW}"/><path data-p="fill" fill="none" stroke="var(--on)" stroke-width="\${BW}"/>\r
        <g transform="translate(-247 179)"><g fill="var(--on)" stroke="var(--ink)" stroke-opacity=".5" stroke-width="4" paint-order="stroke">\${BOTTLE}</g></g>\`,\r
      update(p, c, v) { const n = clamp(c.nos, 0, 1); attr(v, 'fill', p.fill, 'd', n > 0 ? arc(0, 0, BR, N0, N0 + (N1 - N0) * n) : ''); },\r
    }),\r
    // the damage bar of the original: here the boost, filling from the bottom, with a gauge in the place of the wrench\r
    boost: part({\r
      kind: 'boost', box: [210, -246, 144, 482], when: (c) => c.turbo, colors: pick('ink', 'hot'),\r
      svg: () => \`<path d="\${arc(0, 0, BR, D0, D1)}" fill="none" stroke="var(--ink)" stroke-opacity=".5" stroke-width="\${BW + 6}"/><path d="\${arc(0, 0, BR, D0, D1)}" fill="none" stroke="var(--hot)" stroke-opacity=".25" stroke-width="\${BW}"/><path data-p="fill" fill="none" stroke="var(--hot)" stroke-width="\${BW}"/>\r
        <g transform="translate(244 186)"><g opacity=".5">\${dialIcon('var(--ink)', 4)}</g>\${dialIcon('var(--hot)')}</g>\`,\r
      update(p, c, v) { const b = clamp(c.boost, 0, 1); attr(v, 'fill', p.fill, 'd', b > 0 ? arc(0, 0, BR, D1 - (D1 - D0) * b, D1) : ''); },\r
    }),\r
    // time against the best lap, in the digits of the gauge: blue when faster, red when slower\r
    delta: part({\r
      kind: 'delta', box: [-642, -322, 264, 120], minText: 26, colors: { ...pick('ink', 'off', 'label'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,\r
      svg: () => \`<text x="-510" y="-298" text-anchor="middle" font-size="26" letter-spacing="1" fill="var(--label)" stroke="var(--ink)" stroke-width="5" paint-order="stroke" \${FONT}>BEST LAP</text>\r
        <rect x="-640" y="-288" width="260" height="84" rx="13" fill="var(--ink)" fill-opacity=".7" stroke="var(--off)" stroke-opacity=".75" stroke-width="4.5"/>\r
        <g data-p="d" style="--lap:var(--fast)">\${cells('x', 1, SIGN, [-603, -271])}\${cells('y', 1, LAP, [-569, -271])}<rect x="-524" y="-232" width="10" height="10" fill="var(--lap)"/>\${cells('z', 2, LAP, [-500, -271])}</g>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);\r
        setCells(v, p, 'x', 1, SIGN, slow ? '+' : '-'); setCells(v, p, 'y', 1, LAP, t[0]); setCells(v, p, 'z', 2, LAP, t.slice(2));\r
        attr(v, 'd', p.d, 'style', \`--lap:var(--\${slow ? 'slow' : 'fast'})\`);\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'Hot Pursuit (2010)', order: 25, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#5a5f8f', dark: '#05060f', line: '#c8d0ff', light: '#aab4ff', text: '#eef0ff', accent: '#ff4f9a', warn: '#ff3d6e', glow: '#ff7a4a', nitro: '#4fc8ff' },\r
      ice: { base: '#6e8da0', dark: '#040a10', line: '#e8fbff', light: '#b6e6f7', text: '#ffffff', accent: '#2fb4ff', warn: '#ff5470', glow: '#7be4ff', nitro: '#38e0ff' },\r
      rose: { base: '#a06a84', dark: '#100408', line: '#ffe1ee', light: '#ffb4d2', text: '#fff0f6', accent: '#ff3f86', warn: '#d81b4a', glow: '#ffc65c', nitro: '#ff8fb8' },\r
      sunset: { base: '#a07a58', dark: '#100803', line: '#ffe6c8', light: '#ffc98a', text: '#fff1de', accent: '#ff8a1f', warn: '#e8341c', glow: '#ffd23f', nitro: '#ffb347' },\r
      toxic: { base: '#6f9a5c', dark: '#050a03', line: '#d8ffb0', light: '#a8f27a', text: '#f1ffd8', accent: '#d4ff2a', warn: '#ff2e7e', glow: '#58f03a', nitro: '#22e08a' },\r
      mono: { base: '#8a8a8a', dark: '#050505', line: '#f2f2f2', light: '#c8c8c8', text: '#ffffff', accent: '#bfbfbf', warn: '#e02828', glow: '#ffffff', nitro: '#9c9c9c' },\r
      candy: { base: '#b455ff', dark: '#14002a', line: '#ff5fd2', light: '#00f0ff', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#ffffff', nitro: '#2d9bff' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.scale', children: ['needle', 'scale'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'shiftlamp', 'speed'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
      { folder: 'folder.housing', children: ['ring', 'dial'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};