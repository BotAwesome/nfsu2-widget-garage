// Ring: a redraw of the game's custom gauge pack 12 made from scratch in SVG. A flat dark disc with a grey band of
// long and short ticks, italic numbers, a solid corner block for the readout and a hollow silver needle. Drawn in the dial's frame (centre 254,254) like kitty.js.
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
  const FONT = 'font-family="Segoe UI, Arial, sans-serif" font-style="italic" font-weight="600"';
  const line = (cx, cy, r0, r1, a) => { const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a); return `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`; };

  const DEFS = '';

  const needle = (len, w, hub) => `<path d="M0 ${-w} L${len} ${-w * 0.6} Q${len + w} 0 ${len} ${w * 0.6} L0 ${w} Z" fill="#000" fill-opacity="0.35" stroke="var(--needle)" stroke-width="${f1(w * 0.55)}" stroke-linejoin="round"/>
    <circle r="${hub}" fill="var(--hub)" stroke="var(--needle)" stroke-width="${f1(hub * 0.3)}"/><circle r="${f1(hub * 0.35)}" fill="var(--needle)"/>`;

  const parts = {
    face: part({
      kind: 'deco', box: [0, 0, 508, 508],
      colors: { face: ['base', '#2a2b2f'], ring: ['line', '#6c6c6c'], panel: ['dark', '#1c1d20'] },
      svg: () => `<path d="M254 501A247 247 0 1 1 438 89L490 163V446L446 488H254Z" fill="var(--face)"/><path d="${arc(C,C,226,113,313)}" stroke="var(--panel)" stroke-width="30" fill="none"/>

        <path d="M254 253L438 98L490 163V446L446 488H254V253Z" fill="var(--panel)"/>
        <path d="M335 254H490" stroke="var(--face)" stroke-width="10"/>
        <circle cx="254" cy="254" r="58" fill="var(--panel)"/>`,
    }),
    scale: part({
      kind: 'rpm', box: [6, 6, 496, 496], minText: 44,
      colors: { ring: ['line', '#6c6c6c'], ink: ['light', '#f2f2f2'], red: ['warn', '#e0463a'], glow: ['glow', '#ff3b26'] },
      svg: () => `<path data-p="band" fill="none" stroke="var(--ring)" stroke-width="13"/><g data-p="marks"></g>
        <circle cx="${C}" cy="${C}" r="42" fill="none" stroke="var(--ink)" stroke-width="3"/>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}|${c.shift ? 1 : 0}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        p.band.setAttribute('d', arc(C, C, 238, 89, angle(top, top) + 1));
        let t = '';
        for (let k = 0; k <= top / 500; k++) {
          const a = angle(k * 500, top), [x, y] = pt(C, C, 193, a + 1);
          const col = k * 500 >= c.redline - 1 ? (c.shift ? 'var(--glow)' : 'var(--red)') : 'var(--ink)';
          t += `<path d="${k % 2 ? line(C, C, 246, 232, a) : line(C, C, 251, 215, a)}" stroke="${col}" stroke-width="${k % 2 ? 6 : 8}"/>`;
          if (k % 2 === 0) t += `<text x="${f1(x)}" y="${f1(y + 15)}" text-anchor="middle" fill="${col}" ${FONT} font-size="43">${k / 2}</text>`;
        }
        p.marks.innerHTML = t;
      },
    }),
    pointer: part({
      kind: 'rpm', box: [22, 22, 464, 464],
      colors: { needle: ['accent', '#d8d8d8'], hub: ['dark', '#1c1d20'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.4))">${needle(241, 8, 15)}</g>`,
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
      colors: { band: ['nitro', '#3c93c4'], ring: ['line', '#6c6c6c'], ink: ['light', '#f2f2f2'] },
      svg: () => {
        let ticks = '';
        for (let a = N0; a <= N1 + 0.1; a += (N1 - N0) / 8) ticks += line(C, C, NR + 12, NR + 26, a);
        const [tx, ty] = pt(C, C, NR + 4, N1 + 13);
        return `<path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--ring)" stroke-width="22"/>
          <path data-p="fill" d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--band)" stroke-width="22" pathLength="1000" stroke-dasharray="0 1000"/>
          <path d="${ticks}" stroke="var(--ink)" stroke-width="5"/>
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 13 + 90)})" text-anchor="middle" ${FONT} font-size="30" fill="#fff" stroke="#17191e" stroke-width="5" paint-order="stroke">N2O</text>
          <text data-p="pct" x="${C}" y="${C - NR - 34}" text-anchor="middle" ${FONT} font-size="26" fill="#fff" stroke="#17191e" stroke-width="5" paint-order="stroke"></text>`;
      },
      update(p, c, v) {
        attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-181, 323]), box: [-232, 268, 236, 236], minText: 30,
      colors: { face: ['base', '#2a2b2f'], panel: ['dark', '#1c1d20'], ink: ['light', '#f2f2f2'], needle: ['accent', '#d8d8d8'], hub: ['dark', '#1c1d20'] },
      svg: () => {
        const [x, y] = BC;
        let ticks = '';
        for (let k = 0; k <= 4; k++) ticks += line(x, y, 98, 118, B0 + ((B1 - B0) * k) / 4);
        const lbl = (s, a) => { const [lx, ly] = pt(x, y, 78, a); return `<text x="${f1(lx)}" y="${f1(ly + 11)}" text-anchor="middle" ${FONT} font-size="30" fill="var(--ink)">${s}</text>`; };
        return `<circle cx="${x}" cy="${y}" r="115" fill="var(--panel)"/><path d="${arc(x,y,66,100,310)}" stroke="var(--face)" stroke-width="48" fill="none"/>
          <path d="M${x} ${y} L${x + 118} ${y} V${y + 80} L${x + 80} ${y + 118} H${x} Z" fill="var(--panel)"/>
          <circle cx="${x}" cy="${y}" r="30" fill="var(--panel)"/><circle cx="${x}" cy="${y}" r="22" fill="none" stroke="var(--ink)" stroke-width="2.5"/>
          <path d="${arc(x,y,110,101,311)}${ticks}" fill="none" stroke="var(--ink)" stroke-width="5"/>
          ${lbl('&#8722;', 105)}${lbl('+', 330)}
          <g data-p="n">${needle(114, 7, 15)}</g>`;
      },
      update(p, c, v) {
        attr(v, 'n', p.n, 'transform', `translate(${BC[0]} ${BC[1]}) rotate(${f1(B0 + (B1 - B0) * c.boost)})`);
      },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#2a2b2f', dark: '#1c1d20', line: '#6c6c6c', light: '#f2f2f2', text: '#e4e4e4', accent: '#d8d8d8', warn: '#e0463a', glow: '#ff3b26', nitro: '#3c93c4' };

  R.addSet({
    id: 'ring',
    name: 'Ring',
    order: 31,
    defs: DEFS,
    palette,
    themes: {
      original: {},
      red: { palette: { line: '#8a2a24', warn: '#ffd24a', glow: '#ffe066', base: '#2a1c1c', dark: '#1a1010' } },
      white: { palette: { base: '#d8d9dc', dark: '#b9bbc0', line: '#8a8c92', light: '#202226', text: '#202226', accent: '#3a3c42' } },
    },
    palettes: {
      original: {},
      blue: { line: '#3f6a96', light: '#e2f0ff', nitro: '#5fb8ff' },
      neon: { line: '#7a2a8a', light: '#9ff8ff', glow: '#ff3df2', nitro: '#18e0ff' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["ring"].palettes, {"ice":{"accent":"#9fe8ff","nitro":"#9fe8ff","glow":"#c8f4ff"},"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"},"red":{"accent":"#ff3a2a","nitro":"#ff3a2a","glow":"#ff6a3a"}});
