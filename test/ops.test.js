import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from './setup.js';
import { all } from '../src/lib/tree.js';
import * as ops from '../src/lib/ops.js';

const partsOf = (d) => ops.elements(d).map((n) => n.part);

test('Kitty keeps the pirate tattoo in front of the face and behind all instruments', () => {
  const fresh = R.newDesign('kitty', 'pirate');
  const themed = ops.applyTheme(R.newDesign('kitty', 'nerd'), 'pirate');
  const old = structuredClone(fresh);
  [old.tree[3], old.tree[4]] = [old.tree[4], old.tree[3]];
  const upgraded = R.cleanDesign(old);
  for (const design of [fresh, themed, upgraded, R.cleanDesign(upgraded)]) {
    const keys = partsOf(design);
    const tattoo = keys.indexOf('kitty/tattoo');
    assert.ok(tattoo >= 0 && tattoo < keys.indexOf('kitty/face'));
    for (const key of ['pointer', 'scale', 'gear', 'speed', 'unit', 'boost', 'nitrous', 'delta']) {
      const i = keys.indexOf('kitty/' + key);
      assert.ok(i >= 0 && i < tattoo, key);
    }
  }
  const custom = structuredClone(old);
  custom.tree.reverse();
  assert.deepEqual(partsOf(R.cleanDesign(custom)), partsOf(custom));
});

test('a theme swaps the costume and the palette, the rest stays', () => {
  let d = R.newDesign('kitty', 'original');
  const speed = ops.elements(d).find((n) => n.part === 'kitty/speed');
  d = structuredClone(d);
  ops.elements(d).find((n) => n.part === 'kitty/speed').x = 100;
  const p = ops.applyTheme(d, 'pirate');
  assert.ok(partsOf(p).includes('kitty/tattoo') && partsOf(p).includes('kitty/patch'));
  assert.equal(p.palette.accent, R.SETS.kitty.themes.pirate.palette.accent);
  assert.equal(ops.elements(p).find((n) => n.part === 'kitty/speed').x, 100);
  assert.ok(!ops.costumeChanged(p));
  const n = ops.applyTheme(p, 'nerd');
  assert.ok(partsOf(n).includes('kitty/glasses') && !partsOf(n).includes('kitty/tattoo'));
  const o = ops.applyTheme(n, 'original');
  assert.ok(!all(o.tree).some((x) => x.costume));
  assert.ok(speed);
});

test('the costume follows the cat when the set was moved', () => {
  const d = ops.moveSetToCorner(R.newDesign('kitty', 'original'), 'tl');
  const p = ops.applyTheme(d, 'pirate');
  const face = ops.elements(p).find((n) => n.part === 'kitty/face');
  const tattoo = ops.elements(p).find((n) => n.part === 'kitty/tattoo');
  assert.ok(Math.abs(tattoo.x - face.x) < 300 && Math.abs(tattoo.y - face.y) < 300);
});

test('swapping a kind brings the parts of another tacho to the same place', () => {
  const d = R.newDesign('kitty', 'original');
  const before = ops.bbox(d, (n) => ops.kindOf(n) === 'nitrous');
  const s = ops.swapKind(d, 'nitrous', 'initiald');
  assert.equal(ops.kindSource(s, 'nitrous'), 'initiald');
  const after = ops.bbox(s, (n) => ops.kindOf(n) === 'nitrous');
  assert.ok(Math.abs(before.x + before.w / 2 - (after.x + after.w / 2)) < 1);
  assert.ok(after.y + after.h <= before.y + 1 || after.y >= before.y + before.h - 1 || Math.abs(after.y + after.h / 2 - (before.y + before.h / 2)) < 1, 'centred or beside the old place');
  for (const n of ops.elements(s).filter((x) => ops.kindOf(x) === 'nitrous')) assert.ok(Object.values(n.colors).every((c) => c === null));
  const off = ops.swapKind(s, 'nitrous', '');
  assert.equal(ops.kindSource(off, 'nitrous'), '');
  const back = ops.swapKind(off, 'nitrous', 'kitty');
  assert.equal(ops.kindSource(back, 'nitrous'), 'kitty');
  assert.equal(ops.elements(d).length, ops.elements(R.newDesign('kitty', 'original')).length, 'the input stays as it was');
});

test('every kind can be swapped between every tacho that has it', () => {
  for (const kind of R.KINDS) {
    for (const from of ops.setsWithKind(kind)) {
      for (const to of ops.setsWithKind(kind)) {
        const s = ops.swapKind(R.newDesign(from), kind, to);
        assert.equal(ops.kindSource(s, kind), to, `${kind} ${from} -> ${to}`);
      }
    }
  }
});

test('the set moves to a corner, scales there and mirrors', () => {
  const d = R.newDesign('initiald');
  const tl = ops.moveSetToCorner(d, 'tl');
  const b = ops.bbox(tl);
  assert.equal(Math.round(b.x), ops.MARGIN.x);
  assert.equal(Math.round(b.y), ops.MARGIN.y);
  assert.equal(ops.cornerOf(tl), 'tl');
  const big = ops.scaleSet(tl, 1.5);
  const bb = ops.bbox(big);
  assert.ok(Math.abs(bb.x - b.x) < 1 && Math.abs(bb.y - b.y) < 1 && bb.w > b.w * 1.4);
  assert.equal(ops.setSize(big), 150);
  const m = ops.mirror(d);
  assert.equal(ops.cornerOf(m), 'bl');
});

test('checks find parts off the picture, over the minimap and too small', () => {
  let d = R.newDesign('timemachine');
  assert.deepEqual(ops.exportChecks(d), []);
  d = structuredClone(d);
  const [a, b, c] = ops.elements(d).filter((n) => ops.partOf(n).minText);
  a.x = 1900; b.x = 100; b.y = 900; c.s = 20;
  const types = ops.exportChecks(d).map((x) => `${x.type}:${x.id}`);
  assert.ok(types.includes(`outside:${a.id}`));
  assert.ok(types.includes(`minimap:${b.id}`));
  assert.ok(types.includes(`small:${c.id}`));
});

test('parts are added, duplicated, pasted and bound to the palette', () => {
  const d = R.newDesign('kitty');
  const { design, ids } = ops.addPart(d, 'retro/speed', { x: 960, y: 540 });
  const n = ops.elements(design).find((x) => x.id === ids[0]);
  const r = R.rectOf(n);
  assert.ok(Math.abs(r.x + r.w / 2 - 960) < 1 && Math.abs(r.y + r.h / 2 - 540) < 1);
  assert.equal(n.colors.digits, R.SETS.retro.palette.text, 'a part from another tacho keeps its look');
  const a = ops.adaptToPalette(design, ids);
  assert.equal(ops.elements(a).find((x) => x.id === ids[0]).colors.digits, null);
  const dup = ops.duplicate(a, ids);
  assert.equal(ops.elements(dup.design).length, ops.elements(a).length + 1);
  const p = ops.paste(R.newDesign(''), ops.copyOut(a, ids));
  assert.equal(ops.elements(p.design)[0].colors.digits, a.palette.text, 'pasted parts keep the colours they had');
});
