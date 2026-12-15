import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from './setup.js';
import { all } from '../src/lib/tree.js';
import { elements } from '../src/lib/ops.js';

test('every tacho makes a new design whose parts sit on the picture', () => {
  for (const id of Object.keys(R.SETS)) {
    for (const theme of Object.keys(R.SETS[id].themes)) {
      const d = R.newDesign(id, theme);
      assert.equal(d.base, id);
      assert.ok(elements(d).length > 3, `${id} has parts`);
      for (const n of elements(d)) {
        const r = R.rectOf(n);
        assert.ok(r.x >= -5 && r.y >= -30 && r.x + r.w <= 1925 && r.y + r.h <= 1085, `${n.part} at ${r.x},${r.y} ${r.w}x${r.h}`);
      }
    }
  }
});

test('every part names a known kind and colour roles of the palette', () => {
  for (const p of Object.values(R.PARTS)) {
    assert.ok([...R.KINDS, 'deco', 'costume'].includes(p.kind), `${p.id} kind ${p.kind}`);
    for (const [key, [role, dflt]] of Object.entries(p.colors)) {
      assert.ok(role === null || R.ROLES.includes(role), `${p.id} ${key} role ${role}`);
      assert.match(dflt, /^#[0-9a-f]{6}$/i);
    }
    assert.equal(typeof p.svg(), 'string');
  }
});

test('an empty project has no parts and the blank palette', () => {
  const d = R.newDesign('');
  assert.equal(d.tree.length, 0);
  assert.deepEqual(d.palette, R.BLANK_PALETTE);
});

test('a design file can only carry known parts, sane numbers and real colours', () => {
  const d = R.newDesign('initiald');
  const evil = JSON.parse(JSON.stringify(d));
  const el = all(evil.tree).find((n) => n.part === 'initiald/speed');
  evil.tree.push({ type: 'el', part: 'nope/script', x: 1 });
  el.colors.digits = 'red;background:url(x)';
  el.x = 1e9;
  el.onclick = 'alert(1)';
  evil.palette.accent = 'url(javascript:1)';
  const c = R.cleanDesign(evil);
  assert.equal(elements(c).length, elements(d).length);
  const s = all(c.tree).find((n) => n.part === 'initiald/speed');
  assert.equal(s.colors.digits, null);
  assert.equal(s.x, 2 * R.REF_W);
  assert.equal(s.onclick, undefined);
  assert.equal(c.palette.accent, R.SETS.initiald.palette.accent);
  assert.throws(() => R.cleanDesign({ app: 'other' }));
});

test('Kitty replaces a legacy pirate hat on the forehead and preserves later tattoo edits', () => {
  const d = R.newDesign('kitty', 'pirate');
  const tattoo = design => elements(design).find(n => n.part === 'kitty/tattoo');
  const pos = design => [tattoo(design).x, tattoo(design).y];
  for (const [x, y] of [[1641.2, 801.2], [1633.3, 767.7]]) {
    const old = structuredClone(d);
    Object.assign(tattoo(old), { part: 'kitty/hat', x, y });
    const restored = R.cleanDesign(old);
    assert.ok(!elements(restored).some(n => n.part === 'kitty/hat'));
    assert.deepEqual(pos(restored), pos(d));
    tattoo(restored).y += 15;
    assert.deepEqual(pos(R.cleanDesign(restored)), pos(restored));
  }
});

test('a version 1 Kitty design becomes Kitty with a theme', () => {
  const v1 = { app: 'widget-garage', version: 1, style: 'pirate', name: 'Old', settings: { units: 'mph' },
    tree: [{ type: 'folder', key: 'folder.cat', children: [{ type: 'el', kind: 'face', x: 1500, y: 780, s: 100, o: 100, colors: { fur: '#aeaeae', lines: '#ff0000' } }] }] };
  const d = R.cleanDesign(v1);
  assert.equal(d.base, 'kitty');
  assert.equal(d.theme, 'pirate');
  const face = elements(d)[0];
  assert.equal(face.part, 'kitty/face');
  assert.equal(face.colors.fur, null, 'a default colour follows the palette');
  assert.equal(face.colors.lines, '#ff0000');
});

test('an old one-piece Cluster housing turns into the three new housing parts', () => {
  const d = R.cleanDesign({ app: 'widget-garage', version: 2, base: 'cluster', tree: [{ type: 'el', part: 'cluster/housing', x: 100, y: 200, s: 100 }] });
  assert.deepEqual(d.tree.map((n) => n.part), ['cluster/caseleft', 'cluster/casemid', 'cluster/caseright']);
  assert.equal(d.tree[0].x, 104);
});

test('fonts and turning pass cleanDesign only in a safe form, and only fonts in use travel', async () => {
  const { FONTS } = await import('../src/lib/fonts.js');
  const d = R.newDesign('kitty', 'original');
  const speed = all(d.tree).find((n) => n.part === 'kitty/speed');
  const gear = all(d.tree).find((n) => n.part === 'kitty/gear');
  const unit = all(d.tree).find((n) => n.part === 'kitty/unit');
  speed.font = { f: 'lcd', s: 120 };
  speed.r = 15;
  gear.font = { f: 's:Bahnschrift', s: 100 };
  unit.font = { f: 'u-evil', s: 9999 };
  d.fonts = { lcd: FONTS.lcd, sport: FONTS.sport, 'u-evil': { name: 'x', data: 'data:font/woff;base64,AA");}body{background:red' } };
  const c = R.cleanDesign(d);
  const cs = all(c.tree).find((n) => n.part === 'kitty/speed');
  assert.deepEqual(cs.font, { f: 'lcd', s: 120 });
  assert.equal(cs.r, 15);
  assert.equal(all(c.tree).find((n) => n.part === 'kitty/gear').font.f, 's:Bahnschrift');
  assert.equal(all(c.tree).find((n) => n.part === 'kitty/unit').font, undefined, 'a broken font file is dropped');
  assert.deepEqual(Object.keys(c.fonts), ['lcd'], 'an unused font does not travel');
  const bad = R.cleanDesign({ ...d, tree: [{ ...speed, font: { f: 's:Arial";}*{x:y', s: 100 }, r: 900 }] });
  assert.equal(all(bad.tree)[0].font, undefined);
  assert.equal(all(bad.tree)[0].r, 180);
});

test('the Kitty shift light is a drag part: a new one shows only in drag races', () => {
  const n = R.element('kitty/shift');
  assert.equal(R.PARTS['kitty/shift'].kind, 'shift');
  assert.equal(n.show, 'drag');
  assert.equal(R.element('kitty/speed').show, 'always');
});
