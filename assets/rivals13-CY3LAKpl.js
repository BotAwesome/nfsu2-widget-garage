var e=`// Rivals (2013) | Widget Garage\r
// DE: Nachgebauter Tacho aus NFS Rivals (2013): Drehzahl als Hufeisenband mit breiten Ziffern, kleines Nitro-Rundinstrument, Ladedruck als Bogenleiste.\r
// EN: A redraw of the NFS Rivals (2013) gauge: a horseshoe rev band with wide numbers, a small nitrous dial and a curved boost bar.\r
(function () {\r
  'use strict';\r
  const R = globalThis.WidgetGarageRuntime;\r
  const { clamp, f1, pt, arc, attr, text } = R.h;\r
  // drawn in the pixels of the model around the middle of the horseshoe (0,0), K = size on the 1920 x 1080 picture\r
  const ID = 'rivals13', K = 0.44, O = [1685, 919];\r
  const palette = { base: '#949599', dark: '#0b0d11', line: '#ffffff', light: '#e6e8eb', text: '#ffffff', accent: '#f8981d', warn: '#dc2b22', glow: '#f8981d', nitro: '#639fd5' };\r
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';\r
  const C = { ink: ['dark'], off: ['base'], line: ['line'], label: ['light'], digits: ['text'], needle: ['glow'], orange: ['accent'], red: ['warn'], on: ['nitro'] };\r
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];\r
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));\r
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });\r
  const EDGE = 'stroke="var(--ink)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"';\r
\r
  // rev scale: 0 at 145 degrees, the end 250.5 degrees further; the band is closed by caps a little beyond both ends\r
  const A0 = 145, SWEEP = 250.5, END = A0 + SWEEP, CAP0 = 135.5, CAP1 = 404.5, RO = 300.3, RI = 226.8;\r
  const angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);\r
  const P = (r, a, cx = 0, cy = 0) => pt(cx, cy, r, a).map(f1).join(' ');\r
\r
  // Digits drawn as lines in a field (ox, oy, w, h) with stroke s and round corners cr. 'wide' is the style of the\r
  // rev numbers (a plain bar for the one), the other the condensed style of the speed (a one with a flag).\r
  const rp = (pts, rad, closed) => {\r
    const n = pts.length, rs = Array.isArray(rad) ? rad : pts.map(() => rad);\r
    const cut = pts.map((p, i) => {\r
      const r = !closed && (i === 0 || i === n - 1) ? 0 : rs[i];\r
      const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];\r
      const da = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, db = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, d = Math.min(r, da / 2, db / 2);\r
      return [[p[0] + ((a[0] - p[0]) / da) * d, p[1] + ((a[1] - p[1]) / da) * d], [p[0] + ((b[0] - p[0]) / db) * d, p[1] + ((b[1] - p[1]) / db) * d]];\r
    });\r
    const q = (a) => \`\${f1(a[0])} \${f1(a[1])}\`;\r
    if (closed) return \`M\${q(cut[0][1])}\${pts.slice(1).map((p, j) => \`L\${q(cut[j + 1][0])}Q\${q(p)} \${q(cut[j + 1][1])}\`).join('')}L\${q(cut[0][0])}Q\${q(pts[0])} \${q(cut[0][1])}Z\`;\r
    return \`M\${q(pts[0])}\${pts.slice(1, -1).map((p, j) => \`L\${q(cut[j + 1][0])}Q\${q(p)} \${q(cut[j + 1][1])}\`).join('')}L\${q(pts[n - 1])}\`;\r
  };\r
  const glyph = (ch, ox, oy, w, h, s, cr, wide) => {\r
    const L = ox + s / 2, Rr = ox + w - s / 2, T = oy + s / 2, B = oy + h - s / 2, hh = B - T, M = (T + B) / 2, ww = Rr - L, X = ox + w, Y = oy + h;\r
    switch (ch) {\r
      case '0': return rp([[L, T], [Rr, T], [Rr, B], [L, B]], cr, true);\r
      case '1': return wide ? \`M\${f1(ox + s / 2)} \${f1(oy)}V\${f1(Y)}\` : \`\${rp([[L, T + hh * 0.2], [Rr, T], [Rr, B]], 2)}M\${f1(Rr)} \${f1(B)}V\${f1(Y)}\`;\r
      case '2': return rp([[L, T + hh * 0.25], [L, T], [Rr, T], [Rr, M - hh * 0.06], [L, B], [X, B]], [0, cr, cr, cr * 0.7, 3, 0]);\r
      case '3': return \`\${rp([[ox, T], [Rr, T], [Rr, B], [ox, B]], [0, cr, cr, 0])}M\${f1(ox + w * 0.3)} \${f1(M)}H\${f1(Rr)}\`;\r
      case '4': { const st = ox + w * 0.68; return rp([[st, Y], [st, T], [L, T + hh * 0.7], [X, T + hh * 0.7]], [0, 0, 2, 0]); }\r
      case '5': return rp([[X, T], [L, T], [L, M], [Rr, M], [Rr, B], [L, B], [L, B - hh * 0.2]], [0, 2, 3, cr, cr, cr, 0]);\r
      case '6': return rp([[X, T], [L, T], [L, B], [Rr, B], [Rr, M], [L, M]], [0, cr, cr, cr, cr, 0]);\r
      case '7': return rp([[ox, T], [Rr, T], [ox + w * 0.3, Y]], [0, 2, 0]);\r
      case '8': { const m = T + hh * 0.47; return \`\${rp([[L, T], [Rr, T], [Rr, m], [L, m]], cr, true)}\${rp([[L, m], [Rr, m], [Rr, B], [L, B]], cr, true)}\`; }\r
      case '9': return rp([[ox, B], [Rr, B], [Rr, T], [L, T], [L, M], [Rr, M]], [0, cr, cr, cr, cr, 0]);\r
      case 'N': return rp([[L, Y], [L, T], [Rr, B], [Rr, oy]], 0);\r
      case 'R': return \`\${rp([[L, Y], [L, T], [Rr, T], [Rr, M], [L, M]], [0, 0, cr, cr, 0])}M\${f1(ox + w * 0.45)} \${f1(M)}L\${f1(Rr)} \${f1(Y)}\`;\r
      case '-': return \`M\${f1(ox)} \${f1(M)}H\${f1(X)}\`;\r
      case '+': return \`M\${f1(ox)} \${f1(M)}H\${f1(X)}M\${f1(ox + w / 2)} \${f1(M - w / 2)}V\${f1(M + w / 2)}\`;\r
      case '.': return \`M\${f1(ox + w / 2)} \${f1(Y - s)}V\${f1(Y)}\`;\r
      default: return '';\r
    }\r
  };\r
  // widths of the characters of a style, and a string laid out around the middle x\r
  const widths = (st) => (ch) => (ch === '1' ? st.one : ch === '.' ? st.dot : st.w);\r
  const layout = (str, st, cx) => {\r
    const wd = widths(st), total = [...str].reduce((a, ch) => a + wd(ch), 0) + st.gap * (str.length - 1);\r
    let x = cx - total / 2;\r
    return [...str].map((ch) => { const o = x; x += wd(ch) + st.gap; return [ch, o, wd(ch)]; });\r
  };\r
  // number paths for the rev scale, one string path\r
  const NUM = { w: 38, one: 8, dot: 8, gap: 6, h: 34, s: 8, cr: 9 };\r
  const numPath = (str, cx, cy) => layout(str, NUM, cx).map(([ch, ox, w]) => glyph(ch, ox, cy - NUM.h / 2, w, NUM.h, NUM.s, NUM.cr, true)).join('');\r
  const SPD = { w: 44, one: 30, dot: 8, gap: 7, h: 103, s: 14, cr: 13 }, SPD_X = 1, SPD_Y = 152.5;\r
  const GR = { w: 26, one: 17, dot: 8, gap: 0, h: 49, s: 9, cr: 6 }, GR_X = 24.4, GR_Y = 70.5;\r
  const LAPS = { w: 28, one: 18, dot: 9, gap: 6, h: 48, s: 9, cr: 7 };\r
\r
  const STROKE = 'fill="none" stroke-linejoin="round" stroke-linecap="butt"';\r
  const setGlyphs = (v, p, key, count, st, str, cx, oy) => {\r
    const k = \`g\${key}\`, t = String(str);\r
    if (v.cache[k] === t) return;\r
    v.cache[k] = t;\r
    const lay = layout(t, st, cx);\r
    for (let i = 0; i < count; i++) {\r
      const g = lay[i];\r
      attr(v, \`\${key}d\${i}\`, p[\`\${key}\${i}\`], 'd', g ? glyph(g[0], g[1], oy, g[2], st.h, st.s, st.cr, false) : '');\r
    }\r
  };\r
  const cells = (key, count, st, col) => \`<g \${STROKE} stroke="\${col}" stroke-width="\${st.s}">\${Array.from({ length: count }, (_, i) => \`<path data-p="\${key}\${i}"/>\`).join('')}</g>\`;\r
\r
  // the small cog beside the gear: 18 teeth, a hole in the middle\r
  const COG = (() => {\r
    const pts = [];\r
    for (let i = 0; i < 18; i++) {\r
      const a = i * 20;\r
      pts.push(P(21.5, a - 6.5), P(26, a - 2.8), P(26, a + 2.8), P(21.5, a + 6.5));\r
    }\r
    return \`M\${pts.join('L')}ZM-9.8 0a9.8 9.8 0 1 0 19.6 0a9.8 9.8 0 1 0 -19.6 0Z\`;\r
  })();\r
\r
  // small nitrous dial: its middle and the 0.. 1 scale of 270 degrees\r
  const NC = [-516.1, 107.3], NR = 143.2, NB = 122.6, N0 = 135, NSW = 270;\r
  // the boost bar: the arc is concentric to the horseshoe\r
  const BR = 409, BA = 34.8, WR = 431.5;\r
  const lab = (s, x, y, size, extra = '') => \`<text transform="translate(\${x} \${y}) scale(.8 1)" text-anchor="middle" font-size="\${size}" fill="var(--label)" \${FONT} \${extra}>\${s}</text>\`;\r
  const lens = (r0, r1, hw) => \`M\${r0} 0C\${f1(r0 + (r1 - r0) * 0.12)} \${-hw} \${f1(r0 + (r1 - r0) * 0.55)} \${-hw} \${r1} 0C\${f1(r0 + (r1 - r0) * 0.55)} \${hw} \${f1(r0 + (r1 - r0) * 0.12)} \${hw} \${r0} 0Z\`;\r
\r
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;\r
  const dragBar = (pos, v) => {\r
    const th = 22, pad = 60;\r
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 4, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--line)', fill: 'var(--label)', marker: mark(th) });\r
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];\r
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'label'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };\r
  };\r
\r
  const parts = {\r
    // dark glass: the horseshoe with the opening below it for the readout\r
    dial: part({\r
      kind: 'deco', box: [-306, -306, 612, 620], colors: pick('ink'),\r
      svg: () => \`<path d="M\${P(304, CAP0)}A304 304 0 1 1 \${P(304, CAP1)}L150 300Q146 312 130 312H-130Q-146 312 -150 300Z" fill="var(--ink)" fill-opacity=".7"/>\`,\r
    }),\r
    // glass behind the nitrous dial, only with nitrous\r
    face: part({\r
      kind: 'deco', box: [-666, -43, 300, 316], when: (c) => c.hasNos, colors: pick('ink'),\r
      svg: () => \`<path d="M\${f1(NC[0] - 148)} \${f1(NC[1])}A148 148 0 0 1 \${f1(NC[0] + 148)} \${f1(NC[1])}V254Q\${f1(NC[0] + 148)} 272 \${f1(NC[0] + 130)} 272H\${f1(NC[0] - 130)}Q\${f1(NC[0] - 148)} 272 \${f1(NC[0] - 148)} 254Z" fill="var(--ink)" fill-opacity=".7"/>\`,\r
    }),\r
    // the two white lines of the horseshoe, closed by a short line at both ends\r
    frame: part({\r
      kind: 'deco', box: [-306, -306, 612, 527], colors: pick('line'),\r
      svg: () => \`<g fill="none" stroke="var(--line)" stroke-linecap="round" stroke-linejoin="round">\r
        <path d="\${arc(0, 0, RO, CAP0, CAP1)}" stroke-width="7.5"/><path d="\${arc(0, 0, RI, CAP0, CAP1)}" stroke-width="6.3"/>\r
        <path d="M\${P(RI, CAP0)}L\${P(RO, CAP0)}M\${P(RI, CAP1)}L\${P(RO, CAP1)}" stroke-width="4.4"/></g>\`,\r
    }),\r
    // ticks (dark with a white core), numbers, RPM label and the red end of the scale\r
    scale: part({\r
      kind: 'rpm', box: [-300, -300, 600, 492], minText: 23, colors: pick('ink', 'line', 'digits', 'label', 'red'),\r
      svg: () => \`<path data-p="arc" fill="none" stroke="var(--red)" stroke-width="8"/><g data-p="ticks"></g>\r
        <g data-p="nums" \${STROKE} stroke="var(--digits)" stroke-width="\${NUM.s}"></g>\r
        <text x="-1" y="-104.2" text-anchor="middle" font-size="26" letter-spacing="5" fill="var(--label)" \${FONT}>RPM</text>\r
        <text x="-2" y="-87.1" text-anchor="middle" font-size="23" letter-spacing="2" fill="var(--label)" \${FONT}>x1000</text>\`,\r
      update(p, c, v) {\r
        const key = \`\${c.dialMax}|\${c.redline}\`;\r
        if (v.cache.scaleKey === key) return;\r
        v.cache.scaleKey = key;\r
        const dm = Math.max(1000, c.dialMax), step = dm > 10000 ? 2000 : 1000;\r
        attr(v, 'arc', p.arc, 'd', c.redline < dm - 1 ? arc(0, 0, 217.8, angle(c, c.redline), END) : '');\r
        let t = '', n = '';\r
        for (let rpm = 0; rpm <= dm + 0.5; rpm += 1000) {\r
          const a = angle(c, rpm), [x, y] = pt(0, 0, 222, a);\r
          t += \`<g transform="translate(\${f1(x)} \${f1(y)}) rotate(\${f1(a)})"><rect x="-11" y="-4" width="22" height="8" fill="var(--ink)"/><rect x="-8" y="-1.75" width="16" height="3.5" fill="var(--line)"/></g>\`;\r
          if (rpm % step === 0) { const [nx, ny] = pt(0, 0, rpm >= 10000 ? 267.5 : 263.5, a); n += numPath(String(rpm / 1000), nx, ny); }\r
        }\r
        p.ticks.innerHTML = t;\r
        p.nums.innerHTML = \`<path d="\${n}"/>\`;\r
      },\r
    }),\r
    // tapered needle like the model, tail a little past the middle\r
    needle: part({\r
      kind: 'rpm', box: [-290, -290, 580, 580], colors: pick('needle'),\r
      svg: () => \`<path data-p="n" d="\${lens(-12, 284, 6.3)}" fill="var(--needle)"/>\`,\r
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },\r
    }),\r
    // the model has no shift lamp: the cog beside the gear turns steadily red at the shift point\r
    shiftlamp: part({\r
      kind: 'shift', box: [-54, 66, 53, 53], colors: pick('label', 'red'),\r
      svg: () => \`<path data-p="l" transform="translate(-27.4 92.8)" d="\${COG}" fill="var(--label)" fill-rule="evenodd" opacity=".55"/>\`,\r
      update(p, c, v) { attr(v, 'lf', p.l, 'fill', c.shift ? 'var(--red)' : 'var(--label)'); attr(v, 'lo', p.l, 'opacity', c.shift ? '1' : '0.55'); },\r
    }),\r
    gear: part({\r
      kind: 'gear', box: [10, 70, 30, 50], colors: pick('digits'),\r
      svg: () => cells('g', 1, GR, 'var(--digits)'),\r
      update(p, c, v) { setGlyphs(v, p, 'g', 1, GR, c.gearText, GR_X, GR_Y); },\r
    }),\r
    // the thin line over the speed and the big condensed digits\r
    speed: part({\r
      kind: 'speed', box: [-78, 132, 160, 126], colors: pick('digits', 'line'),\r
      svg: () => \`<path d="M-74 135.8H75.5" stroke="var(--line)" stroke-width="5.4"/>\${cells('s', 3, SPD, 'var(--digits)')}\`,\r
      update(p, c, v) { setGlyphs(v, p, 's', 3, SPD, String(Math.round(clamp(c.speed, 0, 999))), SPD_X, SPD_Y); },\r
    }),\r
    unit: part({\r
      kind: 'speed', box: [-45, 265, 100, 36], minText: 40, colors: pick('digits'),\r
      svg: () => \`<text data-p="t" transform="translate(5 297) scale(.65 1)" text-anchor="middle" font-size="40" fill="var(--digits)" \${FONT}>KM/H</text>\`,\r
      update(p, c, v) { text(v, 't', p.t, c.unitText); },\r
    }),\r
    // the small nitrous dial of the model: the blue arc fills with the nitrous, the needle points at its end\r
    nitrous: part({\r
      kind: 'nitrous', box: [-666, -76, 300, 342], minText: 26, when: (c) => c.hasNos, colors: pick('line', 'label', 'digits', 'on', 'needle'),\r
      svg: () => \`<g fill="none" stroke="var(--line)" stroke-linecap="round" stroke-linejoin="round"><path d="\${arc(NC[0], NC[1], NR, 132.5, 407.5)}" stroke-width="8.3"/>\r
          <path d="M\${P(111.5, 132.5, NC[0], NC[1])}L\${P(NR + 2, 132.5, NC[0], NC[1])}M\${P(111.5, 407.5, NC[0], NC[1])}L\${P(NR + 2, 407.5, NC[0], NC[1])}" stroke-width="4.4"/></g>\r
        <path d="\${arc(NC[0], NC[1], NB, N0, N0 + NSW)}" fill="none" stroke="var(--on)" stroke-width="22" opacity=".28"/>\r
        <path data-p="f" fill="none" stroke="var(--on)" stroke-width="22"/>\r
        <g transform="translate(\${NC[0]} \${NC[1]})"><path data-p="n" d="\${lens(9, 138, 3.5)}" fill="var(--needle)"/></g>\r
        \${lab('0', -635.3, 242, 32)}\${lab('1', -393.6, 242, 32)}\${lab('1/2', -514, -48, 28)}\r
        <text transform="translate(-536.7 253.5) scale(.55 1)" text-anchor="middle" font-size="61" fill="var(--digits)" \${FONT}>N</text>\r
        <text transform="translate(-512.3 261) scale(.55 1)" text-anchor="middle" font-size="29" fill="var(--digits)" \${FONT}>2</text>\r
        <text transform="translate(-488.4 253.5) scale(.55 1)" text-anchor="middle" font-size="61" fill="var(--digits)" \${FONT}>O</text>\`,\r
      update(p, c, v) {\r
        const n = clamp(c.nos, 0, 1);\r
        attr(v, 'fd', p.f, 'd', n > 0.002 ? arc(NC[0], NC[1], NB, N0, N0 + NSW * n) : '');\r
        attr(v, 'nr', p.n, 'transform', \`rotate(\${f1(N0 + NSW * n)})\`);\r
      },\r
    }),\r
    // the damage bar of the model (NFSU2 has no damage): here the boost, filling from the bottom up\r
    boost: part({\r
      kind: 'boost', box: [298, -250, 196, 508], minText: 26, when: (c) => c.turbo, colors: pick('ink', 'off', 'line', 'label', 'orange'),\r
      svg: () => {\r
        const seg = (a0, a1) => arc(0, 0, WR, a0, a1), ye = f1(WR * Math.sin((BA * Math.PI) / 180)), xe = f1(WR * Math.cos((BA * Math.PI) / 180));\r
        const lines = \`\${seg(-BA + 0.6, -13.5)}\${seg(-11, 11)}\${seg(13.5, BA - 0.6)}\`;\r
        const hooks = \`M\${xe} \${-ye}H303M\${xe} \${ye}H303\`;\r
        return \`<path d="\${arc(0, 0, BR, -BA, BA)}" fill="none" stroke="var(--ink)" stroke-opacity=".6" stroke-width="30"/>\r
          <path d="\${arc(0, 0, BR, -BA, BA)}" fill="none" stroke="var(--off)" stroke-opacity=".55" stroke-width="22"/>\r
          <path data-p="f" fill="none" stroke="var(--orange)" stroke-width="22"/>\r
          <g fill="none" stroke="var(--ink)" stroke-opacity=".5" stroke-width="12"><path d="\${lines}"/><path d="\${hooks}" stroke-width="9"/></g>\r
          <g fill="none" stroke="var(--line)" stroke-width="7"><path d="\${lines}"/><path d="\${hooks}" stroke-width="4.4"/></g>\r
          <g transform="translate(362 2.3)" fill="none" stroke="var(--line)" stroke-width="4" stroke-linecap="round"><circle r="17" fill="var(--ink)" fill-opacity=".6"/><path d="M0 0L9 -9"/><circle r="2.8" fill="var(--line)" stroke="none"/></g>\r
          \${lab('1', 393, -222, 28, EDGE)}\${lab('1/2', 464, 12, 26, EDGE)}\${lab('0', 393, 250.5, 28, EDGE)}\`;\r
      },\r
      update(p, c, v) { const b = clamp(c.boost, 0, 1); attr(v, 'fd', p.f, 'd', b > 0.002 ? arc(0, 0, BR, BA - 2 * BA * b, BA) : ''); },\r
    }),\r
    // time against the best lap, in a field over the nitrous dial: blue when faster, orange when slower\r
    delta: part({\r
      kind: 'delta', box: [-668, -206, 194, 108], minText: 26, colors: { ...pick('ink', 'label'), fast: ['nitro', palette.nitro], slow: ['accent', palette.accent] }, when: (c) => c.delta !== null,\r
      svg: () => \`<rect x="-666" y="-204" width="190" height="104" rx="8" fill="var(--ink)" fill-opacity=".7"/>\r
        \${lab('BEST LAP', -571, -172, 26).replace('scale(.8 1)', 'scale(.85 1)')}\r
        <g data-p="d" style="--lap:var(--fast)" \${STROKE} stroke="var(--lap)" stroke-width="\${LAPS.s}"><path data-p="x"/><path data-p="y"/><path data-p="p"/><path data-p="z0"/><path data-p="z1"/></g>\`,\r
      update(p, c, v) {\r
        if (c.delta === null) return;\r
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2), key = \`\${slow}\${t}\`;\r
        attr(v, 'd', p.d, 'style', \`--lap:var(--\${slow ? 'slow' : 'fast'})\`);\r
        if (v.cache.lapKey === key) return;\r
        v.cache.lapKey = key;\r
        const str = \`\${slow ? '+' : '-'}\${t[0]}.\${t.slice(2)}\`, lay = layout(str, { w: LAPS.w, one: LAPS.one, dot: LAPS.dot, gap: LAPS.gap }, -571), oy = -160;\r
        const sign = lay[0], dot = lay[2];\r
        attr(v, 'x', p.x, 'd', glyph(sign[0], sign[1], oy, sign[2], LAPS.h, LAPS.s, LAPS.cr, false));\r
        attr(v, 'y', p.y, 'd', glyph(lay[1][0], lay[1][1], oy, lay[1][2], LAPS.h, LAPS.s, LAPS.cr, false));\r
        attr(v, 'p', p.p, 'd', glyph('.', dot[1], oy, 9, LAPS.h, LAPS.s, LAPS.cr, false));\r
        attr(v, 'z0', p.z0, 'd', glyph(lay[3][0], lay[3][1], oy, lay[3][2], LAPS.h, LAPS.s, LAPS.cr, false));\r
        attr(v, 'z1', p.z1, 'd', glyph(lay[4][0], lay[4][1], oy, lay[4][2], LAPS.h, LAPS.s, LAPS.cr, false));\r
      },\r
    }),\r
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown\r
    shift: dragBar(R.h.DRAG_TOP, false),\r
    shiftleft: dragBar(R.h.DRAG_LEFT, true),\r
  };\r
  R.addSet({\r
    id: ID, name: 'Rivals (2013)', order: 28, defs: '', palette, parts,\r
    themes: { original: { palette: {} } },\r
    palettes: {\r
      original: {},\r
      midnight: { base: '#6f77b8', dark: '#05060f', line: '#c7ccff', light: '#9aa6ff', text: '#e8ebff', accent: '#ff7ad9', warn: '#ff4d7d', glow: '#ff9a5a', nitro: '#5ad1ff' },\r
      ice: { base: '#7fa3b8', dark: '#04090d', line: '#e8f8ff', light: '#9fe0ff', text: '#ffffff', accent: '#4fc6ff', warn: '#ff5a70', glow: '#ffffff', nitro: '#7fe9ff' },\r
      rose: { base: '#b0829a', dark: '#0d0509', line: '#ffe0ee', light: '#ffb3d6', text: '#fff0f6', accent: '#ffd98f', warn: '#d9203c', glow: '#ff5c9c', nitro: '#ff7fb0' },\r
      sunset: { base: '#b08a68', dark: '#0d0604', line: '#ffe6cc', light: '#ffc27a', text: '#fff1de', accent: '#ffd23f', warn: '#d62020', glow: '#ff6a2a', nitro: '#ff9f3f' },\r
      toxic: { base: '#7da36a', dark: '#040803', line: '#e6ffd0', light: '#b2ff8a', text: '#f4ffe6', accent: '#f2ff5e', warn: '#e0207f', glow: '#58e03a', nitro: '#2fdc6a' },\r
      mono: { base: '#9a9a9a', dark: '#050505', line: '#ffffff', light: '#cfcfcf', text: '#ffffff', accent: '#e0e0e0', warn: '#d22a2a', glow: '#bdbdbd', nitro: '#8a8a8a' },\r
      candy: { base: '#8a4ad0', dark: '#12001f', line: '#ff5fd2', light: '#00f0ff', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#ffffff', nitro: '#00f0ff' },\r
    },\r
    // top of a list = drawn last\r
    layout: [\r
      { folder: 'folder.extras', children: ['delta'] },\r
      { folder: 'folder.scale', children: ['needle', 'shiftlamp', 'scale', 'frame'] },\r
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },\r
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },\r
      { folder: 'folder.housing', children: ['face', 'dial'] },\r
    ],\r
  });\r
})();\r
`;export{e as default};