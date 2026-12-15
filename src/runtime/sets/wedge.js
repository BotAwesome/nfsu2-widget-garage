// Wedge: the game's custom gauge pack 04, redrawn from scratch in SVG. A black-rimmed disc lit from the middle, a dark
// slanted wedge on the right, a broad white notched band with wide numbers and a thin white needle.
// Drawn like Kitty in the dial's own frame (centre 254,254) at the size and place of the game's speedometer.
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
  // The boost dial: its own frame around 0,0 (radius 125), placed where the game puts it.
  const BOOST = 'translate(-114 386) scale(0.917)';
  const B0 = 101.8, B1 = 318.3;
  const N0 = 178, N1 = 290, NR = 300;
  const FONT = 'font-family="Eurostile, Microgramma, Bank Gothic, Arial Black, Arial, sans-serif" font-weight="900" font-stretch="expanded"';
  const seg = (cx, cy, r0, r1, a, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  // A broad white band along the scale with notches pointing inwards and a bent end.
  const band = (cx, cy, r, w, a0, a1, step, n, col, hook = true) => {
    let t = `<path d="${arc(cx, cy, r, a0, a1)}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
    if (hook) {
      // The final few marks step down to a second, concentric radius.
      const bend = a1 - step * 3;
      const [x,y] = pt(cx,cy,r,bend), [u,v] = pt(cx,cy,r-w*.72,bend);
      t = `<path d="${arc(cx,cy,r,a0,bend)} M${x} ${y}L${u} ${v} ${arc(cx,cy,r-w*.72,bend,a1)}"
        fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>`;
    }
    for (let i = 0; i <= n; i++) {
      const a = a0 + i * step;
      if (a > a1 + 0.1) break;
      t += seg(cx, cy, r - w / 2 - (i % 2 ? w * 0.9 : w * 1.6), r, a, f1(w * 0.45), col);
      if (i % 2 === 0) t += seg(cx, cy, r - w / 2 - 1, r + w / 2 + 1, a, f1(w * 0.18), 'var(--rim)');
    }
    return t;
  };
  // The needle: a white rod from a crescent behind the black hub.
  const needle = (len, w, hub) => `<line x1="0" y1="0" x2="${len}" y2="0" stroke="var(--needle)" stroke-width="${w}" stroke-linecap="round"/>
    <path transform="rotate(180)" d="M${-hub * 0.55} ${-hub * 1.25} A${hub * 1.3} ${hub * 1.3} 0 0 0 ${-hub * 0.55} ${hub * 1.25} A${hub * 1.05} ${hub * 1.05} 0 0 1 ${-hub * 0.55} ${-hub * 1.25} Z" fill="var(--needle)"/>`;

  const DEFS = `
    <radialGradient id="wd-disc" gradientUnits="userSpaceOnUse" cx="254" cy="254" r="250">
      <stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="0.75" stop-color="#fff" stop-opacity="0.05"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.2"/></radialGradient>
    <radialGradient id="wd-turbo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="0.8" stop-color="#fff" stop-opacity="0"/></radialGradient>`;

  const parts = {
    face: part({
      kind: 'deco', box: [4, 4, 500, 500],
      colors: { face: ['base', '#2a2a2a'], rim: ['dark', '#050505'], panel: ['dark', '#050505'], ring: ['light', '#ffffff'] },
      svg: () => `<circle cx="${C}" cy="${C}" r="249" fill="var(--rim)"/>
        <circle cx="${C}" cy="${C}" r="240" fill="var(--face)"/><circle cx="${C}" cy="${C}" r="240" fill="url(#wd-disc)"/>
        <circle cx="${C}" cy="${C}" r="80" fill="none" stroke="var(--ring)" stroke-width="3"/>
        <path d="M211 406L355 153H472A240 240 0 0 1 440 406Z" fill="var(--panel)" fill-opacity="0.88"/>
        <circle cx="${C}" cy="${C}" r="24" fill="var(--rim)"/>`,
    }),
    scale: part({
      kind: 'rpm', box: [12, 12, 452, 484], minText: 44,
      colors: { ring: ['light', '#ffffff'], red: ['warn', '#e0281e'], glow: ['glow', '#ff4a2a'], rim: ['dark', '#050505'] },
      svg: () => `<g data-p="ticks"></g><g data-p="hot"></g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          const r0 = Math.min(c.redline, top);
          let t = band(C,C,238,15,A0,A1,angle(500,top)-A0,top/500,'var(--ring)',false);
          let h = r0 < top ? `<path d="${arc(C,C,227,angle(r0,top),A1)}" fill="none" stroke="var(--red)" stroke-width="12"/>` : '';
          for (let k = 0; k <= top / 1000; k++) {
            const [x, y] = pt(C, C, 185, angle(k * 1000, top));
            t += `<text x="${f1(x)}" y="${f1(y + 16)}" text-anchor="middle" fill="var(--ring)" font-size="39" font-family="Arial, Helvetica, sans-serif" font-weight="700" textLength="${k===10?61:40}" lengthAdjust="spacingAndGlyphs">${k}</text>`;
          }
          p.ticks.innerHTML = t;
          p.hot.innerHTML = h;
        }
        // Lit at the shift point and stays lit: no blinking.
        attr(v, 'h', p.hot, 'style', c.shift ? 'filter: drop-shadow(0 0 6px var(--glow)) brightness(1.4)' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [26, 26, 456, 456],
      colors: { needle: ['light', '#ffffff'], hub: ['dark', '#050505'] },
      svg: () => `<g data-p="n">${needle(238, 7, 24)}</g><circle cx="${C}" cy="${C}" r="22" fill="var(--hub)"/>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const a = clamp(angle(c.rpm, top), A0, angle(top + 500, top));
        attr(v, 'n', p.n, 'transform', `translate(${C} ${C}) rotate(${f1(a)})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [408, 196, 46, 46], minText: 58,
      colors: { text: ['text', '#ececec'] },
      svg: () => `<text data-p="t" x="451" y="240" fill="var(--text)" font-size="58" text-anchor="end" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [298, 292, 164, 60], minText: 76,
      colors: { text: ['text', '#ececec'] },
      svg: () => `<text data-p="t" x="380" y="350" fill="var(--text)" font-size="76" letter-spacing="0" text-anchor="middle" ${FONT}>000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [328, 376, 114, 31], minText: 38,
      colors: { text: ['text', '#ececec'] },
      svg: () => `<text data-p="t" x="373" y="394" fill="var(--text)" font-size="38" text-anchor="middle" ${FONT}>MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-64, -104, 500, 372], minText: 30,
      colors: { band: ['nitro', '#7fb6d6'], dark: ['dark', '#3a3a3a'], ring: ['text', '#ffffff'] },
      svg: () => {
        const [tx, ty] = pt(C, C, NR, N1 + 10);
        return `<path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--dark)" stroke-opacity="0.85" stroke-width="30"/>
          <path data-p="fill" d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--band)" stroke-width="22" pathLength="1000" stroke-dasharray="0 1000"/>
          <path d="${arc(C, C, NR + 15, N0, N1)}${arc(C, C, NR - 15, N0, N1)}" fill="none" stroke="var(--ring)" stroke-width="3"/>
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 100)})" text-anchor="middle" dominant-baseline="central" font-size="30" fill="var(--ring)" ${FONT}>N2O</text>
          <text data-p="pct" x="${C}" y="${C - NR - 24}" text-anchor="middle" font-size="30" fill="var(--ring)" ${FONT}></text>`;
      },
      update(p, c, v) {
        attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-181, 323]), box: [-232, 268, 236, 236], minText: 36,
      colors: { face: ['base', '#2a2a2a'], rim: ['dark', '#050505'], ring: ['light', '#ffffff'], needle: ['light', '#ffffff'], hub: ['dark', '#050505'] },
      svg: () => {
        const lbl = (s, x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="34" textLength="${s.length*23}" lengthAdjust="spacingAndGlyphs" fill="var(--ring)" ${FONT}>${s}</text>`;
        return `<g transform="${BOOST}">
          <circle r="128" fill="var(--rim)"/><circle r="119" fill="var(--face)"/><circle r="119" fill="url(#wd-turbo)"/>
          ${band(0, 0, 104, 12, B0, B1, (B1 - B0) / 8, 8, 'var(--ring)')}${lbl('0', -48, 12)}${lbl('30', 52, -8)}${lbl('-30', 6, 62)}
          <g data-p="n">${needle(108, 6, 14)}</g><circle r="14" fill="var(--hub)"/></g>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#2a2a2a', dark: '#050505', line: '#8a8a8a', light: '#ffffff', text: '#ffffff', accent: '#7fd0ff', warn: '#e0281e', glow: '#ff4a2a', nitro: '#7fb6d6' };

  R.addSet({
    id: 'wedge',
    name: 'Wedge',
    order: 23,
    defs: DEFS,
    palette,
    themes: {
      original: {},
      white: { palette: { base: '#e4e4e4', dark: '#262626', light: '#1a1a1a', text: '#ffffff', line: '#555555' } },
      amber: { palette: { base: '#3a2608', light: '#ffb52e', text: '#ffc24d', accent: '#ffb52e', nitro: '#ffb52e' } },
    },
    palettes: {
      original: {},
      red: { light: '#ff5a4a', text: '#ff7a6a', warn: '#ffffff', glow: '#ffffff' },
      ice: { base: '#1e3446', light: '#cfefff', text: '#cfefff', nitro: '#9fe8ff', accent: '#9fe8ff' },
      neon: { base: '#1a0a2a', light: '#18e0ff', text: '#ff3df2', nitro: '#ff3df2', accent: '#ff3df2' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["wedge"].palettes, {"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"},"green":{"accent":"#6cc21f","nitro":"#6cc21f","glow":"#b6ff5a"}});
