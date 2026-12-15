// OEM: custom gauge pack 15 redrawn from scratch in SVG (its small maker logo is left out). A shaded disc, a thin
// outlined scale that widens into a band at the top, light odd numbers, a dark window for gear and speed and a
// slim white needle on a black hub. Drawn in the dial's frame (centre 254,254) and placed like Kitty.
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
  const scaleOf = (c) => { const tex = [7500, 8500, 9500, 10500].find((t) => t >= c.rpmMax - 1) || 10500; return { tex, top: tex - 500 }; };
  const angle = (rpm, top) => A0 + ((A1 - A0) * Math.max(0, rpm)) / top;
  const NR = 300, N0 = 178, N1 = 290;
  const BX = -114, BY = 386, B0 = 101.8, B1 = 318.3;
  const FONT = 'font-family="Segoe UI Light, Segoe UI, Helvetica Neue, Arial, sans-serif" font-weight="300"';
  const line = (x0, y0, x1, y1, w, col) => `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  // A closed band between two radii.
  const ring = (cx, cy, r0, r1, a0, a1) => {
    const [p, q] = [pt(cx, cy, r1, a0), pt(cx, cy, r1, a1)], [s, t] = [pt(cx, cy, r0, a1), pt(cx, cy, r0, a0)];
    const big = a1 - a0 > 180 ? 1 : 0;
    return `M${f1(p[0])} ${f1(p[1])}A${r1} ${r1} 0 ${big} 1 ${f1(q[0])} ${f1(q[1])}L${f1(s[0])} ${f1(s[1])}A${r0} ${r0} 0 ${big} 0 ${f1(t[0])} ${f1(t[1])}Z`;
  };

  const DEFS = `
    <radialGradient id="oe-face" gradientUnits="userSpaceOnUse" cx="254" cy="254" r="246">
      <stop offset="0" stop-color="#fff" stop-opacity="0.38"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.03"/>
      <stop offset="0.8" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0.7"/></radialGradient>
    <clipPath id="oe-disc"><circle cx="254" cy="254" r="244"/></clipPath>
    <radialGradient id="oe-small" href="#oe-face" gradientUnits="objectBoundingBox" cx="0.5" cy="0.5" r="0.5"/>`;

  const parts = {
    face: part({
      kind: 'deco', box: [6, 6, 496, 496],
      colors: { face: ['base', '#78797c'], rim: ['line', '#111111'], screen: ['dark', '#1d1d1f'] },
      svg: () => `<circle cx="${C}" cy="${C}" r="246" fill="var(--face)"/><circle cx="${C}" cy="${C}" r="246" fill="url(#oe-face)"/>
        <circle cx="${C}" cy="${C}" r="246" fill="none" stroke="var(--rim)" stroke-width="5"/>
        <path clip-path="url(#oe-disc)" d="M350 175H489V412H306V252Z" fill="var(--screen)" stroke="var(--rim)" stroke-width="5"/>
        <circle cx="${C}" cy="${C}" r="24" fill="var(--rim)"/>`,
    }),
    scale: part({
      kind: 'rpm', box: [14, 14, 480, 480], minText: 22,
      colors: { ring: ['light', '#ffffff'], red: ['warn', '#d8382a'], glow: ['glow', '#ff5a3c'] },
      svg: () => `<path data-p="red" stroke="none" fill-opacity="0.75"/><g data-p="lines" fill="none" stroke="var(--ring)" stroke-width="3"></g><g data-p="nums" fill="var(--ring)"></g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          const aw = angle(top / 2, top), aEnd = angle(top, top);
          let l = `<path d="${arc(C,C,229,aw,aEnd)}"/><path d="${arc(C, C, 238, A0, aEnd)}"/><path d="${ring(C, C, 214, 238, aw, aEnd)}"/>`;
          l += `<path d="M${f1(pt(C, C, 238, A0)[0])} ${f1(pt(C, C, 238, A0)[1])} L${f1(pt(C, C, 214, A0)[0])} ${f1(pt(C, C, 214, A0)[1])}"/>`;
          let n = '';
          for (let k = 1; k * 1000 < top + 1; k++) {
            const a = angle(k * 1000, top);
            if (k * 1000 < top) { const [x0, y0] = pt(C, C, 238, a), [x1, y1] = pt(C, C, a > aw + 0.1 ? 214 : 226, a); l += line(x0, y0, x1, y1, 3.5, 'var(--ring)'); }
            if (k % 2) {
              const [tx, ty] = pt(C, C, 176, a);
              n += `<text x="${f1(tx)}" y="${f1(ty + 19)}" text-anchor="middle" font-size="52" font-family="Arial, sans-serif" textLength="${k>9?81:48}" lengthAdjust="spacingAndGlyphs" stroke="#000" stroke-opacity="0.25" stroke-width="1.5">${k}</text>`;
            }
          }
          p.lines.innerHTML = l;
          p.nums.innerHTML = n;
          p.red.setAttribute('d', ring(C, C, 216, 236, angle(Math.min(c.redline, top - 250), top), aEnd));
        }
        attr(v, 'r', p.red, 'fill', c.shift ? 'var(--glow)' : 'var(--red)');
        attr(v, 'r', p.red, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [28, 28, 452, 452],
      colors: { needle: ['light', '#ffffff'], hub: ['line', '#111111'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(1px 2px 2px rgb(0 0 0 / 0.4))">
        <path d="M${C - 40} ${C - 5} L${C + 246} ${C - 2} L${C + 246} ${C + 2} L${C - 40} ${C + 5} Z" fill="var(--needle)"/></g>
        <circle cx="${C}" cy="${C}" r="28" fill="var(--hub)"/>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `rotate(${f1(clamp(angle(c.rpm, top), A0, angle(top + 500, top)))} ${C} ${C})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 66, 64], minText: 22,
      colors: { text: ['text', '#f2f2f2'] },
      svg: () => `<text data-p="t" x="451" y="242" fill="var(--text)" ${FONT} font-size="56" text-anchor="end">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [262, 278, 236, 80], minText: 22,
      colors: { text: ['text', '#f2f2f2'] },
      svg: () => `<text data-p="t" x="402" y="350" fill="var(--text)" ${FONT} font-size="78" letter-spacing="1" text-anchor="middle">000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [330, 370, 110, 44], minText: 22,
      colors: { text: ['text', '#f2f2f2'] },
      svg: () => `<text data-p="t" x="402" y="400" fill="var(--text)" ${FONT} font-size="28" letter-spacing="3" text-anchor="middle">MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-72, -72, 530, 345], minText: 22,
      colors: { band: ['nitro', '#4fb3ff'], ring: ['light', '#ffffff'] },
      svg: () => {
        const [tx, ty] = pt(C, C, NR, N1 + 12);
        const [px, py] = pt(C, C, NR - 30, 268);
        return `<path data-p="fill" d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--band)" stroke-width="16" pathLength="1000" stroke-dasharray="0 1000"/>
          <path d="${ring(C, C, NR - 10, NR + 10, N0, N1)}" fill="none" stroke="var(--ring)" stroke-width="3.5"/>
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 12 + 90)})" text-anchor="middle" dominant-baseline="middle" ${FONT} font-size="28" letter-spacing="2" fill="var(--ring)">N2O</text>
          <text data-p="pct" x="${f1(px)}" y="${f1(py)}" text-anchor="middle" ${FONT} font-size="22" fill="var(--ring)"></text>`;
      },
      update(p, c, v) {
        attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-183, 321]), box: [-234, 266, 240, 240], minText: 22,
      colors: { face: ['base', '#78797c'], rim: ['line', '#111111'], ring: ['light', '#ffffff'], needle: ['light', '#ffffff'] },
      svg: () => {
        let t = `<path d="${arc(BX, BY, 106, B0, B1)}"/><path d="${ring(BX, BY, 92, 106, B0 + (B1 - B0) / 2, B1)}"/>`;
        let n = '';
        for (let k = 0; k <= 6; k++) {
          const a = B0 + ((B1 - B0) * k) / 6, [x0, y0] = pt(BX, BY, 106, a), [x1, y1] = pt(BX, BY, 96, a);
          if (k < 6) t += `<path d="M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}"/>`;
          if (k % 3 === 0) { const [tx, ty] = pt(BX, BY, 68, a); n += `<text x="${f1(tx)}" y="${f1(ty + 9)}" text-anchor="middle" ${FONT} font-size="28" textLength="${k===0?64:k===3?28:51}" lengthAdjust="spacingAndGlyphs">${['-30', '0', '30'][k / 3]}</text>`; }
        }
        return `<circle cx="${BX}" cy="${BY}" r="118" fill="var(--face)"/><circle cx="${BX}" cy="${BY}" r="118" fill="url(#oe-small)"/>
          <circle cx="${BX}" cy="${BY}" r="118" fill="none" stroke="var(--rim)" stroke-width="4"/>
          <g fill="none" stroke="var(--ring)" stroke-width="3">${t}</g><g fill="var(--ring)">${n}</g>
          <g data-p="n"><path d="M${BX - 50} ${BY - 4} L${BX + 104} ${BY - 1} L${BX + 104} ${BY + 1} L${BX - 50} ${BY + 4} Z" fill="var(--needle)"/></g>
          <circle cx="${BX}" cy="${BY}" r="25" fill="var(--rim)"/>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)} ${BX} ${BY})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#78797c', dark: '#1d1d1f', line: '#111111', light: '#ffffff', text: '#f2f2f2', accent: '#4fb3ff', warn: '#d8382a', glow: '#ff5a3c', nitro: '#4fb3ff' };

  R.addSet({
    id: 'oem',
    name: 'OEM',
    order: 34,
    defs: DEFS,
    palette,
    themes: {
      original: { palette: {} },
      black: { palette: { base: '#3a3a3a', dark: '#0c0c0c', warn: '#e0261a' } },
      ice: { palette: { base: '#a9c4d8', dark: '#0f2233', light: '#eaf6ff', text: '#dff2ff', warn: '#3f8fd8', glow: '#9fe0ff' } },
    },
    palettes: {
      original: {},
      amber: { light: '#ffcf7a', text: '#ffcf7a', warn: '#ff6a1a' },
      white: { base: '#d6d6d6', light: '#ffffff' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["oem"].palettes, {"ice":{"accent":"#9fe8ff","nitro":"#9fe8ff","glow":"#c8f4ff"},"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"},"red":{"accent":"#ff3a2a","nitro":"#ff3a2a","glow":"#ff6a3a"}});
