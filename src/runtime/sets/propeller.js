// Propeller: a redraw of the game's custom gauge pack 07 made from scratch in SVG. No ring: loose dashes outside
// slanted white numerals with a black edge, a grey disc cut by a forked "propeller" band, a hollow white centre
// ring and a long tapered needle. Drawn in the dial's frame (centre 254,254) like Kitty.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const C = 254;
  const K = 0.4648;
  const ORIGIN = [1520.4 + 240 * K, 773.3 + 70 * K];
  const place = (box) => [+(ORIGIN[0] + box[0] * K).toFixed(1), +(ORIGIN[1] + box[1] * K).toFixed(1)];
  const part = (p) => ({ k: K, at: place(p.box), ...p });

  const RR = 236, A0 = 90, A1 = 316;
  const scaleOf = (c) => { const tex = [7500, 8500, 9500, 10500].find((t) => t >= c.rpmMax - 1) || 10500; return { tex, top: tex - 500 }; };
  const angle = (rpm, top) => A0 + ((A1 - A0) * Math.max(0, rpm)) / top;
  const BX = -114, BY = 386, B0 = 102, B1 = 318;
  const FONT = 'font-family="Arial Black, Arial, sans-serif" font-weight="900" font-style="italic"';
  const line = (cx, cy, r0, r1, a, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  // A point of a disc given in -1..1 units.
  const u = (cx, cy, r, x, y) => `${f1(cx + x * r)} ${f1(cy + y * r)}`;
  const on = (cx, cy, r, a) => { const [x, y] = pt(cx, cy, r, a); return `${f1(x)} ${f1(y)}`; };

  const DEFS = '';

  // Blade, stem and inset share the same curved root.
  const disc = (cx,cy,r) => `<g transform="translate(${cx} ${cy}) scale(${r/250})">
    <circle r="250" fill="var(--face)"/>
    <g stroke="color-mix(in srgb,var(--line) 32%,#000)" stroke-width="3.5">
      <path d="M-239 73A250 250 0 0 1 -136 -210L-51 -103Q-19 -73 34 -106L128 -172Q166 -139 188 -88L47 10Q28 24 36 53L80 237A250 250 0 0 1 -40 247L6 3Z" fill="var(--panel)"/>
      <path d="M-239 73L-37 -36Q3 -15 64 -51L73 -36L8 4L-40 247A250 250 0 0 1 -239 73Z" fill="var(--fill)"/></g></g>`;
  // A slanted numeral, white with a black edge.
  const num = (x, y, s, size) => `<text x="${f1(x)}" y="${f1(y + size * 0.36)}" text-anchor="middle" font-size="${size}">${s}</text>`;
  // The needle: a long bar that narrows to the tip.
  const bar = (cx, cy, len, w) => `<path d="M${f1(cx - 38)} ${f1(cy - w / 2)} L${f1(cx + len)} ${f1(cy - w * 0.15)} Q${f1(cx + len + w * 0.3)} ${cy} ${f1(cx + len)} ${f1(cy + w * 0.15)} L${f1(cx - 38)} ${f1(cy + w / 2)} Z" fill="var(--needle)" stroke="#1a1a1a" stroke-opacity="0.18" stroke-width="2.5"/>`;

  const parts = {
    face: part({
      kind: 'deco', box: [2, 2, 504, 504],
      colors: { face: ['base', '#5c5c5c'], panel: ['light', '#bdbdbd'], fill: [null, '#f2f2f2'], line: [null, '#6e6e6e'] },
      svg: () => disc(C, C, 250),
    }),
    scale: part({
      kind: 'rpm', box: [0, 0, 508, 508], minText: 50,
      colors: { ring: ['text', '#ffffff'], ink: ['line', '#000000'], red: ['warn', '#ff4a36'], glow: ['glow', '#ff6a3a'] },
      svg: () => `<g data-p="ticks" stroke-linecap="butt" style="filter: drop-shadow(0 0 1.5px rgb(0 0 0 / 0.8))"></g><g data-p="red" style="filter: drop-shadow(0 0 1.5px rgb(0 0 0 / 0.8))"></g>
        <g data-p="nums" fill="var(--ring)" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round" paint-order="stroke" ${FONT}></g>`,
      update(p, c, v) {
        const { tex, top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          let t = '', r = '', n = '';
          for (let rpm = 0; rpm <= top; rpm += 1000) {
            const a = angle(rpm, top);
            if (rpm >= c.redline - 250) r += line(C, C, RR - 15, RR + 18, a, 8, 'var(--red)');
            else t += line(C, C, RR - 15, RR + 18, a, 8, 'var(--ring)');
            // The pack sets the odd thousands a size bigger.
            const [x, y] = pt(C, C, RR - 50, a);
            n += num(x, y, rpm / 1000, (rpm / 1000) % 2 ? 64 : 54);
          }
          p.ticks.innerHTML = t;
          p.red.innerHTML = r;
          p.nums.innerHTML = n;
        }
        attr(v, 'red', p.red, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : 'filter: drop-shadow(0 0 1.5px rgb(0 0 0 / 0.8))');
        if (v.cache.shift !== c.shift) { v.cache.shift = c.shift; for (const l of p.red.children) l.setAttribute('stroke', c.shift ? 'var(--glow)' : 'var(--red)'); }
      },
    }),
    pointer: part({
      kind: 'rpm', box: [32, 32, 444, 444],
      colors: { needle: ['light', '#d9d9d9'], hub: ['text', '#ffffff'] },
      svg: () => `<circle cx="254" cy="254" r="22" fill="none" stroke="var(--hub)" stroke-width="8"/><g data-p="n" style="filter: drop-shadow(3px 4px 3px rgb(0 0 0 / 0.4))">${bar(C, C, 248, 26)}</g>
        `,
      update(p, c, v) {
        const { top, tex } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `rotate(${f1(clamp(angle(c.rpm, top), A0, angle(tex, top)))} ${C} ${C})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 70, 64], minText: 56,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="452" y="240" text-anchor="end" fill="var(--text)" stroke="#000" stroke-width="6" stroke-linejoin="round" paint-order="stroke" font-size="56" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [262, 280, 236, 78], minText: 70,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="380" y="348" text-anchor="middle" fill="var(--text)" stroke="#000" stroke-width="7" stroke-linejoin="round" paint-order="stroke" font-size="70" ${FONT}>000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [330, 370, 110, 44], minText: 32,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="385" y="404" text-anchor="middle" fill="var(--text)" stroke="#000" stroke-width="4" stroke-linejoin="round" paint-order="stroke" font-size="32" ${FONT}>MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-44, -44, 270, 320], minText: 28,
      colors: { band: ['nitro', '#3fb0f0'], ring: ['text', '#ffffff'] },
      svg: () => {
        const [lx, ly] = pt(C, C, 276, 178);
        return `
          <path d="${arc(C, C, 276, 186, 262)}" fill="none" stroke="#000" stroke-opacity="0.6" stroke-width="12"/>
          <path data-p="fill" d="${arc(C, C, 276, 186, 262)}" fill="none" stroke="var(--band)" stroke-width="12" pathLength="1000" stroke-dasharray="0 1000"/>
          <text transform="translate(${f1(lx)} ${f1(ly)}) rotate(-90)" y="10" text-anchor="middle" font-size="28" fill="var(--ring)" stroke="#000" stroke-width="5" stroke-linejoin="round" paint-order="stroke" ${FONT}>N2O</text>
          <text data-p="pct" x="262" y="-25" fill="#fff" stroke="#111" stroke-width="5" paint-order="stroke" font-family="Arial, sans-serif" font-size="24" font-weight="700"></text>`;
      },
      update(p, c, v) { attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v,'pct',p.pct,c.settings.nosPct!==false ? `${Math.round(100*c.nos)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-181, 323]), box: [-232, 268, 236, 236], minText: 28,
      colors: { face: ['base', '#5c5c5c'], fill: [null, '#ececec'], ring: ['text', '#ffffff'], needle: ['light', '#d9d9d9'], hub: ['text', '#ffffff'] },
      svg: () => {
        let t = '';
        for (const a of [B0, B1, 282, 136]) t += line(BX, BY, 98, 116, a, 7, 'var(--ring)');
        const lab = (s, a, r) => { const [x, y] = pt(BX, BY, r, a); return num(x, y, s, 32); };
        return `<circle cx="${BX}" cy="${BY}" r="115" fill="var(--face)"/>
          <path d="M${on(BX, BY, 115, 165)} Q${u(BX, BY, 115, -0.4, -0.25)} ${u(BX, BY, 115, -0.1, -0.05)} Q${u(BX, BY, 115, 0.25, 0.1)} ${on(BX, BY, 115, 335)} A115 115 0 0 1 ${on(BX, BY, 115, 165)} Z" fill="var(--fill)"/>
          <path d="${arc(BX, BY, 104, 143, 274)}" fill="none" stroke="var(--ring)" stroke-width="16" style="filter: drop-shadow(0 0 1.5px rgb(0 0 0 / 0.7))"/>
          <g style="filter: drop-shadow(0 0 1.5px rgb(0 0 0 / 0.7))">${t}</g>
          <g fill="var(--ring)" stroke="#000" stroke-width="5" stroke-linejoin="round" paint-order="stroke" ${FONT}>${lab('-30', B0 + 1, 64)}${lab('0', 180, 70)}${lab('30', B1 - 4, 68)}</g>
          <g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.4))"><path d="M-110 374L4 382V390L-110 398A13 13 0 1 1-110 374Z" fill="var(--ring)"/></g>
          <circle cx="${BX}" cy="${BY}" r="12" fill="var(--hub)" stroke="var(--hub)" stroke-width="5"/>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)} ${BX} ${BY})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#5c5c5c', dark: '#1a1a1a', line: '#000000', light: '#bdbdbd', text: '#ffffff', accent: '#d9d9d9', warn: '#ff4a36', glow: '#ff6a3a', nitro: '#3fb0f0' };

  R.addSet({
    id: 'propeller',
    name: 'Propeller',
    order: 26,
    defs: DEFS,
    palette,
    themes: {
      original: { palette: {} },
      graphite: { palette: { base: '#4a4d52', light: '#7d8188', accent: '#c7ccd3' } },
      sand: { palette: { base: '#b8a27a', light: '#e2d4b4', accent: '#efe4c8' } },
    },
    palettes: {
      original: {},
      neon: { text: '#e9fbff', warn: '#ff2bd6', glow: '#ff5ce6', nitro: '#18e0ff', light: '#9ff3ff' },
      red: { base: '#a86a66', light: '#e5c2bd', warn: '#ffde4a', glow: '#fff06a' },
      ice: { base: '#8fb3c4', light: '#d4ecf6', nitro: '#5fd8ff' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["propeller"].palettes, {"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"},"green":{"accent":"#6cc21f","nitro":"#6cc21f","glow":"#b6ff5a"}});
