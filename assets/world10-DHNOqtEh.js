var e=`// World (2010) | Widget Garage
// DE: Nachgebauter Tacho aus NFS World (2010): große schräge Ziffern, Drehzahl als Balkenkurve, Nitro-Ring und Flammenring für den Ladedruck.
// EN: A redraw of the NFS World (2010) gauge: big slanted digits, the revs as a curve of bars, a nitrous ring and a flame ring for the boost.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;
  // drawn in the pixels of the model, K = size on the 1920 x 1080 picture; no ground behind it, as in the game
  const ID = 'world10', K = 0.5, O = [1248, 514];
  const palette = { base: '#626260', dark: '#0a0c0e', line: '#31c7ec', light: '#a9c0cb', text: '#34c4e9', accent: '#ea676f', warn: '#e8323e', glow: '#34c4e9', nitro: '#c9df5c' };
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const C = { off: ['base'], ink: ['dark'], line: ['line'], label: ['light'], digits: ['text'], hot: ['accent'], red: ['warn'], bar: ['glow'], on: ['nitro'] };
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });
  const EDGE = 'stroke="var(--ink)" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';

  // The slanted digits of the model as lines of width s in a field of w x h, with cut corners.
  const shape = (ch, w, h, s) => {
    const l = s / 2, r = w - l, b = h - l, m = h / 2, q = s * 0.5, n = (...a) => a.map(f1).join(' ');
    const ring = \`M\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, l + q)}Z\`;
    switch (ch) {
      case '0': return ring;
      case '1': return \`M\${n(r - s * 1.6, l)}L\${n(r - s * 0.35, l)}L\${n(r - s * 0.35, h + s)}\`;
      case '2': return \`M\${n(l, h * 0.3)}L\${n(l, l + q)}L\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(l, h * 0.7)}L\${n(l, b)}L\${n(w, b)}\`;
      case '3': return \`M\${n(l, h * 0.28)}L\${n(l, l + q)}L\${n(l + q, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(r - q, m)}L\${n(w * 0.34, m)}M\${n(r - q, m)}L\${n(r, m + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, h * 0.72)}\`;
      case '4': return \`M\${n(w * 0.62 + (w * 0.62 - l) * 0.5, -h * 0.28)}L\${n(l, h * 0.56)}L\${n(l, h * 0.74)}L\${n(w, h * 0.74)}M\${n(r, h * 0.4)}L\${n(r, h + s)}\`;
      case '5': return \`M\${n(w, l)}L\${n(l, l)}L\${n(l, m)}L\${n(r - q, m)}L\${n(r, m + q)}L\${n(r, b - q)}L\${n(r - q, b)}L\${n(l + q, b)}L\${n(l, b - q)}L\${n(l, h * 0.74)}\`;
      case '6': return \`M\${n(w * 0.94, l)}L\${n(l + q, l)}L\${n(l, l + q)}L\${n(l, b - q)}L\${n(l + q, b)}L\${n(r - q, b)}L\${n(r, b - q)}L\${n(r, m + q)}L\${n(r - q, m)}L\${n(l, m)}\`;
      case '7': return \`M\${n(l, h * 0.3)}L\${n(l, l)}L\${n(r, l)}L\${n(r, h * 0.2)}L\${n(w * 0.3 - (r - w * 0.3) * 0.25, h * 1.2)}\`;
      case '8': return \`\${ring}M\${n(l, m)}L\${n(r, m)}\`;
      case '9': return \`M\${n(w * 0.06, b)}L\${n(r - q, b)}L\${n(r, b - q)}L\${n(r, l + q)}L\${n(r - q, l)}L\${n(l + q, l)}L\${n(l, l + q)}L\${n(l, m - q)}L\${n(l + q, m)}L\${n(r, m)}\`;
      case 'N': return \`M\${n(l, h + s)}L\${n(l, l * 0.7)}L\${n(r, h - l * 0.7)}L\${n(r, -s)}\`;
      case 'R': return \`M\${n(l, h + s)}L\${n(l, l)}L\${n(r - q, l)}L\${n(r, l + q)}L\${n(r, m - q)}L\${n(r - q, m)}L\${n(l, m)}M\${n(w * 0.5, m)}L\${n(r + (r - w * 0.5) * 0.4, h * 1.2)}\`;
      case '-': return \`M\${n(0, m)}L\${n(w, m)}\`;
      case '+': return \`M\${n(0, m)}L\${n(w, m)}M\${n(w / 2, m - w / 2)}L\${n(w / 2, m + w / 2)}\`;
      default: return '';
    }
  };
  // count fields for such digits; every digit is drawn twice: the dark edge below, the colour on top
  // (cut at the height of the field, so slanted lines end level)
  const cells = (key, count, o) => \`<g transform="translate(\${o.x} \${o.y}) skewX(-13)" fill="none" stroke-miterlimit="3">\${['e', 'c'].map((l) => \`<g clip-path="url(#\${ID}-\${l}\${o.h})">\${Array.from({ length: count }, (_, i) =>
    \`<path data-p="\${key}\${l}\${i}" transform="translate(\${f1(i * o.step)} 0)" stroke="var(--\${l === 'e' ? 'ink' : o.col})" stroke-width="\${l === 'e' ? o.s + 5 : o.s}"/>\`).join('')}</g>\`).join('')}</g>\`;
  const CLIPS = [177, 58, 53].map((h) => \`<clipPath id="\${ID}-c\${h}"><path d="M-20 0H300V\${h}H-20Z"/></clipPath><clipPath id="\${ID}-e\${h}"><path d="M-20 -2.5H300V\${h + 2.5}H-20Z"/></clipPath>\`).join('');
  const setCells = (v, p, key, count, o, str) => {
    const t = String(str).padStart(count, ' ').slice(-count);
    if (v.cache[\`t\${key}\`] === t) return;
    v.cache[\`t\${key}\`] = t;
    for (let i = 0; i < count; i++) { const d = shape(t[i], o.w, o.h, o.s); attr(v, \`\${key}e\${i}\`, p[\`\${key}e\${i}\`], 'd', d); attr(v, \`\${key}c\${i}\`, p[\`\${key}c\${i}\`], 'd', d); }
  };
  const SPEED = { x: 878, y: 501, w: 78, h: 177, s: 27, step: 89, col: 'digits' }, RPM = { x: 644, y: 697, w: 38, h: 53, s: 9.5, step: 45, col: 'digits' };
  const GEAR = { x: 1190, y: 616, w: 42, h: 58, s: 12, step: 50, col: 'digits' }, SIGN = { x: 656, y: 606, w: 20, h: 53, s: 9.5, step: 30, col: 'lap' }, LAP = { x: 690, y: 606, w: 34, h: 53, s: 9.5, step: 43, col: 'lap' };

  // the 22 rev bars: left and right edge, and the height of the curve above them
  const BARS = [[695, 704], [719, 727], [743, 751], [766, 774], [790, 798], [811, 821], [834, 845], [857, 868], [880, 893], [903, 916], [927, 940], [950, 965], [970, 988], [994, 1012], [1019, 1037], [1042, 1060], [1065, 1083], [1089, 1107], [1113, 1131], [1138, 1156], [1161, 1179], [1184, 1202]];
  const TOPS = [767, 767, 767, 767, 767, 767, 767, 767, 766, 765, 763, 759, 755, 745, 721, 708, 702, 700, 700, 700, 700, 700];
  const top = (x) => { const mid = (i) => (BARS[i][0] + BARS[i][1]) / 2; if (x <= mid(0)) return TOPS[0]; for (let i = 1; i < 22; i++) if (x <= mid(i)) return TOPS[i - 1] + ((TOPS[i] - TOPS[i - 1]) * (x - mid(i - 1))) / (mid(i) - mid(i - 1)); return TOPS[21]; };
  const barPath = BARS.map(([a, b]) => \`M\${a} 856V\${f1(top(a))}L\${b + 1} \${f1(top(b))}V856Z\`);

  // nitrous ring around (929, 1003), boost blocks around (1134, 1000)
  const NX = 929, NY = 1003, NR = 63.6, N0 = -51, N1 = 96, BX = 1134, BY = 1000, B0 = 90, STEP = 18.1;
  const FLAME = 'M1124 1059C1090 1052 1065 1036 1065.3 1007C1066 965 1130 925 1196 906Q1180 925 1183 932Q1188 936 1220 895C1227 930 1205 951 1142.6 960.5C1108 972 1087 990 1087 1010C1087 1030 1105 1048 1124 1059Z';
  const BOTTLE = \`<path d="M-7 -38H7V-29H4.5V-25C13 -21 18 -15 18 -5V31Q18 37 12 37H-12Q-18 37 -18 31V-5C-18 -15 -13 -21 -4.5 -25V-29H-7Z" fill="var(--on)" \${EDGE}/><path d="M4 -13L-8 8H-1L-4 26L8 3H1Z" fill="var(--ink)"/>\`;

  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;
  const dragBar = (pos, v) => {
    const th = 22, pad = 60;
    const bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, skew: v ? 0 : -13, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--label)', fill: 'var(--label)', marker: mark(th) });
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'label'), ...R.h.ZONE_COLORS }, svg: bar.svg, update: (p, c, vw) => { bar.update(p, c, vw); } };
  };
  const parts = {
    // bars light up from the left, red from the redline on
    rpmbar: part({
      kind: 'rpm', box: [690, 695, 517, 166], colors: pick('off', 'ink', 'bar', 'red'),
      svg: () => \`<path d="\${barPath.join('')}" fill="var(--ink)" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/>\${barPath.map((d, i) => \`<path data-p="b\${i}" d="\${d}" fill="var(--off)"/>\`).join('')}\`,
      update(p, c, v) {
        const max = Math.max(1000, c.dialMax), n = Math.round(clamp(c.rpm / max, 0, 1) * 22), from = Math.round(clamp(c.redline / max, 0, 1) * 22);
        const key = \`\${n}|\${from}\`;
        if (v.cache.barsKey === key) return;
        v.cache.barsKey = key;
        for (let i = 0; i < 22; i++) { attr(v, \`f\${i}\`, p[\`b\${i}\`], 'fill', i >= from ? 'var(--red)' : i < n ? 'var(--bar)' : 'var(--off)'); attr(v, \`o\${i}\`, p[\`b\${i}\`], 'opacity', i >= from && i >= n ? '0.4' : '1'); }
      },
    }),
    // the revs as a number, in steps of 100 so it can be read
    scale: part({
      kind: 'rpm', box: [626, 691, 324, 64], minText: 28, colors: pick('digits', 'label', 'ink'),
      svg: () => \`\${cells('r', 5, RPM)}<text x="874" y="725" font-size="28" fill="var(--label)" \${EDGE} \${FONT}>RPM</text>\`,
      update(p, c, v) { setCells(v, p, 'r', 5, RPM, Math.round(clamp(c.rpm, 0, 99900) / 100) * 100); },
    }),
    speed: part({
      kind: 'speed', box: [832, 495, 308, 189], colors: pick('digits', 'ink'), svg: () => cells('s', 3, SPEED),
      update(p, c, v) { setCells(v, p, 's', 3, SPEED, Math.round(clamp(c.speed, 0, 999))); },
    }),
    unit: part({
      kind: 'speed', box: [1150, 499, 148, 48], minText: 50, colors: pick('label', 'ink'),
      svg: () => \`<text data-p="t" x="1154" y="541" font-size="50" fill="var(--label)" \${EDGE} \${FONT}>KM/H</text>\`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    gear: part({
      kind: 'gear', box: [1172, 610, 66, 70], colors: pick('digits', 'ink'), svg: () => cells('g', 1, GEAR),
      update(p, c, v) { setCells(v, p, 'g', 1, GEAR, c.gearText); },
    }),
    // the line under the bars and the arrow before the gear turn red at the shift point
    shiftlamp: part({
      kind: 'shift', box: [688, 624, 519, 250], colors: pick('line', 'red', 'ink'),
      svg: () => \`<g data-p="l" fill="var(--line)" \${EDGE}><path d="M693 864H1202V870H693Z"/><path d="M1141 629L1164 645.5L1141 662Z"/></g>\`,
      update(p, c, v) { attr(v, 'l', p.l, 'fill', c.shift ? 'var(--red)' : 'var(--line)'); },
    }),
    // the damage ring of the original: here the nitrous, with the bottle in the place of the car
    nitrous: part({
      kind: 'nitrous', box: [880, 936, 126, 144], when: (c) => c.hasNos, colors: pick('on', 'off', 'ink'),
      svg: () => { const d = arc(NX, NY, NR, N0, N1); return \`<path d="\${d}" fill="none" stroke="var(--ink)" stroke-width="21.4"/><path d="\${d}" fill="none" stroke="var(--off)" stroke-width="16.4"/><path data-p="f" fill="none" stroke="var(--on)" stroke-width="16.4"/><g transform="translate(912 1003)">\${BOTTLE}</g>\`; },
      update(p, c, v) { const n = clamp(c.nos, 0, 1); attr(v, 'f', p.f, 'd', n > 0 ? arc(NX, NY, NR, N1 - (N1 - N0) * n, N1) : ''); },
    }),
    // the heat meter of the original: here the boost, the eight blocks light up from the bottom, the needle points at them
    boost: part({
      kind: 'boost', box: [1060, 888, 168, 188], when: (c) => c.turbo, colors: pick('hot', 'off', 'label', 'ink'),
      svg: () => \`<path d="\${FLAME}" fill="var(--hot)" \${EDGE}/>\${Array.from({ length: 8 }, (_, i) => \`<rect data-p="k\${i}" x="51.5" y="-8" width="17" height="16" transform="translate(\${BX} \${BY}) rotate(\${f1(B0 - i * STEP)})" fill="var(--off)" \${EDGE}/>\`).join('')}
        <g data-p="n" fill="var(--label)" \${EDGE}><path d="M0 -4.5L41 -1.5V1.5L0 4.5Z"/><circle r="8"/></g>\`,
      update(p, c, v) {
        const b = clamp(c.boost, 0, 1), n = Math.round(b * 8);
        for (let i = 0; i < 8; i++) attr(v, \`k\${i}\`, p[\`k\${i}\`], 'fill', i < n ? 'var(--hot)' : 'var(--off)');
        attr(v, 'n', p.n, 'transform', \`translate(\${BX} \${BY}) rotate(\${f1(B0 - b * 7 * STEP)})\`);
      },
    }),
    // time against the best lap, in the digits of the gauge: green when faster, red when slower
    delta: part({
      kind: 'delta', box: [636, 560, 202, 106], minText: 28, colors: { ...pick('ink', 'label'), fast: ['nitro', palette.nitro], slow: ['accent', palette.accent] }, when: (c) => c.delta !== null,
      svg: () => \`<text x="656" y="590" font-size="28" fill="var(--label)" \${EDGE} \${FONT}>BEST LAP</text>
        <g data-p="d" style="--lap:var(--fast)">\${cells('x', 1, SIGN)}\${cells('y', 1, LAP)}<path d="M718 649.5H728L726 659H716Z" fill="var(--lap)" \${EDGE}/>\${cells('z', 2, { ...LAP, x: 746 })}</g>\`,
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
    id: ID, name: 'World (2010)', order: 24, defs: CLIPS, palette, parts,
    themes: { original: { palette: {} } },
    palettes: {
      original: {},
      midnight: { base: '#4d5070', dark: '#06070f', line: '#8f9bff', light: '#c9ccf0', text: '#a9b4ff', accent: '#ff7ad9', warn: '#e0305a', glow: '#8f9bff', nitro: '#62d0ff' },
      ice: { base: '#5a6d78', dark: '#04090d', line: '#c6f2ff', light: '#d8ecf5', text: '#ffffff', accent: '#4fc6ff', warn: '#e0405c', glow: '#bfeeff', nitro: '#7fe9ff' },
      rose: { base: '#6d5563', dark: '#0d0509', line: '#ff9ccb', light: '#f0cfdf', text: '#ffb3d6', accent: '#ffc46b', warn: '#e0203f', glow: '#ff7fb2', nitro: '#ff5c9c' },
      sunset: { base: '#6b574b', dark: '#0d0604', line: '#ffb066', light: '#f0d3b8', text: '#ffc27a', accent: '#ff6a3a', warn: '#e02424', glow: '#ff9a4a', nitro: '#ffd23f' },
      toxic: { base: '#55654f', dark: '#040803', line: '#8dff6a', light: '#d3efc6', text: '#b2ff8a', accent: '#f4ff5e', warn: '#e01f7f', glow: '#58e03a', nitro: '#2fdc6a' },
      mono: { base: '#5c5c5c', dark: '#050505', line: '#e6e6e6', light: '#bdbdbd', text: '#ffffff', accent: '#d0d0d0', warn: '#dc2a2a', glow: '#e6e6e6', nitro: '#f2f2f2' },
      candy: { base: '#5a2a96', dark: '#14002a', line: '#ff5fd2', light: '#00f0ff', text: '#fff200', accent: '#ff2bd6', warn: '#ff3d00', glow: '#39ff14', nitro: '#00f0ff' },
    },
    // top of a list = drawn last
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },
      { folder: 'folder.scale', children: ['shiftlamp', 'scale', 'rpmbar'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
    ],
  });
})();
`;export{e as default};