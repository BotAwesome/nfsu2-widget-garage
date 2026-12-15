// Outline: a redraw of the game's custom gauge pack 05 made from scratch in SVG. A thin white ring with ticks
// crossing it, wide black numerals, a grey disc with a dark "C" band and a wedge, a slim rod needle.
// Every part is drawn in the dial's own frame (centre 254,254) like Kitty, so it sits where the game's tacho sits.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const C = 254;
  const K = 0.4648;
  const ORIGIN = [1520.4 + 240 * K, 773.3 + 70 * K];
  const place = (box) => [+(ORIGIN[0] + box[0] * K).toFixed(1), +(ORIGIN[1] + box[1] * K).toFixed(1)];
  const part = (p) => ({ k: K, at: place(p.box), ...p });

  const RR = 224, A0 = 90, A1 = 316;
  // Four scale pictures in the game (7500 to 10500); the one that fits the engine is used.
  const scaleOf = (c) => { const tex = [7500, 8500, 9500, 10500].find((t) => t >= c.rpmMax - 1) || 10500; return { tex, top: tex - 500 }; };
  const angle = (rpm, top) => A0 + ((A1 - A0) * Math.max(0, rpm)) / top;
  // The small boost dial left below the tacho: −30 at B0, 0 in the middle, 30 at B1.
  const BX = -114, BY = 386, B0 = 102, B1 = 318;
  const FONT = 'font-family="Arial Black, Arial, sans-serif" font-weight="900"';
  const line = (cx, cy, r0, r1, a, w, col) => {
    const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a);
    return `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}"/>`;
  };
  // A wide numeral: Arial Black stretched sideways like the pack's extended type.
  const num = (x, y, s, size, fill) => `<text transform="translate(${f1(x)} ${f1(y)}) scale(1.42 1)" y="${f1(size * 0.36)}" text-anchor="middle" font-size="${size}" fill="${fill}" ${FONT}>${s}</text>`;

  const DEFS = '';

  // Disc of the pack: light face, a dark band from 0 round to the top, a grey centre and a dark wedge to the right.
  const disc = (cx, cy, r, a1) => {
    const s = r / 250;
    return `<g transform="translate(${cx} ${cy}) scale(${s}) translate(-254 -254)">
      <circle cx="254" cy="254" r="248" fill="var(--face)" stroke="#fff" stroke-width="4" style="filter:drop-shadow(0 0 10px #fff9)"/>
      <path d="${arc(254,254,223,90,a1)}" stroke="var(--panel)" fill="none" stroke-width="22"/>
      <circle cx="254" cy="254" r="156" fill="var(--fill)"/>
      <path d="M253 250L362 170H487A248 248 0 0 1 335 488Z" fill="var(--panel)"/>
      <path d="M333 488L253 250L362 170H487" fill="none" stroke="var(--face)" stroke-width="12"/>
      <circle cx="254" cy="254" r="45" fill="var(--fill)" stroke="var(--face)" stroke-width="11"/></g>`;
  };
  const hub = (cx,cy,s) => `<circle cx="${cx}" cy="${cy}" r="${25*s}" fill="var(--hub)" stroke="var(--face)" stroke-width="${3*s}"/>
    <circle cx="${cx}" cy="${cy}" r="${20*s}" fill="#000" opacity=".44"/>`;
  // The needle: a slim rounded rod from behind the hub out to the ring.
  const rod = (cx, cy, len, w) => `<path d="M${f1(cx - 18)} ${f1(cy - w / 2)} H${f1(cx + len)} A${f1(w / 2)} ${f1(w / 2)} 0 0 1 ${f1(cx + len)} ${f1(cy + w / 2)} H${f1(cx - 18)} A${f1(w / 2)} ${f1(w / 2)} 0 0 1 ${f1(cx - 18)} ${f1(cy - w / 2)} Z" fill="var(--needle)" stroke="#000" stroke-opacity="0.35" stroke-width="1.5"/>`;

  const parts = {
    face: part({
      kind: 'deco', box: [-8, -8, 524, 524],
      colors: { face: ['light', '#c2c2c2'], panel: ['dark', '#595959'], fill: ['base', '#4d4d4d'] },
      svg: () => disc(C, C, 245, 321),
    }),
    scale: part({
      kind: 'rpm', box: [-18, -18, 544, 544], minText: 40,
      colors: { ring: ['text', '#ffffff'], ink: ['line', '#0b0b0b'], red: ['warn', '#e0392b'], glow: ['glow', '#ff4a2e'] },
      svg: () => `<g style="filter: drop-shadow(0 0 1.5px rgb(0 0 0 / 0.9))"><path data-p="ring" fill="none" stroke="var(--ring)" stroke-width="8"/><path data-p="red" fill="none" stroke="var(--red)" stroke-width="8"/>
        <g data-p="ticks" stroke-linecap="butt"></g></g><g data-p="nums"></g>`,
      update(p, c, v) {
        const { tex, top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          const end = angle(tex, top), red = angle(Math.min(c.redline, tex - 250), top);
          p.ring.setAttribute('d', arc(C, C, RR, A0, end));
          p.red.setAttribute('d', arc(C, C, RR, red, end));
          let t = '', n = '';
          for (let rpm = 0; rpm <= tex; rpm += 500) {
            const a = angle(rpm, top), major = rpm % 1000 === 0, col = rpm >= c.redline ? 'var(--red)' : 'var(--ring)';
            t += major ? line(C, C, RR - 4, RR + 24, a, 7, col) : line(C, C, RR - 10, RR + 2, a, 5, col);
            if (major && rpm <= top) { const [x, y] = pt(C, C, RR - 47, a); n += num(x, y, rpm / 1000, 40, 'var(--ink)'); }
          }
          p.ticks.innerHTML = t;
          p.nums.innerHTML = n;
        }
        // The red end lights at the shift point and stays lit: no blinking.
        attr(v, 'red', p.red, 'stroke', c.shift ? 'var(--glow)' : 'var(--red)');
        attr(v, 'red', p.red, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [10, 10, 488, 488],
      colors: { needle: ['accent', '#e6e6e6'], hub: ['dark', '#050505'], face: ['light', '#c2c2c2'] },
      svg: () => `${hub(C, C, 1)}<g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.35))">${rod(C, C, 248, 14)}</g>`,
      update(p, c, v) {
        const { top, tex } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `rotate(${f1(clamp(angle(c.rpm, top), A0, angle(tex, top)))} ${C} ${C})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 70, 64], minText: 50,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" transform="translate(452 238) scale(1.25 1)" text-anchor="end" fill="var(--text)" stroke="#000" stroke-width="4" paint-order="stroke" font-size="54" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [262, 282, 236, 76], minText: 66,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" transform="translate(380 346) scale(1.2 1)" text-anchor="middle" fill="var(--text)" stroke="#000" stroke-width="5" paint-order="stroke" font-size="66" ${FONT}>000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [326, 370, 118, 44], minText: 30,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" transform="translate(385 404) scale(1.3 1)" text-anchor="middle" fill="var(--text)" stroke="#000" stroke-width="3" paint-order="stroke" font-size="30" ${FONT}>MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-52, -52, 280, 330], minText: 26,
      colors: { band: ['nitro', '#3aa0e0'], ring: ['text', '#ffffff'], ink: ['line', '#0b0b0b'] },
      svg: () => {
        let t = '';
        for (let a = 190; a <= 260; a += 10) t += line(C, C, 280, 302, a, 4, 'var(--ring)');
        const [lx, ly] = pt(C, C, 291, 180);
        return `<path d="${arc(C, C, 291, 186, 264)}" fill="none" stroke="var(--ring)" stroke-width="28"/>
          <path d="${arc(C, C, 291, 186, 264)}" fill="none" stroke="var(--ink)" stroke-opacity="0.75" stroke-width="20"/>
          <path data-p="fill" d="${arc(C, C, 291, 186, 264)}" fill="none" stroke="var(--band)" stroke-width="20" pathLength="1000" stroke-dasharray="0 1000"/>
          ${t}<text transform="translate(${f1(lx + 4)} ${f1(ly + 8)}) rotate(-90) scale(1.3 1)" text-anchor="middle" font-size="26" fill="var(--ring)" stroke="var(--ink)" stroke-width="4" paint-order="stroke" ${FONT}>N2O</text>
          <text data-p="pct" x="262" y="-25" fill="#fff" stroke="#111" stroke-width="5" paint-order="stroke" font-family="Arial, sans-serif" font-size="24" font-weight="700"></text>`;
      },
      update(p, c, v) { attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v,'pct',p.pct,c.settings.nosPct!==false ? `${Math.round(100*c.nos)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-181, 323]), box: [-232, 268, 236, 236], minText: 24,
      colors: { face: ['light', '#c2c2c2'], panel: ['dark', '#595959'], fill: ['base', '#4d4d4d'], ring: ['text', '#ffffff'], ink: ['line', '#0b0b0b'], needle: ['accent', '#e6e6e6'], hub: ['dark', '#050505'] },
      svg: () => {
        const s = 0.57;
        let t = '';
        for (let i = 0; i <= 6; i++) { const a = B0 + ((B1 - B0) * i) / 6; t += i % 2 ? line(BX, BY, 98, 108, a, 4, 'var(--ring)') : line(BX, BY, 100, 114, a, 5, 'var(--ring)'); }
        const lab = (s2, a, r) => { const [x, y] = pt(BX, BY, r, a); return num(x, y, s2, 28, 'var(--ink)'); };
        return `${disc(BX, BY, 114, 300)}
          <path d="${arc(BX, BY, 103, B0 - 10, B1 - 4)}" fill="none" stroke="var(--ring)" stroke-width="5"/>${t}
          ${lab('-30', B0, 70)}${lab('0', 192, 69)}${lab('30', B1-18, 68)}
          ${hub(BX, BY, s)}<g data-p="n">${rod(BX, BY, 112, 11)}</g>`;
      },
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(B0 + (B1 - B0) * c.boost)} ${BX} ${BY})`); },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#4d4d4d', dark: '#595959', line: '#0b0b0b', light: '#c2c2c2', text: '#ffffff', accent: '#e6e6e6', warn: '#e0392b', glow: '#ff4a2e', nitro: '#3aa0e0' };

  R.addSet({
    id: 'outline',
    name: 'Outline',
    order: 24,
    defs: DEFS,
    palette,
    themes: {
      original: { palette: {} },
      blue: { palette: { base: '#2b4a6e', dark: '#24405f', light: '#a9c0da', nitro: '#4cc3ff' } },
      red: { palette: { base: '#6a1d18', dark: '#5a1814', light: '#d9b3ae', warn: '#ff3b26' } },
    },
    palettes: {
      original: {},
      black: { base: '#151515', dark: '#202020', light: '#5a5a5a', line: '#f0f0f0' },
      ice: { base: '#2f5566', dark: '#3a6578', light: '#c6e1ec', nitro: '#5fd8ff' },
      gold: { base: '#5a4214', dark: '#6a5020', light: '#d8c49a', warn: '#c0392b' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["outline"].palettes, {"red":{"accent":"#ff3a2a","nitro":"#ff3a2a","glow":"#ff6a3a"},"neon":{"accent":"#18e0ff","nitro":"#18e0ff","glow":"#ff3df2","warn":"#ff2bd6"}});
