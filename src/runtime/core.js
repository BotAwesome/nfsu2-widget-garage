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
  const KINDS = ['speed', 'gear', 'rpm', 'nitrous', 'boost', 'delta', 'shift', 'lamps'];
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
  function addSet(set) {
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
        anchor: ANCHORS.includes(n.anchor) ? n.anchor : p.anchor, colors,
        ...(Number.isFinite(+n.r) && +n.r ? { r: num(n.r, -180, 180, 0) } : {}),
        ...(n.font && (FONT_ID.test(n.font.f) || FONT_SYS.test(n.font.f) || n.font.f === '') && (n.font.f || +n.font.s !== 100)
          ? { font: { f: n.font.f, s: num(n.font.s, 40, 250, 100) } } : {}) };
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
        showHidden: !!s.showHidden },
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
    function applyFont(v) {
      const ft = v.n.font;
      if (!ft && !v.fontSet) return;
      const e = fontOf(ft?.f);
      for (const t of v.svg.querySelectorAll('text')) {
        if (t.dataset.fs == null) t.dataset.fs = t.getAttribute('font-size') || '';
        t.style.fontFamily = e ? e.family : '';
        t.style.fontStyle = e && typeof e.italic === 'boolean' ? (e.italic ? 'italic' : 'normal') : '';
        t.style.fontSize = ft && ft.s !== 100 && t.dataset.fs ? `${(+t.dataset.fs * ft.s) / 100}px` : '';
      }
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
    function applyLabels() { for (const v of nodes.values()) if (v.parts.lbl && labels.bestLap) v.parts.lbl.textContent = labels.bestLap; }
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
      const nosMax = info ? info.nitrousMax : 2;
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
      if (c.previewDelta !== undefined && c.previewDelta !== null) delta = c.previewDelta;

      ctx = {
        c, st, info, settings, labels, reduced, raceKind, theme: current.theme,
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
        hasNos: nosMax > 0, nos: clamp((c.nitrous || 0) / 2, 0, 1), nosOn: !!c.nitrousOn,
        // dialMax: a whole thousand above the engine's top, for scales that count in thousands.
        dialMax: Math.max(6000, Math.ceil(rpmMax / 1000) * 1000),
        nosRaw: clamp(c.nitrous || 0, 0, 2),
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
    h: { clamp, f1, pt, arc, TRI, at, seg7, setSeg7, attr, text, dialSpeed, shiftZone, zonesOf, ZONE_COLORS, dragBar, DRAG_TOP, DRAG_LEFT },
  };
  globalThis.WidgetGarageRuntime = api;
})();
