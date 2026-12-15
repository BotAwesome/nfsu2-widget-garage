// Bronze: a redraw of the game's custom gauge pack 06 made from scratch in SVG. A bronze ring with inner ticks that
// breaks up into loose dashes at the red end, black numerals turned to the centre, a cream glass band on a dark
// disc, a stitched button hub and a slim white spike needle. Drawn in the dial's frame (centre 254,254) like Kitty.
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
  const FONT = 'font-family="Arial Rounded MT Bold, Verdana, Arial, sans-serif" font-weight="700"';
  const line = (cx, cy, r0, r1, a, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };

  const DEFS = `
    <radialGradient id="bz-glass" gradientUnits="userSpaceOnUse" cx="254" cy="254" r="250">
      <stop offset="0.55" stop-color="#fff" stop-opacity="0.1"/><stop offset="0.75" stop-color="#fff" stop-opacity="0.75"/>
      <stop offset="0.9" stop-color="#fff" stop-opacity="0.15"/><stop offset="1" stop-color="#000" stop-opacity="0.2"/></radialGradient>
    <radialGradient id="bz-bglass"><stop offset=".45" stop-color="#434449" stop-opacity=".93"/><stop offset=".91" stop-color="#ffda78" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></radialGradient>
    <linearGradient id="bz-chrome" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="#9a9a9a"/><stop offset="1" stop-color="#f4f4f4"/></linearGradient>
    <radialGradient id="bz-button" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#fff" stop-opacity="0.6"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></radialGradient>`;

  // Curved reflection in the domed central boss.
  const button = (cx,cy,r) => `<g transform="translate(${cx} ${cy}) scale(${r/48})">
    <circle r="51" fill="#17120f"/><circle r="47" fill="var(--hub)"/>
    <circle r="47" fill="url(#bz-button)"/>
    <path d="M-36 -27Q-9 -44 -4 -28T16 -10Q41 -3 40 14" fill="none" stroke="#382f21" opacity=".6" stroke-width="6" style="filter:blur(2px)"/>
    <path d="M-42 6Q-39 35 -7 42Q-35 33 -42 6" fill="#fffdf3"/></g>`;
  const bezel = 'M273 496A242 242 0 1 1 444 104Q456 120 442 130L369 183Q355 194 343 180A125 125 0 1 0 258 379Q271 379 273 394L284 478Q286 493 273 496Z';
  // A slim white spike from the hub; `len` is the tip.
  const spike = (cx, cy, len, w) => `<path d="M${f1(cx - 14)} ${f1(cy - w / 2)} L${f1(cx + len)} ${cy} L${f1(cx - 14)} ${f1(cy + w / 2)} Z" fill="var(--needle)" stroke="#000" stroke-opacity="0.3" stroke-width="1"/>`;

  const parts = {
    face: part({
      kind: 'deco', box: [2, 2, 504, 504],
      colors: { face: ['dark', '#1f1f1f'], fill: ['base', '#efe6b8'], chrome: ['light', '#e4e4e4'] },
      svg: () => `<circle cx="254" cy="254" r="246" fill="var(--face)"/>
        <path d="${bezel}" fill="var(--fill)" stroke="var(--chrome)" stroke-width="20"/>
        <path d="${bezel}" fill="url(#bz-glass)" stroke="url(#bz-chrome)" stroke-width="15"/>
        <path d="${bezel}" fill="none" stroke="#594625" opacity=".56" stroke-width="2.5"/>`,
    }),
    scale: part({
      kind: 'rpm', box: [4, 4, 500, 500], minText: 44,
      colors: { ring: ['line', '#5a4120'], ink: [null, '#111111'], red: ['warn', '#8a2c14'], glow: ['glow', '#ff5a2a'] },
      svg: () => `<path data-p="ring" fill="none" stroke="var(--ring)" stroke-width="9"/><g data-p="red" stroke="var(--red)"></g>
        <g data-p="ticks" stroke="var(--ring)"></g><g data-p="nums" fill="var(--ink)" font-size="51" text-anchor="middle" ${FONT}></g>`,
      update(p, c, v) {
        const { tex, top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          const red = Math.min(Math.floor(c.redline / 500) * 500, top - 2000);
          p.ring.setAttribute('d', arc(C, C, RR, A0, angle(red, top)));
          let t = '', r = '', n = '';
          for (let rpm = 0; rpm <= top; rpm += 500) {
            const a = angle(rpm, top), major = rpm % 1000 === 0;
            // Past the red mark the ring stops: loose dashes across where it was.
            if (rpm > red) r += line(C, C, RR - 26, RR + 4, a, 7, rpm >= c.redline ? 'var(--red)' : 'var(--ring)');
            else t += line(C, C, RR, RR - (major ? 30 : 18), a, major ? 7 : 6, 'var(--ring)');
            if (major && rpm <= top) {
              const [x, y] = pt(C, C, RR - 62, a);
              n += `<text transform="translate(${f1(x)} ${f1(y)}) rotate(${rpm===0?0:f1(a - 270)})" y="15">${rpm / 1000}</text>`;
            }
          }
          p.ticks.innerHTML = t;
          p.red.innerHTML = r;
          p.nums.innerHTML = n;
        }
        // The loose dashes light at the shift point and stay lit: no blinking.
        attr(v, 'red', p.red, 'stroke', c.shift ? 'var(--glow)' : 'var(--red)');
        attr(v, 'red', p.red, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [26, 26, 456, 456],
      colors: { needle: ['text', '#ffffff'], hub: ['base', '#efe6b8'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.4))">${spike(C, C, 248, 28)}</g>${button(C, C, 48)}`,
      update(p, c, v) {
        const { top, tex } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `rotate(${f1(clamp(angle(c.rpm, top), A0, angle(tex, top)))} ${C} ${C})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 70, 64], minText: 56,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="452" y="240" text-anchor="end" fill="var(--text)" stroke="#000" stroke-width="5" paint-order="stroke" font-size="56" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [262, 280, 236, 78], minText: 76,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="380" y="350" text-anchor="middle" fill="var(--text)" stroke="#000" stroke-width="5" paint-order="stroke" font-size="76" ${FONT}>000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [330, 370, 110, 44], minText: 34,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="385" y="404" text-anchor="middle" fill="var(--text)" stroke="#000" stroke-width="3" paint-order="stroke" font-size="34" ${FONT}>MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-42, -42, 270, 320], minText: 28,
      colors: { band: ['nitro', '#4ab0e8'], ring: ['line', '#5a4120'], fill: ['base', '#efe6b8'] },
      svg: () => {
        let t = '';
        for (let a = 190; a <= 260; a += 10) t += line(C, C, 262, 276, a, 6, 'var(--ring)');
        const [lx, ly] = pt(C, C, 274, 180);
        return `<path d="${arc(C, C, 274, 186, 264)}" fill="none" stroke="var(--ring)" stroke-width="26" stroke-linecap="round"/>
          <path d="${arc(C, C, 274, 186, 264)}" fill="none" stroke="#2a2a2a" stroke-width="16"/>
          <path data-p="fill" d="${arc(C, C, 274, 186, 264)}" fill="none" stroke="var(--band)" stroke-width="16" pathLength="1000" stroke-dasharray="0 1000"/>
          ${t}<text transform="translate(${f1(lx + 4)} ${f1(ly)}) rotate(-90)" y="10" text-anchor="middle" font-size="28" fill="var(--fill)" stroke="var(--ring)" stroke-width="4" paint-order="stroke" ${FONT}>N2O</text>
          <text data-p="pct" x="262" y="-25" fill="#fff" stroke="#111" stroke-width="5" paint-order="stroke" font-family="Arial, sans-serif" font-size="24" font-weight="700"></text>`;
      },
      update(p, c, v) { attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v,'pct',p.pct,c.settings.nosPct!==false ? `${Math.round(100*c.nos)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-167, 337]), box: [-218, 282, 208, 208], minText: 26,
      colors: { fill: ['base', '#efe6b8'], chrome: ['light', '#e4e4e4'], ring: ['dark', '#3a3a3a'], ink: [null, '#111111'], needle: ['text', '#ffffff'], hub: ['base', '#efe6b8'] },
      svg: () => {
        let t='';
        for(let i=0;i<=7;i++) t+=line(BX,BY,96,76,B0+i*(B1-B0)/7,6,'var(--ring)');
        return `<circle cx="${BX}" cy="${BY}" r="118" fill="var(--fill)" stroke="url(#bz-chrome)" stroke-width="10"/>
          <circle cx="${BX}" cy="${BY}" r="112" fill="url(#bz-bglass)" stroke="#514527" stroke-width="2"/>
          <path d="${arc(BX,BY,94,134,286)}" stroke-width="10" stroke="var(--ring)" fill="none"/>${t}
          <g transform="translate(${BX} ${BY})" text-anchor="middle" fill="var(--ink)" font-size="32" ${FONT}>
            <text x="-7" y="65">-30</text><text x="-53" y="-2">0</text><text x="54" y="-17">30</text></g>
          <g data-p="n">${spike(BX,BY,116,14)}</g>${button(BX,BY,24)}`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)} ${BX} ${BY})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#efe6b8', dark: '#1f1f1f', line: '#5a4120', light: '#e4e4e4', text: '#ffffff', accent: '#ffffff', warn: '#8a2c14', glow: '#ff5a2a', nitro: '#4ab0e8' };

  R.addSet({
    id: 'bronze',
    name: 'Bronze',
    order: 25,
    defs: DEFS,
    palette,
    themes: {
      original: { palette: {} },
      white: { palette: { base: '#f4f4f4', line: '#6a6a6a', dark: '#2c2c2c' } },
      amber: { palette: { base: '#ffc65a', line: '#6b3a08', warn: '#b0260e' } },
    },
    palettes: {
      original: {},
      brass: { base: '#e8cf8a', line: '#6e5320', light: '#d9c08a' },
      ice: { base: '#d6eef8', line: '#2f5566', nitro: '#5fd8ff' },
      midnight: { base: '#a9b4e0', dark: '#1a1d2e', line: '#3b4377' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["bronze"].palettes, {"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"},"red":{"accent":"#ff3a2a","nitro":"#ff3a2a","glow":"#ff6a3a"}});
