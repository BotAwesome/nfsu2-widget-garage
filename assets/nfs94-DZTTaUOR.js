var e=`// The Need for Speed (1994) | Widget Garage
// DE: Nachgebauter Drehzahlmesser aus dem ersten Need for Speed (1994): schlichte weiße Striche, roter Bereich, schlanke rote Nadel, kleines Feld mit Tempo, Schaltknauf und Gang.
// EN: A redraw of the rev counter of the first Need for Speed (1994): plain white marks, red band, slim red needle, a small strip with speed, shifter knob and gear.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;
  // drawn in the pixels of the model around the middle of the dial (0,0), K = size on the 1920 x 1080 picture
  const ID = 'nfs94', K = 0.27, O = [1740, 900];
  const palette = { base: '#3a3d46', dark: '#0a0b10', line: '#ffffff', light: '#668295', text: '#d9dce4', accent: '#ee5445', warn: '#e8202a', glow: '#f6c21b', nitro: '#7fb3d9' };
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const C = { ink: ['dark'], dial: ['base'], tick: ['line'], rim: ['line'], hub: ['light'], num: ['text'], text: ['text'], band: ['accent'], needle: ['warn'], red: ['warn'], lamp: ['warn'], yellow: ['glow'], on: ['nitro'] };
  for (const k of Object.keys(C)) C[k][1] = palette[C[k][0]];
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, C[k]]));
  const part = (p) => ({ k: K, at: [O[0] + p.box[0] * K, O[1] + p.box[1] * K], ...p });
  // the scale starts at the lower left and runs a little over the right side
  const A0 = 155.3, SWEEP = 236.7, END = A0 + SWEEP, angle = (c, rpm) => A0 + SWEEP * clamp(rpm / Math.max(1000, c.dialMax), 0, 1);
  const P = (r, a) => pt(0, 0, r, a).map(f1).join(' ');
  // one rectangular mark of the outer scales
  const bit = (a, r0, r1, w) => \`M\${P(r0, a)}L\${P(r1, a)}\`;
  const BIT0 = 541, BIT1 = 577, TRACK = 557;
  const N0 = 112, N1 = 154, M0 = 68, M1 = 26, CNT = 9;
  const bits = (cls, a0, a1) => Array.from({ length: CNT }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (CNT - 1), big = i % 4 === 0; return \`<path data-p="\${cls}\${i}" d="\${bit(a, big ? BIT0 - 2 : BIT0 + 4, big ? BIT1 + 2 : BIT1)}" stroke-width="\${big ? 20 : 9}"/>\`; }).join('');
  const SHIFTER = '<circle r="46" fill="var(--tick)"/><path d="M-15 -23V23M15 -23V23M-15 0H15" fill="none" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/><circle cx="-15" cy="-23" r="5" fill="var(--ink)"/><circle cx="15" cy="-23" r="5" fill="var(--ink)"/><circle cx="-15" cy="23" r="5" fill="var(--ink)"/><circle cx="15" cy="23" r="5" fill="var(--ink)"/>';
  const mark = (th) => \`<path d="M0 -9V\${th + 9}" stroke="currentColor" stroke-width="4"/><path d="M0 \${th + 13}L12 \${th + 35}H-12Z" fill="currentColor" stroke="var(--ink)" stroke-width="3" paint-order="stroke"/>\`;
  const dragBar = (pos, v) => {
    const th = 22, pad = 60;
    const b = R.h.dragBar({ v, x: pos.x, y: pos.y, len: pos.len, th, rx: 0, track: 'var(--ink)', trackOp: 0.8, frame: 'var(--tick)', frameW: 3, tick: 'var(--tick)', fill: 'var(--text)', marker: mark(th) });
    const box = v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: { ...pick('ink', 'tick', 'text'), ...R.h.ZONE_COLORS }, svg: b.svg, update: (p, c, vw) => { b.update(p, c, vw); } };
  };
  const parts = {
    // the dark face of the model, nearly opaque, so the white marks read on any picture
    dial: part({ kind: 'deco', box: [-498, -498, 996, 996], colors: pick('dial'), svg: () => '<circle r="497" fill="var(--dial)" fill-opacity=".9"/>' }),
    rim: part({ kind: 'deco', box: [-512, -512, 1024, 1024], colors: pick('rim'), svg: () => '<circle r="504" fill="none" stroke="var(--rim)" stroke-opacity=".4" stroke-width="14"/>' }),
    // the little black strip of the old HUD: speed, shifter knob and gear sit in it
    panel: part({
      kind: 'deco', box: [-237, 148, 474, 154], colors: pick('ink', 'tick', 'yellow'),
      svg: () => \`<rect x="-235" y="150" width="470" height="150" rx="8" fill="var(--ink)" fill-opacity=".96"/><rect x="8" y="157" width="218" height="136" fill="none" stroke="var(--yellow)" stroke-width="3"/><g transform="translate(62 225)">\${SHIFTER}</g>\`,
    }),
    scale: part({
      kind: 'rpm', box: [-498, -498, 996, 996], minText: 37, colors: pick('tick', 'num', 'band'),
      svg: () => '<path data-p="band" fill="none" stroke="var(--band)" stroke-width="64"/><g data-p="scale"></g>',
      update(p, c, v) {
        const key = \`\${c.dialMax}|\${c.redline}\`;
        if (v.cache.scaleKey === key) return;
        v.cache.scaleKey = key;
        const dm = Math.max(1000, c.dialMax), maj = dm > 12000 ? 2000 : 1000, mn = dm <= 10000 ? 200 : dm <= 12000 ? 250 : 500, red = angle(c, c.redline);
        attr(v, 'band', p.band, 'd', red < END - 0.5 ? arc(0, 0, 453, Math.max(red, A0), END) : '');
        let a = '', b = '', s = '', r = '';
        const num = (rpm, ang, col) => { const [x, y] = pt(0, 0, 380, ang); s += \`<text x="\${f1(x)}" y="\${f1(y + 15)}" text-anchor="middle" font-size="42" fill="var(--\${col})" \${FONT}>\${rpm / 1000}</text>\`; };
        for (let rpm = 0; rpm <= dm + 1; rpm += mn) {
          const ang = angle(c, rpm), major = rpm % maj === 0, hot = rpm >= c.redline - 1;
          if (hot) { if (major) { r += \`M\${P(444, ang)}L\${P(474, ang)}\`; num(rpm, ang, 'band'); } }
          else if (major) { a += \`M\${P(424, ang)}L\${P(493, ang)}\`; num(rpm, ang, 'num'); }
          else b += \`M\${P(445, ang)}L\${P(489, ang)}\`;
        }
        p.scale.innerHTML = \`<path d="\${b}" stroke="var(--tick)" stroke-width="9"/><path d="\${a}" stroke="var(--tick)" stroke-width="24"/><path d="\${r}" stroke="var(--num)" stroke-opacity=".6" stroke-width="7"/>\${s}\`;
      },
    }),
    needle: part({
      kind: 'rpm', box: [-412, -412, 824, 824], colors: pick('needle'),
      svg: () => '<path data-p="n" d="M-40 0H410" fill="none" stroke="var(--needle)" stroke-width="10"/>',
      update(p, c, v) { attr(v, 'n', p.n, 'transform', \`rotate(\${f1(angle(c, c.rpm))})\`); },
    }),
    // the steel hub cap with its shadow; the centre is faintly red and steadily lit at the shift point
    shiftlamp: part({
      kind: 'shift', box: [-75, -75, 160, 160], colors: pick('ink', 'hub', 'lamp'),
      svg: () => '<circle cx="7" cy="9" r="73" fill="var(--ink)" fill-opacity=".85"/><circle r="72" fill="var(--hub)"/><circle data-p="l" r="34" fill="var(--lamp)" fill-opacity=".22"/>',
      update(p, c, v) { attr(v, 'lo', p.l, 'fill-opacity', c.shift ? '1' : '0.22'); },
    }),
    speed: part({
      kind: 'speed', box: [-235, 150, 230, 150], minText: 90, colors: pick('red'),
      svg: () => \`<text data-p="t" x="-18" y="264" text-anchor="end" font-size="118" font-style="italic" fill="var(--red)" \${FONT}>0</text>\`,
      update(p, c, v) { text(v, 't', p.t, String(Math.round(clamp(c.speed, 0, 999)))); },
    }),
    gear: part({
      kind: 'gear', box: [110, 160, 112, 130], minText: 90, colors: pick('yellow'),
      svg: () => \`<text data-p="t" x="167" y="264" text-anchor="middle" font-size="118" font-style="italic" fill="var(--yellow)" \${FONT}>N</text>\`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    unit: part({
      kind: 'speed', box: [-80, 308, 160, 48], minText: 40, colors: pick('text'),
      svg: () => \`<text data-p="t" y="346" text-anchor="middle" font-size="44" fill="var(--text)" \${FONT}>KM/H</text>\`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    // two slim arcs of rectangular marks outside the rim, nitrous lower left, boost lower right
    nitrous: part({
      kind: 'nitrous', box: [-582, 228, 534, 364], when: (c) => c.hasNos, minText: 37, colors: pick('ink', 'tick', 'on', 'text'),
      svg: () => \`<path d="\${arc(0, 0, TRACK, N0 - 3, N1 + 3)}" fill="none" stroke="var(--ink)" stroke-opacity=".8" stroke-width="54"/>
        <g stroke="var(--tick)" stroke-opacity=".3">\${bits('n', N0, N1)}</g>
        <text x="-100" y="586" text-anchor="middle" font-size="40" fill="var(--text)" \${FONT}>N2O</text>\`,
      update(p, c, v) {
        const n = Math.round(clamp(c.nos, 0, 1) * CNT);
        for (let i = 0; i < CNT; i++) { attr(v, \`s\${i}\`, p[\`n\${i}\`], 'stroke', i < n ? 'var(--on)' : 'var(--tick)'); attr(v, \`o\${i}\`, p[\`n\${i}\`], 'stroke-opacity', i < n ? '1' : '0.3'); }
      },
    }),
    boost: part({
      kind: 'boost', box: [48, 228, 534, 364], when: (c) => c.turbo, minText: 37, colors: pick('ink', 'tick', 'yellow', 'text'),
      svg: () => \`<path d="\${arc(0, 0, TRACK, M1 - 3, M0 + 3)}" fill="none" stroke="var(--ink)" stroke-opacity=".8" stroke-width="54"/>
        <g stroke="var(--tick)" stroke-opacity=".3">\${bits('b', M0, M1)}</g>
        <text x="100" y="586" text-anchor="middle" font-size="40" fill="var(--text)" \${FONT}>BOOST</text>\`,
      update(p, c, v) {
        const n = Math.round(clamp(c.boost, 0, 1) * CNT);
        for (let i = 0; i < CNT; i++) { attr(v, \`s\${i}\`, p[\`b\${i}\`], 'stroke', i < n ? 'var(--yellow)' : 'var(--tick)'); attr(v, \`o\${i}\`, p[\`b\${i}\`], 'stroke-opacity', i < n ? '1' : '0.3'); }
      },
    }),
    // time against the best lap, in a black strip like the one of the speed: blue when faster, red when slower
    delta: part({
      kind: 'delta', box: [-602, -682, 274, 139], minText: 36, colors: { ...pick('ink', 'text', 'tick'), fast: ['nitro', palette.nitro], slow: ['warn', palette.warn] }, when: (c) => c.delta !== null,
      svg: () => \`<rect x="-600" y="-680" width="270" height="135" rx="8" fill="var(--ink)" fill-opacity=".96"/>
        <text x="-465" y="-642" text-anchor="middle" font-size="38" letter-spacing="1" fill="var(--text)" \${FONT}>BEST LAP</text>
        <text data-p="t" x="-465" y="-570" text-anchor="middle" font-size="84" font-style="italic" fill="var(--fast)" \${FONT}>-0.00</text>\`,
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
    id: ID, name: 'The Need for Speed (1994)', order: 12, defs: '', palette, parts,
    themes: { original: { palette: {} } },
    palettes: {
      original: {},
      midnight: { base: '#22274f', dark: '#05060f', line: '#dfe4ff', light: '#6e7cd6', text: '#b9c2ff', accent: '#ff7ad9', warn: '#ff4f7a', glow: '#8ff0ff', nitro: '#62d0ff' },
      ice: { base: '#2c4552', dark: '#04090d', line: '#f3fcff', light: '#7fd0f0', text: '#cfeffc', accent: '#4fc6ff', warn: '#ff5a6e', glow: '#ffffff', nitro: '#9ff0ff' },
      rose: { base: '#54273f', dark: '#0d0509', line: '#ffe6f0', light: '#ff9ccb', text: '#ffc4dc', accent: '#ff5c9c', warn: '#e0203f', glow: '#ffd98f', nitro: '#ff7fb0' },
      sunset: { base: '#4a2a1c', dark: '#0d0604', line: '#fff0dc', light: '#ffb066', text: '#ffd2a8', accent: '#ff6a2a', warn: '#e02424', glow: '#ffd23f', nitro: '#ffa23f' },
      toxic: { base: '#1f3a22', dark: '#040803', line: '#eaffd8', light: '#7ed64a', text: '#c8ff9a', accent: '#d11f7a', warn: '#ff3b6b', glow: '#f2ff5e', nitro: '#2fdc6a' },
      mono: { base: '#3c3c3c', dark: '#050505', line: '#ffffff', light: '#9a9a9a', text: '#d4d4d4', accent: '#bdbdbd', warn: '#e8e8e8', glow: '#ffffff', nitro: '#bcbcbc' },
      candy: { base: '#6a2aa8', dark: '#12001f', line: '#fff200', light: '#00f0ff', text: '#ff5fd2', accent: '#39ff14', warn: '#ff3d00', glow: '#ffffff', nitro: '#00f0ff' },
    },
    // top of a list = drawn last
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.scale', children: ['shiftlamp', 'needle', 'scale'] },
      { folder: 'folder.readout', children: ['unit', 'gear', 'speed', 'panel'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['rim', 'dial'] },
    ],
  });
})();
`;export{e as default};