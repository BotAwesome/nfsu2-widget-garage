// Widget Garage runtime, core: draws a design (a tree of folders and parts) and feeds it the game's telemetry.
// The editor and every downloaded widget run this same code, so the editor shows what the game shows.
// Classic script on purpose (no import/export): the widget download puts its text into the widget as it is.
// Tachos ("sets") live in sets/*.js and register themselves with addSet().
(function () {
  'use strict';

  // Positions are pixels of a 1920x1080 picture; other sizes scale with the picture's height.
  const REF_W = 1920;
  const REF_H = 1080;
  const NS = 'http://www.w3.org/2000/svg';
  // Colour roles of a palette: every part colour that follows the palette names one of these.
  const ROLES = ['base', 'dark', 'line', 'light', 'text', 'accent', 'warn', 'glow', 'nitro'];
  // A palette for a project that starts without a tacho.
  const BLANK_PALETTE = { base: '#9aa0a8', dark: '#08090a', line: '#111316', light: '#ffffff', text: '#eeeeee', accent: '#ff7a1a', warn: '#e0261a', glow: '#ff3b26', nitro: '#3cb4ff' };
  // Kinds that can be swapped between tachos (every part of a kind goes and comes together).
  const KINDS = ['speed', 'gear', 'rpm', 'nitrous', 'boost', 'delta', 'shift', 'lamps', 'clock', 'customtext', 'mwinfo'];
  const SHOW = ['always', 'race', 'roam', 'drag'];
  const ANCHORS = ['auto', 'l', 'c', 'r'];
  const COLOR = /^#[0-9a-f]{6}$/i;
  // Fonts: an id of design.fonts (a font file carried as a data URL) or `s:<name>`, a font installed on the PC.
  const FONT_ID = /^[a-z][a-z0-9-]{0,39}$/;
  const FONT_SYS = /^s:[\p{L}\p{N} ._-]{1,60}$/u;
  const FONT_DATA = /^data:[a-z]+\/[a-z0-9.+-]{1,40};base64,[A-Za-z0-9+/]+=*$/;
  const FONT_MAX = 3e6;

  const SETS = {};
  const PARTS = {};

  // ---------- Drawing helpers for the sets ----------
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const pt = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  const arc = (cx, cy, r, a0, a1) => {
    const [x0, y0] = pt(cx, cy, r, a0);
    // Near half a circle the two possible arcs swap and rounding makes the line jump: long arcs go in pieces of
    // at most 120 degrees, so each piece is unambiguous.
    const n = Math.max(1, Math.ceil((a1 - a0) / 120));
    let d = `M${f1(x0)} ${f1(y0)}`;
    for (let i = 1; i <= n; i++) {
      const [x, y] = pt(cx, cy, r, a0 + ((a1 - a0) * i) / n);
      d += `A${r} ${r} 0 0 1 ${f1(x)} ${f1(y)}`;
    }
    return d;
  };
  // The end of a speed scale: the first of the given ends the car's top speed fits on (with a little room to spare).
  // Drag shift rating as the game colours its rev counter, by revs against the red line: under `good` (90 %) too
  // early (''), up to `perfect` (97 %) 'good' (blue), up to `over` (103 %) 'perfect' (green), above 'over' (over rev,
  // red). The limits are settings of the design (shiftGood, shiftPerfect, shiftOver). `fill` is how far a light
  // filling up towards the good window is (0..1, from 64 % of the good limit).
  const ZONES = [90, 97, 103];
  const zonesOf = (s = {}) => {
    const g = clamp(+s.shiftGood || ZONES[0], 70, 99), p = clamp(+s.shiftPerfect || ZONES[1], g + 1, 100), o = clamp(+s.shiftOver || ZONES[2], 100, 120);
    return [g / 100, p / 100, Math.max(o, p + 1) / 100];
  };
  const shiftZone = (c) => {
    const [g, p, o] = c.zones || ZONES.map((z) => z / 100);
    const r = c.gear > 0 ? c.rpm / Math.max(1, c.redline) : 0;
    return { zone: r > o ? 'over' : r >= p ? 'perfect' : r >= g ? 'good' : '', fill: clamp((r - g * 0.64) / (g * 0.36), 0, 1) };
  };
  // Drag shift bar: one long bar that fills smoothly with the revs (no lamps, so the moment can be judged exactly).
  // It shows only the range around the shift point (from 70 % of the good limit to 5 % past over rev), with the
  // good, perfect and over-rev windows always faintly coloured; the fill and the marker take the rating colour
  // inside a window and the whole bar glows in it (steady). Drawn along u (0..len) and across w (0..th):
  // o = { v: vertical (grows upwards, x/y = bottom left) or horizontal (x/y = top left), x, y, len, th, rx, skew,
  //       track, trackOp, frame, frameW, tick, fill (colours as 'var(--key)'), marker (svg drawn at the tip, along u) }.
  const dragBar = (o) => {
    const rx = o.rx ?? o.th / 2;
    const place = o.v ? `translate(${o.x} ${o.y}) rotate(-90)` : `translate(${o.x} ${o.y})`;
    const svg = () => `<g data-p="bar" transform="${place}${o.skew ? ` skewX(${o.skew})` : ''}">
      <rect width="${o.len}" height="${o.th}" rx="${rx}" fill="${o.track}" fill-opacity="${o.trackOp ?? 0.4}"/>
      ${['good', 'perfect', 'over'].map((z) => `<rect data-p="z${z}" y="0" height="${o.th}" width="0" fill="var(--${z})" fill-opacity=".32"/>`).join('')}
      <rect data-p="fill" width="0" height="${o.th}" rx="${Math.min(rx, o.th / 2)}" fill="${o.fill}"/>
      ${['good', 'perfect', 'over'].map((z) => `<path data-p="t${z}" d="M0 -6V${o.th + 6}" stroke="${o.tick || o.frame || o.fill}" stroke-width="2.5"/>`).join('')}
      ${o.frame ? `<rect width="${o.len}" height="${o.th}" rx="${rx}" fill="none" stroke="${o.frame}" stroke-width="${o.frameW ?? 3}"/>` : ''}
      <g data-p="mark">${o.marker || ''}</g></g>`;
    const update = (p, c, v) => {
      const [g, pf, ov] = c.zones || ZONES.map((z) => z / 100);
      const lo = g * 0.7, hi = ov + 0.05, at = (r) => clamp((r - lo) / (hi - lo), 0, 1) * o.len;
      const key = `${g}|${pf}|${ov}`;
      if (v.cache.barKey !== key) {
        v.cache.barKey = key;
        for (const [z, a, b] of [['good', g, pf], ['perfect', pf, ov], ['over', ov, hi]]) {
          attr(v, `zx${z}`, p[`z${z}`], 'x', f1(at(a))); attr(v, `zw${z}`, p[`z${z}`], 'width', f1(at(b) - at(a)));
          attr(v, `tx${z}`, p[`t${z}`], 'transform', `translate(${f1(at(a))} 0)`);
        }
      }
      const { zone } = shiftZone(c), x = at(c.rpm / Math.max(1, c.redline));
      const col = zone ? `var(--${zone})` : o.fill;
      attr(v, 'fw', p.fill, 'width', f1(x)); attr(v, 'fc', p.fill, 'fill', col);
      attr(v, 'mt', p.mark, 'transform', `translate(${f1(x)} 0)`); attr(v, 'mc', p.mark, 'color', col);
      attr(v, 'bs', p.bar, 'style', zone ? `filter: drop-shadow(0 0 8px var(--${zone}))` : '');
      return zone;
    };
    return { svg, update };
  };
  // Where the two drag bars sit on the 1920 x 1080 picture: across the top, and up the left edge.
  const DRAG_TOP = { x: 360, y: 186, len: 1200 }, DRAG_LEFT = { x: 34, y: 880, len: 680 };

  // ---------- Heads-up displays imported from the owner's named SVGs (tools/hud-import.mjs writes the specs) ----------
  // A spec: { id, name, order, h (viewBox height; width 1200), colors { key: default }, parts { id: { svg, box, slots,
  // ticks, unit } }, drag { svg parts, anchors, yc, ref, box } }. Colour keys are the SVG's class names.
  const HUD_ROLE = { text: 'text', dim: 'base', line: 'line', accent: 'accent', glow: 'glow', nitro: 'nitro', warn: 'warn' };
  const HUD_PRESETS = {
    ice: { base: '#4f6a7d', line: '#d8f6ff', text: '#e8fbff', light: '#e8fbff', accent: '#7fe3ff', warn: '#ff5f7a', glow: '#7fe3ff', nitro: '#b8f1ff' },
    midnight: { base: '#4a4f7a', line: '#dcdcff', text: '#eeeeff', light: '#eeeeff', accent: '#8f7bff', warn: '#ff4f9a', glow: '#8f7bff', nitro: '#ff7ad9' },
    sunset: { base: '#7a5a4f', line: '#ffe3c4', text: '#fff1dc', light: '#fff1dc', accent: '#ffc23d', warn: '#ff3b3b', glow: '#ff7a1a', nitro: '#ffd23f' },
    toxic: { base: '#4f6a52', line: '#eaffea', text: '#eaffea', light: '#eaffea', accent: '#7dff6a', warn: '#ff3dbb', glow: '#7dff6a', nitro: '#f4ff5e' },
    gold: { base: '#6a5a3c', line: '#ffe7b0', text: '#ffe7b0', light: '#ffe7b0', accent: '#d4a017', warn: '#ff4a2a', glow: '#ffc23d', nitro: '#ff9354' },
    mono: { base: '#5a5a5a', line: '#ffffff', text: '#ffffff', light: '#ffffff', accent: '#ffffff', warn: '#ff2a2a', glow: '#ffffff', nitro: '#bdbdbd' },
    candy: { base: '#7a3aa0', line: '#00f0ff', text: '#fff200', light: '#fff200', accent: '#39ff14', warn: '#ff2bd6', glow: '#ff5fd2', nitro: '#39ff14' },
  };
  function hudBuild(S) {
    const K = 0.6, O = [960 - 600 * K, 1080 - 20 - S.h * K];
    const cols = (keys) => Object.fromEntries(keys.map((k) => [k, [HUD_ROLE[k] || null, S.colors[k] || '#888888']]));
    const glyph = (v, el, key, sl, ch, col) => {
      attr(v, `${key}d`, el, 'd', GLYPH[ch] || '');
      attr(v, `${key}t`, el, 'transform', `matrix(${sl[0]} 0 0 ${sl[1]} ${sl[2]} ${sl[3]})`);
      attr(v, `${key}w`, el, 'stroke-width', f1((sl[4] / sl[0]) * 10) / 10 + '');
      if (col) attr(v, `${key}c`, el, 'stroke', col);
    };
    // writes digits into the slots that held digits in the drawing; zeros in front dim
    const digits = (p, v, pid, slots, value) => {
      const idx = slots.map((sl, i) => (/\d/.test(sl[6]) ? i : -1)).filter((i) => i >= 0), n = idx.length;
      const str = String(Math.round(clamp(value, 0, 10 ** n - 1))).padStart(n, '0');
      const lead = str.match(/^0*(?=.)/)[0].length;
      idx.forEach((si, j) => glyph(v, p[`${pid}${si}`], `${pid}${si}`, slots[si], str[j], j < lead ? 'var(--dim)' : `var(--${slots[si][5]})`));
    };
    const ladder = (p, v, pid, ticks, level, redFrom) => {
      const n = ticks.length, lit = Math.round(clamp(level, 0, 1) * n);
      const litCls = ticks.find((t) => t !== 'dim' && t !== 'warn') || 'text';
      for (let i = 0; i < n; i++) {
        const red = ticks[i] === 'warn' || i >= redFrom;
        const cls = red ? 'warn' : ticks[i] === 'dim' ? litCls : ticks[i];
        attr(v, `${pid}c${i}`, p[`${pid}${i}`], 'stroke', i < lit ? `var(--${cls})` : red ? 'var(--warn)' : 'var(--dim)');
        attr(v, `${pid}o${i}`, p[`${pid}${i}`], 'stroke-opacity', i < lit || !red ? '1' : '.35');
      }
    };
    const parts = {};
    for (const [pid, P] of Object.entries(S.parts)) {
      const keys = [...new Set([...P.keys, ...(P.slots || P.ticks ? ['dim'] : []), ...(P.ticks ? ['warn'] : [])])];
      const part = { kind: P.kind, k: K, at: [+(O[0] + P.box[0] * K).toFixed(1), +(O[1] + P.box[1] * K).toFixed(1)], box: P.box, minText: 10,
        colors: cols(keys), svg: () => `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${P.svg}</g>` };
      const sl = P.slots;
      if (pid === 'speed') part.update = (p, c, v) => digits(p, v, 'speed', sl, c.speed);
      if (pid === 'tach') part.update = (p, c, v) => digits(p, v, 'tach', sl, Math.round(c.rpm / 10) * 10);
      if (pid === 'nitrous') { part.when = (c) => c.hasNos; if (sl) part.update = (p, c, v) => digits(p, v, 'nitrous', sl, c.nos * 100); }
      if (pid === 'nosbar') { part.when = (c) => c.hasNos; part.update = (p, c, v) => ladder(p, v, 'nosbar', P.ticks, c.nos, Infinity); }
      if (pid === 'rpmbar') part.update = (p, c, v) => {
        const max = Math.max(1000, c.dialMax);
        ladder(p, v, 'rpmbar', P.ticks, c.rpm / max, Math.floor((c.redline / max) * P.ticks.length));
      };
      if (pid === 'gear') part.update = (p, c, v) => {
        const g = c.gear < 0 ? 'R' : c.gear === 0 ? 'N' : String(Math.min(9, c.gear));
        glyph(v, p.gear0, 'gear0', sl[0], g);
      };
      if (pid === 'unit' && P.unit) part.update = (p, c, v) => {
        // KM/H as drawn, or MPH centred on the same place
        const u = P.unit, mph = c.unitText === 'MPH', str = mph ? 'MPH' : u.map((q) => q[6]).join('');
        const step = u.length > 1 ? (u[u.length - 1][2] - u[0][2]) / (u.length - 1) : 0, x0 = u[0][2] + ((u.length - str.length) * step) / 2;
        u.forEach((q, i) => {
          const ch = str[i] || '';
          glyph(v, p[`u${i}`], `u${i}`, mph ? [q[0], q[1], x0 + i * step, q[3], q[4]] : q, ch);
        });
      };
      if (pid === 'lamps') part.update = (p, c, v) => { attr(v, 'l', p.l, 'opacity', c.sigL ? '1' : '.22'); attr(v, 'r', p.r, 'opacity', c.sigR ? '1' : '.22'); };
      if (pid === 'shiftup') part.update = (p, c, v) => attr(v, 'o', p.a, 'opacity', c.shift ? '1' : '.22');
      parts[pid] = part;
    }
    // best lap: as drawn in the SVG (5 characters, e.g. -0.42), else above the display in the same characters
    if (S.parts.delta?.slots) {
      const P = S.parts.delta, sl = P.slots;
      // Optical anchors of the label or the time column for inline designs.
      const [cx, dy] = ({
        hudclean: [600, 4], hudapexv2: [601, 2], hudwing: [601, 0],
        hudorbit: [601, 2], hudprism: [601, 1], hudhalo: [316, 0],
        hudpulse: [552, 0], hudvector: [1000, 0],
        huddragv2: [306, 0], hudribbon: [212, 0],
      })[S.id] || [P.box[0] + P.box[2] / 2, 0];
      parts.delta.when = (c) => c.delta != null;
      parts.delta.update = (p, c, v) => {
        if (c.delta == null) return;
        const d = clamp(c.delta, -9.99, 9.99), str = (d < 0 ? '-' : '+') + Math.abs(d).toFixed(2);
        if (v.cache.deltaString === str) return;
        v.cache.deltaString = str;
        // Use the digit scale even for the decimal point. The imported dot
        // can be a tiny placeholder. Centre by ink bounds, without DOM reads.
        const [sx, sy, , y, weight] = sl[1];
        const widths = [...str].map(ch => ch === '.' ? 0 : ch === '1' ? 35 : /[+-]/.test(ch) ? 56 : 90);
        const gap = 25;
        let x = cx - (widths.reduce((a, b) => a + b, 0) + gap * (str.length - 1)) * sx / 2;
        [...str].forEach((ch, i) => {
          const left = ch === '1' ? 21 : (100 - widths[i]) / 2;
          const slot = [sx, sy, x - left * sx, y + dy, weight];
          glyph(v, p['delta' + i], 'delta' + i, slot, ch, d <= 0 ? 'var(--accent)' : 'var(--warn)');
          x += (widths[i] + gap) * sx;
        });
      };
      if (!P.keys.includes('warn')) parts.delta.colors = cols([...P.keys, 'warn']);
    }
    const top = Math.min(...Object.values(S.parts).map((P) => P.box[1]));
    if (!S.parts.delta?.slots) parts.delta = { kind: 'delta', k: K, at: [+(O[0] + 420 * K).toFixed(1), +(O[1] + (top - 120) * K).toFixed(1)], box: [420, top - 120, 360, 110], minText: 10,
      colors: cols(['dim', 'accent', 'warn']),
      svg: () => hudText('BEST LAP', { cx: 600, y: top - 96, s: 0.24, sy: 1.2, step: 30, sw: 11, col: 'var(--dim)' }) + hudSlots('d', 6, { y: top - 45, sy: 1.2, sw: 11 }),
      when: (c) => c.delta != null,
      update(p, c, v) {
        if (c.delta == null) return;
        const d = clamp(c.delta, -99.99, 99.99);
        hudSet(p, v, 'd', 6, (d < 0 ? '-' : '+') + Math.abs(d).toFixed(2), { cx: 600, step: 62, s: 0.5 }, d <= 0 ? 'var(--accent)' : 'var(--warn)');
      } };
    // drag bars: the drawing across the top, and squeezed up the left edge
    if (S.drag) {
      const D = S.drag, A = D.anchors;
      const yc = (x) => { const i = clamp(Math.floor((x - D.yc[0]) / D.yc[1]), 0, D.yc.length - 4); const t = clamp((x - D.yc[0]) / D.yc[1] - i, 0, 1); return D.yc[2 + i] * (1 - t) + D.yc[3 + i] * t; };
      const mk = (pos, up) => {
        const k = pos.len / 1200, y0 = up ? 0 : 206 - yc(600);
        const place = up ? `translate(${pos.x - D.box[1]} ${pos.y}) rotate(-90)` : `translate(${pos.x} ${y0})`;
        const box = up ? [pos.x, pos.y - (D.box[0] + D.box[2]) * k, D.box[3], D.box[2] * k] : [pos.x + D.box[0], y0 + D.box[1], D.box[2], D.box[3]];
        return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: cols(D.keys),
          svg: () => { const u = `${S.id}-${up ? 'v' : 'h'}-${Math.random().toString(36).slice(2, 8)}`;
            return `<g transform="${place}" fill="none" stroke-linecap="round" stroke-linejoin="round"><g transform="scale(${k} 1)">${D.frame}<g data-p="sc">
              <g data-p="trk" fill="var(--track)">${D.track}</g>
              <clipPath id="${u}"><rect data-p="fc" x="${A[0] - 10}" y="-100" width="0" height="300"/></clipPath>
              <g clip-path="url(#${u})" fill="var(--${D.fillKey})">${D.track}</g>${D.windows}</g></g>
              <g data-p="mark">${D.mark}</g></g>`; },
          update(p, c, v) {
            const [g, pf, ov] = c.zones || ZONES.map((z) => z / 100), lo = g * 0.7, hi = ov + (ov - pf);
            const Rr = [lo, g, pf, ov, hi], r = clamp(c.rpm / Math.max(1, c.redline), lo, hi);
            let i = 0; while (i < 3 && r > Rr[i + 1]) i++;
            const x = A[i] + ((A[i + 1] - A[i]) * (r - Rr[i])) / Math.max(1e-6, Rr[i + 1] - Rr[i]);
            const { zone } = shiftZone(c);
            attr(v, 'tk', p.trk, 'fill', zone ? `var(--${zone})` : 'var(--track)');
            attr(v, 'fw', p.fc, 'width', zone ? '0' : f1(Math.max(0, Math.min(x, A[1]) - A[0] + 10)));
            attr(v, 'mk', p.mark, 'transform', `translate(${f1(x * k)} ${f1(yc(x) - D.ref)})`);
            attr(v, 'gl', p.sc, 'style', zone ? `filter: drop-shadow(0 0 8px var(--${zone}))` : '');
          } };
      };
      parts.shift = mk(DRAG_TOP, false);
      parts.shiftleft = mk(DRAG_LEFT, true);
    }
    const palette = { base: S.colors.dim || '#708999', dark: '#000000', line: S.colors.line || '#a2c6df', light: S.colors.text || '#f9fcff', text: S.colors.text || '#f9fcff',
      accent: S.colors.accent || '#51f4c7', warn: S.colors.warn || '#ff597d', glow: S.colors.glow || '#24e7f3', nitro: S.colors.nitro || '#ffb421' };
    const has = (k) => Object.values(S.parts).some((P) => P.keys.includes(k));
    addSet({
      id: S.id, name: S.name, order: S.order, palette, palettes: { original: {}, ...HUD_PRESETS }, themes: { original: { palette: {} } },
      layout: [
        { folder: 'folder.extras', children: ['delta'] },
        { folder: 'folder.readout', children: ['speed', 'unit', 'gear', 'lamps', 'shiftup', 'frame'].filter((k) => parts[k]) },
        { folder: 'folder.gauges', children: ['tach', 'rpmbar', 'nitrous', 'nosbar'].filter((k) => parts[k]) },
      ].filter((f) => f.children.length),
      parts,
    });
    return has;
  }

  // ---------- Kit for the heads-up displays drawn from the owner's SVGs (HUD-SVG: Fahrt, Dragrennen, Zeichensatz) ----------
  // Glyphs: the owner's character set, each in a 100 x 80 box, drawn as a round stroke; x is the glyph's centre.
  const GLYPH = {
    0: 'M25 5H75Q95 5 95 25V55Q95 75 75 75H25Q5 75 5 55V25Q5 5 25 5Z', 1: 'M21 27L51 5H56V75',
    2: 'M5 22Q5 5 25 5H75Q95 5 95 22Q95 40 75 40H25Q5 40 5 60V75H95', 3: 'M6 16Q9 5 26 5H74Q94 5 94 22Q94 40 74 40H34M74 40Q95 40 95 58Q95 75 74 75H26Q9 75 5 63',
    4: 'M94 57H5V54L72 5H77V75', 5: 'M93 5H7V38Q14 32 27 32H74Q95 32 95 51V56Q95 75 74 75H26Q7 75 6 62',
    6: 'M91 15Q87 5 70 5H29Q5 5 5 28V55Q5 75 26 75H75Q95 75 95 55Q95 36 75 36H26Q5 36 5 55', 7: 'M5 5H95L39 75',
    8: 'M25 40Q7 40 7 22Q7 5 25 5H75Q93 5 93 22Q93 40 75 40ZM25 40Q5 40 5 57Q5 75 25 75H75Q95 75 95 57Q95 40 75 40',
    9: 'M9 65Q13 75 30 75H71Q95 75 95 52V25Q95 5 74 5H25Q5 5 5 25Q5 44 25 44H74Q95 44 95 25',
    A: 'M4 75L44 5H56L96 75M22 48H78', B: 'M5 5H74Q93 5 93 22Q93 40 74 40H5M74 40Q95 40 95 58Q95 75 74 75H5V5',
    C: 'M95 24Q95 5 75 5H25Q5 5 5 25V55Q5 75 25 75H75Q95 75 95 56', D: 'M5 5H64Q95 5 95 36V44Q95 75 64 75H5Z',
    E: 'M94 5H5V75H94M5 40H82', F: 'M95 5H5V75M5 40H78', G: 'M94 21Q94 5 75 5H25Q5 5 5 25V55Q5 75 25 75H75Q95 75 95 55V43H55',
    H: 'M5 5V75M95 5V75M5 40H95', I: 'M50 5V75', J: 'M75 5V55Q75 75 55 75H25Q5 75 5 55', K: 'M5 5V75M92 5L31 40H5M31 40L93 75',
    L: 'M5 5V75H95', M: 'M5 75V5L50 71L95 5V75', N: 'M5 75V5L95 75V5', O: 'M25 5H75Q95 5 95 25V55Q95 75 75 75H25Q5 75 5 55V25Q5 5 25 5Z',
    P: 'M5 75V5H75Q95 5 95 25Q95 45 75 45H5', Q: 'M25 5H75Q95 5 95 25V55Q95 75 75 75H25Q5 75 5 55V25Q5 5 25 5ZM69 53L96 78',
    R: 'M5 75V5H75Q95 5 95 25Q95 45 75 45H5M57 45L95 75', S: 'M95 6H23Q5 6 5 23Q5 40 23 40H77Q95 40 95 57Q95 74 77 74H5',
    T: 'M5 5H95M50 5V75', U: 'M5 5V54Q5 75 26 75H74Q95 75 95 54V5', V: 'M5 5L45 75H55L95 5', W: 'M3 5L25 75L50 16L75 75L97 5',
    X: 'M5 5L95 75M5 75L95 5', Y: 'M5 5L50 44L95 5M50 44V75', Z: 'M5 5H95L5 75H95',
    '/': 'M27 81L73 -1', '.': 'M50 72V75', '-': 'M22 40H78', '+': 'M22 40H78M50 12V68', '%': 'M19 75L81 5M36 19a14 14 0 1 1-28 0a14 14 0 1 1 28 0M92 61a14 14 0 1 1-28 0a14 14 0 1 1 28 0',
    '!': 'M50 5V48M50 72v3', '↑': 'M50 75V5M16 39L50 5L84 39',
  };
  const GLYPH_X = { 1: 39 };
  const gAdv = (ch) => (ch === '.' ? 0.45 : ch === ' ' ? 0.55 : ch === '1' || ch === 'I' ? 0.8 : 1);
  // centres of a row of glyphs: start at x (or centred on cx, or ending at rx), advance `step` per glyph
  const gCentres = (str, o) => {
    const w = [...str].reduce((a, ch) => a + gAdv(ch) * o.step, 0);
    let x = o.cx != null ? o.cx - w / 2 : o.rx != null ? o.rx - w : o.x;
    return [...str].map((ch) => { const c = x + (gAdv(ch) * o.step) / 2; x += gAdv(ch) * o.step; return c; });
  };
  const gAt = (ch, cx, s) => `translate(${f1(cx - (GLYPH_X[ch] ?? 50) * s)} ${f1(-40 * s)}) scale(${s})`;
  // static text: o = { x | cx | rx, y, s, sy (vertical stretch), step, sw (stroke), col }
  const hudText = (str, o) => {
    const xs = gCentres(str, o);
    return `<g transform="translate(0 ${o.y}) scale(1 ${o.sy || 1})" fill="none" stroke="${o.col}" stroke-width="${o.sw || 11}" stroke-linecap="round" stroke-linejoin="round">${
      [...str].map((ch, i) => `<path transform="${gAt(ch, xs[i], o.s)}" d="${GLYPH[ch] || ''}"/>`).join('')}</g>`;
  };
  // a row of n changing glyphs; data-p `${key}${i}`
  const hudSlots = (key, n, o) => `<g transform="translate(0 ${o.y}) scale(1 ${o.sy || 1})" fill="none" stroke-width="${o.sw || 11}" stroke-linecap="round" stroke-linejoin="round">${
    Array.from({ length: n }, (_, i) => `<path data-p="${key}${i}"/>`).join('')}</g>`;
  // writes str into the slots; col(i, ch, lead) gives each glyph's colour; lead = zeros in front
  const hudSet = (p, v, key, n, str, o, col) => {
    str = String(str).slice(0, n);
    const lead = str.length > 1 ? str.match(/^0*(?=.)/)[0].length : 0;
    const xs = o.fixed ? Array.from({ length: n }, (_, i) => o.x + (i + 0.5) * o.step) : gCentres(str, o);
    for (let i = 0; i < n; i++) {
      const ch = str[i] ?? '', el = p[`${key}${i}`];
      attr(v, `${key}d${i}`, el, 'd', GLYPH[ch] || '');
      if (ch) attr(v, `${key}t${i}`, el, 'transform', gAt(ch, xs[i], o.s));
      attr(v, `${key}c${i}`, el, 'stroke', typeof col === 'function' ? col(i, ch, i < lead) : col);
    }
  };
  // Lines of strokes (rpm and nitrous ladders): segs = [[x1, y1, x2, y2], …]; lights the first `lit`.
  const hudTicks = (key, segs, sw) => segs.map((q, i) => `<path data-p="${key}${i}" d="M${f1(q[0])} ${f1(q[1])}L${f1(q[2])} ${f1(q[3])}" stroke-width="${sw}" stroke-linecap="round"/>`).join('');
  const hudLight = (p, v, key, n, col) => { for (let i = 0; i < n; i++) attr(v, `${key}${i}`, p[`${key}${i}`], 'stroke', col(i)); };

  // The three rating colours: own colours of each shift light, no preset changes them.
  const ZONE_COLORS = { good: [null, '#2f8bff'], perfect: [null, '#22e05a'], over: [null, '#ff2b2b'] };
  const dialSpeed = (c, mphEnds, kmhEnds) => { const l = c.mph ? mphEnds : kmhEnds; return l.find((m) => m >= c.topSpeed * 1.04) ?? l[l.length - 1]; };
  const TRI = 'M0 -9 L10 7.5 L-10 7.5 Z';
  const at = (cx, cy, r, a) => { const [x, y] = pt(cx, cy, r, a); return `translate(${f1(x)} ${f1(y)}) rotate(${f1(a - 90)})`; };

  // Seven segment digits: `count` cells, segments a..g as polygons named <prefix><cell><segment>.
  const SEG_ON = {
    0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg',
    '-': 'g', ' ': '', N: 'ceg', R: 'eg', P: 'abefg', E: 'adefg', L: 'def', H: 'bcefg',
  };
  function seg7(prefix, count, x, y, w, h, gap, skew = 0.12) {
    const t = w * 0.2, t2 = t / 2, g = t * 0.12;
    let out = '';
    for (let i = 0; i < count; i++) {
      const x0 = x + i * (w + gap), x1 = x0 + w, y0 = y, y1 = y + h, ym = y + h / 2;
      const sk = (px, py) => `${f1(px + (y1 - py) * skew)},${f1(py)}`;
      const H = (xa, xb, yy) => [sk(xa, yy), sk(xa + t2, yy - t2), sk(xb - t2, yy - t2), sk(xb, yy), sk(xb - t2, yy + t2), sk(xa + t2, yy + t2)].join(' ');
      const V = (xx, ya, yb) => [sk(xx, ya), sk(xx + t2, ya + t2), sk(xx + t2, yb - t2), sk(xx, yb), sk(xx - t2, yb - t2), sk(xx - t2, ya + t2)].join(' ');
      const segs = {
        a: H(x0 + t2 + g, x1 - t2 - g, y0 + t2), g: H(x0 + t2 + g, x1 - t2 - g, ym), d: H(x0 + t2 + g, x1 - t2 - g, y1 - t2),
        f: V(x0 + t2, y0 + t2 + g, ym - g), b: V(x1 - t2, y0 + t2 + g, ym - g), e: V(x0 + t2, ym + g, y1 - t2 - g), c: V(x1 - t2, ym + g, y1 - t2 - g),
      };
      for (const [s, p] of Object.entries(segs)) out += `<polygon data-p="${prefix}${i}${s}" points="${p}" opacity="0.1"/>`;
    }
    return out;
  }
  /** Lights the cells for `text` (right aligned). Unknown characters stay dark. */
  function setSeg7(v, prefix, count, text) {
    const s = String(text).slice(-count).padStart(count, ' ');
    for (let i = 0; i < count; i++) {
      const ch = s[i].toUpperCase();
      const key = `${prefix}${i}`;
      if (v.cache[key] === ch) continue;
      v.cache[key] = ch;
      const on = SEG_ON[ch] ?? '';
      for (const seg of 'abcdefg') v.parts[`${key}${seg}`]?.setAttribute('opacity', on.includes(seg) ? '1' : '0.1');
    }
  }
  /** Sets an attribute only when it changes (the car message comes 60 times a second). */
  function attr(v, key, el, name, value) {
    const k = `${key}:${name}`;
    if (!el || v.cache[k] === value) return;
    v.cache[k] = value;
    el.setAttribute(name, value);
  }
  function text(v, key, el, value) {
    if (!el || v.cache[key] === value) return;
    v.cache[key] = value;
    el.textContent = value;
  }

  // ---------- Sets and parts ----------
  /**
   * A set (a tacho) brings: id, name, defs (gradients etc.), palette (role -> colour), palettes (presets for the simple
   * mode), themes (id -> { palette, costume: [part keys] }), layout (the layer tree of a new design) and parts.
   * A part: kind, box [x, y, w, h] in its own units, k (reference pixels per unit), at [x, y] (where the box sits on
   * the 1920x1080 picture), colors (key -> [role or null, default]), svg(), update(parts, ctx, node), when(ctx).
   */
  function mwExtras(set) {
    // Separate optional MW widgets inherit each design's palette and remain movable.
    for (const [key,label,value,active] of [
      ['speedbreaker','SPEEDBREAKER',c=>Math.round((c.c.mw?.breaker?.charge||0)*100)+'%',c=>!!c.c.mw?.breaker],
      ['pursuit','PURSUIT',c=>'BUST '+Math.round((c.c.mw?.pursuit?.bustProgress||0)*100)+'%  EVADE '+Math.round((c.c.mw?.pursuit?.evadeProgress||0)*100)+'%',c=>!!c.c.police?.on],
      ['tollbooth','TOLLBOOTH',c=>Math.max(0,c.c.mw?.tollbooth?.remaining||0).toFixed(1)+' S',c=>c.raceKind==='tollbooth'],
      ['speedtrap','SPEEDTRAP',c=>Math.round((c.c.mw?.speedtrap?.totalSpeed||0)*(c.mph?2.236936:3.6))+' '+c.unitText,c=>c.raceKind==='speedtrap']
    ]) {
      if(set.parts[key])continue;
      set.parts[key]={kind:'mwinfo',k:1,at:[32,300+Object.keys(set.parts).filter(k=>['speedbreaker','pursuit','tollbooth','speedtrap'].includes(k)).length*76],box:[0,0,320,68],minText:12,
        colors:{back:['dark',set.palette.dark],text:['text',set.palette.text],accent:['accent',set.palette.accent]},
        svg:()=>'<rect x="1" y="1" width="318" height="66" rx="8" fill="var(--back)" stroke="var(--accent)" stroke-width="2"/><text x="12" y="21" font-family="Arial" font-size="12" fill="var(--accent)">'+label+'</text><text data-p="value" x="12" y="50" font-family="monospace" font-size="16" fill="var(--text)"></text>',
        when:c=>c.game==='mw'&&(c.preview||active(c)),update(p,c,v){text(v,key,p.value,value(c));}};
    }
  }
  function addSet(set) {
    mwExtras(set);
    SETS[set.id] = set;
    for (const [key, p] of Object.entries(set.parts)) PARTS[`${set.id}/${key}`] = { k: 1, anchor: 'auto', ...p, set: set.id, key, id: `${set.id}/${key}` };
  }
  const partsOf = (setId) => Object.values(PARTS).filter((p) => p.set === setId);

  // ---------- Designs ----------
  let uid = 0;
  const newId = () => `n${Date.now().toString(36)}${(uid++).toString(36)}`;

  /** A new element of a part. `palette`: store the colours explicitly (a part from another tacho keeps its look). */
  function element(partId, palette) {
    const p = PARTS[partId];
    const colors = {};
    for (const [key, [role]] of Object.entries(p.colors)) colors[key] = palette && role ? palette[role] ?? null : null;
    return { id: newId(), type: 'el', part: partId, x: p.at[0], y: p.at[1], s: 100, o: 100, visible: true, locked: false, show: p.show || 'always', anchor: p.anchor, colors };
  }
  function folder(key, children, extra) {
    return { id: newId(), type: 'folder', key, open: true, visible: true, locked: false, children, ...extra };
  }
  const costumeFolder = (setId, keys) => folder('folder.costume', keys.map((k) => element(`${setId}/${k}`)), { costume: true });
  /** A new design from a tacho and one of its themes; without a tacho (setId '') an empty project. */
  function newDesign(setId, themeId) {
    const set = SETS[setId];
    if (!set) {
      return { app: 'widget-garage', version: 2, name: '', base: '', theme: '', palette: { ...BLANK_PALETTE },
        settings: { units: 'auto', shiftPct: 96, nosPct: true, hotkey: 'K' }, tree: [] };
    }
    const theme = set.themes?.[themeId] ? themeId : Object.keys(set.themes || {})[0] || '';
    const th = set.themes?.[theme] || {};
    const build = (spec) => {
      if (typeof spec === 'string') return element(`${setId}/${spec}`);
      // An empty costume folder would only clutter the layers: it comes with the first theme that has one.
      if (spec.costume) return th.costume?.length ? costumeFolder(setId, th.costume) : null;
      return folder(spec.folder, spec.children.map(build).filter(Boolean));
    };
    return {
      app: 'widget-garage', version: 2, name: '', base: setId, theme,
      palette: { ...set.palette, ...(th.palette || {}) },
      settings: { units: 'auto', shiftPct: 96, nosPct: true, hotkey: 'K' },
      tree: set.layout.map(build).filter(Boolean),
    };
  }

  // Only what the app knows gets through: a design file from someone else can carry nothing else.
  // Version 1 files (Kitty only, `kind` and `style`) are turned into version 2.
  function cleanDesign(d) {
    if (!d || d.app !== 'widget-garage') throw new Error('not a design');
    const v1 = d.version === 1 || (!d.version && d.style);
    const base = v1 ? 'kitty' : SETS[d.base] ? d.base : '';
    const set = SETS[base] || { palette: BLANK_PALETTE, themes: {} };
    let theme = v1 ? ({ pirate: 'pirate', nerd: 'nerd' }[d.style] || 'original') : d.theme;
    if (!set.themes?.[theme]) theme = Object.keys(set.themes || {})[0] || '';
    const num = (v, lo, hi, dflt) => (Number.isFinite(+v) ? clamp(+v, lo, hi) : dflt);
    const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : undefined);
    const replacements = new Set();
    const clean = (n, depth) => {
      if (!n || depth > 8) return null;
      if (n.type === 'folder') {
        const costume = !!n.costume || n.key === 'folder.costume';
        return { id: newId(), type: 'folder', key: str(n.key, 40), name: str(n.name, 60), open: n.open !== false, visible: n.visible !== false,
          locked: !!n.locked, ...(costume ? { costume: true } : {}), children: (Array.isArray(n.children) ? n.children : []).flatMap((c) => clean(c, depth + 1)).filter(Boolean) };
      }
      const partId = v1 ? `kitty/${n.kind}` : n.part;
      const p = PARTS[partId];
      // A part a set later split into several (`split: { old: { at, parts } }`) becomes those parts, same place and size.
      const [sid, skey] = String(partId).split('/');
      const sp = !p && n.type === 'el' && SETS[sid]?.split?.[skey];
      if (sp) {
        const f = num(n.s, 20, 400, 100) / 100, ox = num(n.x, -REF_W, 2 * REF_W, sp.at[0]), oy = num(n.y, -REF_H, 2 * REF_H, sp.at[1]);
        return sp.parts.map((k) => PARTS[`${sid}/${k}`]).filter(Boolean).map((q) => {
          const part = clean({ ...n, part: q.id, kind: q.key, name: undefined, colors: {},
            x: ox + (q.at[0] - sp.at[0]) * f, y: oy + (q.at[1] - sp.at[1]) * f }, depth);
          replacements.add(part);
          return part;
        });
      }
      if (n.type !== 'el' || !p) return null;
      const colors = {};
      for (const [key, [, dflt]] of Object.entries(p.colors)) {
        const c = n.colors?.[key];
        // Version 1 stored every colour; one equal to the default follows the palette from now on.
        colors[key] = COLOR.test(c) && !(v1 && c.toLowerCase() === dflt.toLowerCase()) ? c.toLowerCase() : null;
      }
      return { id: newId(), type: 'el', part: partId, name: str(n.name, 60),
        x: num(n.x, -REF_W, 2 * REF_W, p.at[0]), y: num(n.y, -REF_H, 2 * REF_H, p.at[1]), s: num(n.s, 20, 400, 100), o: num(n.o, 0, 100, 100),
        visible: n.visible !== false, locked: !!n.locked, show: SHOW.includes(n.show) ? n.show : 'always',
        ...(partId === "kitty/face" && Array.isArray(n.hiddenDetails) ? { hiddenDetails: ["eyeL","eyeR","browL","browR"].filter(k => n.hiddenDetails.includes(k)) } : {}),
        anchor: ANCHORS.includes(n.anchor) ? n.anchor : p.anchor, colors,
        ...(Number.isFinite(+n.r) && +n.r ? { r: num(n.r, -180, 180, 0) } : {}),
        ...(n.font && (FONT_ID.test(n.font.f) || FONT_SYS.test(n.font.f) || n.font.f === '') && (n.font.f || +n.font.s !== 100 || +n.font.skew)
          ? { font: { f: n.font.f, s: num(n.font.s, 40, 250, 100), ...(+n.font.skew ? {skew:num(n.font.skew,-30,30,0)} : {}) } } : {}) };
    };
    const s = d.settings || {};
    const palette = { ...set.palette };
    for (const r of ROLES) if (COLOR.test(d.palette?.[r])) palette[r] = d.palette[r].toLowerCase();
    const tree = (Array.isArray(d.tree) ? d.tree : []).flatMap((n) => clean(n, 0)).filter(Boolean);
    set.migrateParts?.(flat(tree).map(({ n }) => n), tree, replacements);
    // Only font files a part uses are kept; a part whose font file is missing falls back to the drawn font.
    const fonts = {};
    for (const { n } of flat(tree)) {
      const id = n.font?.f;
      if (!id || !FONT_ID.test(id)) continue;
      const f = d.fonts?.[id];
      if (f && typeof f.data === 'string' && f.data.length <= FONT_MAX && FONT_DATA.test(f.data)) {
        fonts[id] = { name: str(f.name, 60) || id, data: f.data, ...(typeof f.italic === 'boolean' ? { italic: f.italic } : {}) };
      } else delete n.font;
    }
    return {
      app: 'widget-garage', version: 2, name: str(d.name, 60) || '', base, theme, palette,
      settings: { units: ['auto', 'kmh', 'mph'].includes(s.units) ? s.units : 'auto', shiftPct: clamp(+s.shiftPct || 96, 80, 100),
        nosPct: s.nosPct !== false, hotkey: /^[A-Z]$/.test(s.hotkey) ? s.hotkey : 'K',
        ...(() => { const [g, p, o] = zonesOf(s); return { shiftGood: Math.round(g * 100), shiftPerfect: Math.round(p * 100), shiftOver: Math.round(o * 100) }; })(),
        game:s.game==='mw'?'mw':'ug2', showHidden: !!s.showHidden, ...(s.customText!==undefined?{customText:String(s.customText).slice(0,32)}:{}) },
      ...(Object.keys(fonts).length ? { fonts } : {}),
      tree,
    };
  }

  function flat(list, path = [], out = []) {
    for (const n of list) {
      if (n.type === 'folder') flat(n.children, [...path, n], out);
      else out.push({ n, path: [...path, n] });
    }
    return out;
  }
  const colorOf = (n, key, palette) => {
    const [role, dflt] = PARTS[n.part].colors[key];
    return n.colors?.[key] || (role && palette?.[role]) || dflt;
  };

  /**
   * Where an element sits on a picture `worldW` reference pixels wide (1920 for 16:9): x, y, w, h in reference pixels.
   * On wider or narrower pictures an element keeps its distance to the side it hangs on (anchor; auto = nearest).
   */
  function rectOf(n, worldW = REF_W) {
    const p = PARTS[n.part];
    const w = p.box[2] * p.k * (n.s / 100), h = p.box[3] * p.k * (n.s / 100);
    let a = n.anchor || 'auto';
    if (a === 'auto') { const cx = n.x + w / 2; a = cx < REF_W / 3 ? 'l' : cx > (2 * REF_W) / 3 ? 'r' : 'c'; }
    const extra = worldW - REF_W;
    return { x: n.x + (a === 'l' ? 0 : a === 'r' ? extra : extra / 2), y: n.y, w, h, anchor: a };
  }

  // ---------- Drawing ----------
  function ensureDefs(doc) {
    let defs = doc.getElementById('wg-defs');
    if (!defs) {
      // Gradients and clips once per page, outside every HUD: a clip inside a hidden part of the page stops working.
      defs = doc.createElementNS(NS, 'svg');
      defs.id = 'wg-defs';
      defs.setAttribute('aria-hidden', 'true');
      defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      doc.body.appendChild(defs);
    }
    const have = defs.dataset.sets ? defs.dataset.sets.split(',') : [];
    const missing = Object.keys(SETS).filter((s) => !have.includes(s));
    if (missing.length) {
      defs.insertAdjacentHTML('beforeend', `<defs>${missing.map((s) => SETS[s].defs || '').join('')}</defs>`);
      defs.dataset.sets = [...have, ...missing].join(',');
    }
  }

  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function createHud(root, design, opts = {}) {
    const doc = root.ownerDocument;
    ensureDefs(doc);
    let unit = 1;
    let off = [0, 0];
    let worldW = REF_W;       // width of the picture in reference pixels
    let current = design;
    let info = null;
    let last = null;
    let ctx = null;
    let labels = {};
    let sig = '';
    const nodes = new Map();
    let faces = null, facesKey = '';
    function fontFaces() {
      const ids = Object.keys(current.fonts || {});
      const key = ids.map((id) => `${id}:${current.fonts[id].data.length}`).join('|');
      if (key === facesKey) return;
      facesKey = key;
      if (!faces) { faces = doc.createElement('style'); (doc.head || root).appendChild(faces); }
      faces.textContent = ids.map((id) => `@font-face{font-family:"wgf-${id}";src:url("${current.fonts[id].data}");font-display:block}`).join('\n');
    }
    function fontOf(f) {
      if (!f) return null;
      if (f.startsWith('s:')) return { family: `"${f.slice(2)}", Arial, sans-serif` };
      const e = current.fonts?.[f];
      return e ? { family: `"wgf-${f}", Arial, sans-serif`, italic: e.italic } : null;
    }
    // Measure a full readout once, even when the live value has only one digit.
    // Keep the original SVG nodes alive so resets and colour changes stay lossless.
    function fontRuns(v) {
      const [id, key] = v.n.part.split('/');
      const hud = id.startsWith('hud'), flux = id === 'hudflux';
      const svg = v.svg, runs = [];
      const field = { speed: 's', gear: 'g', unit: 'u', delta: 'x' }[key];
      if (!['speed','unit','gear','nitrous','tach','delta'].includes(key) || (!hud && !field)) return runs;
      const prefix = flux ? /^d\d+$/ : hud ? new RegExp('^' + (key === 'unit' ? 'u' : key) + '\\d+$')
        : new RegExp('^' + field + '[uec]?\\d+[a-g]?$');
      const nodes = [...svg.querySelectorAll('[data-p]')].filter(el => prefix.test(el.dataset.p));
      if (!nodes.length && (!hud || flux)) return runs;
      const probe = svg.cloneNode(true), p = {};
      probe.style.cssText = 'position:absolute;visibility:hidden;overflow:visible';
      for (const el of probe.querySelectorAll('[data-p]')) p[el.dataset.p] = el;
      doc.body.append(probe);
      try {
        const copies = new Map([...svg.querySelectorAll('*')].map((el,i)=>[el,probe.getElementsByTagName('*')[i]]));
        const sample = {shift:false, mph:false,speed:888,gear:8,gearText:'8',unitText:'KM/H',rpm:8880,nos:.88,delta:-8.88};
        v.part.update?.(p, sample, {...v,svg:probe,parts:p,cache:{}});
        const add = (els, value, colour) => {
          if (!els.length) return;
          const points = [];
          for (const el of els) {
            const copy = copies.get(el);
            const b = copy.getBBox();
            el._fontBaseline=b.y+b.height;
            if (!b.width && !b.height) continue;
            const m = probe.getCTM().inverse().multiply(copy.getCTM());
            for (const x of [b.x,b.x+b.width]) for (const y of [b.y,b.y+b.height])
              points.push(new DOMPoint(x,y).matrixTransform(m));
          }
          if (!points.length) return;
          const xs = points.map(a=>a.x), ys = points.map(a=>a.y);
          const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs)-x, h = Math.max(...ys)-y;
          if (!w || !h) return;
          const t = doc.createElementNS(NS,'text');
          t.setAttribute('font-size',h*1.32);
          t.setAttribute('text-anchor','middle');
          t.setAttribute('font-weight','400');
          t.style.fontVariantNumeric='tabular-nums';
          t.setAttribute('x',x+w/2);
          t.setAttribute('y',y+h*.98);
          runs.push({els,t,value,colour,w,h,x,y,dim:hud && ['speed','tach'].includes(key) && !(flux && key==='tach')});
        };
        if (nodes.length) {
          let els = nodes;
          if (key==='delta' && !hud) els = [v.parts.d,...svg.querySelectorAll('polygon[data-p*="u"]')].filter(Boolean);
          const ref = nodes.at(-1);
          const colour = () => {
            if (key==='delta' && !hud) return v.parts.d.style.getPropertyValue('--lap') || v.parts.d.getAttribute('fill') || v.parts.d.getAttribute('stroke') || 'var(--fast)';
            const prop = ref.tagName==='polygon' ? 'fill':'stroke';
            return ref.closest('['+prop+']')?.getAttribute(prop) || 'var(--text)';
          };
          add(els,c=>{
            if(key==='speed')return String(Math.round(clamp(c.speed,0,999))).padStart(hud || id==='heat19' ? 3 : 1,'0');
            if(key==='unit')return c.unitText;
            if(key==='gear')return c.gearText;
            if(key==='nitrous')return String(Math.round(c.nos*100));
            if(key==='tach')return flux ? (c.rpm<10000?(c.rpm/1000).toFixed(1):String(Math.round(c.rpm/1000))) : String(Math.min(9999,Math.round(c.rpm/10)*10)).padStart(4,'0');
            const d=clamp(c.delta||0,flux?-99.99:-9.99,flux?99.99:9.99);
            return (d<0?'-':'+')+Math.abs(d).toFixed(2);
          },colour);
        }
        if (hud && !flux) {
          const label={gear:'GEAR',tach:'RPM',nitrous:'NOS',delta:'BEST LAP'}[key];
          const group=svg.querySelector('g > g:not([data-p])');
          if(label && group) add([group],()=>label,()=>group.querySelector('path').getAttribute('stroke'));
          if(key==='nitrous' && nodes.length) {
            const pct=svg.querySelector('svg > g > path:not([data-p])');
            if(pct)add([pct],()=>'%',()=>pct.getAttribute('stroke'));
          }
        }
      } finally { probe.remove(); }
      return runs;
    }
    function refreshRuns(v,c) {
      for(const r of v.runs) {
        const str=r.value(c), col=r.colour();
        if(col!==r.col){r.t.setAttribute('fill',col);r.col=col;}
        if(str===r.str)continue;
        r.str=str;
        const zeros=r.dim ? str.match(/^0+(?=.)/)?.[0] : '';
        if(zeros){
          const lead=doc.createElementNS(NS,'tspan');
          lead.setAttribute('fill','var(--dim)');
          lead.textContent=zeros;
          r.t.replaceChildren(lead,str.slice(zeros.length));
        }else r.t.textContent=str;
        // Fit using the chosen font's actual metrics.
        v.measure.font=r.h*1.32+'px '+r.t.style.fontFamily;
        const width=v.measure.measureText(str).width;
        const k=Math.min(1,r.w/Math.max(1,width));
        const cx=r.x+r.w/2,cy=r.y+r.h/2;
        r.t.setAttribute('transform','translate('+cx+' '+cy+') scale('+k*v.fontScale+' '+v.fontScale+') translate('+(-cx)+' '+(-cy)+')');
      }
    }
    function skewFont(el,angle){
      let g=el._fontSkew;
      if(!angle){if(g?.parentNode){g.replaceWith(el);}el._fontSkew=null;return;}
      if(!g||el.parentNode!==g){g=doc.createElementNS(NS,'g');el.parentNode.insertBefore(g,el);g.append(el);el._fontSkew=g;}
      const b=el.getBBox(),baseline=el._fontBaseline??(b.y+b.height),k=Math.tan(-angle*Math.PI/180);
      g.setAttribute('transform',`matrix(1 0 ${k} 1 ${-k*baseline} 0)`);
    }
    function applyFont(v) {
      const ft = v.n.font;
      if (!ft && !v.fontSet) return;
      const e = fontOf(ft?.f);
      v.runs ??= fontRuns(v);
      v.fontScale=(ft?.s||100)/100;
      if(v.runs.length && !v.measure)v.measure=doc.createElement('canvas').getContext('2d');
      for(const r of v.runs){
        for(const el of r.els){
          el.style.display=e?'none':'';
          el.style.transformBox=!e && v.fontScale!==1?'fill-box':'';
          el.style.transformOrigin=!e && v.fontScale!==1?'center':'';
          el.style.scale=!e && v.fontScale!==1 ? String(v.fontScale):'';
          skewFont(el,!e?clamp(+ft?.skew||0,-30,30):0);
        }
        r.t._fontSkew?.remove();
        r.t.remove();
        if(e){v.svg.append(r.t);r.str=null;}
      }
      v.useRuns=!!e && v.runs.length>0;

      for (const t of v.svg.querySelectorAll('text')) {
        if (t.dataset.fs == null) t.dataset.fs = t.getAttribute('font-size') || '';
        t.style.fontFamily = e ? e.family : '';
        t.style.fontStyle = e && typeof e.italic === 'boolean' ? (e.italic ? 'italic' : 'normal') : '';
        t.style.fontSize = !v.runs.some(r=>r.t===t) && ft && ft.s !== 100 && t.dataset.fs ? `${(+t.dataset.fs * ft.s) / 100}px` : '';
      }
      if(v.useRuns && doc.fonts && v.measuredFamily!==e.family){
        v.measuredFamily=e.family;
        doc.fonts.load('36px '+e.family,'0123456789').then(()=>{
          if(v.useRuns && ctx && v.svg.isConnected){
            for(const r of v.runs)r.str=null;
            refreshRuns(v,ctx);
          }
        }).catch(()=>{});
      }
      for(const t of v.svg.querySelectorAll('text'))skewFont(t,clamp(+ft?.skew||0,-30,30));
      v.fontSet = !!ft;
    }
    // Turning: around the middle of what is drawn, not of the part's box.
    function applyTurn(v, r) {
      const deg = v.n.r || 0;
      if (!deg && !v.turned) return;
      v.turned = !!deg;
      v.svg.style.rotate = deg ? `${deg}deg` : '';
      if (!deg) return;
      let b = v.cache.bb;
      if (!b) { try { const g = v.svg.getBBox(); if (g.width) b = v.cache.bb = g; } catch { /* not drawn yet */ } }
      const box = v.part.box, k = (r.w * unit) / box[2];
      v.svg.style.transformOrigin = b ? `${(b.x + b.width / 2 - box[0]) * k}px ${(b.y + b.height / 2 - box[1]) * k}px` : '50% 50%';
    }

    // Lap delta: the time at the same point of the best lap.
    const STEPS = 200;
    let best = null, cur = [], lapKey = '', lastLaps = 0;

    const signature = (d) => flat(d.tree).map(({ n }) => `${n.id}:${n.part}`).join('|');
    function build() {
      for (const v of nodes.values()) v.svg.remove();
      nodes.clear();
      // The top of the layer list is in front: draw from the bottom up.
      for (const { n, path } of flat(current.tree).reverse()) {
        const part = PARTS[n.part];
        const svg = doc.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', part.box.join(' '));
        svg.setAttribute('overflow', 'visible');
        svg.innerHTML = part.svg();
        svg.style.position = 'absolute';
        svg.style.overflow = 'visible';
        svg.dataset.id = n.id;
        const parts = {};
        for (const p of svg.querySelectorAll('[data-p]')) parts[p.dataset.p] = p;
        root.appendChild(svg);
        const v = { svg, n, path, part, parts, cache: {} };
        nodes.set(n.id, v);
        part.init?.(parts, v);
      }
      sig = signature(current);
      applyLabels();
      style();
      if (last) update(last);
    }
    function sync(d) {
      current = d;
      if (signature(d) !== sig) { build(); return; }
      const byId = new Map(flat(d.tree).map((x) => [x.n.id, x]));
      for (const v of nodes.values()) { const x = byId.get(v.n.id); v.n = x.n; v.path = x.path; }
      style();
      if (last) update(last);
    }
    function applyLabels() { for (const v of nodes.values()) {
      if(v.parts.lbl && labels.bestLap)v.parts.lbl.textContent=labels.bestLap;
      if(current.settings.game==='mw' && v.part.key==='delta')for(const el of v.svg.querySelectorAll('text'))if(/BEST (LAP|TIME)/.test(el.textContent))el.textContent='SECTOR DELTA';
    } }
    function style() {
      fontFaces();
      for (const v of nodes.values()) {
        const { n, svg } = v;
        const r = rectOf(n, worldW);
        svg.style.left = `${off[0] + r.x * unit}px`;
        svg.style.top = `${off[1] + r.y * unit}px`;
        svg.style.width = `${r.w * unit}px`;
        svg.style.height = `${r.h * unit}px`;
        svg.style.opacity = String(n.o / 100);
        for (const key of Object.keys(v.part.colors)) svg.style.setProperty(`--${key}`, colorOf(n, key, current.palette));
        applyFont(v);
        applyTurn(v, r);
        if (n.part === 'kitty/face') for (const el of svg.querySelectorAll('[data-detail]')) {
          el.style.display = n.hiddenDetails?.includes(el.dataset.detail) ? 'none' : '';
        }
        v.hidden = !v.path.every((x) => x.visible !== false) || (opts.filter && !opts.filter(n));
        applyShow(v);
      }
    }
    function applyShow(v) {
      let ok = true;
      if (!opts.preview) {
        const st = last?.state || {};
        const s = v.n.show;
        ok = s === 'always' || (s === 'race' && !!st.race) || (s === 'roam' && !st.race) || (s === 'drag' && ctx?.raceKind === 'drag');
        if (ok && ctx && v.part.when) ok = v.part.when(ctx);
      }
      const show = !v.hidden && ok;
      if (v.shown !== show) { v.shown = show; v.svg.style.display = show ? '' : 'none'; }
    }

    function update(c) {
      last = c;
      const st = c.state || {};
      const settings = current.settings || {};
      const rpm = Math.max(0, c.rpm || 0);
      const rpmMax = c.rpmMax || 8000;
      const redline = c.rpmRedline || rpmMax * 0.88;
      const mph = settings.units === 'mph' || (settings.units === 'auto' && c.units === 'mph');
      const gear = c.gear ?? 0;
      const shiftAt = redline * (clamp(Number(settings.shiftPct) || 96, 80, 100) / 100);
      const nosMax = info?.nitrousMax ?? ((opts.game||settings.game) === 'mw' ? 1 : 2);
      const r = c.race || {};
      const raceKind = st.race ? r.kind || 'none' : 'none';

      // Lap delta bookkeeping runs even while no part shows it.
      const done = c.events?.lapsCompleted || 0;
      const key = st.race ? `${r.kind}|${r.name}|${r.reverse}|${r.laps}` : '';
      if (key !== lapKey) { lapKey = key; best = null; cur = []; lastLaps = done; }
      if (key && done > lastLaps) {
        if (r.lastLap > 0 && r.lastLap <= (r.bestLap || Infinity) + 1e-3 && cur.length > STEPS * 0.8) best = cur;
        cur = []; lastLaps = done;
      }
      let delta = null;
      if (key && r.laps > 1 && r.lapTime >= 0 && !st.countdown) {
        const k = Math.floor(clamp((r.progress || 0) - Math.floor(r.progress || 0), 0, 0.9999) * STEPS);
        if (cur[k] === undefined) cur[k] = r.lapTime;
        if (best && best[k] !== undefined) delta = r.lapTime - best[k];
      }
      if (c.previewDelta !== undefined) delta = c.previewDelta;

      ctx = {
        c, st, info, settings, labels, reduced, raceKind, preview:!!opts.preview, game: opts.game || settings.game || 'ug2', theme: current.theme,
        t: (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000,
        rpm, rpmMax, redline, shiftAt, zones: zonesOf(settings),
        shift: gear > 0 && rpm >= shiftAt && (!info || gear < (info.gears || 9)),
        mph, unitText: mph ? 'MPH' : 'KM/H',
        speed: Math.round(Math.max(0, c.speed || 0) * (mph ? 2.236936 : 3.6)),
        // speedRaw: not rounded, for needles; topSpeed: what the car can do, in the unit shown (0 = not known yet).
        speedRaw: Math.max(0, c.speed || 0) * (mph ? 2.236936 : 3.6),
        topSpeed: Math.max(0, info?.topSpeed || 0) * (mph ? 2.236936 : 3.6),
        gears: clamp(info?.gears || 6, 1, 9),
        gear, gearText: gear < 0 ? 'R' : gear === 0 ? 'N' : String(gear),
        hasNos: nosMax > 0, nos: nosMax > 0 ? clamp((c.nitrous || 0) / nosMax, 0, 1) : 0, nosOn: !!c.nitrousOn,
        // dialMax: a whole thousand above the engine's top, for scales that count in thousands.
        dialMax: Math.max(6000, Math.ceil(rpmMax / 1000) * 1000),
        nosRaw: nosMax > 0 ? clamp((c.nitrous || 0) / nosMax, 0, 1) * 2 : 0,
        // boost: vacuum to full as 0..1 (the cat's paw); boostRel: 0 to the car's highest boost.
        turbo: !!c.turbo, boost: clamp(((c.boost || 0) + 1) / 2, 0, 1),
        boostRel: clamp((c.boost || 0) / (info?.boostMax > 0 ? info.boostMax : 1), 0, 1),
        sigL: !!(c.signals?.lit && (c.signals.left || c.signals.hazards)),
        sigR: !!(c.signals?.lit && (c.signals.right || c.signals.hazards)),
        beam: c.lights ?? 1,
        delta,
      };
      for (const v of nodes.values()) {
        if (v.part.update) v.part.update(v.parts, ctx, v);
        if(v.useRuns)refreshRuns(v,ctx);
        applyShow(v);
      }
    }

    build();
    return {
      nodes,
      sync,
      update,
      setInfo(m) { info = m; },
      setLabels(l) { labels = { ...l }; applyLabels(); },
      setOpts(o) { Object.assign(opts, o); style(); },
      /** u: screen pixels per reference pixel; o: where the picture starts; w: picture width in screen pixels. */
      place(u, o, w) { unit = u; off = o; worldW = (w ?? REF_W * u) / u; style(); },
      rect(id) { const v = nodes.get(id); return v ? rectOf(v.n, worldW) : null; },
      destroy() { for (const v of nodes.values()) v.svg.remove(); nodes.clear(); faces?.remove(); faces = null; },
    };
  }

  const api = {
    REF_W, REF_H, ROLES, KINDS, SHOW, ANCHORS, SETS, PARTS, BLANK_PALETTE,
    addSet, partsOf, element, folder, costumeFolder, newDesign, cleanDesign, flat, colorOf, rectOf, createHud, newId,
    h: { clamp, f1, pt, arc, TRI, at, seg7, setSeg7, attr, text, dialSpeed, shiftZone, zonesOf, ZONE_COLORS, dragBar, DRAG_TOP, DRAG_LEFT,
      hud: { build: hudBuild, GLYPH, text: hudText, slots: hudSlots, set: hudSet, ticks: hudTicks, light: hudLight } },
  };
  globalThis.WidgetGarageRuntime = api;
})();
