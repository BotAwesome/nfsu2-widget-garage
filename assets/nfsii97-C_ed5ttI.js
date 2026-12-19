var e=`// Need for Speed II (1997) | Widget Garage
// DE: Nachgebauter Tacho aus NFS II (1997): braune Platte, gebogener Drehzahlbalken gelb bis orange, schräge Technoziffern, ovaler Ganganzeige-Knopf.
// EN: A redraw of the NFS II (1997) gauge: dark brown plate, a curved rev bar from yellow to orange, slanted techno digits, oval gear button.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, attr, text } = R.h;
  // drawn in the pixels of the model, K = size on the 1920 x 1080 picture
  const ID = 'nfsii97', K = 0.34, O = [1303, 615];
  const palette = { base: '#403f3d', dark: '#1c1812', line: '#575652', light: '#e8c20f', text: '#ffffff', accent: '#f89422', warn: '#e32b1d', glow: '#ff5a1e', nitro: '#35c0f0' };
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const C = { panel: ['base'], ink: ['dark'], track: ['line'], face: ['line'], yellow: ['light'], digits: ['light'], label: ['text'], text: ['text'], orange: ['accent'], red: ['warn'], shift: ['glow'], on: ['nitro'] };
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });
  const SLOPE = 1.32, SK = -20;
  const edgeX = (y) => 1726 - (y - 729) * SLOPE;
  const EDGE = 'stroke="var(--ink)" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';

  // The slanted techno digits as lines of width s in a field of w x h, with cut corners.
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
      case '-': return \`M\${n(0, m)}L\${n(w, m)}\`;
      case '+': return \`M\${n(0, m)}L\${n(w, m)}M\${n(w / 2, m - w / 2)}L\${n(w / 2, m + w / 2)}\`;
      default: return '';
    }
  };
  // count fields for such digits; every digit is drawn twice: the dark edge below, the colour on top
  const cells = (key, count, o) => \`<g transform="translate(\${o.x} \${o.y}) skewX(\${SK})" fill="none" stroke-miterlimit="3">\${['e', 'c'].map((l) => \`<g clip-path="url(#\${ID}-\${l}\${o.h})">\${Array.from({ length: count }, (_, i) =>
    \`<path data-p="\${key}\${l}\${i}" transform="translate(\${f1(i * o.step)} 0)" stroke="var(--\${l === 'e' ? 'ink' : o.col})" stroke-width="\${l === 'e' ? o.s + 5 : o.s}"/>\`).join('')}</g>\`).join('')}</g>\`;
  const CLIPS = [112, 46].map((h) => \`<clipPath id="\${ID}-c\${h}"><path d="M-80 0H400V\${h}H-80Z"/></clipPath><clipPath id="\${ID}-e\${h}"><path d="M-80 -2.5H400V\${h + 2.5}H-80Z"/></clipPath>\`).join('');
  const setCells = (v, p, key, count, o, str) => {
    const t = String(str).padStart(count, ' ').slice(-count);
    if (v.cache[\`t\${key}\`] === t) return;
    v.cache[\`t\${key}\`] = t;
    for (let i = 0; i < count; i++) { const d = shape(t[i], o.w, o.h, o.s); attr(v, \`\${key}e\${i}\`, p[\`\${key}e\${i}\`], 'd', d); attr(v, \`\${key}c\${i}\`, p[\`\${key}c\${i}\`], 'd', d); }
  };
  const SPEED = { x: 856, y: 926, w: 118, h: 112, s: 22, step: 138, col: 'digits' };
  const SIGN = { x: 540, y: 623, w: 22, h: 46, s: 8, step: 0, col: 'lap' }, LAP = { x: 578, y: 623, w: 30, h: 46, s: 8, step: 40, col: 'lap' };

  // the curved rev bar: upper and lower edge as points (x, y), left tip at 368, right end slanted at 1506 (top) / 1433 (bottom)
  const U = [[368, 1047], [380, 1034], [400, 1011], [420, 992], [440, 974], [460, 959], [480, 945], [500, 932], [520, 920], [540, 909], [560, 899], [580, 890], [600, 881], [620, 873], [640, 866], [660, 859], [680, 853], [700, 847], [720, 841], [740, 836], [760, 831], [780, 827], [800, 823], [820, 819], [840, 816], [860, 813], [880, 810], [900, 807], [920, 805], [940, 803], [960, 802], [980, 800], [1000, 799]];
  const L = [[368, 1047], [482, 1047], [500, 1029], [520, 1013], [540, 999], [560, 986], [580, 973], [600, 962], [620, 951], [640, 941], [660, 931], [680, 922], [700, 914], [720, 906], [740, 899], [760, 893], [780, 887], [800, 881], [820, 876], [840, 872], [860, 868], [880, 864], [920, 858], [960, 855], [1000, 854]];
  const XS = 368, XE = 1506, XB = 1433;
  const lerp = (a, x) => { if (x <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (x <= a[i][0]) return a[i - 1][1] + ((a[i][1] - a[i - 1][1]) * (x - a[i - 1][0])) / (a[i][0] - a[i - 1][0]); return a[a.length - 1][1]; };
  const T = (x) => (x >= 1000 ? 799 : lerp(U, x));
  const B = (x) => (x <= 1000 ? lerp(L, x) : x <= XB ? 854 : 854 - (x - XB) / SLOPE);
  const XKEYS = [...new Set([...U, ...L].map((q) => q[0]).concat([XB]))].sort((a, b) => a - b);
  // the part of the bar between two x positions as a path
  const slice = (xa, xb) => {
    xa = clamp(xa, XS, XE); xb = clamp(xb, XS, XE);
    if (xb - xa < 0.5) return '';
    const xs = [xa, ...XKEYS.filter((x) => x > xa && x < xb), xb];
    const top = xs.map((x) => \`\${f1(x)} \${f1(T(x))}\`), bot = xs.map((x) => \`\${f1(x)} \${f1(B(x))}\`).reverse();
    return \`M\${top.join('L')}L\${bot.join('L')}Z\`;
  };
  // a straight slanted bar from x0 with the top edge at yT: lit part up to x position xc
  const BAR_H = 40;
  const barPath = (x0, yT, xTR, xc) => {
    const xBR = xTR - BAR_H * SLOPE, yB = yT + BAR_H, c = Math.min(xc, xTR);
    if (c - x0 < 0.5) return '';
    const bottom = c > xBR ? \`\${f1(c)} \${f1(yB - (c - xBR) / SLOPE)}L\${f1(xBR)} \${f1(yB)}\` : \`\${f1(c)} \${f1(yB)}\`;
    return \`M\${x0} \${yT}L\${f1(c)} \${yT}L\${bottom}L\${x0} \${yB}Z\`;
  };
  const NB = { x0: 520, yT: 1150, xTR: edgeX(1150) - 60 }, BB = { x0: 520, yT: 1230, xTR: edgeX(1230) - 60 };
  // yellow to orange: the orange lies over the yellow behind a mask without a colour of its own, so every preset keeps its colours
  const fade = (id, x1, x2, a, b) => \`<linearGradient id="\${ID}-\${id}" gradientUnits="userSpaceOnUse" x1="\${x1}" y1="0" x2="\${x2}" y2="0"><stop offset="\${a}" stop-color="#000"/><stop offset="\${b}" stop-color="#fff"/></linearGradient><mask id="\${ID}-m\${id}" maskUnits="userSpaceOnUse" x="200" y="600" width="1500" height="800"><rect x="200" y="600" width="1500" height="800" fill="url(#\${ID}-\${id})"/></mask>\`;
  const faded = (key, id) => \`<path data-p="\${key}" fill="var(--yellow)"/><g mask="url(#\${ID}-m\${id})"><path data-p="\${key}2" fill="var(--orange)"/></g>\`;
  const bar = (o, fill) => \`<path d="\${barPath(o.x0, o.yT, o.xTR, 1e5)}" fill="var(--ink)" stroke="var(--ink)" stroke-width="12" stroke-linejoin="round"/><path d="\${barPath(o.x0, o.yT, o.xTR, 1e5)}" fill="var(--track)"/>\${fill}\`;
  const fillBar = (v, p, id, o, frac) => {
    const xc = Math.round(o.x0 + (o.xTR - o.x0) * clamp(frac, 0, 1));
    if (v.cache[\`b\${id}\`] === xc) return;
    v.cache[\`b\${id}\`] = xc;
    for (const k of [id, \`\${id}2\`]) if (p[k]) attr(v, \`d\${k}\`, p[k], 'd', barPath(o.x0, o.yT, o.xTR, xc));
  };

  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;
  const dragBar = (pos, v) => {
    const th = 22, pad = 60;
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, skew: v ? 0 : -18, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--orange)', frameW: 3, tick: 'var(--label)', fill: 'var(--yellow)', marker: mark(th) });
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'orange', 'label', 'yellow'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };
  };
  // a plate with the slanted right end and the darker lower edge
  const plate = (y0, y1) => {
    const poly = (a, b) => \`M306 \${a}H\${f1(edgeX(a))}L\${f1(edgeX(b))} \${b}H306Z\`;
    return \`<path d="\${poly(y0, y1)}" fill="var(--panel)" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/><path d="\${poly(y1 - 15, y1)}" fill="var(--ink)" fill-opacity=".55"/>\`;
  };
  const OVAL = 'cx="437" cy="825" rx="112" ry="85"';

  const parts = {
    // the plate of the model, nearly opaque
    panel: part({ kind: 'deco', box: [298, 721, 1436, 396], colors: pick('panel', 'ink'), svg: () => plate(729, 1108) }),
    // the second plate below it for the nitrous and boost bars
    frame: part({ kind: 'deco', box: [298, 1118, 910, 192], when: (c) => c.hasNos || c.turbo, colors: pick('panel', 'ink'), svg: () => plate(1126, 1300) }),
    // the raised oval button of the gear
    face: part({
      kind: 'deco', box: [316, 733, 242, 196], colors: pick('face', 'ink', 'label'),
      svg: () => \`<ellipse cx="437" cy="835" rx="112" ry="85" fill="var(--ink)" fill-opacity=".6"/><ellipse \${OVAL} fill="var(--face)" stroke="var(--ink)" stroke-width="4"/><ellipse cx="437" cy="825" rx="102" ry="75" fill="none" stroke="var(--label)" stroke-opacity=".14" stroke-width="3"/>\`,
    }),
    // the curved bar: yellow to orange, red from the redline on (faint while unlit)
    rpmbar: part({
      kind: 'rpm', box: [358, 786, 1170, 272], colors: pick('track', 'ink', 'yellow', 'orange', 'red'),
      svg: () => \`<path d="\${slice(XS, XE)}" fill="var(--ink)" stroke="var(--ink)" stroke-width="12" stroke-linejoin="round"/><path d="\${slice(XS, XE)}" fill="var(--track)"/><path data-p="r" fill="var(--red)" opacity=".35"/>\${faded('l', 'g')}<path data-p="h" fill="var(--red)"/>\`,
      update(p, c, v) {
        const max = Math.max(1000, c.dialMax), xc = Math.round(XS + (XE - XS) * clamp(c.rpm / max, 0, 1)), xr = Math.round(XS + (XE - XS) * clamp(c.redline / max, 0, 1));
        const key = \`\${xc}|\${xr}\`;
        if (v.cache.barKey === key) return;
        v.cache.barKey = key;
        attr(v, 'r', p.r, 'd', slice(xr, XE));
        for (const k of ['l', 'l2']) attr(v, k, p[k], 'd', slice(XS, Math.min(xc, xr)));
        attr(v, 'h', p.h, 'd', xc > xr ? slice(xr, xc) : '');
      },
    }),
    // the revs in thousands under the bar
    scale: part({
      kind: 'rpm', box: [338, 856, 1210, 238], minText: 34, colors: pick('label', 'red'),
      svg: () => '<g data-p="s"></g>',
      update(p, c, v) {
        const key = \`\${c.dialMax}|\${c.redline}\`;
        if (v.cache.scaleKey === key) return;
        v.cache.scaleKey = key;
        const dm = Math.max(1000, c.dialMax), step = dm <= 10500 ? 1000 : dm <= 21000 ? 2000 : 5000;
        let s = '';
        for (let rpm = 0; rpm <= dm; rpm += step) {
          const x = XS + (XE - XS) * (rpm / dm), hot = rpm >= c.redline - 1;
          s += \`<text x="\${f1(x)}" y="\${f1(B(x) + 38)}" text-anchor="middle" font-size="34" fill="var(--\${hot ? 'red' : 'label'})" fill-opacity="\${hot ? 1 : 0.8}" \${FONT}>\${rpm / 1000}</text>\`;
        }
        p.s.innerHTML = s;
      },
    }),
    // the oval button lights up steadily at the shift point
    shiftlamp: part({
      kind: 'shift', box: [314, 729, 246, 192], colors: pick('shift'),
      svg: () => \`<ellipse data-p="f" \${OVAL} fill="var(--shift)" opacity="0"/><ellipse data-p="r" \${OVAL} fill="none" stroke="var(--shift)" stroke-width="9" opacity=".2"/>\`,
      update(p, c, v) { attr(v, 'fo', p.f, 'opacity', c.shift ? '0.35' : '0'); attr(v, 'ro', p.r, 'opacity', c.shift ? '1' : '0.2'); },
    }),
    gear: part({
      kind: 'gear', box: [360, 738, 154, 176], minText: 100, colors: pick('text', 'ink'),
      svg: () => \`<text data-p="t" transform="translate(437 868) scale(.85 1)" text-anchor="middle" font-size="118" fill="var(--text)" stroke="var(--ink)" stroke-width="9" paint-order="stroke" stroke-linejoin="round" \${FONT}>N</text>\`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [806, 920, 462, 126], colors: pick('digits', 'ink'), svg: () => cells('s', 3, SPEED),
      update(p, c, v) { setCells(v, p, 's', 3, SPEED, Math.round(clamp(c.speed, 0, 999))); },
    }),
    unit: part({
      kind: 'speed', box: [1256, 948, 150, 44], minText: 38, colors: pick('label', 'ink'),
      svg: () => \`<text data-p="t" transform="translate(1262 985) skewX(\${SK})" font-size="38" fill="var(--label)" fill-opacity=".9" \${FONT}>KM/H</text>\`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [326, 1140, 810, 62], when: (c) => c.hasNos, minText: 36, colors: pick('on', 'track', 'ink', 'label'),
      svg: () => \`<text x="336" y="\${NB.yT + 29}" font-size="36" fill="var(--label)" fill-opacity=".9" \${FONT}>N2O</text>\${bar(NB, '<path data-p="f" fill="var(--on)"/>')}\`,
      update(p, c, v) { fillBar(v, p, 'f', NB, c.nos); },
    }),
    boost: part({
      kind: 'boost', box: [326, 1220, 710, 62], when: (c) => c.turbo, minText: 36, colors: pick('yellow', 'orange', 'track', 'ink', 'label'),
      svg: () => \`<text x="336" y="\${BB.yT + 29}" font-size="36" fill="var(--label)" fill-opacity=".9" \${FONT}>BOOST</text>\${bar(BB, faded('f', 'gb'))}\`,
      update(p, c, v) { fillBar(v, p, 'f', BB, c.boost); },
    }),
    // time against the best lap on a small plate above the gauge: fast and slow colours
    delta: part({
      kind: 'delta', box: [298, 596, 570, 100], minText: 32, when: (c) => c.delta !== null,
      colors: { ...pick('ink', 'panel', 'label'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] },
      svg: () => \`<path d="M306 602H860L744 690H306Z" fill="var(--panel)" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/><path d="M306 675H758L744 690H306Z" fill="var(--ink)" fill-opacity=".55"/>
        <text x="330" y="657" font-size="32" fill="var(--label)" fill-opacity=".9" \${FONT}>BEST LAP</text>
        <g data-p="d" style="--lap:var(--fast)">\${cells('x', 1, SIGN)}\${cells('y', 1, LAP)}<path d="M614 660H626L624 669H612Z" fill="var(--lap)" \${EDGE}/>\${cells('z', 2, { ...LAP, x: 648 })}</g>\`,
      update(p, c, v) {
        if (c.delta === null) return;
        const slow = c.delta > 0, t = Math.abs(clamp(c.delta, -9.99, 9.99)).toFixed(2);
        setCells(v, p, 'x', 1, SIGN, slow ? '+' : '-'); setCells(v, p, 'y', 1, LAP, t[0]); setCells(v, p, 'z', 2, LAP, t.slice(2));
        attr(v, 'd', p.d, 'style', \`--lap:var(--\${slow ? 'slow' : 'fast'})\`);
      },
    }),
    shift: dragBar(R.h.DRAG_TOP, false),
    shiftleft: dragBar(R.h.DRAG_LEFT, true),
  };
  R.addSet({
    id: ID, name: 'Need for Speed II (1997)', order: 13, defs: CLIPS + fade('g', XS, XE, 0.12, 0.62) + fade('gb', BB.x0, BB.xTR, 0.1, 0.9), palette, parts,
    themes: { original: { palette: {} } },
    palettes: {
      original: {},
      midnight: { base: '#23264a', dark: '#05060f', line: '#464a7a', light: '#8f9bff', text: '#e4e6ff', accent: '#ff7ad9', warn: '#e0305a', glow: '#ff7ad9', nitro: '#62d0ff' },
      ice: { base: '#2f4350', dark: '#04090d', line: '#587588', light: '#bfeeff', text: '#ffffff', accent: '#4fc6ff', warn: '#e0405c', glow: '#7fe9ff', nitro: '#ffffff' },
      rose: { base: '#4d2b3c', dark: '#0d0509', line: '#74475c', light: '#ff9ccb', text: '#fff0f6', accent: '#ffc46b', warn: '#e0203f', glow: '#ff5c9c', nitro: '#ff7fb2' },
      sunset: { base: '#4a2d22', dark: '#0d0604', line: '#6e4a3a', light: '#ffb066', text: '#fff1de', accent: '#ff5a2a', warn: '#e02424', glow: '#ffd23f', nitro: '#ffa23f' },
      toxic: { base: '#243a22', dark: '#040803', line: '#41603b', light: '#b2ff8a', text: '#effff0', accent: '#58e03a', warn: '#e01f7f', glow: '#f4ff5e', nitro: '#2fdc6a' },
      mono: { base: '#3a3a3a', dark: '#050505', line: '#5c5c5c', light: '#e6e6e6', text: '#ffffff', accent: '#9a9a9a', warn: '#dc2a2a', glow: '#ffffff', nitro: '#bdbdbd' },
      candy: { base: '#4a1e86', dark: '#14002a', line: '#7a3bd0', light: '#fff200', text: '#00f0ff', accent: '#ff2bd6', warn: '#ff3d00', glow: '#39ff14', nitro: '#00f0ff' },
    },
    // top of a list = drawn last
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.readout', children: ['gear', 'unit', 'speed'] },
      { folder: 'folder.scale', children: ['shiftlamp', 'scale', 'rpmbar'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['face', 'frame', 'panel'] },
    ],
  });
})();
`;export{e as default};