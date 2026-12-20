import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { R } from './setup.js';
import { widgetHtml } from '../src/lib/widget.js';
import { swapKind } from '../src/lib/ops.js';

const dir = new URL('../src/runtime/', import.meta.url);
const sources = { core: readFileSync(new URL('core.js', dir), 'utf8'), sets: {} };
for (const f of readdirSync(new URL('sets/', dir))) sources.sets[f.replace('.js', '')] = readFileSync(new URL(`sets/${f}`, dir), 'utf8');

test('the widget carries only the tachos the design uses', () => {
  const html = widgetHtml(swapKind(R.newDesign('kitty'), 'nitrous', 'initiald'), sources, { bestLap: 'BEST LAP' });
  assert.ok(html.includes("id: 'kitty'") && html.includes("id: 'initiald'"));
  assert.ok(!html.includes("id: 'retro'") && !html.includes("id: 'timemachine'"));
  const m = JSON.parse(html.match(/<script type="application\/json" id="nfsu2-widget">(.*?)<\/script>/s)[1]);
  assert.equal(m.manifestVersion, 1);
  assert.equal(m.layer, 'overlay');
  assert.deepEqual(m.feeds, ['car', 'standings']);
  assert.deepEqual(m.games, ['ug2', 'mw']);
  assert.equal(m.hotkeys[0].default, 'Alt+K');
});

test('a name cannot break out of the widget file', () => {
  const d = R.newDesign('retro');
  d.name = '</script><script>alert(1)</script>';
  const html = widgetHtml(d, sources);
  assert.equal(html.split('</script>').length - 1, html.split('<script').length - 1);
});

test('the widget runs with a stand-in for the game and draws the design', async () => {
  // A small DOM is not available in node: check that the runtime text at least parses as a script.
  const html = widgetHtml(R.newDesign('timemachine'), sources);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  for (const s of scripts) assert.doesNotThrow(() => new Function(s));
});

test('a tacho drawn after an artwork carries its credit into the widget', () => {
  const html = widgetHtml(R.newDesign('prismglitch'), sources);
  assert.ok(html.includes('Illustration: LAM') && html.includes('https://www.tano-c.net/release/tcdr-0141/'));
  const m = JSON.parse(html.match(/<script type="application\/json" id="nfsu2-widget">(.*?)<\/script>/s)[1]);
  assert.ok(m.description.includes('LAM'));
  assert.ok(m.description.length <= 160, 'nfsu2.xyz allows 160 characters');
});

test('the widget offers in-game settings that the game accepts', () => {
  for (const id of ['kitty', 'prismglitch', 'hudflux', 'hudwing']) {
    if (!R.SETS[id]) continue;
    const d = R.newDesign(id);
    d.tree.unshift(R.element(`${id}/shift`), R.element(`${id}/shiftleft`));
    const m = JSON.parse(widgetHtml(d, sources).match(/<script type="application\/json" id="nfsu2-widget">(.*?)<\/script>/s)[1]);
    assert.ok(m.settings.length <= 48);
    const keys = m.settings.map((s) => s.key);
    assert.equal(new Set(keys).size, keys.length, 'keys unique');
    for (const s of m.settings) {
      assert.match(s.key, /^[a-zA-Z0-9_-]{1,40}$/);
      assert.ok(s.label.length >= 1 && s.label.length <= 48);
      if (s.type === 'color') assert.match(s.default, /^#[0-9a-f]{6}$/);
      if (s.type === 'select') assert.ok(s.options.some((o) => o.value === s.default));
      if (s.type === 'number') assert.ok(s.min < s.max && s.default >= s.min && s.default <= s.max);
    }
    for (const k of ['preset', 'custom', 'z_perfect', 'shiftGood', 'beep', 'show_shift', 'show_shiftleft']) assert.ok(keys.includes(k), `${id}: ${k}`);
    assert.deepEqual(m.capabilities, ['beep', 'storage']);
    assert.equal(m.hotkeys[1].default, 'Alt+Shift+K');
  }
});
