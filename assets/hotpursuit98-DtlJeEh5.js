var e=`// III: Hot Pursuit (1998) | Widget Garage
// DE: Nachgebauter Tacho aus NFS III: Hot Pursuit (1998): zwei runde Instrumente mit offenen Skalenbändern, schwarze Nadeln, Segmentring mit rotem Ende, Gangreihe N123456R.
// EN: A redraw of the NFS III: Hot Pursuit (1998) gauge: two round dials with open scale bands, black needles, a segmented ring with a red end, the gear row N123456R.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text, dialSpeed } = R.h;
  // drawn in the pixels of the model around the middle of the speed dial (0,0); K = size on the 1920 x 1080 picture
  const ID = 'hotpursuit98', K = 0.47, O = [1516, 886];
  const palette = { base: '#818286', dark: '#0b0b0c', line: '#0b0b0c', light: '#f2f2f2', text: '#0b0b0c', accent: '#f08a00', warn: '#eb2127', glow: '#eb2127', nitro: '#1b66e0' };
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const C = { face: ['base'], ink: ['dark'], ring: ['line'], tick: ['line'], num: ['text'], digits: ['text'], needle: ['dark'], hub: ['dark'], lit: ['light'], red: ['warn'], lamp: ['glow'], on: ['nitro'], hot: ['accent'] };
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });
  const RC = [564, -4.5], PV = [572.3, 7], DR = 253;
  const FACE = 'fill="var(--face)" fill-opacity=".88"';
  // speed dial: 0 at the bottom, clockwise, 304 degrees for the end of the scale; the band runs on to 397
  const S0 = 90, SSW = 304, SEND = 397, SBI = 170, SBO = 211.5;
  const speedMax = (c) => dialSpeed(c, [160, 200, 240, 280], [240, 320, 400]);
  const sAng = (v, max) => S0 + SSW * clamp(v / Math.max(1, max), 0, 1);
  // rev counter: 0 at the lower left, clockwise over 331 degrees; the ring is nearly closed (96 to 443)
  const T0 = 103, TSW = 331.4, TA = 96, TB = 442.7, TBI = 171, TBO = 214;
  const tAng = (c, rpm) => T0 + TSW * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);
  const bw = 9.5;
  const spoke = (cx, cy, a, r0, r1) => { const [x, y] = pt(cx, cy, r0, a), [u, w] = pt(cx, cy, r1, a); return \`M\${f1(x)} \${f1(y)}L\${f1(u)} \${f1(w)}\`; };
  // condensed numerals as in the model
  const num = (x, y, s, size, fill) => \`<text transform="translate(\${f1(x)} \${f1(y + size * 0.36)}) scale(.84 1)" text-anchor="middle" font-size="\${size}" fill="\${fill}" \${FONT}>\${s}</text>\`;
  const needle = (len, tag) => { const q = len / 133, p = (x, y) => \`\${f1(x * q)} \${y}\`; return \`<g data-p="\${tag}"><path d="M0 -14L\${p(50, -11.5)}L\${p(90, -7)}L\${p(133, -3)}V3L\${p(90, 7)}L\${p(50, 11.5)}L0 14Z" fill="var(--needle)"/><circle r="12.5" fill="var(--hub)"/></g>\`; };
  // segmented arc in the channel between the outer ring and the band, clockwise from the bottom
  const SEGS = 24, G0 = 94, G1 = 406, GR = 230;
  const blocks = (cx, cy, from, to) => {
    const w = (G1 - G0) / SEGS; let d = '';
    for (let i = from; i < to; i++) d += arc(cx, cy, GR, G0 + i * w + 1.2, G0 + (i + 1) * w - 1.2);
    return d;
  };
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;
  const dragBar = (pos, v) => {
    const th = 22, pad = 60;
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 4, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--face)', frameW: 3, tick: 'var(--face)', fill: 'var(--lit)', marker: mark(th) });
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'face', 'lit'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };
  };
  // the gear row of the model: centres of the eight letters
  const GEARS = ['N', '1', '2', '3', '4', '5', '6', 'R'], GXS = [-199, -143.5, -92.5, -32, 29.5, 90.5, 152, 212], GY = 325.5;
  const parts = {
    // light grey glass faces of both dials, so the black drawing of the model stays readable on the dark game picture
    dial: part({
      kind: 'deco', box: [-DR - 2, -DR - 8, RC[0] + 2 * DR + 4, 2 * DR + 12], colors: pick('face'),
      svg: () => \`<circle r="\${DR}" \${FACE}/><circle cx="\${RC[0]}" cy="\${RC[1]}" r="\${DR}" \${FACE}/>\`,
    }),
    // the outer ring of each dial
    rim: part({
      kind: 'deco', box: [-DR - 6, -DR - 12, RC[0] + 2 * DR + 12, 2 * DR + 20], colors: pick('ring'),
      svg: () => \`<circle r="248.5" fill="none" stroke="var(--ring)" stroke-width="\${bw}"/><circle cx="\${RC[0]}" cy="\${RC[1]}" r="247.5" fill="none" stroke="var(--ring)" stroke-width="\${bw}"/>\`,
    }),
    // slim plates behind the gear row and the speed
    panel: part({
      kind: 'deco', box: [-DR, 281, RC[0] + 2 * DR, 90], colors: pick('face'),
      svg: () => \`<rect x="\${-DR}" y="283" width="\${2 * DR + 12}" height="86" rx="43" \${FACE}/><rect x="\${RC[0] - DR + 6}" y="283" width="\${2 * DR - 6}" height="86" rx="43" \${FACE}/>\`,
    }),
    // speed scale: open band with the end caps and two bars, numbers inside; rebuilt only when the end of the scale or the unit changes
    speedo: part({
      kind: 'speed', box: [-DR, -DR, 2 * DR, 2 * DR], minText: 22, colors: pick('tick', 'num'),
      svg: () => '<g data-p="scale"></g>',
      update(p, c, v) {
        const max = speedMax(c), key = \`\${c.mph}|\${max}\`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        const every = max <= 160 ? 20 : max <= 280 ? 40 : 80;
        let bars = spoke(0, 0, S0, SBI - 5, SBO + 5) + spoke(0, 0, SEND, SBI - 5, SBO + 5), s = '';
        for (let k = 0; k <= max + 0.01; k += every) {
          const a = sAng(k, max), [x, y] = pt(0, 0, 133, a);
          if (k >= max * 0.6 && k < max - 0.01) bars += spoke(0, 0, a, SBI - 5, SBO + 5);
          s += num(x, y, k, 56, 'var(--num)');
        }
        p.scale.innerHTML = \`<g fill="none" stroke="var(--tick)" stroke-width="\${bw}"><path d="\${arc(0, 0, SBI, S0, SEND)}"/><path d="\${arc(0, 0, SBO, S0, SEND)}"/><path d="\${bars}"/></g>\${s}\`;
      },
    }),
    // tapered black needle, pointing to the numbers
    speedNeedle: part({
      kind: 'speed', box: [-136, -136, 272, 272], colors: pick('needle', 'hub'),
      svg: () => needle(133, 'n'),
      update(p, c, v) { attr(v, 'r', p.n, 'transform', \`rotate(\${f1(sAng(c.speedRaw, speedMax(c)))})\`); },
    }),
    // rev counter: nearly closed band cut in segments, red from the redline on, numbers in thousands
    scale: part({
      kind: 'rpm', box: [RC[0] - DR, RC[1] - DR, 2 * DR, 2 * DR], minText: 22, colors: pick('tick', 'num', 'red'),
      svg: () => '<g data-p="scale"></g>',
      update(p, c, v) {
        const key = \`\${c.dialMax}|\${c.redline}\`;
        if (v.cache.scaleKey === key) return;
        v.cache.scaleKey = key;
        const dm = Math.max(1000, c.dialMax), st = dm / 500 <= 24 ? 500 : 1000, n = Math.round(dm / st), from = c.redline - st;
        // boundaries between the segments (spokes) and the first red one
        const b = [TA]; for (let i = 1; i < n; i++) b.push(tAng(c, i * st)); b.push(TB);
        let kd = '', rd = '', ks = '', rs = '';
        for (let i = 0; i < b.length - 1; i++) {
          const hot = i * st >= from - 0.01, d = arc(RC[0], RC[1], TBI, b[i], b[i + 1]) + arc(RC[0], RC[1], TBO, b[i], b[i + 1]), sp = spoke(RC[0], RC[1], b[i], TBI - 5, TBO + 5);
          if (hot) { rd += d; rs += sp; } else { kd += d; ks += sp; }
        }
        // the last spoke closes the ring
        if ((b.length - 2) * st >= from - 0.01) rs += spoke(RC[0], RC[1], TB, TBI - 5, TBO + 5); else ks += spoke(RC[0], RC[1], TB, TBI - 5, TBO + 5);
        let s = '';
        const every = dm > 12000 ? 2000 : 1000;
        for (let rpm = 0; rpm <= dm; rpm += every) {
          const [x, y] = pt(RC[0], RC[1], 146, tAng(c, rpm));
          s += num(x, y, rpm / 1000, 56, rpm >= c.redline - 499 ? 'var(--red)' : 'var(--num)');
        }
        p.scale.innerHTML = \`<g fill="none" stroke="var(--tick)" stroke-width="\${bw}"><path d="\${kd}"/><path d="\${ks}"/></g><g fill="none" stroke="var(--red)" stroke-width="\${bw}"><path d="\${rd}"/><path d="\${rs}"/></g>\${s}\`;
      },
    }),
    needle: part({
      kind: 'rpm', box: [PV[0] - 120, PV[1] - 120, 240, 240], colors: pick('needle', 'hub'),
      svg: () => needle(118, 'n'),
      update(p, c, v) {
        const a = (tAng(c, c.rpm) * Math.PI) / 180, tx = RC[0] + 146 * Math.cos(a), ty = RC[1] + 146 * Math.sin(a);
        attr(v, 'r', p.n, 'transform', \`translate(\${PV[0]} \${PV[1]}) rotate(\${f1((Math.atan2(ty - PV[1], tx - PV[0]) * 180) / Math.PI)})\`);
      },
    }),
    // the place of the NFS lettering: black word, red and steadily lit at the shift point
    shiftlamp: part({
      kind: 'shift', box: [RC[0] - 80, RC[1] - 72, 160, 44], minText: 44, colors: pick('ink', 'lamp'),
      svg: () => \`<text data-p="t" x="\${RC[0] + 2}" y="\${RC[1] - 46 + 16}" text-anchor="middle" font-size="44" letter-spacing="4" fill="var(--ink)" opacity=".35" \${FONT}>SHIFT</text>\`,
      update(p, c, v) { attr(v, 'f', p.t, 'fill', c.shift ? 'var(--lamp)' : 'var(--ink)'); attr(v, 'o', p.t, 'opacity', c.shift ? '1' : '0.35'); },
    }),
    // speed and unit on a plate below the rev counter, the twin of the gear row
    speed: part({
      kind: 'speed', box: [RC[0] - 200, GY - 33, 190, 66], minText: 81, colors: pick('digits'),
      svg: () => \`<text data-p="t" transform="translate(\${RC[0] - 14} \${GY + 29}) scale(1.2 1)" text-anchor="end" font-size="81" fill="var(--digits)" stroke="var(--digits)" stroke-width="2" stroke-linejoin="round" \${FONT}>0</text>\`,
      update(p, c, v) { text(v, 't', p.t, String(Math.round(clamp(c.speed, 0, 999)))); },
    }),
    unit: part({
      kind: 'speed', box: [RC[0] + 2, GY - 12, 170, 44], minText: 52, colors: pick('digits'),
      svg: () => \`<text data-p="t" x="\${RC[0] + 8}" y="\${GY + 29}" font-size="52" fill="var(--digits)" \${FONT}>KM/H</text>\`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    // N 1 2 3 4 5 6 R in black, the current gear in the light colour
    gear: part({
      kind: 'gear', box: [-232, GY - 33, 478, 66], minText: 81, colors: pick('ink', 'lit'),
      svg: () => GEARS.map((g, i) => \`<text data-p="g\${i}" transform="translate(\${GXS[i]} \${GY + 29}) scale(1.2 1)" text-anchor="middle" font-size="81" fill="var(--ink)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" \${FONT}>\${g}</text>\`).join(''),
      update(p, c, v) {
        const cur = GEARS.indexOf(String(c.gearText));
        for (let i = 0; i < GEARS.length; i++) { attr(v, \`f\${i}\`, p[\`g\${i}\`], 'fill', i === cur ? 'var(--lit)' : 'var(--ink)'); attr(v, \`s\${i}\`, p[\`g\${i}\`], 'stroke', i === cur ? 'var(--lit)' : 'var(--ink)'); }
      },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-240, -240, 480, 480], when: (c) => c.hasNos, colors: pick('ink', 'on'),
      svg: () => \`<path d="\${blocks(0, 0, 0, SEGS)}" fill="none" stroke="var(--ink)" stroke-width="15" opacity=".2"/><path data-p="f" fill="none" stroke="var(--on)" stroke-width="15"/>\`,
      update(p, c, v) { const n = Math.round(clamp(c.nos, 0, 1) * SEGS); if (v.cache.n === n) return; v.cache.n = n; attr(v, 'd', p.f, 'd', n > 0 ? blocks(0, 0, 0, n) : ''); },
    }),
    boost: part({
      kind: 'boost', box: [RC[0] - 240, RC[1] - 240, 480, 480], when: (c) => c.turbo, colors: pick('ink', 'hot'),
      svg: () => \`<path d="\${blocks(RC[0], RC[1], 0, SEGS)}" fill="none" stroke="var(--ink)" stroke-width="15" opacity=".2"/><path data-p="f" fill="none" stroke="var(--hot)" stroke-width="15"/>\`,
      update(p, c, v) { const n = Math.round(clamp(c.boost, 0, 1) * SEGS); if (v.cache.n === n) return; v.cache.n = n; attr(v, 'd', p.f, 'd', n > 0 ? blocks(RC[0], RC[1], 0, n) : ''); },
    }),
    // time against the best lap on a slim plate above the speed dial: blue when faster, red when slower
    delta: part({
      kind: 'delta', box: [-DR, -345, 400, 62], minText: 26, when: (c) => c.delta !== null,
      colors: { ...pick('face', 'num'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] },
      svg: () => \`<rect x="\${-DR}" y="-343" width="400" height="58" rx="26" \${FACE}/>
        <text x="\${-DR + 32}" y="-305" font-size="26" letter-spacing="2" fill="var(--num)" \${FONT}>BEST LAP</text>
        <text data-p="t" x="118" y="-300" text-anchor="end" font-size="46" fill="var(--fast)" \${FONT}>-0.00</text>\`,
      update(p, c, v) {
        if (c.delta === null) return;
        const slow = c.delta > 0;
        text(v, 't', p.t, \`\${slow ? '+' : '-'}\${Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2)}\`);
        attr(v, 'f', p.t, 'fill', slow ? 'var(--slow)' : 'var(--fast)');
      },
    }),
    // drag shift bars: fill smoothly with the revs, the good, perfect and over-rev windows always faintly shown
    shift: dragBar(R.h.DRAG_TOP, false),
    shiftleft: dragBar(R.h.DRAG_LEFT, true),
  };
  R.addSet({
    id: ID, name: 'III: Hot Pursuit (1998)', order: 14, defs: '', palette, parts,
    themes: { original: { palette: {} } },
    palettes: {
      original: {},
      midnight: { base: '#2c3070', dark: '#dfe4ff', line: '#aab4ff', light: '#ffe14a', text: '#eef0ff', accent: '#ff7ad9', warn: '#ff4d6a', glow: '#ff4d6a', nitro: '#62d0ff' },
      ice: { base: '#9fc6d8', dark: '#06222f', line: '#0a3347', light: '#ffffff', text: '#06222f', accent: '#0a86c8', warn: '#d82a45', glow: '#e0304a', nitro: '#0b5fd0' },
      rose: { base: '#b86a8d', dark: '#2a0716', line: '#3a0b20', light: '#fff0f6', text: '#2a0716', accent: '#ffe27a', warn: '#b00f3c', glow: '#ff2a64', nitro: '#6a1fd0' },
      sunset: { base: '#c28a52', dark: '#2a1204', line: '#3a1a06', light: '#fff4e0', text: '#2a1204', accent: '#d62a00', warn: '#8c0f0f', glow: '#ff3b00', nitro: '#0c6aa8' },
      toxic: { base: '#46623a', dark: '#e8ffd0', line: '#b6ff6a', light: '#ffef3a', text: '#d9ffa8', accent: '#f2ff3e', warn: '#ff3d8b', glow: '#ff3d8b', nitro: '#2fffa0' },
      mono: { base: '#e2e2e2', dark: '#000000', line: '#222222', light: '#ffffff', text: '#000000', accent: '#555555', warn: '#d00000', glow: '#d00000', nitro: '#000000' },
      candy: { base: '#ff3fb8', dark: '#2b0070', line: '#fff200', light: '#39ff14', text: '#fff200', accent: '#00f0ff', warn: '#ff3d00', glow: '#39ff14', nitro: '#00f0ff' },
    },
    // top of a list = drawn last
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.readout', children: ['unit', 'speed', 'gear'] },
      { folder: 'folder.scale', children: ['shiftlamp', 'needle', 'speedNeedle', 'scale', 'speedo'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['rim', 'panel', 'dial'] },
    ],
  });
})();
`;export{e as default};