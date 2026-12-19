var e=`// ProStreet (2007) | Widget Garage
// DE: Nachgebauter Tacho aus NFS ProStreet (2007): Halbrund mit weißen Drehzahlstrichen, grüner Nitro-Balken, Siebensegment-Anzeigen.
// EN: A redraw of the NFS ProStreet (2007) gauge: a half-round dial with white rev strokes, a green nitrous bar, seven-segment fields.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, attr, text, seg7, setSeg7 } = R.h;
  // drawn in the pixels of the model around the middle of the half-round dial (0,0), K = size on the 1920 x 1080 picture
  const ID = 'prostreet07', K = 0.64, O = [1681, 980];
  const palette = { base: '#53565b', dark: '#000000', line: '#ffffff', light: '#272924', text: '#ffffff', accent: '#7e7f84', warn: '#ea2b23', glow: '#ffffff', nitro: '#8fbc45' };
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const C = { face: ['base'], ink: ['dark'], band: ['light'], lit: ['line'], text: ['text'], off: ['accent'], red: ['warn'], glow: ['glow'], on: ['nitro'] };
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });
  const P = (r, a, cx = 0, cy = 0) => pt(cx, cy, r, a).map(f1).join(' ');
  // rev strokes: 45 wedges from the left round the top to the right; labels sit outside them
  const N = 45, S0 = 180.8, STEP = 3.925, LAB0 = 181.4, LABSWEEP = 175.2, LAB_R = 285;
  // boost strokes: 17 wedges in the small gauge behind the right shoulder of the dial
  const BN = 17, B0 = 210.2, BSTEP = 11.4, BC = [196.5, -286];
  const wedge = (cx, cy, r1, r2, a, hw) => \`\${P(r1, a - hw, cx, cy)} \${P(r2, a - hw, cx, cy)} \${P(r2, a + hw, cx, cy)} \${P(r1, a + hw, cx, cy)}\`;
  const strokes = (key, n, cx, cy, r1, r2, a0, step, hw) => Array.from({ length: n }, (_, i) => \`<polygon data-p="\${key}\${i}" points="\${wedge(cx, cy, r1, r2, a0 + step * i, hw)}" fill="var(--off)"/>\`).join('');
  // static seven-segment digits for the scale numbers: lines between the corners of a w x h cell
  const SEGS = { a: [0, 0, 1, 0], b: [1, 0, 1, 0.5], c: [1, 0.5, 1, 1], d: [0, 1, 1, 1], e: [0, 0.5, 0, 1], f: [0, 0, 0, 0.5], g: [0, 0.5, 1, 0.5] };
  const DIGIT = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  const label = (str, cx, cy, w, h) => {
    w = str.length > 1 ? 12 : w;
    const gap = str.length > 1 ? 4 : 6, total = str.length * w + (str.length - 1) * gap;
    let d = '';
    [...str].forEach((ch, i) => {
      const x0 = cx - total / 2 + i * (w + gap), y0 = cy - h / 2;
      for (const s of DIGIT[+ch]) { const [a, b, c, e] = SEGS[s]; d += \`M\${f1(x0 + a * w)} \${f1(y0 + b * h)}L\${f1(x0 + c * w)} \${f1(y0 + e * h)}\`; }
    });
    return \`<path d="\${d}" fill="none" stroke="var(--text)" stroke-width="3.2" stroke-linecap="round"/>\`;
  };
  const BOTTLE = '<path d="M-4 -27h8v6h-2v4c6 3 9 7 9 13v25q0 5 -5 5h-12q-5 0 -5 -5v-25c0 -6 3 -10 9 -13v-4h-2z" fill="var(--lit)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/><path d="M3 -8L-6 7H-1L-3 18L6 2H1Z" fill="var(--ink)"/>';
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;
  const dragBar = (pos, v) => {
    const th = 22, pad = 60;
    const bar = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--lit)', frameW: 3, tick: 'var(--lit)', fill: 'var(--lit)', marker: mark(th) });
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'lit'), ...R.h.ZONE_COLORS }, svg: bar.svg, update: (p, c, vw) => { bar.update(p, c, vw); } };
  };
  // the cut-off half circle: y = 118 is the flat bottom
  const CUT = 118, cutX = (r) => Math.sqrt(r * r - CUT * CUT);
  const parts = {
    // dark glass behind everything, so numbers stay readable on any picture
    dial: part({
      kind: 'deco', box: [-307, -307, 614, 426], colors: pick('ink', 'face'),
      svg: () => { const x = f1(cutX(306)), d = \`M-\${x} \${CUT}A306 306 0 1 1 \${x} \${CUT}Z\`; return \`<path d="\${d}" fill="var(--ink)" fill-opacity=".72"/><path d="\${d}" fill="var(--face)" fill-opacity=".34"/>\`; },
    }),
    rim: part({
      kind: 'deco', box: [-333, -333, 666, 452], colors: pick('ink'),
      svg: () => \`<path d="M-\${f1(cutX(332))} \${CUT}A332 332 0 1 1 \${f1(cutX(332))} \${CUT}L\${f1(cutX(306))} \${CUT}A306 306 0 1 0 -\${f1(cutX(306))} \${CUT}Z" fill="var(--ink)"/>\`,
    }),
    // the dark strip of the model (ABS, SM, TC there): it carries the unit and the shift word
    panel: part({
      kind: 'deco', box: [-201, -3, 386, 46], colors: pick('band'),
      svg: () => '<rect x="-200" y="-2" width="384" height="44" fill="var(--band)" fill-opacity=".92"/>',
    }),
    scale: part({
      kind: 'rpm', box: [-312, -312, 624, 322], minText: 18, colors: pick('text'),
      svg: () => '<g data-p="scale"></g>',
      update(p, c, v) {
        const key = String(c.dialMax);
        if (v.cache.scaleKey === key) return;
        v.cache.scaleKey = key;
        const dm = Math.max(1000, c.dialMax), step = dm <= 7000 ? 1000 : 2000, list = [];
        for (let rpm = 0; rpm <= dm; rpm += step) list.push(rpm);
        if (list[list.length - 1] < dm - 500) list.push(dm);
        let s = '';
        for (const rpm of list) { const [x, y] = pt(0, 0, LAB_R, LAB0 + LABSWEEP * (rpm / dm)); s += label(String(Math.round(rpm / 1000)), x, y, 16, 28); }
        p.scale.innerHTML = s;
      },
    }),
    // white strokes light up one after the other with the revs; from the red line on they are red
    rpmbar: part({
      kind: 'rpm', box: [-265, -265, 530, 270], colors: pick('lit', 'off', 'red'),
      svg: () => strokes('r', N, 0, 0, 208, 262, S0, STEP, 1.05),
      update(p, c, v) {
        const dm = Math.max(1000, c.dialMax), lit = Math.ceil(clamp(c.rpm / dm, 0, 1) * N - 1e-6), redFrom = Math.round(clamp(c.redline / dm, 0, 1) * N);
        for (let i = 0; i < N; i++) {
          const red = i >= redFrom, on = i < lit;
          attr(v, \`f\${i}\`, p[\`r\${i}\`], 'fill', red ? 'var(--red)' : on ? 'var(--lit)' : 'var(--off)');
          attr(v, \`o\${i}\`, p[\`r\${i}\`], 'opacity', red && !on ? '0.34' : '1');
        }
      },
    }),
    gear: part({
      kind: 'gear', box: [-139, -142, 68, 78], colors: pick('text'),
      svg: () => \`<rect x="-138" y="-141" width="67" height="76" fill="var(--text)" fill-opacity=".07"/><g fill="var(--text)">\${seg7('g', 1, -125, -138, 42, 70, 0, 0.05)}</g>\`,
      update(p, c, v) { setSeg7(v, 'g', 1, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [-64, -153, 182, 88], colors: pick('text', 'ink'),
      svg: () => \`<rect x="-61" y="-151" width="177" height="84" fill="none" stroke="var(--ink)" stroke-width="3.5"/><g fill="var(--text)">\${seg7('s', 3, -53, -144, 44, 72, 14, 0.05)}</g>\`,
      update(p, c, v) { setSeg7(v, 's', 3, String(Math.round(clamp(c.speed, 0, 999)))); },
    }),
    unit: part({
      kind: 'speed', box: [-190, 4, 130, 34], minText: 30, colors: pick('text'),
      svg: () => \`<text data-p="t" x="-125" y="31" text-anchor="middle" font-size="30" fill="var(--text)" \${FONT}>KM/H</text>\`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    // the word SHIFT on the strip: faint normally, steadily lit at the shift point
    shiftlamp: part({
      kind: 'shift', box: [58, 4, 104, 34], minText: 30, colors: pick('glow'),
      svg: () => \`<text data-p="l" x="110" y="31" text-anchor="middle" font-size="30" fill="var(--glow)" opacity=".26" \${FONT}>SHIFT</text>\`,
      update(p, c, v) { attr(v, 'l', p.l, 'opacity', c.shift ? '1' : '0.26'); },
    }),
    // the green bar with its bottle; the bottle counter of the model is left out, the bar uses the room
    nitrous: part({
      kind: 'nitrous', box: [-190, -72, 382, 58], when: (c) => c.hasNos, colors: pick('on', 'lit', 'ink'),
      svg: () => \`<rect x="-139" y="-46" width="327" height="22" fill="var(--on)" opacity=".28"/><rect data-p="fill" x="-139" y="-46" width="0" height="22" fill="var(--on)"/>
        <g transform="translate(-170 -44) scale(.95)">\${BOTTLE}</g>\`,
      update(p, c, v) { attr(v, 'w', p.fill, 'width', f1(327 * clamp(c.nos, 0, 1))); },
    }),
    // the small boost gauge behind the right shoulder: drawn first, and only where the dial does not cover it
    boost: part({
      kind: 'boost', box: [56, -426, 282, 282], when: (c) => c.turbo, colors: pick('ink', 'face', 'lit', 'off'),
      svg: () => {
        const [x, y] = BC;
        return \`<g clip-path="url(#\${ID}-out)"><circle cx="\${x}" cy="\${y}" r="134" fill="var(--ink)" fill-opacity=".62"/><circle cx="\${x}" cy="\${y}" r="134" fill="var(--face)" fill-opacity=".3"/>
          <circle cx="\${x}" cy="\${y}" r="134" fill="none" stroke="var(--ink)" stroke-width="12"/>\${strokes('b', BN, x, y, 89, 126, B0, BSTEP, 1.85)}
          <path d="M\${x - 21} \${y - 15}h14M\${x - 14} \${y - 22}v14M\${x + 7} \${y - 15}h14M\${x + 14} \${y - 22}v14" stroke="var(--off)" stroke-width="4"/></g>\`;
      },
      update(p, c, v) {
        const lit = Math.ceil(clamp(c.boost, 0, 1) * BN - 1e-6);
        for (let i = 0; i < BN; i++) attr(v, \`f\${i}\`, p[\`b\${i}\`], 'fill', i < lit ? 'var(--lit)' : 'var(--off)');
      },
    }),
    // time against the best lap, in a dark field with seven-segment digits: green when faster, red when slower
    delta: part({
      kind: 'delta', box: [-516, -306, 202, 112], minText: 24, colors: { ...pick('ink', 'band', 'text'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,
      svg: () => \`<text x="-415" y="-282" text-anchor="middle" font-size="24" letter-spacing="1" fill="var(--text)" stroke="var(--ink)" stroke-width="3" paint-order="stroke" \${FONT}>BEST LAP</text>
        <rect x="-515" y="-272" width="200" height="76" fill="var(--band)" fill-opacity=".92" stroke="var(--ink)" stroke-width="2"/>
        <g data-p="d" fill="var(--fast)">\${seg7('x', 1, -503, -262, 28, 56, 0, 0.05)}\${seg7('y', 1, -467, -262, 34, 56, 0, 0.05)}<rect x="-427" y="-214" width="8" height="8"/>\${seg7('z', 2, -409, -262, 34, 56, 8, 0.05)}<path data-p="plus" d="M-488 -245V-223" stroke="var(--slow)" stroke-width="5"/></g>\`,
      update(p, c, v) {
        if (c.delta === null) return;
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);
        setSeg7(v, 'x', 1, '-'); setSeg7(v, 'y', 1, t[0]); setSeg7(v, 'z', 2, t.slice(2));
        attr(v, 'd', p.d, 'fill', slow ? 'var(--slow)' : 'var(--fast)'); attr(v, 'plus', p.plus, 'opacity', slow ? '1' : '0');
      },
    }),
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown
    shift: dragBar(R.h.DRAG_TOP, false),
    shiftleft: dragBar(R.h.DRAG_LEFT, true),
  };
  R.addSet({
    id: ID, name: 'ProStreet (2007)', order: 21, defs: \`<clipPath id="\${ID}-out"><path clip-rule="evenodd" d="M-1000 -1000H1000V1000H-1000ZM331 0A331 331 0 1 0 -331 0A331 331 0 1 0 331 0Z"/></clipPath>\`, palette, parts,
    themes: { original: { palette: {} } },
    palettes: {
      original: {},
      midnight: { base: '#3f4375', dark: '#04050f', light: '#171a3a', line: '#d6dbff', text: '#eef0ff', accent: '#6e74b8', warn: '#ff4f7a', glow: '#a9b4ff', nitro: '#62d0ff' },
      ice: { base: '#4a6474', dark: '#04090d', light: '#0f2430', line: '#e6fbff', text: '#ffffff', accent: '#6f9db5', warn: '#e0405c', glow: '#7fe3ff', nitro: '#3fb8f0' },
      rose: { base: '#6a4457', dark: '#0d0509', light: '#2e1020', line: '#ffe3f0', text: '#fff0f6', accent: '#a06880', warn: '#e0204a', glow: '#ffb3d1', nitro: '#ff8fb8' },
      sunset: { base: '#6b4632', dark: '#0d0604', light: '#2e1608', line: '#ffe9d2', text: '#fff4e6', accent: '#a0704f', warn: '#e02a1a', glow: '#ffa45c', nitro: '#ffd23f' },
      toxic: { base: '#3e5a35', dark: '#040803', light: '#12240d', line: '#eaffd8', text: '#f4ffe6', accent: '#6f9a5c', warn: '#e0207a', glow: '#b6ff5a', nitro: '#58e03a' },
      mono: { base: '#4c4c4c', dark: '#050505', light: '#1c1c1c', line: '#ffffff', text: '#ffffff', accent: '#808080', warn: '#d22a2a', glow: '#ffffff', nitro: '#cfcfcf' },
      candy: { base: '#6a2aa8', dark: '#12001f', light: '#3a006a', line: '#00f0ff', text: '#fff200', accent: '#ff5fd2', warn: '#ff3d00', glow: '#39ff14', nitro: '#ff2bd6' },
    },
    // top of a list = drawn last
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.scale', children: ['shiftlamp', 'rpmbar', 'scale'] },
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },
      { folder: 'folder.gauges', children: ['nitrous'] },
      { folder: 'folder.housing', children: ['panel', 'rim', 'dial', 'boost'] },
    ],
  });
})();
`;export{e as default};