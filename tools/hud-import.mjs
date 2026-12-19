// Turns the owner's named HUD SVGs (one folder per set: HUD-<name>.svg and Drag-<name>.svg, named after
// chatgpt-vorlagen/SVG-BENENNUNG.md) into runtime sets src/runtime/sets/hud<name>.js.
// Usage: node tools/hud-import.mjs "<folder with the set folders>"
// Prints what does not fit the naming rules; those points go back to ChatGPT.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const SRC = process.argv[2];
const OUT = path.resolve('src/runtime/sets');
// the glyph table from the runtime, so matching uses exactly what the runtime draws
const ctx = { globalThis: {} }; ctx.globalThis = ctx;
vm.runInNewContext(fs.readFileSync('src/runtime/core.js', 'utf8'), ctx);
const GLYPH = ctx.WidgetGarageRuntime.h.hud.GLYPH;

const ARGS = { M: 'xy', L: 'xy', T: 'xy', H: 'x', V: 'y', Q: 'xyxy', C: 'xyxyxy', S: 'xyxy', A: 'rrafsxy', Z: '' };
function parse(d) {
  const out = [], re = /([MLHVQCSTAZmlhvqcstaz])|(-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?)/g;
  let m, cmd = null, nums = [];
  const flush = () => {
    if (!cmd) return;
    const spec = ARGS[cmd.toUpperCase()];
    if (!spec.length) { out.push([cmd, []]); return; }
    for (let i = 0; i < nums.length; i += spec.length) out.push([i && cmd.toUpperCase() === 'M' ? (cmd === 'm' ? 'l' : 'L') : cmd, nums.slice(i, i + spec.length)]);
  };
  while ((m = re.exec(d))) { if (m[1]) { flush(); cmd = m[1]; nums = []; } else nums.push(+m[2]); }
  flush();
  return out;
}
// points along a path (curves sampled) for boxes and the bar's middle line
function points(d) {
  const pts = []; let x = 0, y = 0, sx = 0, sy = 0;
  for (const [c, a] of parse(d)) {
    const rel = c === c.toLowerCase(), C = c.toUpperCase(), bx = rel ? x : 0, by = rel ? y : 0;
    if (C === 'M') { x = bx + a[0]; y = by + a[1]; sx = x; sy = y; }
    else if (C === 'L' || C === 'T') { x = bx + a[0]; y = by + a[1]; }
    else if (C === 'H') x = (rel ? x : 0) + a[0];
    else if (C === 'V') y = (rel ? y : 0) + a[0];
    else if (C === 'Q') { const [x1, y1, x2, y2] = [bx + a[0], by + a[1], bx + a[2], by + a[3]]; for (let t = 0.1; t <= 1.001; t += 0.1) pts.push([(1 - t) ** 2 * x + 2 * t * (1 - t) * x1 + t * t * x2, (1 - t) ** 2 * y + 2 * t * (1 - t) * y1 + t * t * y2]); x = x2; y = y2; }
    else if (C === 'C' || C === 'S') { const q = C === 'S' ? [x, y, bx + a[0], by + a[1], bx + a[2], by + a[3]] : [bx + a[0], by + a[1], bx + a[2], by + a[3], bx + a[4], by + a[5]];
      for (let t = 0.1; t <= 1.001; t += 0.1) { const u = 1 - t; pts.push([u ** 3 * x + 3 * u * u * t * q[0] + 3 * u * t * t * q[2] + t ** 3 * q[4], u ** 3 * y + 3 * u * u * t * q[1] + 3 * u * t * t * q[3] + t ** 3 * q[5]]); }
      x = q[4]; y = q[5]; }
    else if (C === 'A') { const nx = bx + a[5], ny = by + a[6]; pts.push([x - a[0], y], [x + a[0], y], [x, y - a[1]], [x, y + a[1]]); x = nx; y = ny; }
    else if (C === 'Z') { x = sx; y = sy; }
    pts.push([x, y]);
  }
  return pts;
}
function shapePoints(tag, attrs) {
  if (tag === 'path') return points(attrs.d);
  const n = (k) => +(attrs[k] || 0);
  if (tag === 'circle') return [[n('cx') - n('r'), n('cy') - n('r')], [n('cx') + n('r'), n('cy') + n('r')]];
  if (tag === 'ellipse') return [[n('cx') - n('rx'), n('cy') - n('ry')], [n('cx') + n('rx'), n('cy') + n('ry')]];
  if (tag === 'rect') return [[n('x'), n('y')], [n('x') + n('width'), n('y') + n('height')]];
  if (tag === 'line') return [[n('x1'), n('y1')], [n('x2'), n('y2')]];
  return [];
}
const bbox = (pts, pad = 0) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const b = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  return [b[0], b[1], b[2] - b[0], b[3] - b[1]].map((v) => Math.round(v));
};
// which glyph a drawn path is, and how it was placed: [scaleX, scaleY, x, y]
function matchGlyph(d) {
  const P = parse(d), sig = (q) => q.map((c) => c[0]).join('');
  for (const [ch, g] of Object.entries(GLYPH)) {
    const Gp = parse(g);
    if (sig(Gp) !== sig(P)) continue;
    const X = [], Y = [], Rr = [];
    Gp.forEach(([c, a], i) => {
      const b = P[i][1], spec = ARGS[c.toUpperCase()], rel = c === c.toLowerCase();
      [...spec].forEach((t, j) => { if (t === 'x') (rel ? Rr : X).push([a[j], b[j], 'x']); else if (t === 'y') (rel ? Rr : Y).push([a[j], b[j], 'y']); else if (t === 'r') Rr.push([a[j], b[j], 'r']); });
    });
    const fit = (L) => { const u = L.filter((q, i) => L.findIndex((r) => r[0] !== q[0]) >= 0); if (!L.length) return null; if (L.length < 2) return [NaN, L[0][0], L[0][1]];
      const a0 = L[0], a1 = L.find((q) => Math.abs(q[0] - a0[0]) > 1e-6); if (!a1) return [NaN, a0[0], a0[1]];
      const s = (a1[1] - a0[1]) / (a1[0] - a0[0]); return [s, a0[1] - s * a0[0]]; };
    let fx = fit(X), fy = fit(Y);
    if (!fx || !fy) continue;
    // a flat stroke (minus, dot) gives the scale on one axis only: the other axis has the same scale
    if (isNaN(fx[0]) && isNaN(fy[0])) continue;
    if (isNaN(fy[0])) fy = [fx[0], fy[2] - fx[0] * fy[1]];
    if (isNaN(fx[0])) fx = [fy[0], fx[2] - fy[0] * fx[1]];
    const ok = X.every(([g0, s0]) => Math.abs(fx[0] * g0 + fx[1] - s0) < 0.6) && Y.every(([g0, s0]) => Math.abs(fy[0] * g0 + fy[1] - s0) < 0.6);
    if (ok) return { ch, sl: [+fx[0].toFixed(4), +fy[0].toFixed(4), +fx[1].toFixed(3), +fy[1].toFixed(3)] };
  }
  return null;
}

