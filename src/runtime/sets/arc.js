// Arc: a redraw of the game's custom gauge pack 08 made from scratch in SVG. A white crescent that thins out towards
// the top, dashes inside it, slanted white numerals with a black edge on every second thousand, a dark disc with two
// light windows in grey frames and a small wedge pointer riding the edge. Drawn in the dial's frame (centre 254,254).
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, attr, text } = R.h;

  const C = 254;
  const K = 0.4648;
  const ORIGIN = [1520.4 + 240 * K, 773.3 + 70 * K];
  const place = (box) => [+(ORIGIN[0] + box[0] * K).toFixed(1), +(ORIGIN[1] + box[1] * K).toFixed(1)];
  const part = (p) => ({ k: K, at: place(p.box), ...p });

  const RR = 224, A0 = 90, A1 = 316;
  const scaleOf = (c) => { const tex = [7500, 8500, 9500, 10500].find((t) => t >= c.rpmMax - 1) || 10500; return { tex, top: tex - 500 }; };
  const angle = (rpm, top) => A0 + ((A1 - A0) * Math.max(0, rpm)) / top;
  const BX = -114, BY = 386, B0 = 102, B1 = 318;
  const FONT = 'font-family="Arial Black, Arial, sans-serif" font-weight="900" font-style="italic"';
  const P = (x, y) => `${f1(x)} ${f1(y)}`;
  const line = (cx, cy, r0, r1, a, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  // A band along a circle from a0 to a1 whose width goes from w0 (held until `hold`) down to w1; outer edge at r.
  const crescent = (cx, cy, r, a0, a1, w0, w1, hold) => {
    const outer = [], inner = [];
    for (let a = a0; a <= a1 + 0.01; a += 3) {
      const t = a <= hold ? 0 : (a - hold) / (a1 - hold);
      outer.push(P(...pt(cx, cy, r, a)));
      inner.push(P(...pt(cx, cy, r - (w0 + (w1 - w0) * t), a)));
    }
    return `M${outer.join(' L')} L${inner.reverse().join(' L')} Z`;
  };
  // A window: from a point near the centre out to the edge between two angles.
  const num = (x, y, s, size) => `<text x="${f1(x)}" y="${f1(y + size * 0.36)}" text-anchor="middle" font-size="${size}">${s}</text>`;

  const DEFS = `
    <clipPath id="ac-bdisc"><circle cx="${BX}" cy="${BY}" r="117"/></clipPath>`;

  const parts = {
    face: part({
      kind: 'deco', box: [2, 2, 504, 504],
      colors: { face: ['dark', '#666666'], frame: ['base', '#9a9a9a'], fill: ['light', '#e8e8e8'], line: [null, '#2a2a2a'] },
      svg: () => `<circle cx="254" cy="254" r="250" fill="var(--face)"/>
        <g stroke="var(--line)" stroke-width="3.5">
          <path d="M17 171L229 233Q284 248 289 287L321 495A250 250 0 0 1 17 171Z" fill="var(--frame)"/>
          <path d="M37 202L212 250Q254 262 259 294L282 457A216 216 0 0 1 37 202Z" fill="var(--fill)"/>
          <path d="M189 13A250 250 0 0 1 470 129L353 182Q281 207 244 140Z" fill="var(--frame)"/>
          <path d="M220 29A223 223 0 0 1 433 117L357 148Q296 170 268 127Z" fill="var(--fill)"/>
        </g>`,
    }),
    scale: part({
      kind: 'rpm', box: [30, 30, 448, 448], minText: 52,
      colors: { ring: ['text', '#ffffff'], ink: ['line', '#000000'], red: ['warn', '#ff4a36'], glow: ['glow', '#ff6a3a'] },
      svg: () => `<path data-p="ring" fill="var(--ring)"/><path data-p="red" fill="var(--red)"/><g data-p="ticks"></g>
        <g data-p="nums" fill="var(--ring)" stroke="var(--ink)" stroke-width="7" stroke-linejoin="round" paint-order="stroke" ${FONT}></g>`,
      update(p, c, v) {
        const { tex, top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          const end = 336, red = angle(Math.min(c.redline, tex - 250), top);
          p.ring.setAttribute('d', crescent(C, C, RR, A0, end, 44, 14, 201));
          // The red end: the thin last piece of the crescent from the red line on.
          const t = (red - 175) / (end - 175);
          p.red.setAttribute('d', crescent(C, C, RR, red, end, 44 + (12 - 44) * Math.max(0, t), 12, red));
          let s = '', n = '';
          for (let rpm = 0; rpm <= top; rpm += 1000) {
            const a = angle(rpm, top), even = (rpm / 1000) % 2 === 0;
            s += line(C, C, even ? 161 : 155, 181, a, 8, rpm >= c.redline ? 'var(--red)' : 'var(--ring)');
            if (even) { const [x, y] = pt(C, C, 116, a); n += num(x, y, rpm / 1000, 58); }
          }
          p.ticks.innerHTML = s;
          p.nums.innerHTML = n;
        }
        attr(v, 'red', p.red, 'fill', c.shift ? 'var(--glow)' : 'var(--red)');
        attr(v, 'red', p.red, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [-12, -12, 532, 532],
      colors: { needle: ['light', '#c8c8c8'] },
      svg: () => `<g data-p="n"><path d="M${C + 163} ${C} L${C + 257} ${C - 22} L${C + 257} ${C + 22} Z" fill="var(--needle)" style="filter:drop-shadow(3px 4px 3px #0008)" stroke="#000" stroke-opacity="0.4" stroke-width="2" stroke-linejoin="round"/></g>`,
      update(p, c, v) {
        const { top, tex } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `rotate(${f1(clamp(angle(c.rpm, top), A0, angle(tex, top)))} ${C} ${C})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 70, 64], minText: 56,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="452" y="240" text-anchor="end" fill="var(--text)" stroke="#000" stroke-width="7" stroke-linejoin="round" paint-order="stroke" font-size="56" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [262, 280, 236, 78], minText: 70,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="380" y="348" text-anchor="middle" fill="var(--text)" stroke="#000" stroke-width="8" stroke-linejoin="round" paint-order="stroke" font-size="70" ${FONT}>000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [330, 370, 110, 44], minText: 32,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="385" y="404" text-anchor="middle" fill="var(--text)" stroke="#000" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-size="32" ${FONT}>MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-50, -50, 280, 330], minText: 28,
      colors: { band: ['nitro', '#3fb0f0'], ring: ['text', '#ffffff'] },
      svg: () => {
        const [lx, ly] = pt(C, C, 284, 178);
        const band = crescent(C, C, 300, 190, 262, 22, 10, 190);
        return `<path d="${band}" fill="#000" fill-opacity="0.55" stroke="var(--ring)" stroke-width="4" stroke-linejoin="round"/>
          <clipPath id="ac-nos"><path d="${band}"/></clipPath>
          <g clip-path="url(#ac-nos)"><path data-p="fill" d="M${P(...pt(C, C, 289, 190))}A289 289 0 0 1 ${P(...pt(C, C, 289, 262))}" fill="none" stroke="var(--band)" stroke-width="30" pathLength="1000" stroke-dasharray="0 1000"/></g>
          <text transform="translate(${f1(lx)} ${f1(ly)}) rotate(-90)" y="10" text-anchor="middle" font-size="28" fill="var(--ring)" stroke="#000" stroke-width="6" stroke-linejoin="round" paint-order="stroke" ${FONT}>N2O</text>
          <text data-p="pct" x="262" y="-25" fill="#fff" stroke="#111" stroke-width="5" paint-order="stroke" font-family="Arial, sans-serif" font-size="24" font-weight="700"></text>`;
      },
      update(p, c, v) { attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v,'pct',p.pct,c.settings.nosPct!==false ? `${Math.round(100*c.nos)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-181, 323]), box: [-232, 268, 236, 236], minText: 28,
      colors: { face: ['base', '#9a9a9a'], fill: ['light', '#e8e8e8'], ring: ['text', '#ffffff'], ink: ['line', '#000000'], needle: ['text', '#ffffff'] },
      svg: () => {
        let t = '';
        for (let a = 230; a <= 320; a += 22) t += line(BX, BY, 94, 108, a, 7, 'var(--ring)');
        t += line(BX, BY, 84, 100, 128, 7, 'var(--ring)') + line(BX, BY, 84, 100, 110, 7, 'var(--ring)');
        const [x0, y0] = pt(BX, BY, 104, 140), [x1, y1] = pt(BX, BY, 104, 335);
        const lab = (s, a, r) => { const [x, y] = pt(BX, BY, r, a); return num(x, y, s, 34); };
        return `<circle cx="${BX}" cy="${BY}" r="117" fill="var(--face)"/>
          <path clip-path="url(#ac-bdisc)" d="M${P(x0, y0)} Q${P(BX - 10, BY - 4)} ${P(BX + 20, BY - 20)} T${P(x1, y1)} L${P(BX + 135, BY + 120)} L${P(BX - 120, BY + 120)} Z" fill="var(--fill)" stroke="#2a2a2a" stroke-width="3"/>
          <path d="${crescent(BX, BY, 98, 145, 196, 18, 18, 210)}${crescent(BX, BY, 98, 5, 98, 18, 18, 80)}" fill="var(--ring)"/>${t}
          <g fill="var(--ring)" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round" paint-order="stroke" ${FONT}>${lab('-30', B0 - 8, 58)}${lab('0', 186, 58)}${lab('30', B1 + 8, 63)}</g>
          <g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.4))"><path d="M${BX - 6} ${BY - 9} L${BX + 115} ${BY - 4} Q${BX + 117} ${BY} ${BX + 115} ${BY + 4} L${BX - 6} ${BY + 9} Z" fill="var(--needle)"/></g>
          <circle cx="${BX}" cy="${BY}" r="15" fill="var(--needle)"/>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)} ${BX} ${BY})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#9a9a9a', dark: '#666666', line: '#000000', light: '#e8e8e8', text: '#ffffff', accent: '#c8c8c8', warn: '#ff4a36', glow: '#ff6a3a', nitro: '#3fb0f0' };

  R.addSet({
    id: 'arc',
    name: 'Arc',
    order: 27,
    defs: DEFS,
    palette,
    themes: {
      original: { palette: {} },
      blue: { palette: { base: '#6f8fb3', dark: '#2f4a6b', light: '#d6e4f2', nitro: '#4cc3ff' } },
      green: { palette: { base: '#7fa58a', dark: '#2f5240', light: '#dcefe2', warn: '#ffb02e', glow: '#ffd24a' } },
    },
    palettes: {
      original: {},
      black: { base: '#3a3a3a', dark: '#1a1a1a', light: '#6a6a6a' },
      red: { base: '#b07a74', dark: '#6a2420', light: '#f2dcd8', warn: '#ffde4a', glow: '#fff06a' },
      neon: { base: '#4b3a66', dark: '#1e1430', light: '#c9b8ff', warn: '#ff2bd6', glow: '#ff5ce6', nitro: '#18e0ff' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["arc"].palettes, {"ice":{"accent":"#9fe8ff","nitro":"#9fe8ff","glow":"#c8f4ff"},"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"}});
