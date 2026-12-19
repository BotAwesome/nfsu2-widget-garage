var e=`// The Run (2011) | Widget Garage
// DE: Nachgebauter Tacho aus NFS The Run (2011): dünner weißer Drehzahlbogen, orangeroter Endbogen, Zahlen in Klammern, zwei geschwungene Seitenmesser.
// EN: A redraw of the NFS The Run (2011) gauge: one thin white rev arc, an orange-red end arc, digits in grey brackets, two curved side meters.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;
  // drawn in the pixels of the model around the middle of the rev arc (0,0), K = size on the 1920 x 1080 picture;
  // no ground behind it, only a thin dark edge round every line and text
  const ID = 'therun11', K = 0.42, O = [1690, 900];
  const palette = { base: '#8a8a8e', dark: '#0b0c0d', line: '#f3f3f3', light: '#cfd0d3', text: '#ffffff', accent: '#d8e12a', warn: '#e8441f', glow: '#b4b4b8', nitro: '#46c9c7' };
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const EDGE = 'stroke="var(--ink)" stroke-width="6" stroke-linejoin="round" paint-order="stroke"';
  const C = { off: ['base'], ink: ['dark'], line: ['line'], label: ['light'], digits: ['text'], frame: ['glow'], needle: ['warn'], red: ['warn'], yellow: ['accent'], on: ['nitro'] };
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });
  const SC = 0.58; // the digits of the model are narrow: Arial squeezed to this width
  // text of one character, centred on x with its baseline on y, squeezed
  const glyph = (key, i, x, y, fs, col, extra = '') => \`<text data-p="\${key}\${i}" transform="translate(\${x} \${y}) scale(\${SC} 1)" text-anchor="middle" font-size="\${fs}" fill="\${col}" \${EDGE} \${FONT} \${extra}> </text>\`;
  const setStr = (v, p, key, str) => { for (let i = 0; i < str.length; i++) text(v, key + i, p[key + i], str[i]); };

  // rev arc: 0 at the bottom (90 degrees), the end of the dial 270 degrees further round the left and the top
  const RA = 323, A0 = 90, SWEEP = 270, angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);
  // the digits: height of the speed and the gear
  const FS = 156, BASE = 40, XS = [-125, -67, -9], GX = 123.5;
  // side meters: arcs at RM round the same middle, the fill runs between RI and RO, level 0 at y=221, level 10 at y=-197
  const RM = 408, RO = 398, RI = 351, RL = 428, Y0 = 221, Y1 = -197, FB = 213;
  const lvY = (l) => Y0 + (Y1 - Y0) * (l / 10);
  const sq = (r, y) => Math.sqrt(Math.max(0, r * r - y * y));
  const band = (s, yTop) => { // outline of the part of the fill band from the bottom up to yTop
    let a = '', b = '';
    const ys = []; for (let y = FB; y > yTop; y -= 8) ys.push(y); ys.push(yTop);
    for (const y of ys) { a += \`\${a ? 'L' : 'M'}\${f1(s * sq(RO, y))} \${f1(y)}\`; b = \`L\${f1(s * sq(RI, y))} \${f1(y)}\${b}\`; }
    return \`\${a}\${b}Z\`;
  };
  const BOTTLE = \`<g transform="translate(-359 -306)"><path d="M-6 -48H6V-40H4V-36C16 -32 20 -24 20 -12V38Q20 48 10 48H-10Q-20 48 -20 38V-12C-20 -24 -16 -32 -4 -36V-40H-6Z" fill="var(--line)" \${EDGE}/><path d="M4 -14L-8 10H-1L-4 30L8 4H1Z" fill="var(--ink)"/></g>\`;
  const DIAL = \`<g transform="translate(361 -304)" fill="none" stroke-linecap="round"><g stroke="var(--ink)" stroke-width="12"><circle r="30"/><path d="M0 0L15 -16"/></g><g stroke="var(--line)" stroke-width="6"><circle r="30"/><path d="M0 0L15 -16"/></g><circle r="5" fill="var(--line)" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/></g>\`;
  // one side meter: s = -1 left, +1 right; fill band, level strokes, the curved frame with its two flat ends, three labels
  const meter = (s, letter, fillKey, icon) => {
    const a0 = s < 0 ? 147 : -39, a1 = s < 0 ? 219 : 33;
    const yT = RM * Math.sin((219 * Math.PI) / 180), yB = RM * Math.sin((147 * Math.PI) / 180);
    const xT = s * sq(RM, yT), xB = s * sq(RM, yB);
    const frame = \`<path d="\${arc(0, 0, RM, a0, a1)} M\${f1(xT)} \${f1(yT)}H\${s * 233} M\${f1(xB)} \${f1(yB)}H\${s * 272}"\`;
    let lv = '', lab = '';
    for (let l = 0; l <= 10; l++) {
      const y = lvY(l), big = l % 5 === 0, x0 = s * (sq(RM, y) - 9);
      lv += \`M\${f1(x0)} \${f1(y)}H\${f1(x0 - s * (big ? 52 : 28))}\`;
      if (big) lab += \`<text transform="translate(\${f1(s * sq(RL, y))} \${f1(y + 10)}) scale(.8 1)" text-anchor="\${s < 0 ? 'end' : 'start'}" font-size="28" fill="var(--label)" \${EDGE} \${FONT}>\${letter}-\${String(l).padStart(2, '0')}</text>\`;
    }
    return \`<path d="\${band(s, Y1)}" fill="var(--off)" fill-opacity=".25" stroke="var(--ink)" stroke-opacity=".5" stroke-width="3"/>
      <path data-p="f" fill="var(--\${fillKey})" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>
      <path d="\${lv}" fill="none" stroke="var(--ink)" stroke-width="5.5" stroke-opacity=".7"/><path d="\${lv}" fill="none" stroke="var(--label)" stroke-width="2.4" stroke-opacity=".75"/>
      \${frame} fill="none" stroke="var(--ink)" stroke-width="18"/>\${frame} fill="none" stroke="var(--line)" stroke-width="11"/>\${lab}\${icon}\`;
  };
  const fillMeter = (v, p, s, n) => { const q = Math.round(clamp(n, 0, 1) * 200) / 200; attr(v, \`fd\${s}\`, p.f, 'd', q > 0 ? band(s, FB - (FB - Y1) * q) : ''); };

  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;
  const dragBar = (pos, v) => {
    const th = 22, pad = 60;
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 3, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--line)', frameW: 3, tick: 'var(--label)', fill: 'var(--label)', marker: mark(th) });
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'line', 'label'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };
  };
  const bracket = (x0, x1, y0, y1, arm, col) => \`d="M\${x0 + arm} \${y0}H\${x0}V\${y1}H\${x0 + arm}M\${x1 - arm} \${y0}H\${x1}V\${y1}H\${x1 - arm}" fill="none" stroke="\${col}"\`;

  const parts = {
    // the thin white rev arc
    ring: part({
      kind: 'deco', box: [-330, -330, 660, 660], colors: pick('ink', 'line'),
      svg: () => \`<path d="\${arc(0, 0, RA, A0, A0 + SWEEP)}" fill="none" stroke="var(--ink)" stroke-width="9"/><path d="\${arc(0, 0, RA, A0, A0 + SWEEP)}" fill="none" stroke="var(--line)" stroke-width="5"/>\`,
    }),
    // grey brackets round the speed
    frame: part({
      kind: 'deco', box: [-194, -112, 258, 192], colors: pick('ink', 'frame'),
      svg: () => { const b = (c, w) => \`<path \${bracket(-183, 54, -102, 71, 25, c)} stroke-width="\${w}" stroke-linejoin="round"/>\`; return \`\${b('var(--ink)', 15)}\${b('var(--frame)', 8)}\`; },
    }),
    // ticks with numbers in thousands, and the orange-red end arc from the redline
    scale: part({
      kind: 'rpm', box: [-340, -340, 680, 680], minText: 56, colors: pick('ink', 'line', 'digits', 'red'),
      svg: () => '<path data-p="red" fill="var(--red)" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/><g data-p="scale"></g>',
      update(p, c, v) {
        const key = \`\${c.dialMax}|\${c.redline}\`;
        if (v.cache.scaleKey === key) return;
        v.cache.scaleKey = key;
        const dm = Math.max(1000, c.dialMax), step = dm / 1000 <= 12 ? 1000 : 2000, aR = angle(c, c.redline), end = A0 + SWEEP;
        let d = '';
        if (end - aR > 1) {
          const n = 28, o = [], i2 = [];
          for (let i = 0; i <= n; i++) { const a = aR + ((end - aR) * i) / n, w = 3 + 7 * (i / n); o.push(pt(0, 0, 303 + w / 2, a).map(f1).join(' ')); i2.unshift(pt(0, 0, 303 - w / 2, a).map(f1).join(' ')); }
          d = \`M\${o.join('L')}L\${i2.join('L')}Z\`;
        }
        attr(v, 'red', p.red, 'd', d);
        let s = '';
        for (let rpm = 0; rpm <= dm; rpm += step) {
          const a = angle(c, rpm), [x, y] = pt(0, 0, 278, a);
          s += \`<g transform="translate(\${f1(RA * Math.cos((a * Math.PI) / 180))} \${f1(RA * Math.sin((a * Math.PI) / 180))}) rotate(\${f1(a)})"><rect x="-16" y="-6" width="32" height="12" fill="var(--line)" stroke="var(--ink)" stroke-width="3"/></g>\`;
          if (rpm > 0) s += \`<text transform="translate(\${f1(x)} \${f1(y + 20)}) scale(\${SC} 1)" text-anchor="middle" font-size="56" fill="\${rpm >= c.redline - 1 ? 'var(--red)' : 'var(--digits)'}" \${EDGE} \${FONT}>\${rpm / 1000}</text>\`;
        }
        p.scale.innerHTML = s;
      },
    }),
    // short thin needle tip, only the outer part of the way
    needle: part({
      kind: 'rpm', box: [-306, -306, 612, 612], colors: pick('ink', 'needle'),
      svg: () => '<path data-p="n" d="M208 -7L302 -1.5V1.5L208 7Z" fill="var(--needle)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/>',
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },
    }),
    speed: part({
      kind: 'speed', box: [-154, -76, 176, 120], minText: 150, colors: pick('digits', 'ink'),
      svg: () => XS.map((x, i) => glyph('s', i, x, BASE, FS, 'var(--digits)')).join(''),
      update(p, c, v) { setStr(v, p, 's', String(Math.round(clamp(c.speed, 0, 999))).padStart(3, ' ')); },
    }),
    // in the place of "x1000" of the model
    unit: part({
      kind: 'speed', box: [-16, 218, 128, 42], minText: 40, colors: pick('label', 'ink'),
      svg: () => \`<text data-p="t" transform="translate(48 254) scale(.72 1)" text-anchor="middle" font-size="40" fill="var(--label)" \${EDGE} \${FONT}>KM/H</text>\`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    gear: part({
      kind: 'gear', box: [94, -76, 60, 178], minText: 150, colors: pick('digits', 'frame', 'ink'),
      svg: () => \`\${glyph('g', 0, GX, BASE, FS, 'var(--digits)')}<g fill="none" stroke-linecap="round"><path d="M\${GX - 10} 62V94M\${GX + 10} 62V94M\${GX - 10} 78H\${GX + 10}" stroke="var(--ink)" stroke-width="11"/><path d="M\${GX - 10} 62V94M\${GX + 10} 62V94M\${GX - 10} 78H\${GX + 10}" stroke="var(--frame)" stroke-width="5"/></g>\`,
      update(p, c, v) { text(v, 'g0', p.g0, c.gearText); },
    }),
    // the bracket round the gear turns steadily orange-red at the shift point
    shiftlamp: part({
      kind: 'shift', box: [66, -112, 115, 238], colors: pick('ink', 'frame', 'red'),
      svg: () => \`<path \${bracket(76, 171, -102, 116, 24, 'var(--ink)')} stroke-width="15" stroke-linejoin="round"/><path data-p="l" \${bracket(76, 171, -102, 116, 24, 'var(--frame)')} stroke-width="8" stroke-linejoin="round"/>\`,
      update(p, c, v) { attr(v, 'l', p.l, 'stroke', c.shift ? 'var(--red)' : 'var(--frame)'); },
    }),
    // the left meter: the nitrous, teal, filling from the bottom; the bottle on top
    nitrous: part({
      kind: 'nitrous', box: [-485, -362, 262, 596], minText: 28, when: (c) => c.hasNos, colors: pick('ink', 'off', 'line', 'label', 'on'),
      svg: () => meter(-1, 'N', 'on', BOTTLE),
      update(p, c, v) { fillMeter(v, p, -1, c.nos); },
    }),
    // the right meter: the boost, yellow, filling from the bottom; a small round gauge on top
    boost: part({
      kind: 'boost', box: [223, -362, 262, 596], minText: 28, when: (c) => c.turbo, colors: pick('ink', 'off', 'line', 'label', 'yellow'),
      svg: () => meter(1, 'B', 'yellow', DIAL),
      update(p, c, v) { fillMeter(v, p, 1, c.boost); },
    }),
    // time against the best lap in brackets: teal when faster, orange-red when slower
    delta: part({
      kind: 'delta', box: [-490, -490, 175, 108], minText: 26, colors: { ...pick('ink', 'label', 'frame'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,
      svg: () => \`<text x="-470" y="-462" transform="translate(-470 0) scale(.8 1) translate(470 0)" font-size="26" fill="var(--label)" \${EDGE} \${FONT}>BEST LAP</text>
        <path \${bracket(-480, -326, -450, -384, 16, 'var(--ink)')} stroke-width="12"/><path \${bracket(-480, -326, -450, -384, 16, 'var(--frame)')} stroke-width="6"/>
        <g data-p="d" style="--lap:var(--fast)">\${[[-450, '-'], [-420, ''], [-399, '.'], [-378, ''], [-352, '']].map(([x, ch], i) => glyph('x', i, x, -392, 70, 'var(--lap)').replace('> </text>', \`>\${ch}</text>\`)).join('')}</g>\`,
      update(p, c, v) {
        if (c.delta === null) return;
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);
        text(v, 'x0', p.x0, slow ? '+' : '-'); text(v, 'x1', p.x1, t[0]); text(v, 'x3', p.x3, t[2]); text(v, 'x4', p.x4, t[3]); text(v, 'x2', p.x2, '.');
        attr(v, 'd', p.d, 'style', \`--lap:var(--\${slow ? 'slow' : 'fast'})\`);
      },
    }),
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown
    shift: dragBar(R.h.DRAG_TOP, false),
    shiftleft: dragBar(R.h.DRAG_LEFT, true),
  };
  R.addSet({
    id: ID, name: 'The Run (2011)', order: 26, defs: '', palette, parts,
    themes: { original: { palette: {} } },
    palettes: {
      original: {},
      midnight: { base: '#6c6f9a', dark: '#05060f', line: '#e8ebff', light: '#b9c0ff', text: '#ffffff', accent: '#ff7ad9', warn: '#ff4f6e', glow: '#8f9bff', nitro: '#62d0ff' },
      ice: { base: '#7f95a2', dark: '#04090d', line: '#ffffff', light: '#cfeaf6', text: '#ffffff', accent: '#4fc6ff', warn: '#ff5a6e', glow: '#a6dff5', nitro: '#7fe9ff' },
      rose: { base: '#94707f', dark: '#0d0509', line: '#ffe6f0', light: '#f5b8d0', text: '#fff0f6', accent: '#ffc46b', warn: '#ff2d55', glow: '#ff9ccb', nitro: '#ff5c9c' },
      sunset: { base: '#95755f', dark: '#0d0604', line: '#fff0dc', light: '#f5cfa8', text: '#fff6ea', accent: '#ffd23f', warn: '#ff4a1a', glow: '#ffb066', nitro: '#ff8a3a' },
      toxic: { base: '#6f8a63', dark: '#040803', line: '#eaffd8', light: '#b8f09a', text: '#f4ffe8', accent: '#f4ff5e', warn: '#ff2f8a', glow: '#8dff6a', nitro: '#2fdc6a' },
      mono: { base: '#808080', dark: '#050505', line: '#ffffff', light: '#c4c4c4', text: '#ffffff', accent: '#e0e0e0', warn: '#dc2a2a', glow: '#aaaaaa', nitro: '#f2f2f2' },
      candy: { base: '#8a4fd0', dark: '#14002a', line: '#ff5fd2', light: '#00f0ff', text: '#fff200', accent: '#39ff14', warn: '#ff3d00', glow: '#00f0ff', nitro: '#ff2bd6' },
    },
    // top of a list = drawn last
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed'] },
      { folder: 'folder.scale', children: ['needle', 'shiftlamp', 'scale', 'frame', 'ring'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
    ],
  });
})();
`;export{e as default};