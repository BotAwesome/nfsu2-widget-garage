var e=`// Hot Pursuit 2 (2002) | Widget Garage
// DE: Nachgebauter Tacho aus NFS Hot Pursuit 2 (2002): breites dunkles Drehzahlband mit blauer Nadel, runde Nabe mit Gang und Schaltlicht, orange Digitalanzeige.
// EN: A redraw of the NFS Hot Pursuit 2 (2002) gauge: a wide dark rev band with a light blue needle, a round hub with gear and shift light, orange digital speed.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;
  // drawn in the pixels of the model around the middle of the hub (0,0), K = size on the 1920 x 1080 picture
  const ID = 'hotpursuit02', K = 0.43, O = [1706, 952];
  const palette = { base: '#525053', dark: '#231f20', line: '#60b9d1', light: '#818386', text: '#60b9d1', accent: '#f98d21', warn: '#cb212a', glow: '#60b9d1', nitro: '#6fc4ee' };
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const C = { band: ['base'], ink: ['dark'], tick: ['line'], ring: ['light'], num: ['text'], needle: ['glow'], red: ['warn'], lamp: ['warn'], orange: ['accent'], hot: ['accent'], on: ['nitro'] };
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });
  const P = (cx, cy, r, a) => pt(cx, cy, r, a).map(f1).join(' ');
  // a piece of a ring between two radii and two angles (degrees clockwise, a1 > a0)
  const sector = (cx, cy, ri, ro, a0, a1) => \`M\${P(cx, cy, ro, a0)}A\${ro} \${ro} 0 0 1 \${P(cx, cy, ro, a1)}L\${P(cx, cy, ri, a1)}A\${ri} \${ri} 0 0 0 \${P(cx, cy, ri, a0)}Z\`;

  // The rev band is a ring a little below the hub: 0 rpm at 148.5 degrees, the end of the dial 160 degrees further.
  const BC = [0, 8.5], BI = 319.5, BO = 431, BR = 445, A0 = 148.5, SWEEP = 160, END = A0 + SWEEP;
  const angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);

  // The slanted techno digits and letters of the model as lines in a field of w x h, with cut corners.
  const shape = (ch, w, h, s) => {
    const l = s / 2, r = w - l, b = h - l, m = h / 2, q = s * 0.5, n = (...a) => a.map(f1).join(' ');
    switch (ch) {
      case '0': return \`M\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, l + q)}Z\`;
      case '1': return \`M\${n(r - s * 1.6, l)}L\${n(r - s * 0.35, l)}L\${n(r - s * 0.35, h + s)}\`;
      case '2': return \`M\${n(l, h * 0.3)}L\${n(l, l + q)}L\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(l, h * 0.7)}L\${n(l, b)}L\${n(w, b)}\`;
      case '3': return \`M\${n(l, h * 0.28)}L\${n(l, l + q)}L\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(r - q, m)}L\${n(w * 0.34, m)}M\${n(r - q, m)}L\${n(r, m + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, h * 0.72)}\`;
      case '4': return \`M\${n(r - s * 0.4, l)}L\${n(l, h * 0.62)}L\${n(l, h * 0.74)}L\${n(w, h * 0.74)}M\${n(r, h * 0.4)}L\${n(r, h + s)}\`;
      case '5': return \`M\${n(w, l)}L\${n(l, l)}L\${n(l, m)}L\${n(r - q, m)}L\${n(r, m + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, h * 0.74)}\`;
      case '6': return \`M\${n(w * 0.94, l)}L\${n(l + q, l)}L\${n(l, l + q)}L\${n(l, b - q)}L\${n(l + q, b)}L\${n(r - q, b)}L\${n(r, b - q)}L\${n(r, m + q)}L\${n(r - q, m)}L\${n(l, m)}\`;
      case '7': return \`M\${n(l, h * 0.3)}L\${n(l, l)}L\${n(r, l)}L\${n(r, h * 0.2)}L\${n(w * 0.3 - (r - w * 0.3) * 0.25, h * 1.2)}\`;
      case '8': return \`M\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, l + q)}ZM\${n(l, m)}L\${n(r, m)}\`;
      case '9': return \`M\${n(w * 0.06, b)}L\${n(r - q, b)}L\${n(r, b - q)}L\${n(r, l + q)}L\${n(r - q, l)}L\${n(l + q, l)}L\${n(l, l + q)}L\${n(l, m - q)}L\${n(l + q, m)}L\${n(r, m)}\`;
      case 'N': return \`M\${n(l, h + s)}L\${n(l, l * 0.7)}L\${n(r, h - l * 0.7)}L\${n(r, -s)}\`;
      case 'R': return \`M\${n(l, h + s)}L\${n(l, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(r - q, m)}L\${n(l, m)}M\${n(w * 0.5, m)}L\${n(r + (r - w * 0.5) * 0.4, h * 1.2)}\`;
      case 'K': return \`M\${n(l, l)}L\${n(l, b)}M\${n(r, l)}L\${n(l + s * 0.6, m)}L\${n(r, b)}\`;
      case 'M': return \`M\${n(l, b)}L\${n(l, l)}L\${n(w / 2, m * 1.1)}L\${n(r, l)}L\${n(r, b)}\`;
      case 'P': return \`M\${n(l, b)}L\${n(l, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(r - q, m)}L\${n(l, m)}\`;
      case 'H': return \`M\${n(l, l)}L\${n(l, b)}M\${n(r, l)}L\${n(r, b)}M\${n(l, m)}L\${n(r, m)}\`;
      case '/': return \`M\${n(r, l)}L\${n(l, b)}\`;
      case '-': return \`M\${n(0, m)}L\${n(w, m)}\`;
      case '+': return \`M\${n(0, m)}L\${n(w, m)}M\${n(w / 2, m - w / 2)}L\${n(w / 2, m + w / 2)}\`;
      default: return '';
    }
  };
  // Every glyph is drawn twice: the dark edge below, the colour on top; both cut at the height of the field so slanted
  // lines end level. The group leans 13 degrees around the middle of the field.
  const SLANT = 0.2309;
  const lean = (x, y, h) => \`matrix(1 0 -\${SLANT} 1 \${f1(x + (SLANT * h) / 2)} \${f1(y)})\`;
  const HS = [32, 38, 47];
  const CLIPS = HS.map((h) => \`<clipPath id="\${ID}-c\${h}"><path d="M-20 0H300V\${h}H-20Z"/></clipPath><clipPath id="\${ID}-e\${h}"><path d="M-20 -2.5H300V\${h + 2.5}H-20Z"/></clipPath>\`).join('');
  // glyph fields that are filled with new characters while driving: o = { x, y, w, h, s, step, e (edge, 0 = none), col }
  const cells = (key, count, o) => \`<g transform="\${lean(o.x, o.y, o.h)}" fill="none" stroke-miterlimit="3">\${(o.e ? ['e', 'c'] : ['c']).map((l) => \`<g clip-path="url(#\${ID}-\${l}\${o.h})">\${Array.from({ length: count }, (_, i) =>
    \`<path data-p="\${key}\${l}\${i}" transform="translate(\${f1(i * o.step)} 0)" stroke="var(--\${l === 'e' ? 'ink' : o.col})" stroke-width="\${l === 'e' ? o.s + o.e : o.s}"/>\`).join('')}</g>\`).join('')}</g>\`;
  const setCells = (v, p, key, count, o, str) => {
    const t = String(str).padEnd(count, ' ').slice(0, count);
    if (v.cache[\`t\${key}\`] === t) return;
    v.cache[\`t\${key}\`] = t;
    for (let i = 0; i < count; i++) { const d = shape(t[i], o.w, o.h, o.s); if (o.e) attr(v, \`\${key}e\${i}\`, p[\`\${key}e\${i}\`], 'd', d); attr(v, \`\${key}c\${i}\`, p[\`\${key}c\${i}\`], 'd', d); }
  };
  const rightAlign = (v, str, count) => String(str).padStart(count, ' ').slice(-count);
  // fixed text in the same glyphs, centred on (cx, cy): the numbers of the rev scale
  const glyphs = (str, cx, cy, o) => {
    const wc = str.length > 1 ? o.w2 : o.w, pitch = wc + (str.length > 1 ? 10 : 5), x0 = cx - (pitch * (str.length - 1) + wc) / 2, y0 = cy - o.h / 2;
    const one = (l, col, sw) => [...str].map((ch, i) => \`<g transform="\${lean(x0 + i * pitch, y0, o.h)}" fill="none" stroke-miterlimit="3"><g clip-path="url(#\${ID}-\${l}\${o.h})"><path d="\${shape(ch, wc, o.h, o.s)}" stroke="\${col}" stroke-width="\${sw}"/></g></g>\`).join('');
    return one('e', 'var(--ink)', o.s + o.e) + one('c', 'var(--num)', o.s);
  };
  const NUM = { w: 36, w2: 28, h: 38, s: 6.5, e: 3.6 };
  const SPD = { x: -175, y: 196, w: 44, h: 47, s: 11, step: 62, e: 6, col: 'orange' };
  const UNIT = { x: 49, y: 196, w: 44, h: 47, s: 11, step: 62.5, e: 6, col: 'orange' };
  const GEAR = { x: 75, y: -127.5, w: 54, h: 47, s: 11, step: 0, e: 0, col: 'num' };
  const SIGN = { x: -410, y: -440, w: 22, h: 32, s: 6, step: 0, e: 0, col: 'lap' }, LAP = { ...SIGN, step: 30 };

  // Nitrous and boost: two slim bands on the circle of the rev band, at its right, with a thin black rim outside.
  const XA0 = -44;
  const slim = (r, a1, label, fill) => {
    const [tx, ty] = pt(BC[0], BC[1], r, a1 + (label.length > 3 ? 5.5 : 5));
    return \`<path d="\${sector(BC[0], BC[1], r - 17, r + 17, XA0, a1)}" fill="var(--band)" fill-opacity=".8"/><path d="\${sector(BC[0], BC[1], r + 17, r + 24, XA0, a1)}" fill="var(--ink)"/>
      <path data-p="f" fill="none" stroke="var(--\${fill})" stroke-width="20"/>
      <text x="\${f1(tx)}" y="\${f1(ty + 10)}" text-anchor="middle" font-size="28" fill="var(--num)" stroke="var(--ink)" stroke-width="5" paint-order="stroke" stroke-linejoin="round" \${FONT}>\${label}</text>\`;
  };
  // filled from the lower end up
  const slimFill = (v, p, r, a1, n) => attr(v, 'f', p.f, 'd', n > 0.01 ? arc(BC[0], BC[1], r, a1 - 1.5 - (a1 - XA0 - 3) * n, a1 - 1.5) : '');

  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;
  const dragBar = (pos, v) => {
    const th = 22, pad = 60;
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 4, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--ring)', frameW: 3, tick: 'var(--ring)', fill: 'var(--orange)', marker: mark(th) });
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'ring', 'orange'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };
  };
  const parts = {
    // the wide dark band of the rev scale with its thin black rim on the outside
    panel: part({
      kind: 'deco', box: [-447, -438, 726, 681], colors: pick('band', 'ink'),
      svg: () => \`<path d="\${sector(BC[0], BC[1], BI, BO, A0, END)}" fill="var(--band)" fill-opacity=".8"/><path d="\${sector(BC[0], BC[1], BO, BR, A0, END)}" fill="var(--ink)"/>\`,
    }),
    // round hub plate with the quarter plate for the gear, the black hub and its grey ring
    dial: part({
      kind: 'deco', box: [-131, -214, 345, 344], colors: pick('band', 'ink', 'ring'),
      svg: () => \`<g fill="var(--band)" fill-opacity=".8"><circle r="129"/><path d="M-80 -197A213 213 0 0 1 212.8 -8.6L0 -8.6L-43 -126Z"/></g><circle r="57" fill="var(--ink)"/><circle r="61" fill="none" stroke="var(--ring)" stroke-width="8"/>\`,
    }),
    // blue marks every 250 revs (long ones at the numbers), the numbers, the red arc from the redline on
    scale: part({
      kind: 'rpm', box: [-447, -438, 726, 681], colors: pick('tick', 'num', 'red', 'ink'),
      svg: () => '<path data-p="arc" fill="none" stroke="var(--ink)" stroke-width="16"/><path data-p="arc2" fill="none" stroke="var(--red)" stroke-width="12"/><g data-p="scale"></g>',
      update(p, c, v) {
        const key = \`\${c.dialMax}|\${c.redline}\`;
        if (v.cache.scaleKey === key) return;
        v.cache.scaleKey = key;
        const dm = Math.max(1000, c.dialMax), maj = dm / 1000 <= 12 ? 1000 : 2000, mn = maj / 4, red = angle(c, c.redline);
        const d = red < END - 0.5 ? arc(BC[0], BC[1], 313.5, Math.max(A0, red), END) : '';
        attr(v, 'a1', p.arc, 'd', d); attr(v, 'a2', p.arc2, 'd', d);
        let ta = '', tb = '', num = '', edge = '';
        for (let rpm = mn; rpm < dm - 1; rpm += mn) {
          const a = angle(c, rpm), major = rpm % maj === 0, [x, y] = pt(BC[0], BC[1], 426, a), [u, w] = pt(BC[0], BC[1], major ? 396 : 410, a);
          if (major) tb += \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`; else ta += \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`;
        }
        for (let rpm = maj; rpm <= dm - maj / 2; rpm += maj) { const [x, y] = pt(BC[0], BC[1], 352, angle(c, rpm)); num += glyphs(String(rpm / 1000), x, y, NUM); }
        p.scale.innerHTML = \`<path d="\${ta}" stroke="var(--tick)" stroke-width="4.2"/><path d="\${tb}" stroke="var(--tick)" stroke-width="6.5"/>\${num}\${edge}\`;
      },
    }),
    // light blue needle over band and hub, with a thin dark edge
    needle: part({
      kind: 'rpm', box: [-367, -367, 610, 566], colors: pick('needle', 'ink'),
      svg: () => '<path data-p="n" d="M-12 -5L364 -2.6V2.6L-12 5Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/>',
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },
    }),
    // the red dot on the quarter plate: faint normally, steadily lit at the shift point
    shiftlamp: part({
      kind: 'shift', box: [-8, -185, 50, 50], colors: pick('lamp'),
      svg: () => '<circle data-p="l" cx="17" cy="-160" r="24" fill="var(--lamp)" opacity=".35"/>',
      update(p, c, v) { attr(v, 'lo', p.l, 'opacity', c.shift ? "1" : "0.35"); },
    }),
    gear: part({
      kind: 'gear', box: [68, -132, 70, 56], colors: pick('num'),
      svg: () => cells('g', 1, GEAR),
      update(p, c, v) { setCells(v, p, 'g', 1, GEAR, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [-185, 192, 189, 56], colors: pick('orange', 'ink'),
      svg: () => cells('s', 3, SPD),
      update(p, c, v) { setCells(v, p, 's', 3, SPD, rightAlign(v, Math.round(clamp(c.speed, 0, 999)), 3)); },
    }),
    unit: part({
      kind: 'speed', box: [40, 192, 251, 56], colors: pick('orange', 'ink'),
      svg: () => cells('u', 4, UNIT),
      update(p, c, v) { setCells(v, p, 'u', 4, UNIT, String(c.unitText).toUpperCase()); },
    }),
    // the circle of the rev band goes on at the right as two slim bands: nitrous inside, filled in blue
    nitrous: part({
      kind: 'nitrous', box: [240, -266, 150, 416], when: (c) => c.hasNos, minText: 24, colors: pick('band', 'ink', 'num', 'on'),
      svg: () => slim(362, 12, 'N2O', 'on'),
      update(p, c, v) { slimFill(v, p, 362, 12, clamp(c.nos, 0, 1)); },
    }),
    // and the boost, one band further out, filled in orange
    boost: part({
      kind: 'boost', box: [280, -308, 168, 490], when: (c) => c.turbo, minText: 24, colors: pick('band', 'ink', 'num', 'hot'),
      svg: () => slim(419, 17, 'BOOST', 'hot'),
      update(p, c, v) { slimFill(v, p, 419, 17, clamp(c.boost, 0, 1)); },
    }),
    // time against the best lap, in the digits of the gauge on a dark slab above the band: blue when faster, orange when slower
    delta: part({
      kind: 'delta', box: [-453, -485, 204, 96], minText: 24, colors: { ...pick('ink', 'band', 'num'), fast: ['nitro', palette.nitro], slow: ['accent', palette.accent] }, when: (c) => c.delta !== null,
      svg: () => \`<rect x="-450" y="-482" width="200" height="90" rx="8" fill="var(--band)" fill-opacity=".8" stroke="var(--ink)" stroke-width="5"/>
        <text x="-350" y="-452" text-anchor="middle" font-size="24" fill="var(--num)" \${FONT}>BEST LAP</text>
        <g data-p="d" style="--lap:var(--fast)">\${cells('x', 1, SIGN)}\${cells('y', 1, { ...LAP, x: -380 })}<path d="M-354 -418h7v7h-7Z" fill="var(--lap)"/>\${cells('z', 2, { ...LAP, x: -342 })}</g>\`,
      update(p, c, v) {
        if (c.delta === null) return;
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);
        setCells(v, p, 'x', 1, SIGN, slow ? '+' : '-'); setCells(v, p, 'y', 1, LAP, t[0]); setCells(v, p, 'z', 2, LAP, t.slice(2));
        attr(v, 'd', p.d, 'style', \`--lap:var(--\${slow ? 'slow' : 'fast'})\`);
      },
    }),
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown
    shift: dragBar(R.h.DRAG_TOP, false),
    shiftleft: dragBar(R.h.DRAG_LEFT, true),
  };
  R.addSet({
    id: ID, name: 'Hot Pursuit 2 (2002)', order: 17, defs: CLIPS, palette, parts,
    themes: { original: { palette: {} } },
    palettes: {
      original: {},
      midnight: { base: '#2a2d57', dark: '#07081a', line: '#9aa6ff', light: '#6b73c9', text: '#c4caff', accent: '#ff7ad9', warn: '#ff3d6b', glow: '#8fe0ff', nitro: '#5cf0ff' },
      ice: { base: '#3b5566', dark: '#06121a', line: '#bfeaff', light: '#9fd2ea', text: '#ffffff', accent: '#4fc6ff', warn: '#ff4f6a', glow: '#e8faff', nitro: '#7fe9ff' },
      rose: { base: '#5c3347', dark: '#16060e', line: '#ffa6d0', light: '#c97a9f', text: '#ffd0e6', accent: '#ffd27a', warn: '#ff2e5a', glow: '#ff8cc0', nitro: '#ff6fb0' },
      sunset: { base: '#5a3a2a', dark: '#150804', line: '#ffb066', light: '#c98a5a', text: '#ffd9b0', accent: '#ffe14a', warn: '#ff3a1a', glow: '#ff9a4a', nitro: '#ffc84a' },
      toxic: { base: '#2f4a2c', dark: '#050a03', line: '#8dff6a', light: '#6fb85a', text: '#caff9e', accent: '#f4ff5e', warn: '#ff2f8a', glow: '#58e03a', nitro: '#2fe08a' },
      mono: { base: '#3c3c3c', dark: '#050505', line: '#e6e6e6', light: '#9a9a9a', text: '#ffffff', accent: '#cfcfcf', warn: '#e03030', glow: '#ffffff', nitro: '#bdbdbd' },
      candy: { base: '#5a2a96', dark: '#14002a', line: '#00f0ff', light: '#ff5fd2', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#ff2bd6', nitro: '#00f0ff' },
    },
    // top of a list = drawn last
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },
      { folder: 'folder.scale', children: ['needle', 'shiftlamp', 'scale'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['dial', 'panel'] },
    ],
  });
})();
`;export{e as default};