// Editor operations on a design (version 2). Pure: every function returns a new design and leaves its input alone.
// Needs the runtime (core.js and the sets) loaded first; tested in test/ops.test.js.
import { all, find, listOf } from './tree.js';

const R = () => globalThis.WidgetGarageRuntime;
export const clone = (d) => structuredClone(d);
const clampS = (s) => Math.min(400, Math.max(20, Math.round(s * 10) / 10));
const round = (v) => Math.round(v * 10) / 10;

/** Every element of the design (no folders), front first. */
export const elements = (d) => all(d.tree).filter((n) => n.type === 'el');
export const partOf = (n) => R().PARTS[n.part];
export const kindOf = (n) => partOf(n)?.kind;

/** The box around elements on the 16:9 picture (reference pixels), or null when there are none. */
export function bbox(d, filter = () => true) {
  const list = elements(d).filter(filter);
  if (!list.length) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of list) {
    const r = R().rectOf(n);
    x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** The order of a set's parts from front to back, as its layout lists them. */
export function layoutOrder(setId) {
  const set = R().SETS[setId];
  const out = [];
  const walk = (list) => { for (const s of list) { if (typeof s === 'string') out.push(s); else if (s.children) walk(s.children); } };
  if (set) walk(set.layout);
  for (const p of R().partsOf(setId)) if (!out.includes(p.key)) out.push(p.key);
  return out;
}

/**
 * A new element of a part. It follows the project's palette when it comes from the project's own tacho or `adapt`
 * is set; otherwise it keeps the colours of its own tacho.
 */
export function newElement(d, partId, adapt = false) {
  const p = R().PARTS[partId];
  const own = p.set === d.base || adapt;
  return R().element(partId, own ? null : R().SETS[p.set].palette);
}

/** Puts `n` where its part sits relative to `ref` (an element of the same tacho), at the same size. */
function placeLike(n, ref) {
  const p = R().PARTS[n.part], q = R().PARTS[ref.part];
  const f = ref.s / 100;
  n.x = round(ref.x + (p.at[0] - q.at[0]) * f);
  n.y = round(ref.y + (p.at[1] - q.at[1]) * f);
  n.s = clampS(n.s * f);
  n.anchor = ref.anchor;
  return n;
}
/** An element of the design from tacho `setId` to place new parts of that tacho by (it may have been moved or sized). */
const refOf = (d, setId) => elements(d).find((n) => partOf(n).set === setId && partOf(n).kind === 'deco')
  ?? elements(d).find((n) => partOf(n).set === setId);

// ---------- Themes and palettes ----------

export function themePalette(setId, themeId, presetId) {
  const set = R().SETS[setId];
  if (!set) return { ...R().BLANK_PALETTE };
  const { parts, ...preset } = set.palettes?.[presetId] || {};
  return { ...set.palette, ...(set.themes?.[themeId]?.palette || {}), ...preset };
}

/** Which colour scheme of the tacho the palette matches, or '' when it was changed by hand. */
export function presetOf(d) {
  const set = R().SETS[d.base];
  if (!set?.palettes) return '';
  return Object.keys(set.palettes).find((id) => {
    const p = themePalette(d.base, d.theme, id);
    return R().ROLES.every((r) => p[r] === d.palette[r]);
  }) || '';
}

export function applyPalette(d, presetId) {
  const out = clone(d);
  out.palette = themePalette(d.base, d.theme, presetId);
  // Colours that follow no palette role (eyes, tongue ...) come from the preset's `parts` ("part.key"), else the default.
  const parts = R().SETS[d.base]?.palettes?.[presetId]?.parts || {};
  for (const { n } of R().flat(out.tree)) {
    const def = n.part && R().PARTS[n.part];
    if (!def || !n.part.startsWith(`${d.base}/`)) continue;
    const name = n.part.split('/')[1];
    for (const [key, [role]] of Object.entries(def.colors || {})) {
      if (role) continue;
      n.colors = { ...n.colors, [key]: parts[`${name}.${key}`] || null };
    }
  }
  return out;
}

const costumeFolderOf = (d) => all(d.tree).find((n) => n.type === 'folder' && n.costume) || null;

/** Whether the costume differs from what the theme brings (moved, sized, recoloured, parts added or taken away). */
export function costumeChanged(d) {
  const set = R().SETS[d.base];
  const folder = costumeFolderOf(d);
  const want = set?.themes?.[d.theme]?.costume || [];
  const have = folder ? folder.children.filter((n) => n.type === 'el') : [];
  if (have.length !== want.length || have.some((n) => !want.includes(partOf(n).key))) return true;
  const face = set?.costumeBefore && elements(d).find((n) => n.part === `${d.base}/${set.costumeBefore}`);
  return have.some((n) => {
    const ref = face ? placeLike({ ...n, x: 0, y: 0, s: 100 }, face) : { x: partOf(n).at[0], y: partOf(n).at[1], s: 100 };
    return Math.abs(n.x - ref.x) > 1 || Math.abs(n.y - ref.y) > 1 || Math.abs(n.s - ref.s) > 0.5 || n.o !== 100
      || Object.values(n.colors).some((c) => c) || n.visible === false;
  });
}

/**
 * Changes the theme: swaps the costume folder and the palette. Place, size and own colours of every other part stay.
 * New costume parts sit on the cat wherever the cat is now.
 */
export function applyTheme(d, themeId) {
  const set = R().SETS[d.base];
  const th = set?.themes?.[themeId];
  if (!th) return d;
  const out = clone(d);
  const preset = presetOf(d);
  out.theme = themeId;
  out.palette = themePalette(d.base, themeId, preset || 'original');
  const face = set.costumeBefore && elements(out).find((n) => n.part === `${d.base}/${set.costumeBefore}`);
  const make = (key) => {
    const n = R().element(`${d.base}/${key}`);
    return face ? placeLike(n, face) : n;
  };
  const kids = (th.costume || []).map(make);
  const folder = costumeFolderOf(out);
  if (folder) {
    if (kids.length) folder.children = kids;
    else listOf(out.tree, folder.id).splice(listOf(out.tree, folder.id).indexOf(folder), 1);
  } else if (kids.length) {
    const f = R().folder('folder.costume', kids, { costume: true });
    if (face) { const list = listOf(out.tree, face.id); list.splice(list.indexOf(find(out.tree, face.id)), 0, f); } else out.tree.unshift(f);
  }
  return out;
}

// ---------- Swapping a kind between tachos ----------

/** Where the parts of a kind come from: '' none, a tacho id, or 'mixed'. */
export function kindSource(d, kind) {
  const sets = [...new Set(elements(d).filter((n) => kindOf(n) === kind).map((n) => partOf(n).set))];
  return sets.length === 0 ? '' : sets.length === 1 ? sets[0] : 'mixed';
}
/** Tachos that have parts of this kind. */
export const setsWithKind = (kind) => Object.values(R().SETS).sort((a, b) => (a.order || 9) - (b.order || 9))
  .filter((s) => R().partsOf(s.id).some((p) => p.kind === kind)).map((s) => s.id);

/**
 * Swaps every part of `kind` for the parts of that kind from tacho `toSet` ('' takes them away).
 * The new parts take the place and about the size of the old ones (centre on centre) and follow the palette.
 */
export function swapKind(d, kind, toSet, { adapt = true } = {}) {
  const out = clone(d);
  const olds = elements(out).filter((n) => kindOf(n) === kind);
  if (toSet && olds.length && olds.every((n) => partOf(n).set === toSet)) return d;
  const keys = toSet ? layoutOrder(toSet).filter((k) => R().PARTS[`${toSet}/${k}`].kind === kind) : [];
  const news = keys.map((k) => newElement(out, `${toSet}/${k}`, adapt));
  if (news.length) {
    const oldBox = olds.length ? bbox(out, (n) => olds.includes(n)) : null;
    const ref = !olds.length && refOf(out, toSet);
    if (oldBox) {
      const tmp = { ...out, tree: news };
      const nb = bbox(tmp);
      // Every tacho is drawn at the size of the game's speedometer, so the new parts keep their own size times
      // the size the old ones had; they only shrink (to 60 %) to fit the old place.
      const s = olds.reduce((a, n) => a + n.s, 0) / olds.length / 100;
      const f = s * Math.min(1, Math.max(0.6, Math.min(oldBox.w / nb.w, oldBox.h / nb.h)));
      const ncx = nb.x + nb.w / 2, ncy = nb.y + nb.h / 2;
      const ocx = oldBox.x + oldBox.w / 2;
      // A flat part in place of a ring (a bar for a dial) would lie across the dial: it goes just above the old
      // place instead (below it when there is no room at the top of the picture).
      const nh = nb.h * f;
      let ocy = oldBox.y + oldBox.h / 2;
      if (nh < oldBox.h * 0.4) ocy = oldBox.y - nh / 2 - 8 >= nh / 2 ? oldBox.y - nh / 2 - 8 : oldBox.y + oldBox.h + nh / 2 + 8;
      for (const n of news) { n.x = round(ocx + (n.x - ncx) * f); n.y = round(ocy + (n.y - ncy) * f); n.s = clampS(100 * f); }
    } else if (ref) for (const n of news) placeLike(n, ref);
  }
  // Parts of the project's own tacho go where the first old one was in the layers; parts of another tacho go
  // to the front, so the own housing cannot cover them.
  let list = out.tree, at = 0;
  if (olds.length && toSet === d.base) { list = listOf(out.tree, olds[0].id); at = list.indexOf(olds[0]); }
  for (const n of olds) {
    const l = listOf(out.tree, n.id), i = l.indexOf(n);
    if (l === list && i < at) at--;
    l.splice(i, 1);
  }
  at = Math.max(0, Math.min(at, list.length));
  list.splice(at, 0, ...news);
  return out;
}

// ---------- The whole set: corner, size, mirror ----------

const movable = (d) => elements(d).filter((n) => !n.locked);
export const CORNERS = ['tl', 'tc', 'tr', 'bl', 'bc', 'br'];
export const MARGIN = { x: 35, y: 50 };

/** The corner the set sits in now. */
export function cornerOf(d) {
  const b = bbox(d);
  if (!b) return 'br';
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  return (cy < R().REF_H / 2 ? 't' : 'b') + (cx < R().REF_W / 3 ? 'l' : cx > (2 * R().REF_W) / 3 ? 'r' : 'c');
}

export function moveSetToCorner(d, corner, margin = MARGIN) {
  const out = clone(d);
  const b = bbox(out, (n) => !n.locked);
  if (!b) return d;
  const W = R().REF_W, H = R().REF_H;
  const tx = corner[1] === 'l' ? margin.x : corner[1] === 'r' ? W - margin.x - b.w : (W - b.w) / 2;
  const ty = corner[0] === 't' ? margin.y : H - margin.y - b.h;
  for (const n of movable(out)) { n.x = round(n.x + tx - b.x); n.y = round(n.y + ty - b.y); n.anchor = 'auto'; }
  return out;
}

/** The size of the set in per cent (the largest element's size). */
export const setSize = (d) => Math.round(Math.max(0, ...movable(d).map((n) => n.s)) || 100);

/** Scales the whole set around the corner it sits in, so it stays in that corner. */
export function scaleSet(d, factor) {
  const out = clone(d);
  const b = bbox(out, (n) => !n.locked);
  if (!b || !(factor > 0)) return d;
  const c = cornerOf(out);
  const px = c[1] === 'l' ? b.x : c[1] === 'r' ? b.x + b.w : b.x + b.w / 2;
  const py = c[0] === 't' ? b.y : b.y + b.h;
  for (const n of movable(out)) {
    const s = clampS(n.s * factor), f = s / n.s;
    n.x = round(px + (n.x - px) * f); n.y = round(py + (n.y - py) * f); n.s = s;
  }
  return out;
}

/** Mirrors the set to the other side of the picture (the layout flips, the parts stay readable). */
export function mirror(d) {
  const out = clone(d);
  for (const n of movable(out)) {
    const r = R().rectOf({ ...n, anchor: 'l' });
    n.x = round(R().REF_W - n.x - r.w);
    if (n.anchor === 'l') n.anchor = 'r'; else if (n.anchor === 'r') n.anchor = 'l';
  }
  return out;
}

/** Binds the colours of elements to the project's palette. */
export function adaptToPalette(d, ids) {
  const out = clone(d);
  for (const n of elements(out)) if (ids.includes(n.id)) for (const k of Object.keys(n.colors)) n.colors[k] = null;
  return out;
}

// ---------- Adding, duplicating ----------

/** Adds a part with its centre at x, y (reference pixels) on top of the layers. */
export function addPart(d, partId, at, adapt = false) {
  return addParts(d, [partId], at, adapt);
}
/** Adds parts as a group (a pack such as dial and needle): the group's centre at x, y, or their own place without `at`. */
export function addParts(d, partIds, at, adapt = false) {
  const out = clone(d);
  const news = partIds.map((id) => newElement(out, id, adapt));
  if (at) {
    const b = bbox({ ...out, tree: news });
    for (const n of news) { n.x = round(n.x + at.x - (b.x + b.w / 2)); n.y = round(n.y + at.y - (b.y + b.h / 2)); }
  }
  out.tree.unshift(...news);
  return { design: out, ids: news.map((n) => n.id) };
}

/** Copies elements (and folders) next to themselves, 20 px down and right. Returns the new ids. */
export function duplicate(d, ids) {
  const out = clone(d);
  const made = [];
  const copy = (n) => {
    const c = { ...structuredClone(n), id: R().newId() };
    if (c.type === 'el') { c.x = round(c.x + 20); c.y = round(c.y + 20); c.locked = false; }
    if (c.children) c.children = c.children.map(copy);
    return c;
  };
  for (const id of ids) {
    const n = find(out.tree, id);
    if (!n) continue;
    const list = listOf(out.tree, id);
    const c = copy(n);
    list.splice(list.indexOf(n), 0, c);
    made.push(c.id);
  }
  return { design: out, ids: made };
}

/** Elements copied from one design to paste into another: their own colours are written out. */
export function copyOut(d, ids) {
  return elements(d).filter((n) => ids.includes(n.id)).map((n) => {
    const c = structuredClone(n);
    for (const k of Object.keys(c.colors)) c.colors[k] = R().colorOf(n, k, d.palette);
    return c;
  });
}
export function paste(d, items) {
  const out = clone(d);
  const news = items.filter((n) => R().PARTS[n.part]).map((n) => ({ ...structuredClone(n), id: R().newId(), x: round(n.x + 20), y: round(n.y + 20), locked: false }));
  out.tree.unshift(...news);
  return { design: out, ids: news.map((n) => n.id) };
}

// ---------- Checks before the download ----------

/** Where the game draws its minimap (bottom left at 1920x1080). */
export const MINIMAP = { x: 40, y: 790, w: 260, h: 260 };

/**
 * Problems a design may have in the game: `outside` (partly off the picture), `minimap` (over the minimap),
 * `small` (text under 10 px at 1080p). Hidden elements are left out.
 */
export function exportChecks(d) {
  const out = [];
  const visible = (n) => {
    const path = [];
    const walk = (list, trail) => { for (const x of list) { if (x.id === n.id) { path.push(...trail, x); return true; } if (x.children && walk(x.children, [...trail, x])) return true; } return false; };
    walk(d.tree, []);
    return path.every((x) => x.visible !== false);
  };
  for (const n of elements(d)) {
    if (!visible(n) || n.o === 0) continue;
    const r = R().rectOf(n);
    const p = partOf(n);
    if (r.x < -2 || r.y < -2 || r.x + r.w > R().REF_W + 2 || r.y + r.h > R().REF_H + 2) out.push({ type: 'outside', id: n.id });
    const m = MINIMAP;
    if (r.x < m.x + m.w && r.x + r.w > m.x && r.y < m.y + m.h && r.y + r.h > m.y) out.push({ type: 'minimap', id: n.id });
    if (p.minText && p.minText * p.k * (n.s / 100) < 10) out.push({ type: 'small', id: n.id });
  }
  return out;
}

/** The tachos whose parts the design uses (the widget carries only these). */
export const usedSets = (d) => [...new Set(elements(d).map((n) => partOf(n)?.set).filter(Boolean))];
