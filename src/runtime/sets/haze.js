// Haze: a redraw of the game's custom gauge pack 11 (the soft, low resolution version of pack 00) made from scratch
// in SVG. A dark disc with a grey band, a small grey C, a dark wedge, short white dashes, italic numbers and a thin
// white needle; everything a little blurred. Drawn in the dial's frame (centre 254,254) like kitty.js.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const C = 254;
  const K = 0.4648;
  const ORIGIN = [1520.4 + 240 * K, 773.3 + 70 * K];
  const place = (box) => [+(ORIGIN[0] + box[0] * K).toFixed(1), +(ORIGIN[1] + box[1] * K).toFixed(1)];
  const part = (p) => ({ k: K, at: place(p.box), ...p });

  const A0 = 89.4, A1 = 317.2;
  const BC = [-114, 386], B0 = 101.8, B1 = 318.3;
  const N0 = 178, N1 = 290, NR = 296;
  const scaleOf = (c) => { const tex = [7500, 8500, 9500, 10500].find((t) => t >= c.rpmMax - 1) || 10500; return { tex, top: tex - 500 }; };
  const angle = (rpm, top) => A0 + ((A1 - A0) * Math.max(0, rpm)) / top;
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-style="italic"';
  const SOFT = 'filter="url(#hz-soft)"';
  const line = (cx, cy, r0, r1, a) => { const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a); return `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`; };

  const DEFS = `
    <radialGradient id="hz-bdisc" gradientUnits="userSpaceOnUse" cx="-114" cy="386" r="118">
      <stop offset="0" stop-color="#000" stop-opacity="0.6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <filter id="hz-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.9"/></filter>
    `;

  const needle = (len, w, hub) => `<path d="M-6 ${-w} L${len} -2 Q${len + 3} 0 ${len} 2 L-6 ${w} Z" fill="var(--needle)" stroke="#000" stroke-opacity="0.35" stroke-width="1.5"/>
    <circle r="${hub}" fill="none" stroke="var(--needle)" stroke-width="${f1(hub * 0.38)}"/>`;

  const parts = {
    face: part({
      kind: 'deco', box: [-2, -2, 512, 512],
      colors: { face: ['base', '#2a2a2c'], ring: ['line', '#48484b'], panel: ['dark', '#141416'] },
      svg: () => `<circle cx="254" cy="254" r="251" fill="var(--face)"/>
        <circle cx="254" cy="254" r="249" fill="#000" opacity=".25"/>

        <circle cx="254" cy="254" r="115" fill="var(--ring)" opacity=".36"/>
        <path d="${arc(C,C,115,105,308)}" stroke="var(--ring)" stroke-width="15" fill="none"/>
        <circle cx="254" cy="254" r="63" fill="var(--panel)"/>
        <path d="M296 249L338 170 352 181H481A238 238 0 0 1 492 249Z M292 257H492A238 238 0 0 1 337 477L286 371H230Z" fill="var(--panel)"/>
        <path d="M236 366L333 179 341 183 243 368Z" fill="#000" opacity=".17"/>`,
    }),
    scale: part({
      kind: 'rpm', box: [-8, -8, 524, 524], minText: 44,
      colors: { ring: ['line', '#48484b'], ink: ['light', '#f2f2f2'], red: ['warn', '#e0463a'], glow: ['glow', '#ff3b26'] },
      svg: () => `<g ${SOFT}><path data-p="band" fill="none" stroke="var(--ring)" stroke-width="28"/><g data-p="marks"></g>
        <circle cx="${C}" cy="${C}" r="14" fill="none" stroke="var(--ink)" stroke-width="6"/></g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}|${c.shift ? 1 : 0}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        p.band.setAttribute('d', arc(C, C, 222, 80, angle(top, top) + 2));
        let t = '';
        for (let k = 0; k <= top / 1000; k++) {
          const a = angle(k * 1000, top), [x, y] = pt(C, C, 178, a + 2);
          const col = k * 1000 >= c.redline - 1 ? (c.shift ? 'var(--glow)' : 'var(--red)') : 'var(--ink)';
          t += `<path d="${line(C, C, 234, 260, a)}" stroke="${col}" stroke-width="7"/>
            <text x="${f1(x)}" y="${f1(y + 16)}" text-anchor="middle" fill="${col}" ${FONT} font-size="47" textLength="${k===10?55:33}" lengthAdjust="spacingAndGlyphs">${k}</text>`;
        }
        p.marks.innerHTML = t;
      },
    }),
    pointer: part({
      kind: 'rpm', box: [20, 20, 468, 468],
      colors: { needle: ['light', '#f2f2f2'] },
      svg: () => `<g data-p="n" ${SOFT}>${needle(248, 9, 19)}</g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `translate(${C} ${C}) rotate(${f1(clamp(angle(c.rpm, top), A0, angle(top + 500, top)))})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 66, 64], minText: 58,
      colors: { text: ['text', '#e4e4e4'] },
      svg: () => `<text data-p="t" x="451" y="240" fill="var(--text)" ${FONT} font-size="58" text-anchor="end">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [300, 282, 180, 74], minText: 88,
      colors: { text: ['text', '#e4e4e4'] },
      svg: () => `<text data-p="t" x="390" y="350" fill="var(--text)" ${FONT} font-size="88" letter-spacing="2" text-anchor="middle">000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [338, 376, 108, 38], minText: 40,
      colors: { text: ['text', '#e4e4e4'] },
      svg: () => `<text data-p="t" x="392" y="407" fill="var(--text)" ${FONT} font-size="40" text-anchor="middle">MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-70, -98, 550, 370], minText: 26,
      colors: { band: ['nitro', '#3c93c4'], ring: ['line', '#48484b'], ink: ['light', '#f2f2f2'] },
      svg: () => {
        let ticks = '';
        for (let a = N0; a <= N1 + 0.1; a += (N1 - N0) / 8) ticks += line(C, C, NR + 12, NR + 26, a);
        const [tx, ty] = pt(C, C, NR + 4, N1 + 13);
        return `<g ${SOFT}><path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--ring)" stroke-width="22"/>
          <path data-p="fill" d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--band)" stroke-width="22" pathLength="1000" stroke-dasharray="0 1000"/>
          <path d="${ticks}" stroke="var(--ink)" stroke-width="5"/>
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 13 + 90)})" text-anchor="middle" ${FONT} font-size="30" fill="var(--ink)">N2O</text>
          <text data-p="pct" x="${C}" y="${C - NR - 34}" text-anchor="middle" ${FONT} font-size="26" fill="var(--ink)"></text></g>`;
      },
      update(p, c, v) {
        attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-183, 321]), box: [-234, 266, 240, 240], minText: 30,
      colors: { face: ['base', '#2a2a2c'], ring: ['line', '#48484b'], ink: ['light', '#f2f2f2'], needle: ['light', '#f2f2f2'] },
      svg: () => {
        const [x, y] = BC;
        let ticks = '';
        for (let k = 0; k <= 8; k++) ticks += line(x, y, 90, 112, B0 + ((B1 - B0) * k) / 8);
        const lbl = (s, a) => { const [lx, ly] = pt(x, y, 62, a); return `<text x="${f1(lx)}" y="${f1(ly + 11)}" text-anchor="middle" ${FONT} font-size="30" fill="var(--ink)">${s}</text>`; };
        return `<g ${SOFT}><circle cx="${x}" cy="${y}" r="120" fill="#0c0c0c"/><circle cx="${x}" cy="${y}" r="116" fill="var(--face)"/>
          <circle cx="${x}" cy="${y}" r="116" fill="url(#hz-bdisc)"/>
          <path d="${arc(x, y, 100, B0, B1)}" fill="none" stroke="var(--ring)" stroke-width="20"/>
          <path d="${ticks}" stroke="var(--ink)" stroke-width="6"/>
          ${lbl('-30', 128)}${lbl('0', 200)}${lbl('30', 292)}
          <g data-p="n"><circle r="16" stroke="var(--ink)" stroke-width="6" fill="none"/><path d="M86 0H115" stroke="var(--ink)" stroke-width="10"/></g></g>`;
      },
      update(p, c, v) {
        attr(v, 'n', p.n, 'transform', `translate(${BC[0]} ${BC[1]}) rotate(${f1(B0 + (B1 - B0) * c.boost)})`);
      },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#2a2a2c', dark: '#141416', line: '#48484b', light: '#f2f2f2', text: '#e4e4e4', accent: '#f2f2f2', warn: '#e0463a', glow: '#ff3b26', nitro: '#3c93c4' };

  R.addSet({
    id: 'haze',
    name: 'Haze',
    order: 30,
    defs: DEFS,
    palette,
    themes: {
      original: {},
      amber: { palette: { line: '#8a6420', light: '#ffc861', text: '#ffd88a', base: '#2a2216' } },
      ice: { palette: { line: '#4f7088', light: '#d8f2ff', text: '#d8f2ff', base: '#1c2630', nitro: '#7fd4ff' } },
    },
    palettes: {
      original: {},
      mono: { warn: '#bdbdbd', glow: '#ffffff' },
      red: { line: '#7a2a2a', light: '#ffe0dc', warn: '#ff3b26' },
    },
    layout: [
      { folder: 'folder.readout', children: ['gear', 'speed', 'unit'] },
      { folder: 'folder.scale', children: ['pointer', 'scale'] },
      { folder: 'folder.dial', children: ['face'] },
      { folder: 'folder.gauges', children: ['boost', 'nitrous'] },
    ],
    parts,
  });
})();

// More colour presets (release 1: five besides the original).
Object.assign(globalThis.WidgetGarageRuntime.SETS["haze"].palettes, {"ice":{"accent":"#9fe8ff","nitro":"#9fe8ff","glow":"#c8f4ff"},"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"},"neon":{"accent":"#18e0ff","nitro":"#18e0ff","glow":"#ff3df2","warn":"#ff2bd6"}});
