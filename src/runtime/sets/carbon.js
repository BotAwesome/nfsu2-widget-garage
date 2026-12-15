// Carbon: a redraw of the game's custom gauge pack 09 made from scratch in SVG. A grey disc with circuit traces,
// a glowing C, a black slanted readout panel, a thin white ring with short ticks and a long pale needle.
// Drawn in the dial's frame (centre 254,254) and placed like the game's own speedometer (see kitty.js).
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
  const FONT = 'font-family="Bahnschrift, \'Arial Narrow\', Arial, sans-serif"';
  const line = (cx, cy, r0, r1, a) => { const [x0, y0] = pt(cx, cy, r0, a), [x1, y1] = pt(cx, cy, r1, a); return `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`; };

  // Circuit traces: lines that end in solder dots.
  const TRACES = (() => {
    let d = '', dots = '';
    const seg = (pts) => { d += `M${pts.map((p) => p.join(' ')).join('L')}`; dots += `<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="6"/><circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="6"/>`; };
    for (let i = 0; i < 7; i++) seg([[210 + i * 22, 140], [210 + i * 22, 197]]);
    for (let j = 0; j < 6; j++) seg([[98, 232 + j * 22], [160 - (j % 2) * 14, 232 + j * 22]]);
    seg([[121,338],[182,338],[182,230],[204,230],[204,173]]); seg([[102,188],[148,188],[148,166],[182,166]]); seg([[126,122],[207,122],[207,95]]); seg([[245,135],[245,96],[367,96],[394,123]]); seg([[101,223],[101,183],[113,171]]); seg([[108, 205], [150, 170], [236, 170]]); seg([[200, 236], [330, 236]]);
    for (let i = 0; i < 4; i++) seg([[214 + i * 22, 300], [214 + i * 22, 372]]);
    seg([[214, 394], [300, 394]]); seg([[300, 120], [380, 120], [410, 150]]);
    return `<path d="${d}" fill="none"/>${dots}`;
  })();

  const DEFS = `
    <radialGradient id="cb-disc" gradientUnits="userSpaceOnUse" cx="254" cy="254" r="230">
      <stop offset="0" stop-color="#fff" stop-opacity="0.08"/><stop offset="0.7" stop-color="#000" stop-opacity="0.15"/><stop offset="0.8" stop-color="#000" stop-opacity="0.6"/><stop offset="1" stop-color="#000" stop-opacity="0.7"/></radialGradient>
    <linearGradient id="cb-needle" x1="0" y1="-1" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0" stop-color="#fff" stop-opacity="0.5"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></linearGradient>
    <radialGradient id="cb-bdisc" gradientUnits="userSpaceOnUse" cx="-114" cy="386" r="104">
      <stop offset="0" stop-color="#fff" stop-opacity="0.08"/><stop offset="0.7" stop-color="#000" stop-opacity="0.15"/><stop offset="0.85" stop-color="#000" stop-opacity="0.6"/><stop offset="1" stop-color="#000" stop-opacity="0.7"/></radialGradient>
    <filter id="cb-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
    <clipPath id="cb-clip"><circle cx="254" cy="254" r="228"/></clipPath>
    <clipPath id="cb-bclip"><circle cx="-114" cy="386" r="104"/></clipPath>`;

  // The long pale needle with its black cap; drawn along +x from the pivot.
  // The pale wedge needle, lit on one side, with its black cap; drawn along +x from the pivot.
  const needle = (len, w, cap) => `<path d="M0 ${-w} L${len} 0 L0 ${w} Z" fill="var(--needle)"/><path d="M0 0 L${len} 0 L0 ${w} Z" fill="#000" fill-opacity="0.18"/>
    <circle r="${cap}" fill="var(--hub)"/><path d="M0 -5L22 -8V8L0 5" fill="none" stroke="var(--needle)" stroke-linecap="round" stroke-width="5"/>`;

  const parts = {
    face: part({
      kind: 'deco', box: [20, 20, 468, 468],
      colors: { face: ['base', '#292a2c'], rim: [null, '#000000'], line: ['line', '#717375'], glow: ['light', '#ffffff'], panel: ['dark', '#050505'] },
      svg: () => {
        const cc = 'M474 165H403A169 169 0 1 0 246 420H440';
        return `<circle cx="${C}" cy="${C}" r="234" fill="var(--rim)"/><circle cx="${C}" cy="${C}" r="228" fill="var(--face)"/>
        <g clip-path="url(#cb-clip)">
          <circle cx="${C}" cy="${C}" r="228" fill="url(#cb-disc)"/>
          <g stroke="var(--line)" fill="var(--line)" stroke-width="5" opacity="0.62">${TRACES}</g>
          <path d="${cc}" fill="none" stroke="var(--glow)" stroke-width="40" opacity="0.6" filter="url(#cb-blur)"/>
          <path d="${cc}" fill="none" stroke="var(--glow)" stroke-width="22"/>
          <path d="M351 178H505V408H224Z" fill="var(--panel)"/>
          <path d="M490 178H351L224 408H440" fill="none" stroke="var(--glow)" stroke-width="3"/>
        </g>`;
      },
    }),
    scale: part({
      kind: 'rpm', box: [12, 12, 484, 484],
      colors: { ring: ['light', '#ffffff'], red: ['warn', '#c0281e'], glow: ['glow', '#ff3b26'] },
      svg: () => `<path data-p="ring" fill="none" stroke="var(--ring)" stroke-width="9" stroke-linecap="butt"/><path data-p="red" fill="none" stroke="var(--red)" stroke-width="9"/>
        <path data-p="ticks" fill="none" stroke="var(--ring)" stroke-width="8"/>`,
      update(p, c, v) {
        const { tex, top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}|${Math.round(c.rpmMax / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          p.ring.setAttribute('d', arc(C, C, 236, 88.5, angle(top, top) + 0.5));
          const r0 = angle(Math.min(c.redline, c.rpmMax - 100), top), r1 = angle(Math.min(Math.max(c.rpmMax, c.redline + 500), tex), top);
          p.red.setAttribute('d', arc(C, C, 236, r0, Math.min(r1, angle(top, top) + 0.5)));
          let t = '';
          for (let k = 0; k <= top / 1000; k++) t += line(C, C, 240, k === 0 || k === top / 1000 ? 210 : 216, angle(k * 1000, top));
          p.ticks.setAttribute('d', t);
        }
        attr(v, 'red', p.red, 'stroke', c.shift ? 'var(--glow)' : 'var(--red)');
        attr(v, 'red', p.red, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [54, 54, 400, 400],
      colors: { needle: ['accent', '#d2d2d2'], hub: ['dark', '#050505'] },
      svg: () => `<g data-p="n" style="filter: drop-shadow(2px 3px 2px rgb(0 0 0 / 0.52))">${needle(216, 14, 20)}</g>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        attr(v, 'n', p.n, 'transform', `translate(${C} ${C}) rotate(${f1(clamp(angle(c.rpm, top), A0, angle(top + 500, top)))})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [416, 200, 40, 52], minText: 58,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="452" y="248" fill="var(--text)" ${FONT} font-size="58" font-weight="600" text-anchor="end">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [306, 274, 170, 68], minText: 88,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="391" y="340" fill="var(--text)" ${FONT} font-size="88" font-weight="600" letter-spacing="3" text-anchor="middle">000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [340, 364, 104, 30], minText: 32,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="392" y="390" fill="var(--text)" ${FONT} font-size="32" letter-spacing="3" text-anchor="middle">MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-62, -92, 545, 362], minText: 26,
      colors: { band: ['nitro', '#3c93c4'], ring: ['light', '#ffffff'], panel: ['dark', '#050505'] },
      svg: () => {
        let ticks = '';
        for (let a = N0 + 11; a < N1 - 2; a += 11) ticks += line(C, C, NR - 14, NR + 14, a);
        const [tx, ty] = pt(C, C, NR + 4, N1 + 13);
        return `<path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--panel)" stroke-opacity="0.8" stroke-width="34"/>
          <path data-p="fill" d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--band)" stroke-width="24" pathLength="1000" stroke-dasharray="0 1000"/>
          <path d="${arc(C, C, NR + 17, N0, N1)}${arc(C, C, NR - 17, N0, N1)}${line(C, C, NR - 17, NR + 17, N0)}${line(C, C, NR - 17, NR + 17, N1)}" fill="none" stroke="var(--ring)" stroke-width="4"/>
          <path d="${ticks}" stroke="var(--panel)" stroke-width="3"/>
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(N1 + 13 + 90)})" text-anchor="middle" ${FONT} font-weight="600" font-size="30" letter-spacing="2" fill="var(--ring)">N2O</text>
          <text data-p="pct" x="${C}" y="${C - NR - 26}" text-anchor="middle" ${FONT} font-weight="600" font-size="26" fill="var(--ring)"></text>`;
      },
      update(p, c, v) {
        attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-175, 329]), box: [-226, 274, 224, 224],
      colors: { face: ['base', '#292a2c'], rim: [null, '#000000'], line: ['line', '#717375'], glow: ['light', '#ffffff'], needle: ['accent', '#d2d2d2'], hub: ['dark', '#050505'] },
      svg: () => {
        const [x, y] = BC;
        let ticks = '';
        for (let k = 0; k <= 7; k++) if (k !== 6) ticks += line(x, y, 103, 87, B0 + ((B1 - B0) * k) / 7);
        return `<circle cx="${x}" cy="${y}" r="112" fill="var(--rim)"/><circle cx="${x}" cy="${y}" r="104" fill="var(--face)"/>
          <g clip-path="url(#cb-bclip)"><circle cx="${x}" cy="${y}" r="104" fill="url(#cb-bdisc)"/>
            <g transform="translate(${x - 128} ${y - 123}) scale(0.5)" stroke="var(--line)" fill="var(--line)" stroke-width="7" opacity="0.6">${TRACES}</g>
            <path d="${arc(x, y, 73, -10, 70)}" fill="none" stroke="var(--glow)" stroke-width="26" stroke-linecap="round" opacity="0.6" filter="url(#cb-blur)"/>
            <path d="${arc(x, y, 73, -10, 70)}" fill="none" stroke="var(--glow)" stroke-width="18" stroke-linecap="round"/></g>
          <path d="${arc(x, y, 106, 132, 287)}${ticks}" fill="none" stroke="var(--glow)" stroke-width="6"/>
          <g data-p="n" style="filter: drop-shadow(1px 2px 1px rgb(0 0 0 / 0.52))">${needle(110, 7, 12)}</g>`;
      },
      update(p, c, v) {
        attr(v, 'n', p.n, 'transform', `translate(${BC[0]} ${BC[1]}) rotate(${f1(B0 + (B1 - B0) * c.boost)})`);
      },
      when: (c) => c.turbo,
    }),
  };

  const palette = { base: '#292a2c', dark: '#050505', line: '#717375', light: '#ffffff', text: '#ffffff', accent: '#d2d2d2', warn: '#c0281e', glow: '#ff3b26', nitro: '#3c93c4' };

  R.addSet({
    id: 'carbon',
    name: 'Carbon',
    order: 28,
    defs: DEFS,
    palette,
    themes: {
      original: {},
      blue: { palette: { base: '#3e5672', line: '#6f93bd', light: '#cfeaff', text: '#e6f4ff', accent: '#a9c9e8', glow: '#45c4ff', nitro: '#45c4ff' } },
      graphite: { palette: { base: '#3a3b3d', line: '#55575b', light: '#e8e8e8', accent: '#b9b9b9' } },
    },
    palettes: {
      original: {},
      green: { light: '#9dffb0', line: '#5f9a6a', glow: '#4dff7a', nitro: '#4dff7a' },
      red: { light: '#ffb3a8', warn: '#ff3b26', glow: '#ff7a5c', nitro: '#ff7a5c' },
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
Object.assign(globalThis.WidgetGarageRuntime.SETS["carbon"].palettes, {"ice":{"accent":"#9fe8ff","nitro":"#9fe8ff","glow":"#c8f4ff"},"gold":{"accent":"#d4a017","nitro":"#d4a017","glow":"#ffc23d"},"neon":{"accent":"#18e0ff","nitro":"#18e0ff","glow":"#ff3df2","warn":"#ff2bd6"}});