// a tiny reader for these flat SVGs: elements with attributes, groups nested by id
function read(file) {
  const s = fs.readFileSync(file, 'utf8');
  const style = Object.fromEntries([...s.matchAll(/\.([\w-]+)\s*\{\s*(stroke|fill)\s*:\s*(#[0-9a-fA-F]{3,6})/g)].map((m) => [m[1], m[3].toLowerCase()]));
  const vb = s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const tokens = [...s.matchAll(/<(\/?)(g|path|circle|ellipse|rect|line)\b([^>]*?)(\/?)>/g)];
  const root = { tag: 'root', kids: [] }, stack = [root];
  for (const [, close, tag, rest, self] of tokens) {
    if (close) { stack.pop(); continue; }
    const attrs = Object.fromEntries([...rest.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
    const el = { tag, attrs, kids: [] };
    stack[stack.length - 1].kids.push(el);
    if (tag === 'g' && !self) stack.push(el);
  }
  return { style, vb, root, raw: s };
}
const walk = (el, f) => { f(el); el.kids.forEach((k) => walk(k, f)); };

const problems = [];
const note = (set, msg) => problems.push(`${set}: ${msg}`);
const keyOf = (cls) => cls.replace(/-fill$/, '');
// one element back to SVG markup: the class becomes a colour from the part's keys; ids become data-p
function markup(el, ctx) {
  const a = { ...el.attrs }, cls = a.class;
  delete a.class;
  if (cls) { const k = keyOf(cls); ctx.keys.add(k); if (!ctx.noColor) a[cls.endsWith('-fill') ? 'fill' : 'stroke'] = `var(--${k})`; }
  else if (el.tag !== 'g' && !a.fill && !a.stroke) note(ctx.set, `Form ohne Klasse in "${ctx.part}"`);
  if (a.id) { const dp = ctx.dataP(a.id, el); delete a.id; if (dp) a['data-p'] = dp; }
  if (a.transform) note(ctx.set, `transform in "${ctx.part}" (bitte Koordinaten direkt in die Pfade)`);
  const at = Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ');
  return el.tag === 'g' ? `<g ${at}>${el.kids.map((k) => markup(k, ctx)).join('')}</g>` : `<${el.tag} ${at}/>`;
}

const KINDS = { delta: 'delta', speed: 'speed', unit: 'speed', gear: 'gear', rpmbar: 'rpm', tach: 'rpm', nosbar: 'nitrous', nitrous: 'nitrous', frame: 'deco', lamps: 'lamps', shiftup: 'gear' };
const sets = fs.readdirSync(SRC).filter((d) => fs.statSync(path.join(SRC, d)).isDirectory()).sort();
let order = 81;
for (const dir of sets) {
  const name = dir.replace(/^Set\s+/, '');
  const id = 'hud' + name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const files = fs.readdirSync(path.join(SRC, dir));
  const hudFile = files.find((f) => /^HUD-.*\.svg$/i.test(f)), dragFile = files.find((f) => /^Drag-.*\.svg$/i.test(f));
  if (!hudFile) { note(name, 'keine HUD-*.svg'); continue; }
  const H = read(path.join(SRC, dir, hudFile));
  if (H.vb[2] !== 1200) note(name, `HUD viewBox ist ${H.vb.join(' ')}, erwartet Breite 1200`);
  const colors = Object.fromEntries(Object.entries(H.style).map(([c, v]) => [keyOf(c), v]));
  const displayName = { hudclean: "Claw", hudapexv2: "Arch", huddragv2: "Arrow", hudprism: "Circuit", hudribbon: "Ramp" }[id] || name;
  const spec = { id, name: `${displayName} HUD`, order: order++, h: H.vb[3], colors, parts: {} };
  for (const g of H.root.kids) {
    if (g.tag !== 'g' || !g.attrs.id) { if (g.tag !== 'style') note(name, `Element außerhalb der Teile (${g.tag})`); continue; }
    const pid = g.attrs.id;
    if (!KINDS[pid]) { note(name, `unbekanntes Teil "${pid}"`); continue; }
    const P = { kind: KINDS[pid], keys: new Set() }, slots = [], ticks = [], unit = [];
    const pts = [];
    walk(g, (el) => { if (el.tag !== 'g') { const sw = +(el.attrs['stroke-width'] || 0); pts.push(...shapePoints(el.tag, el.attrs).flatMap(([x, y]) => [[x - sw, y - sw], [x + sw, y + sw]])); } });
    const ctx = { set: name, part: pid, keys: P.keys,
      dataP(idv, el) {
        const m = idv.match(/^([a-z]+)-(\d+)$/);
        if (m && (pid === 'speed' || pid === 'tach' || pid === 'nitrous' || pid === 'gear' || pid === 'delta')) {
          const gm = matchGlyph(el.attrs.d || '');
          if (!gm) { note(name, `${idv}: kein Zeichen aus dem Zeichensatz erkannt`); return null; }
          slots[+m[2]] = [...gm.sl, +(el.attrs['stroke-width'] || 11), keyOf(el.attrs.class || 'text'), gm.ch];
          return `${pid}${m[2]}`;
        }
        if (m && (pid === 'rpmbar' || pid === 'nosbar')) { ticks[+m[2]] = keyOf(el.attrs.class || 'text'); return `${pid}${m[2]}`; }
        if (idv === 'lamps-left') return 'l';
        if (idv === 'lamps-right') return 'r';
        if (idv === 'unit-label' && pid === 'unit') {
          el.kids.forEach((k, i) => { const gm = matchGlyph(k.attrs.d || ''); if (gm) { unit[i] = [...gm.sl, +(k.attrs['stroke-width'] || 11), keyOf(k.attrs.class || 'text'), gm.ch]; k.attrs.id = `u-${i}`; } else note(name, `unit-label Zeichen ${i} nicht erkannt`); });
          return null;
        }
        if (/^u-\d+$/.test(idv)) return `u${idv.slice(2)}`;
        return null;
      } };
    if (pid === 'shiftup') g.attrs.id = 'shiftup-all';
    let svg = g.kids.map((k) => markup(k, ctx)).join('');
    if (pid === 'shiftup') svg = `<g data-p="a">${svg}</g>`;
    P.svg = svg; P.box = bbox(pts, 2); P.keys = [...P.keys];
    if (slots.length) P.slots = slots;
    if (ticks.length) { P.ticks = ticks; if (ticks.some((t) => t == null)) note(name, `${pid}: Nummern fehlen`); }
    if (unit.length) P.unit = unit;
    if ((pid === 'speed' || pid === 'tach') && !slots.length) note(name, `${pid}: keine nummerierten Ziffern (${pid}-0 …)`);
    if (pid === 'gear' && !slots.length) note(name, 'gear: keine Ziffer gear-0');
    if (pid === 'lamps' && !/data-p="l"/.test(svg)) note(name, 'lamps: lamps-left / lamps-right fehlen');
    spec.parts[pid] = P;
  }
  for (const need of ['speed', 'unit', 'gear', 'tach', 'rpmbar']) if (!spec.parts[need]) note(name, `Teil "${need}" fehlt`);
  if (!spec.parts.lamps) note(name, 'keine Blinker (lamps)');

  if (dragFile) {
    const D = read(path.join(SRC, dir, dragFile));
    const grp = Object.fromEntries(D.root.kids.filter((g) => g.attrs?.id).map((g) => [g.attrs.id, g]));
    for (const need of ['frame', 'track', 'fill', 'good', 'perfect', 'over', 'mark']) if (!grp[need]) note(name, `Drag: Gruppe "${need}" fehlt`);
    const keys = new Set();
    const mk = (g, noColor) => g ? g.kids.map((k) => markup(k, { set: name, part: `drag ${g.attrs.id}`, keys, noColor, dataP: () => null })).join('') : '';
    const ptsOf = (g) => { const p = []; if (g) walk(g, (el) => { if (el.tag !== 'g') p.push(...shapePoints(el.tag, el.attrs)); }); return p; };
    const xr = (g) => { const p = ptsOf(g); return [Math.min(...p.map((q) => q[0])), Math.max(...p.map((q) => q[0]))]; };
    const [t0, t1] = xr(grp.track), [g0, g1] = xr(grp.good), [p0, p1] = xr(grp.perfect), [o0, o1] = xr(grp.over), [, f1] = xr(grp.fill);
    // the bar's middle line: middle of all bar shapes in steps of 20
    const all = ['track', 'good', 'perfect', 'over'].flatMap((k) => ptsOf(grp[k]));
    const yc = [];
    for (let x = 0; x <= 1220; x += 20) {
      const near = all.filter((q) => Math.abs(q[0] - x) <= 30);
      yc.push(near.length ? +((Math.min(...near.map((q) => q[1])) + Math.max(...near.map((q) => q[1]))) / 2).toFixed(1) : null);
    }
    for (let i = 0; i < yc.length; i++) if (yc[i] == null) yc[i] = yc.slice(0, i).reverse().find((v) => v != null) ?? yc.find((v) => v != null);
    const fillCls = grp.fill?.kids[0]?.attrs.class || 'text-fill';
    const trackPaths = grp.track ? grp.track.kids.map((k) => markup(k, { set: name, part: 'drag track', keys, noColor: true, dataP: () => null })).join('') : '';
    const allPts = Object.values(grp).flatMap(ptsOf);
    spec.drag = {
      keys: [...new Set(['track', keyOf(fillCls), ...(() => { mk(grp.frame); mk(grp.mark); mk(grp.good); mk(grp.perfect); mk(grp.over); return keys; })()])],
      frame: mk(grp.frame), track: trackPaths, windows: mk(grp.good) + mk(grp.perfect) + mk(grp.over), mark: mk(grp.mark), fillKey: keyOf(fillCls),
      anchors: [t0, (t1 + g0) / 2, (g1 + p0) / 2, (p1 + o0) / 2, o1].map((v) => +v.toFixed(1)),
      yc: [0, 20, ...yc], ref: 0, box: bbox(allPts, 8),
    };
    const ycAt = (x) => { const i = Math.min(yc.length - 2, Math.floor(x / 20)), t = x / 20 - i; return yc[i] * (1 - t) + yc[i + 1] * t; };
    spec.drag.ref = +ycAt(f1).toFixed(1);
    Object.assign(spec.colors, Object.fromEntries(Object.entries(D.style).map(([c, v]) => [keyOf(c), spec.colors[keyOf(c)] && keyOf(c) !== 'track' && !['good', 'perfect', 'over'].includes(keyOf(c)) ? spec.colors[keyOf(c)] : v])));
    const mpts = ptsOf(grp.mark); if (mpts.length && Math.abs(Math.min(...mpts.map((q) => q[0])) + Math.max(...mpts.map((q) => q[0]))) / 2 > 40) note(name, 'Drag: Marke ist nicht um x = 0 gezeichnet');
  } else note(name, 'keine Drag-*.svg');

  const js = `// ${spec.name}: imported from the owner's SVGs (${dir}) by tools/hud-import.mjs. Do not edit by hand: change the SVGs
// and run the import again.
(function () {
  'use strict';
  globalThis.WidgetGarageRuntime.h.hud.build(${JSON.stringify(spec)});
})();
`;
  fs.writeFileSync(path.join(OUT, `${id}.js`), js);
  console.log('wrote', id, Object.keys(spec.parts).join(','), spec.drag ? '+drag' : '');
}
console.log('\nPROBLEMS');
for (const p of [...new Set(problems)]) console.log('- ' + p);
