var e=`// Flux HUD: the first heads-up display. A wide, flat readout for the bottom middle of the screen, drawn from scratch\r
// after a picture of an electric car's HUD (2000 x 667 px; the set is drawn in that picture's pixels at k = 0.36).\r
// Fitted to the game: the big number is the speed (leading zeros grey), the cyan crescent and the number on the left\r
// the revs (red past the red line, all red and steady at the shift point), the orange crescent and the number on the\r
// right nitrous, the word under the arc the gear and the green arrows the turn signals. The digits are drawn as shapes\r
// in the rounded, wide style of the picture, so they look the same on every PC.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, attr } = R.h;\r
\r
  const ID = 'hudflux', K = 0.36, ORIGIN = [600, 872];\r
  const part = (p) => ({ k: K, at: [+(ORIGIN[0] + p.box[0] * K).toFixed(1), +(ORIGIN[1] + p.box[1] * K).toFixed(1)], ...p });\r
  const LETTERS = 'font-family="Bahnschrift, Eurostile, Arial, sans-serif" font-weight="400"';\r
\r
  // Digits in a 120 x 100 box, drawn with a round stroke 14 wide (rounded corners, wide like the original).\r
  const G = {\r
    0: 'M29 7H91Q113 7 113 29V71Q113 93 91 93H29Q7 93 7 71V29Q7 7 29 7Z',\r
    1: 'M40 25L64 7V93',\r
    2: 'M7 29Q7 7 29 7H91Q113 7 113 29V31Q113 50 91 50H29Q7 50 7 71V93H113',\r
    3: 'M7 7H91Q113 7 113 28Q113 50 91 50H40M91 50Q113 50 113 72Q113 93 91 93H7',\r
    4: 'M86 93V7L7 66H113',\r
    5: 'M113 7H7V48H91Q113 48 113 70Q113 93 91 93H7',\r
    6: 'M106 7H29Q7 7 7 29V71Q7 93 29 93H91Q113 93 113 71Q113 50 91 50H7',\r
    7: 'M7 7H113L50 93',\r
    8: 'M29 7H91Q113 7 113 28Q113 50 91 50H29Q7 50 7 28Q7 7 29 7ZM29 50H91Q113 50 113 71Q113 93 91 93H29Q7 93 7 71Q7 50 29 50Z',\r
    9: 'M7 93H91Q113 93 113 71V29Q113 7 91 7H29Q7 7 7 29Q7 50 29 50H113',\r
    '.': 'M57 90h6',\r
    '-': 'M24 50H96',\r
    '+': 'M24 50H96M60 18V82',\r
  };\r
  // a row of digit slots; each slot holds every digit, the one shown gets opacity 1 (cheap to update)\r
  const slots = (x, y, s, n, step) => Array.from({ length: n }, (_, i) =>\r
    \`<g data-p="d\${i}" transform="translate(\${x + i * step} \${y}) scale(\${s})" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"><path data-p="g\${i}" d="\${G[0]}"/></g>\`).join('');\r
  // writes a number: zeros in front are grey, the rest bright. With \`at\` [x, y, scale, step, right edge] the digits are\r
  // placed anew: a dot takes less room and the row ends at the right edge.\r
  const show = (p, v, str, n, at) => {\r
    const lead = str.length > 1 ? str.match(/^0*(?=.)/)[0].length : 0;\r
    let x = 0;\r
    if (at) { const w = [...str].reduce((a, ch) => a + (ch === '.' ? at[3] * 0.42 : at[3]), 0) - (at[3] - 120 * at[2]); x = at[4] - w; }\r
    for (let i = 0; i < n; i++) {\r
      const ch = str[i] ?? ' ';\r
      attr(v, \`g\${i}\`, p[\`g\${i}\`], 'd', G[ch] || '');\r
      attr(v, \`c\${i}\`, p[\`d\${i}\`], 'stroke', i < lead ? 'var(--dim)' : 'var(--digits)');\r
      if (at) {\r
        const dx = ch === '.' ? x - at[3] * 0.29 : x;\r
        attr(v, \`x\${i}\`, p[\`d\${i}\`], 'transform', \`translate(\${dx.toFixed(1)} \${at[1]}) scale(\${at[2]})\`);\r
        x += ch === '.' ? at[3] * 0.42 : at[3];\r
      }\r
    }\r
  };\r
  const pad = (x, n) => String(Math.round(clamp(x, 0, 10 ** n - 1))).padStart(n, '0');\r
\r
  // The crescent: the band between two circles, cut into slices along rays from a point to its right; lit from the bottom.\r
  const C1 = [490, 348, 120], C2 = [545, 348, 122.6], P = [600, 348], N = 10, A0 = 126.8, A1 = 233.2, GAP = 1.7;\r
  const crescent = \`M511.8 230A\${C1[2]} \${C1[2]} 0 1 0 511.8 466A\${C2[2]} \${C2[2]} 0 0 1 511.8 230Z\`;\r
  const wedge = (i) => {\r
    const a = A0 + ((A1 - A0) * i) / N + GAP / 2, b = A0 + ((A1 - A0) * (i + 1)) / N - GAP / 2, r = 400;\r
    const pt = (d) => \`\${(P[0] + r * Math.cos((d * Math.PI) / 180)).toFixed(1)} \${(P[1] + r * Math.sin((d * Math.PI) / 180)).toFixed(1)}\`;\r
    return \`M\${P[0]} \${P[1]}L\${pt(a)}L\${pt(b)}Z\`;\r
  };\r
  // the right crescent is the left one mirrored about the middle of the picture\r
  const bar = (mirror) => \`<g \${mirror ? 'transform="translate(2000 0) scale(-1 1)"' : ''}>\${Array.from({ length: N }, (_, i) =>\r
    \`<path data-p="s\${i}" d="\${wedge(i)}" clip-path="url(#\${ID}-cres)" fill="var(--dim)" fill-opacity=".35"/>\`).join('')}</g>\`;\r
  const light = (p, v, level, col) => {\r
    const lit = Math.round(clamp(level, 0, 1) * N);\r
    for (let i = 0; i < N; i++) {\r
      const c = typeof col === 'function' ? col(i) : col;\r
      attr(v, \`f\${i}\`, p[\`s\${i}\`], 'fill', i < lit ? c : 'var(--dim)');\r
      attr(v, \`o\${i}\`, p[\`s\${i}\`], 'fill-opacity', i < lit ? '1' : '.35');\r
    }\r
  };\r
  const label = (x, y, anchor, size, col, s) => \`<text data-p="t" x="\${x}" y="\${y}" text-anchor="\${anchor}" fill="var(--\${col})" font-size="\${size}" letter-spacing="\${size * 0.22}" \${LETTERS} transform="translate(\${x} 0) scale(1.25 1) translate(\${-x} 0)">\${s}</text>\`;\r
  const ORD = { 1: '1ST', 2: '2ND', 3: '3RD' };\r
\r
  const parts = {\r
    // speed: three big digits in the middle\r
    speed: part({ kind: 'speed', box: [650, 160, 690, 180], minText: 10, colors: { digits: ['text', '#f4f4f4'], dim: ['base', '#5d6478'] },\r
      svg: () => slots(655, 165, 1.6, 3, 233),\r
      update(p, c, v) { show(p, v, pad(c.speed, 3), 3); } }),\r
    unit: part({ kind: 'speed', box: [1190, 425, 140, 45], minText: 10, colors: { label: ['base', '#5d6478'] },\r
      svg: () => label(1300, 465, 'end', 30, 'label', 'KM/H'),\r
      update(p, c, v) { if (p.t.textContent !== c.unitText) p.t.textContent = c.unitText; } }),\r
    // the thin arc under the speed\r
    frame: part({ kind: 'deco', box: [555, 375, 890, 62], colors: { line: ['line', '#f4f4f4'] },\r
      svg: () => '<path d="M565 430Q565 385 610 383H1390Q1435 385 1438 430" fill="none" stroke="var(--line)" stroke-width="7" stroke-linecap="round"/>' }),\r
    // gear under the arc: N, R, 1ST, 2ND …; red and steady at the shift point\r
    gear: part({ kind: 'gear', box: [880, 420, 240, 60], minText: 10, colors: { text: ['text', '#f4f4f4'], red: ['warn', '#ff3b3b'] },\r
      svg: () => \`<text data-p="t" x="1000" y="474" text-anchor="middle" fill="var(--text)" font-size="52" letter-spacing="10" \${LETTERS} transform="translate(1000 0) scale(1.25 1) translate(-1000 0)">N</text>\`,\r
      update(p, c, v) {\r
        const g = c.gear < 0 ? 'R' : c.gear === 0 ? 'N' : ORD[c.gear] || \`\${c.gear}TH\`;\r
        if (p.t.textContent !== g) p.t.textContent = g;\r
        attr(v, 'c', p.t, 'fill', c.shift ? 'var(--red)' : 'var(--text)');\r
      } }),\r
    // turn signals: the green arrows beside the gear\r
    lamps: part({ kind: 'lamps', box: [630, 425, 740, 60], colors: { lamp: ['accent', '#1fd67e'] },\r
      svg: () => \`<path data-p="l" d="M668 432L645 455L668 478" fill="none" stroke="var(--lamp)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>\r
        <path data-p="r" d="M1332 432L1355 455L1332 478" fill="none" stroke="var(--lamp)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>\`,\r
      update(p, c, v) { attr(v, 'l', p.l, 'opacity', c.sigL ? '1' : '.22'); attr(v, 'r', p.r, 'opacity', c.sigR ? '1' : '.22'); } }),\r
    // revs: the cyan crescent, red past the red line\r
    rpmbar: part({ kind: 'rpm', box: [365, 225, 175, 245], colors: { bar: ['glow', '#19d9f3'], red: ['warn', '#ff3b3b'], dim: ['base', '#5d6478'] },\r
      svg: () => bar(false),\r
      update(p, c, v) {\r
        const max = Math.max(1000, c.dialMax), red = Math.floor((c.redline / max) * N);\r
        light(p, v, c.rpm / max, (i) => (c.shift || i >= red ? 'var(--red)' : 'var(--bar)'));\r
      } }),\r
    // revs in thousands, e.g. 6.2\r
    tach: part({ kind: 'rpm', box: [55, 245, 275, 150], minText: 10, colors: { digits: ['text', '#f4f4f4'], dim: ['base', '#5d6478'], label: ['text', '#f4f4f4'] },\r
      svg: () => slots(60, 250, 0.65, 3, 88) + label(305, 388, 'end', 46, 'label', 'RPM'),\r
      update(p, c, v) { const k = clamp(c.rpm, 0, 99000) / 1000; show(p, v, k < 10 ? k.toFixed(1) : String(Math.round(k)), 3, [60, 250, 0.65, 88, 320]); } }),\r
    // nitrous: the orange crescent and the per cent on the right\r
    nosbar: part({ kind: 'nitrous', box: [1460, 225, 175, 245], when: (c) => c.hasNos, colors: { bar: ['nitro', '#f7a90c'], dim: ['base', '#5d6478'] },\r
      svg: () => bar(true),\r
      update(p, c, v) { light(p, v, c.nos, 'var(--bar)'); } }),\r
    nitrous: part({ kind: 'nitrous', box: [1690, 245, 260, 150], minText: 10, when: (c) => c.hasNos, colors: { digits: ['text', '#f4f4f4'], dim: ['base', '#5d6478'], label: ['text', '#f4f4f4'] },\r
      svg: () => slots(1695, 250, 0.65, 3, 88) + label(1700, 388, 'start', 46, 'label', 'N₂O'),\r
      update(p, c, v) { show(p, v, pad(c.nos * 100, 3), 3); } }),\r
  };\r
\r
  // a row of glyphs centred on x (a dot and a sign take less room); every slot is moved to its place\r
  const centre = (p, v, str, n, cx, y, s, step, col) => {\r
    const adv = (ch) => (ch === '.' ? step * 0.42 : step);\r
    const w = [...str].reduce((a, ch) => a + adv(ch), 0) - (step - 120 * s);\r
    // Centre from the visible sign to the last digit, including the narrow 1.\r
    const inset = (24 + (str.endsWith('1') ? 64 : 113) - 120) * s / 2;\r
    let x = cx - w / 2 - inset;\r
    for (let i = 0; i < n; i++) {\r
      const ch = str[i] ?? ' ';\r
      attr(v, \`g\${i}\`, p[\`g\${i}\`], 'd', G[ch] || '');\r
      attr(v, \`c\${i}\`, p[\`d\${i}\`], 'stroke', col);\r
      attr(v, \`x\${i}\`, p[\`d\${i}\`], 'transform', \`translate(\${(ch === '.' ? x - step * 0.29 : x).toFixed(1)} \${y}) scale(\${s})\`);\r
      x += adv(ch);\r
    }\r
  };\r
\r
  // Time against the best lap, above the speed: green when faster, red when slower.\r
  parts.delta = part({ kind: 'delta', box: [760, -110, 480, 145], minText: 10,\r
    colors: { label: ['base', '#5d6478'], fast: ['accent', '#1fd67e'], slow: ['warn', '#ff3b3b'] },\r
    svg: () => label(1000, -78, 'middle', 32, 'label', 'BEST LAP') + slots(0, -54, 0.72, 6, 96),\r
    update(p, c, v) {\r
      if (c.delta == null) return;\r
      const d = clamp(c.delta, -99.99, 99.99), str = (d < 0 ? '-' : '+') + Math.abs(d).toFixed(2);\r
      centre(p, v, str, 6, 1000, -54, 0.68, 89, d <= 0 ? 'var(--fast)' : 'var(--slow)');\r
    },\r
    when: (c) => c.delta != null });\r
\r
  // Drag shift bars (no lamps, so the moment can be judged exactly): a long flat bar that fills smoothly with the\r
  // revs; good, perfect and over-rev windows are always faintly shown and the bar glows in the game's rating colour\r
  // inside them; on top the word under it names the rating (GOOD, PERFECT, OVER REV). Across the top or up the left.\r
  const barBox = (pos, v, th, pad) => v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
  const hudBar = (pos, v) => {\r
    const th = 14, bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 3, track: 'var(--dim)', trackOp: 0.35, tick: 'var(--dim)', fill: 'var(--bar)',\r
      marker: \`<rect x="-2" y="-12" width="4" height="\${th + 24}" fill="currentColor"/>\` });\r
    const box = barBox(pos, v, th, 50), mid = pos.x + pos.len / 2;\r
    const word = v ? '' : \`<text data-p="t" x="\${mid}" y="\${pos.y + th + 36}" text-anchor="middle" fill="var(--dim)" font-size="24" letter-spacing="6" \${LETTERS} transform="translate(\${mid} 0) scale(1.25 1) translate(\${-mid} 0)">SHIFT</text>\`;\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', minText: 10,\r
      colors: { bar: ['glow', '#19d9f3'], ...R.h.ZONE_COLORS, dim: ['base', '#5d6478'] },\r
      svg: () => bar.svg() + word,\r
      update(p, c, vw) {\r
        const zone = bar.update(p, c, vw);\r
        if (!p.t) return;\r
        const w = { good: 'GOOD', perfect: 'PERFECT', over: 'OVER REV' }[zone] || 'SHIFT';\r
        if (p.t.textContent !== w) p.t.textContent = w;\r
        attr(vw, 'tc', p.t, 'fill', zone ? \`var(--\${zone})\` : 'var(--dim)');\r
      } };\r
  };\r
  parts.shift = hudBar(R.h.DRAG_TOP, false);\r
  parts.shiftleft = hudBar(R.h.DRAG_LEFT, true);\r
\r
  R.addSet({\r
    id: ID, name: 'Flux HUD', order: 80,\r
    defs: \`<clipPath id="\${ID}-cres"><path d="\${crescent}"/></clipPath>\`,\r
    palette: { base: '#5d6478', dark: '#000000', line: '#f4f4f4', light: '#f4f4f4', text: '#f4f4f4', accent: '#1fd67e', warn: '#ff3b3b', glow: '#19d9f3', nitro: '#f7a90c' },\r
    palettes: {\r
      original: {},\r
      ice: { base: '#4f6a7d', line: '#d8f6ff', text: '#e8fbff', light: '#e8fbff', accent: '#7fe3ff', warn: '#ff5f7a', glow: '#7fe3ff', nitro: '#b8f1ff' },\r
      midnight: { base: '#4a4f7a', line: '#dcdcff', text: '#eeeeff', light: '#eeeeff', accent: '#8f7bff', warn: '#ff4f9a', glow: '#8f7bff', nitro: '#ff7ad9' },\r
      sunset: { base: '#7a5a4f', line: '#ffe3c4', text: '#fff1dc', light: '#fff1dc', accent: '#ffc23d', warn: '#ff3b3b', glow: '#ff7a1a', nitro: '#ffd23f' },\r
      toxic: { base: '#4f6a52', line: '#eaffea', text: '#eaffea', light: '#eaffea', accent: '#7dff6a', warn: '#ff3dbb', glow: '#7dff6a', nitro: '#f4ff5e' },\r
      gold: { base: '#6a5a3c', line: '#ffe7b0', text: '#ffe7b0', light: '#ffe7b0', accent: '#d4a017', warn: '#ff4a2a', glow: '#ffc23d', nitro: '#ff9354' },\r
      mono: { base: '#5a5a5a', line: '#ffffff', text: '#ffffff', light: '#ffffff', accent: '#ffffff', warn: '#ff2a2a', glow: '#ffffff', nitro: '#bdbdbd' },\r
      // the last one is the crazy one\r
      candy: { base: '#7a3aa0', line: '#00f0ff', text: '#fff200', light: '#fff200', accent: '#39ff14', warn: '#ff2bd6', glow: '#ff5fd2', nitro: '#39ff14' },\r
    },\r
    themes: { original: { palette: {} } },\r
    // Bottom of a list is drawn first.\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.readout', children: ['speed', 'unit', 'gear', 'lamps', 'frame'] },\r
      { folder: 'folder.gauges', children: ['tach', 'rpmbar', 'nitrous', 'nosbar'] },\r
    ],\r
    parts,\r
  });\r
})();\r
`;export{e as default};