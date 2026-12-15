// Ember: custom gauge pack 14 redrawn from scratch in SVG. A glowing band from yellow over orange to red around an
// open dial, a grey target in the middle, a dark slanted panel for gear and speed, thin white ticks with italic
// numbers and a thin white needle. Drawn in the dial's frame (centre 254,254) and placed like Kitty.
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
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-style="italic"';
  const line = (x0, y0, x1, y1, w, col) => `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;

  // The band: orange at the bottom, yellow on the left, orange over the top and red at the end. Three arcs over each
  // other (low, mid, high) whose opacity runs smoothly along gradients, so every colour still follows the palette.
  // The gradients sit inside the part so they read the part's own colours.
  const band = (id) => `<defs>
      <linearGradient id="em-${id}-m" gradientUnits="userSpaceOnUse" x1="0" y1="490" x2="0" y2="18">
        <stop offset="0" style="stop-color: var(--mid)"/><stop offset="0.3" style="stop-color: var(--mid)" stop-opacity="0"/>
        <stop offset="0.62" style="stop-color: var(--mid)" stop-opacity="0"/><stop offset="0.95" style="stop-color: var(--mid)"/></linearGradient>
      <linearGradient id="em-${id}-h" gradientUnits="userSpaceOnUse" x1="300" y1="0" x2="420" y2="0">
        <stop offset="0" style="stop-color: var(--high)" stop-opacity="0"/><stop offset="1" style="stop-color: var(--high)"/></linearGradient></defs>
    <g fill="none" stroke-width="23"><path d="${arc(C, C, 231, 90, 320)}" stroke="var(--low)"/>
      <path d="${arc(C, C, 231, 90, 320)}" stroke="url(#em-${id}-m)"/><path d="${arc(C, C, 231, 90, 320)}" stroke="url(#em-${id}-h)"/></g>`;
  const target = (cx, cy, s) => `<g fill="none" stroke="var(--panel)"><circle cx="${cx}" cy="${cy}" r="${115 * s}" stroke-width="${27 * s}"/>
    <circle cx="${cx}" cy="${cy}" r="${36 * s}" stroke-width="${16 * s}"/></g>`;
  const PANEL = 'M145 419L445 109L492 165V443L451 484H217Z';

  const parts = {
    face: part({
      kind: 'deco', box: [10, 10, 498, 484],
      colors: { low: ['glow', '#e6c419'], mid: ['accent', '#e3802a'], high: ['warn', '#c2321f'], face: ['base', '#28292c'], panel: ['dark', '#191a1d'], line: ['light', '#ffffff'] },
      svg: () => `<circle cx="254" cy="254" r="235" fill="var(--face)"/>${target(C,C,1)}
        <path d="${PANEL}" fill="var(--panel)"/>
        <path d="M329 254H492" stroke="var(--line)" stroke-opacity=".08" stroke-width="11"/>${band('f')}`,
    }),
    scale: part({
      kind: 'rpm', box: [4, 4, 500, 500], minText: 22,
      colors: { ring: ['light', '#ffffff'], red: ['warn', '#c2321f'], glow: ['glow', '#e6c419'] },
      svg: () => `<g data-p="ticks"></g><g data-p="hot"></g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          let s = '', h = '';
          for (let rpm = 0; rpm <= top; rpm += 500) {
            const big = rpm % 1000 === 0, a = angle(rpm, top);
            const [x0, y0] = pt(C, C, big ? 250 : 244, a), [x1, y1] = pt(C, C, big ? 218 : 228, a);
            let one = line(x0, y0, x1, y1, big ? 7 : 5, 'currentColor');
            if (big) {
              const [tx, ty] = pt(C, C, 199, a);
              one += `<text x="${f1(tx)}" y="${f1(ty + 14)}" text-anchor="middle" fill="currentColor" ${FONT} font-size="46" textLength="${rpm>=10000?43:23}" lengthAdjust="spacingAndGlyphs">${rpm / 1000}</text>`;
            }
            if (rpm >= c.redline - 1) h += one; else s += one;
          }
          p.ticks.innerHTML = s;
          p.hot.innerHTML = h;
        }
        attr(v, 'k', p.ticks, 'color', 'var(--ring)');
        attr(v, 'h', p.hot, 'color', c.shift ? 'var(--glow)' : 'var(--ring)');
        attr(v, 'h', p.hot, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [36, 36, 436, 436],
      colors: { needle: ['light', '#ffffff'], hub: ['dark', '#191a1d'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(1px 2px 2px rgb(0 0 0 / 0.45))">
        <path d="M268 245L499 248Q503 254 499 260L268 263Z" fill="var(--needle)" stroke="var(--hub)" stroke-width="2"/><path d="M270 254H493" stroke="var(--hub)" stroke-width="3"/>
        <circle cx="${C}" cy="${C}" r="14" fill="var(--hub)" stroke="var(--needle)" stroke-width="5"/></g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `rotate(${f1(clamp(angle(c.rpm, top), A0, angle(top + 500, top)))} ${C} ${C})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 66, 64], minText: 22,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="451" y="244" fill="var(--text)" ${FONT} font-weight="700" font-size="58" text-anchor="end">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [262, 278, 236, 80], minText: 22,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="384" y="350" fill="var(--text)" ${FONT} font-weight="700" font-size="80" letter-spacing="1" text-anchor="middle">000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [330, 370, 110, 44], minText: 22,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="390" y="404" fill="var(--text)" ${FONT} font-size="34" text-anchor="middle">MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-72, -72, 530, 345], minText: 22,
      colors: { band: ['nitro', '#3fa9e0'], ring: ['light', '#ffffff'] },
      svg: () => {
        let t = '';
        for (let a = N0; a <= N1 + 0.1; a += (N1 - N0) / 8) { const [x0, y0] = pt(C, C, NR + 14, a), [x1, y1] = pt(C, C, NR + 26, a); t += line(x0, y0, x1, y1, 4, 'var(--ring)'); }
        const [tx, ty] = pt(C, C, NR + 4, N1 + 12);
        const [px, py] = pt(C, C, NR - 2, 268);
        return `<path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="#000" stroke-opacity="0.45" stroke-width="22"/>
          <path data-p="fill" d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--band)" stroke-width="22" pathLength="1000" stroke-dasharray="0 1000"/>${t}
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 12 + 90)})" text-anchor="middle" dominant-baseline="middle" ${FONT} font-weight="700" font-size="30" fill="var(--ring)">N2O</text>
          <text data-p="pct" x="${f1(px)}" y="${f1(py)}" text-anchor="middle" dominant-baseline="middle" ${FONT} font-weight="700" font-size="22" fill="#fff"></text>`;
      },
      update(p, c, v) {
        attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-167, 337]), box: [-218, 282, 222, 216], minText: 22,
      colors: { face: ['base', '#28292c'], panel: ['dark', '#191a1d'], ring: ['light', '#ffffff'], needle: ['light', '#ffffff'] },
      svg: () => {
        let t = '';
        for (let k = 0; k <= 6; k++) {
          const a = B0 + ((B1 - B0) * k) / 6, [x0, y0] = pt(BX, BY, 104, a), [x1, y1] = pt(BX, BY, k % 3 ? 92 : 86, a);
          t += line(x0, y0, x1, y1, k % 3 ? 4 : 6, 'var(--ring)');
          if (k % 3 === 0) {
            const [tx, ty] = pt(BX, BY, 62, a);
            t += `<text x="${f1(tx)}" y="${f1(ty + 9)}" text-anchor="middle" fill="var(--ring)" ${FONT} font-size="30">${['-30', '0', '30'][k / 3]}</text>`;
          }
        }
        return `<circle cx="${BX}" cy="${BY}" r="115" fill="var(--panel)"/><path d="${arc(BX,BY,71,107,319)}" fill="none" stroke="var(--face)" stroke-width="38"/>
          <path d="M${BX - 39} ${BY + 108} L${BX + 101} ${BY - 54} L${BX + 114} ${BY - 40} L${BX + 114} ${BY + 95} L${BX + 101} ${BY + 108} Z" fill="var(--panel)"/>${t}
          <g data-p="n"><path d="M${BX + 9} ${BY - 3.5} L${BX + 98} ${BY - 1.8} Q${BX + 100} ${BY} ${BX + 98} ${BY + 1.8} L${BX + 9} ${BY + 3.5} Z" fill="var(--needle)" stroke="var(--panel)" stroke-width="1.5"/>
          <circle cx="${BX}" cy="${BY}" r="8" fill="var(--panel)" stroke="var(--needle)" stroke-width="3.5"/></g>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)} ${BX} ${BY})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#28292c', dark: '#191a1d', line: '#111111', light: '#ffffff', text: '#ffffff', accent: '#e3802a', warn: '#c2321f', glow: '#e6c419', nitro: '#3fa9e0' };

  R.addSet({
    id: 'ember',
    name: 'Ember',
    order: 33,
    defs: '',
    palette,
    themes: {
      original: { palette: {} },
      blue: { palette: { accent: '#2f8fd8', warn: '#5b4bd6', glow: '#7fd0ff', nitro: '#e3802a' } },
      green: { palette: { accent: '#4fbf4a', warn: '#1f8a5a', glow: '#b8ff6b' } },
    },
    palettes: {
      original: {},
      mono: { accent: '#bdbdbd', warn: '#7a7a7a', glow: '#ffffff', base: '#7a7a7a' },
      neon: { accent: '#ff3df2', warn: '#8a0fff', glow: '#18e0ff', nitro: '#18e0ff' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["ember"].palettes, {"ice":{"accent":"#9fe8ff","nitro":"#9fe8ff","glow":"#c8f4ff"},"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"},"red":{"accent":"#ff3a2a","nitro":"#ff3a2a","glow":"#ff6a3a"}});
