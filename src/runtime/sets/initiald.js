// Initial D: the tachometer of the Initial D HUD widget (nfsu2-xyz/hud-stile/initial-d), cut into parts.
// Manga arcade look: black dial with a dot screen, yellow sweep, red redline, a paper gear box.
// Drawn in the dial's own frame (viewBox 0..300 on 310 reference pixels); nothing blinks.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const K = 310 / 300;
  // Top left corner of the dial on the 1920x1080 picture: 35 from the right, 60 from the bottom.
  const ORIGIN = [1575, 710];
  const part = (p) => ({ k: K, at: [+(ORIGIN[0] + p.box[0] * K).toFixed(1), +(ORIGIN[1] + p.box[1] * K).toFixed(1)], ...p });

  const C = 150, A0 = 135, SWEEP = 270;
  const angleOf = (c, rpm) => A0 + SWEEP * clamp(rpm / c.dialMax, 0, 1);
  const BLACK = 'font-family="Arial Black, Arial, sans-serif" font-weight="900" font-style="italic"';
  const KANJI = 'font-family="Yu Gothic UI, Yu Gothic, Meiryo, sans-serif" font-weight="900"';
  const OUTLINE = 'stroke="var(--ink, #0a0a0a)" paint-order="stroke" stroke-linejoin="round"';

  const DEFS = `
    <pattern id="id-dots" width="7" height="7" patternUnits="userSpaceOnUse">
      <circle cx="3.5" cy="3.5" r="1.1" fill="#fff" fill-opacity="0.12"/></pattern>`;

  // A slanted bar with a fill from the left: used for boost and both nitrous bottles.
  const bar = (key, x, y, w, h) => `<g transform="translate(${f1(x + w / 2)} ${f1(y + h / 2)}) skewX(-20) translate(${f1(-x - w / 2)} ${f1(-y - h / 2)})">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" fill-opacity="0.7" stroke="var(--edge)" stroke-width="1.9"/>
      <rect data-p="${key}" x="${f1(x + 0.95)}" y="${f1(y + 0.95)}" width="0" height="${f1(h - 1.9)}" fill="var(--fill)"/></g>`;
  const setBar = (v, p, key, w, f) => attr(v, key, p[key], 'width', f1((w - 1.9) * clamp(f, 0, 1)));
  const label = (x, y, t) => `<text x="${x}" y="${y}" fill="var(--label)" font-size="12" ${BLACK} stroke="#0a0a0a" stroke-width="3" paint-order="stroke">${t}</text>`;

  // Lamps as shapes, not characters: arrows for the turn signals, a dot in a ring for the lights.
  const LAMPS = `<path data-p="l" d="M110 -5 L124 -12.5 L124 2.5 Z"/>
      <circle data-p="b" cx="150" cy="-5" r="7.5" fill="none" stroke-width="3"/><circle data-p="bd" cx="150" cy="-5" r="3"/>
      <path data-p="r" d="M190 -5 L176 -12.5 L176 2.5 Z"/>`;

  const parts = {
    dial: part({
      kind: 'rpm', box: [2, 2, 296, 296], minText: 11,
      colors: { face: ['dark', '#080808'], rim: ['light', '#ffffff'], fill: ['accent', '#ffd200'], red: ['warn', '#e60012'], nums: ['text', '#ffffff'] },
      svg: () => `<circle cx="150" cy="150" r="146" fill="var(--face)" fill-opacity="0.86"/>
        <circle cx="150" cy="150" r="146" fill="url(#id-dots)"/>
        <circle data-p="rim" cx="150" cy="150" r="146" fill="none" stroke="var(--rim)" stroke-width="5"/>
        <path data-p="track" fill="none" stroke="var(--rim)" stroke-opacity="0.1" stroke-width="10"/>
        <path data-p="fill" fill="none" stroke="var(--fill)" stroke-width="10" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="1000"/>
        <g data-p="scale"></g>
        <text x="150" y="112" text-anchor="middle" fill="#bbb" font-size="11" ${BLACK}>×1000 r/min</text>
        <text x="150" y="96" text-anchor="middle" fill="var(--nums)" font-size="13" ${KANJI}>回転計</text>
        <text data-p="shift" x="150" y="76" text-anchor="middle" fill="var(--red)" font-size="20" ${BLACK} stroke="#000" stroke-width="1" visibility="hidden">SHIFT UP</text>`,
      update(p, c, v) {
        const key = `${c.dialMax}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          const red = Math.min(c.redline, c.dialMax);
          let s = `<path d="${arc(C, C, 133, angleOf(c, red), A0 + SWEEP)}" fill="none" stroke="var(--red)" stroke-width="14"/>`;
          for (let rpm = 0; rpm <= c.dialMax; rpm += 500) {
            const major = rpm % 1000 === 0;
            const a = angleOf(c, rpm);
            const [x0, y0] = pt(C, C, major ? 124 : 131, a);
            const [x1, y1] = pt(C, C, 140, a);
            s += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="var(--rim)" stroke-width="${major ? 4 : 2}"/>`;
            if (major) {
              const [tx, ty] = pt(C, C, 104, a);
              s += `<text x="${f1(tx)}" y="${f1(ty)}" text-anchor="middle" dominant-baseline="central" fill="${rpm >= red ? 'var(--red)' : 'var(--nums)'}" font-size="22" ${BLACK} stroke="#000" stroke-width="0.8">${rpm / 1000}</text>`;
            }
          }
          p.scale.innerHTML = s;
          const d = arc(C, C, 118, A0, A0 + SWEEP);
          p.track.setAttribute('d', d);
          p.fill.setAttribute('d', d);
        }
        attr(v, 'fill', p.fill, 'stroke-dashoffset', f1(1000 * (1 - clamp(c.rpm / c.dialMax, 0, 1))));
        // At the shift point the rim turns red and the label shows, both steady.
        attr(v, 'rim', p.rim, 'stroke', c.shift ? 'var(--red)' : 'var(--rim)');
        attr(v, 'shift', p.shift, 'visibility', c.shift ? 'visible' : 'hidden');
      },
    }),
    needle: part({
      kind: 'rpm', box: [118, 118, 160, 64],
      colors: { needle: ['light', '#ffffff'], hub: ['warn', '#e60012'] },
      svg: () => `<g data-p="n"><polygon points="150,145 274,150 150,155 132,150" fill="var(--needle)" stroke="#000" stroke-width="2"/></g>
        <circle cx="150" cy="150" r="13" fill="var(--hub)" stroke="#fff" stroke-width="3"/>`,
      update(p, c, v) { attr(v, 'n', p.n, 'transform', `rotate(${f1(angleOf(c, c.rpm))} 150 150)`); },
    }),
    speed: part({
      kind: 'speed', box: [50, 178, 200, 56], minText: 64,
      colors: { digits: ['accent', '#ffd200'], ink: ['line', '#0a0a0a'] },
      svg: () => `<text data-p="t" x="150" y="228" text-anchor="middle" fill="var(--digits)" font-size="64" letter-spacing="-1" ${BLACK} stroke="var(--ink)" stroke-width="7" paint-order="stroke" stroke-linejoin="round">0</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed)); },
    }),
    unit: part({
      kind: 'speed', box: [110, 238, 80, 18], minText: 14.5,
      colors: { text: ['text', '#ffffff'], ink: ['line', '#0a0a0a'] },
      svg: () => `<text data-p="t" x="150" y="251" text-anchor="middle" fill="var(--text)" font-size="14.5" letter-spacing="1.2" ${BLACK} stroke="var(--ink)" stroke-width="3" paint-order="stroke">km/h</text>`,
      update(p, c, v) { text(v, 't', p.t, c.mph ? 'mph' : 'km/h'); },
    }),
    gear: part({
      kind: 'gear', box: [228, 208, 94, 92], minText: 10.6,
      colors: { paper: ['base', '#f4f1ea'], ink: ['line', '#0a0a0a'], ring: ['light', '#ffffff'], shift: ['warn', '#e60012'] },
      svg: () => `<g transform="translate(275.8 252.6) skewX(-10) translate(-275.8 -252.6)">
        <rect x="244.8" y="221.6" width="71.6" height="71.6" fill="#000" fill-opacity="0.5"/>
        <rect x="236.3" y="213.1" width="79" height="79" fill="none" stroke="var(--ring)" stroke-width="2.4"/>
        <rect data-p="box" x="241.7" y="218.5" width="68.2" height="68.2" fill="var(--paper)" stroke="var(--ink)" stroke-width="3.4"/></g>
        <text data-p="k" x="249" y="232" fill="var(--ink)" font-size="10.6" ${KANJI}>段</text>
        <text data-p="t" x="277" y="272" text-anchor="middle" fill="var(--ink)" font-size="54" ${BLACK}>N</text>`,
      update(p, c, v) {
        text(v, 't', p.t, c.gearText);
        attr(v, 'box', p.box, 'fill', c.shift ? 'var(--shift)' : 'var(--paper)');
        attr(v, 't', p.t, 'fill', c.shift ? '#fff' : 'var(--ink)');
        attr(v, 'k', p.k, 'fill', c.shift ? '#fff' : 'var(--ink)');
      },
    }),
    boost: part({
      kind: 'boost', box: [14, 284, 210, 20], minText: 12,
      colors: { fill: ['accent', '#ffd200'], label: ['text', '#ffffff'], edge: ['light', '#ffffff'] },
      svg: () => `${label(24, 299.5, 'BOOST')}${bar('f', 80, 289.7, 133, 10.6)}`,
      update(p, c, v) { setBar(v, p, 'f', 133, c.boostRel); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [14, 306, 210, 20], minText: 12,
      colors: { fill: ['nitro', '#4fd8ff'], label: ['text', '#ffffff'], edge: ['light', '#ffffff'] },
      svg: () => `${label(24, 321.5, 'NITRO')}<g data-p="g">${bar('a', 80, 311.7, 64, 10.6)}${bar('b', 148, 311.7, 64, 10.6)}</g>`,
      update(p, c, v) {
        setBar(v, p, 'a', 64, c.nosRaw);
        setBar(v, p, 'b', 64, c.nosRaw - 1);
        // While nitrous burns the bottles glow, steadily.
        attr(v, 'g', p.g, 'style', c.nosOn ? 'filter: drop-shadow(0 0 4px var(--fill))' : '');
      },
      when: (c) => c.hasNos,
    }),
    lamps: part({
      kind: 'lamps', box: [106, -16, 88, 22],
      colors: { on: [null, '#36f06a'], beam: ['nitro', '#4fd8ff'], off: ['light', '#ffffff'] },
      svg: () => `<g stroke="#0a0a0a" stroke-width="1.5" paint-order="stroke">${LAMPS}</g>`,
      update(p, c, v) {
        const off = 'var(--off)';
        attr(v, 'l', p.l, 'fill', c.sigL ? 'var(--on)' : off);
        attr(v, 'r', p.r, 'fill', c.sigR ? 'var(--on)' : off);
        attr(v, 'l', p.l, 'fill-opacity', c.sigL ? '1' : '0.18');
        attr(v, 'r', p.r, 'fill-opacity', c.sigR ? '1' : '0.18');
        const beam = c.beam >= 2 ? 'var(--beam)' : c.beam >= 1 ? 'var(--on)' : off;
        const o = c.beam >= 1 ? '1' : '0.18';
        attr(v, 'b', p.b, 'stroke', beam);
        attr(v, 'b', p.b, 'stroke-opacity', o);
        attr(v, 'bd', p.bd, 'fill', beam);
        attr(v, 'bd', p.bd, 'fill-opacity', o);
      },
    }),
    // Drag only: ten lights up to the shift point, in their own frame above the dial.
    shiftlights: {
      kind: 'shift', k: 1, box: [0, 0, 260, 36], at: [1620, 634],
      colors: { green: [null, '#2bd15b'], mid: ['accent', '#ffd200'], red: ['warn', '#e60012'], box: ['dark', '#080808'], edge: ['light', '#ffffff'] },
      svg: () => {
        let s = '';
        for (let i = 0; i < 10; i++) s += `<circle data-p="c${i}" cx="${f1(22.4 + i * 24)}" cy="18" r="8.2" fill="#2a2a2a" stroke="#555" stroke-width="1.5"/>`;
        return `<g transform="translate(130 18) skewX(-10) translate(-130 -18)">
          <rect x="1.1" y="1.1" width="257.8" height="33.8" fill="var(--box)" fill-opacity="0.85" stroke="var(--edge)" stroke-width="2.2"/>${s}</g>`;
      },
      update(p, c, v) {
        const lit = c.shift ? 10 : Math.round(clamp((c.rpm - 0.75 * c.shiftAt) / (0.25 * c.shiftAt), 0, 1) * 10);
        for (let i = 0; i < 10; i++) {
          const col = c.shift ? 'var(--red)' : i < 5 ? 'var(--green)' : i < 8 ? 'var(--mid)' : 'var(--red)';
          attr(v, `c${i}`, p[`c${i}`], 'fill', i < lit ? col : '#2a2a2a');
          attr(v, `c${i}`, p[`c${i}`], 'stroke', i < lit ? '#fff' : '#555');
        }
      },
      when: (c) => c.raceKind === 'drag',
    },
  };

  const palette = { base: '#f4f1ea', dark: '#080808', line: '#0a0a0a', light: '#ffffff', text: '#ffffff', accent: '#ffd200', warn: '#e60012', glow: '#e60012', nitro: '#4fd8ff' };

  R.addSet({
    id: 'initiald',
    name: 'Initial D',
    order: 3,
    defs: DEFS,
    palette,
    themes: { original: { palette: {} } },
    palettes: {
      original: {},
      white: { accent: '#ffffff', nitro: '#ffd200' },
      red: { accent: '#ff3b3b', warn: '#ffd200', glow: '#ffd200' },
      blue: { accent: '#4fd8ff', nitro: '#ffd200' },
    },
    layout: [
      { folder: 'folder.readout', children: ['gear', 'unit', 'speed', 'lamps'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost'] },
      { folder: 'folder.dial', children: ['needle', 'dial'] },
      { folder: 'folder.extras', children: ['shiftlights'] },
    ],
    parts,
  });
})();
