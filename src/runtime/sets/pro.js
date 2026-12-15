// Pro: custom gauge pack 16 redrawn from scratch in SVG (its brand name is left out). A grey shaded disc with a
// light edge, fine ticks with bold white numbers, a light window for gear and speed and a silver needle on a
// diamond hub, like an aftermarket tachometer. Drawn in the dial's frame (centre 254,254) and placed like Kitty.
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
  const FONT = 'font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900"';
  const line = (x0, y0, x1, y1, w, col) => `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;

  const DEFS = `
    <clipPath id="pr-disc"><circle cx="254" cy="254" r="242"/></clipPath>
    <radialGradient id="pr-small" href="#pr-face" gradientUnits="objectBoundingBox" cx="0.5" cy="0.5" r="0.5"/>
    <radialGradient id="pr-face" gradientUnits="userSpaceOnUse" cx="254" cy="254" r="244">
      <stop offset="0" stop-color="#000" stop-opacity="0.18"/><stop offset="0.7" stop-color="#000" stop-opacity="0.05"/>
      <stop offset="0.93" stop-color="#fff" stop-opacity="0.18"/><stop offset="1" stop-color="#fff" stop-opacity="0.35"/></radialGradient>
    <linearGradient id="pr-steel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.8"/><stop offset="0.55" stop-color="#000" stop-opacity="0.25"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.45"/></linearGradient>`;

  const parts = {
    face: part({
      kind: 'deco', box: [7, 7, 494, 494],
      colors: { face: ['base', '#515359'], rim: ['light', '#f1f1f2'], screen: [null, '#8a8a8a'] },
      svg: () => `<circle cx="${C}" cy="${C}" r="244" fill="var(--face)"/><circle cx="${C}" cy="${C}" r="244" fill="url(#pr-face)"/>
        <rect clip-path="url(#pr-disc)" x="293" y="166" width="218" height="244" rx="35" fill="var(--screen)" stroke="var(--rim)" stroke-width="6"/>
        <circle cx="${C}" cy="${C}" r="244" fill="none" stroke="var(--rim)" stroke-width="7"/>`,
    }),
    scale: part({
      kind: 'rpm', box: [18, 18, 472, 472], minText: 22,
      colors: { ring: ['light', '#ffffff'], red: ['warn', '#e0261a'], glow: ['glow', '#ff4a2a'] },
      svg: () => `<path data-p="red" fill="none" stroke-width="7"/><g data-p="ticks"></g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          let s = '';
          for (let rpm = 0; rpm <= top; rpm += 100) {
            const lvl = rpm % 1000 === 0 ? 2 : rpm % 500 === 0 ? 1 : 0, a = angle(rpm, top);
            const [x0, y0] = pt(C, C, 241, a), [x1, y1] = pt(C, C, [228, 221, 211][lvl], a);
            s += line(x0, y0, x1, y1, [1.8, 3, 5][lvl], 'var(--ring)');
            if (lvl === 2) {
              const [tx, ty] = pt(C, C, 175, a);
              s += `<text x="${f1(tx)}" y="${f1(ty + 18)}" text-anchor="middle" fill="var(--ring)" ${FONT} font-size="52" textLength="${rpm>=10000?64:37}" lengthAdjust="spacingAndGlyphs">${rpm / 1000}</text>`;
            }
          }
          p.ticks.innerHTML = s;
          p.red.setAttribute('d', arc(C, C, 233, angle(Math.min(c.redline, top - 250), top), angle(top, top)));
        }
        attr(v, 'r', p.red, 'stroke', c.shift ? 'var(--glow)' : 'var(--red)');
        attr(v, 'r', p.red, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [32, 32, 444, 444],
      colors: { needle: ['light', '#f1f1f2'], hub: ['line', '#111111'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.45))">
        <path d="M${C - 47} ${C - 12} L${C + 245} ${C - 2.5} L${C + 245} ${C + 2.5} L${C - 47} ${C + 12} Z" fill="var(--needle)"/>
        <path d="M${C - 47} ${C - 12} L${C + 245} ${C - 2.5} L${C + 245} ${C + 2.5} L${C - 47} ${C + 12} Z" fill="url(#pr-steel)" opacity=".22" stroke="#222" stroke-width="1.5"/></g>
        <circle cx="${C}" cy="${C}" r="27" fill="var(--needle)" stroke="#222" stroke-width="2"/>
        <circle cx="254" cy="254" r="11" fill="var(--hub)"/>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `rotate(${f1(clamp(angle(c.rpm, top), A0, angle(top + 500, top)))} ${C} ${C})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 66, 64], minText: 22,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="451" y="242" fill="var(--text)" stroke="#202126" stroke-opacity=".55" stroke-width="3" paint-order="stroke" ${FONT} font-size="52" text-anchor="end">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [262, 278, 236, 80], minText: 22,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="400" y="350" fill="var(--text)" stroke="#202126" stroke-opacity=".55" stroke-width="3" paint-order="stroke" ${FONT} font-size="70" text-anchor="middle">000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [330, 370, 110, 44], minText: 22,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="400" y="400" fill="var(--text)" stroke="#202126" stroke-opacity=".55" stroke-width="3" paint-order="stroke" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="28" letter-spacing="1" text-anchor="middle">MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-72, -72, 530, 345], minText: 22,
      colors: { band: ['nitro', '#38a8ff'], ring: ['light', '#ffffff'], face: ['base', '#515359'] },
      svg: () => {
        let t = '';
        for (let i = 0; i <= 16; i++) { const a = N0 + ((N1 - N0) * i) / 16, [x0, y0] = pt(C, C, NR + 16, a), [x1, y1] = pt(C, C, NR + (i % 4 ? 24 : 30), a); t += line(x0, y0, x1, y1, i % 4 ? 3 : 5, 'var(--ring)'); }
        const [tx, ty] = pt(C, C, NR + 6, N1 + 12);
        const [px, py] = pt(C, C, NR, 268);
        return `<path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--face)" stroke-width="28"/>
          <path data-p="fill" d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--band)" stroke-width="20" pathLength="1000" stroke-dasharray="0 1000"/>${t}
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 12 + 90)})" text-anchor="middle" dominant-baseline="middle" ${FONT} font-size="28" fill="#fff" stroke="#121212" stroke-width="5" paint-order="stroke">N2O</text>
          <text data-p="pct" x="${f1(px)}" y="${f1(py)}" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-weight="700" font-size="22" fill="var(--ring)"></text>`;
      },
      update(p, c, v) {
        attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-184, 320]), box: [-235, 265, 242, 242], minText: 22,
      colors: { face: ['base', '#515359'], rim: ['light', '#f1f1f2'], ring: ['light', '#ffffff'], needle: ['light', '#f1f1f2'], hub: ['line', '#111111'] },
      svg: () => {
        let t = '';
        for (let k = 0; k <= 12; k++) {
          const a = B0 + ((B1 - B0) * k) / 12, [x0, y0] = pt(BX, BY, 106, a), [x1, y1] = pt(BX, BY, k % 6 ? 98 : 90, a);
          t += line(x0, y0, x1, y1, k % 6 ? 3 : 5, 'var(--ring)');
          if (k % 6 === 0) { const [tx, ty] = pt(BX, BY, 66, a); t += `<text x="${f1(tx)}" y="${f1(ty + 9)}" text-anchor="middle" fill="var(--ring)" ${FONT} font-size="30">${['-30', '0', '30'][k / 6]}</text>`; }
        }
        return `<circle cx="${BX}" cy="${BY}" r="118" fill="var(--face)"/><circle cx="${BX}" cy="${BY}" r="118" fill="url(#pr-small)"/>
          <circle cx="${BX}" cy="${BY}" r="118" fill="none" stroke="var(--rim)" stroke-width="5"/>${t}
          <g data-p="n"><path d="M${BX - 36} ${BY - 10} L${BX + 113} ${BY - 1.5} L${BX + 113} ${BY + 1.5} L${BX - 36} ${BY + 10} Z" fill="var(--needle)" stroke="#222" stroke-width="1"/></g>
          <circle cx="${BX}" cy="${BY}" r="15" fill="var(--needle)" stroke="#222" stroke-width="1.5"/>
          <path d="M${BX} ${BY - 6} L${BX + 6} ${BY} L${BX} ${BY + 6} L${BX - 6} ${BY} Z" fill="var(--hub)"/>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)} ${BX} ${BY})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#515359', dark: '#1a1a1a', line: '#111111', light: '#f1f1f2', text: '#ffffff', accent: '#38a8ff', warn: '#e0261a', glow: '#ff4a2a', nitro: '#38a8ff' };

  R.addSet({
    id: 'pro',
    name: 'Pro',
    order: 35,
    defs: DEFS,
    palette,
    themes: {
      original: { palette: {} },
      black: { palette: { base: '#1e1e1e', light: '#e6e6e6' } },
      white: { palette: { base: '#e8e8e8', light: '#2a2a2a', text: '#1a1a1a', line: '#d0d0d0' } },
    },
    palettes: {
      original: {},
      silver: { light: '#f2f2f2', base: '#8a8a8a' },
      red: { warn: '#ff2a1a', accent: '#ff2a1a', glow: '#ff7a3a' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["pro"].palettes, {"ice":{"accent":"#9fe8ff","nitro":"#9fe8ff","glow":"#c8f4ff"},"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"},"neon":{"accent":"#18e0ff","nitro":"#18e0ff","glow":"#ff3df2","warn":"#ff2bd6"}});
