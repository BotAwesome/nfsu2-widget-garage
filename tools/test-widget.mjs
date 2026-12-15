// Builds one widget with several tachos side by side, to test them in the game at once.
// usage: node tools/test-widget.mjs [set ids...]   → test-widgets/test-<ids>.html
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { R } from '../test/setup.js';
import { bbox, elements, swapKind } from '../src/lib/ops.js';
import { widgetHtml } from '../src/lib/widget.js';

const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['prismglitch', 'kitty', 'sakurasamurai', 'ember', 'kitsunespirit'];
const W = R.REF_W, H = R.REF_H, GAP = 24, slot = (W - GAP * (ids.length + 1)) / ids.length;
const tree = [];
ids.forEach((id, i) => {
  const set = R.SETS[id];
  const d = swapKind(R.newDesign(id, Object.keys(set.themes)[0]), 'delta', '');
  // Colours bound to the set's palette become fixed colours, so every tacho keeps its own.
  for (const n of elements(d)) {
    const defs = R.PARTS[n.part].colors || {};
    for (const k of Object.keys(n.colors || {})) if (!n.colors[k] && defs[k]) n.colors[k] = defs[k][0] ? d.palette[defs[k][0]] : defs[k][1];
  }
  const b = bbox(d);
  const f = Math.min(slot / b.w, (H * 0.45) / b.h);
  const x0 = GAP + i * (slot + GAP) + (slot - b.w * f) / 2, y0 = H - 40 - b.h * f;
  for (const n of elements(d)) { n.x = Math.round((n.x - b.x) * f + x0); n.y = Math.round((n.y - b.y) * f + y0); n.s = Math.round(n.s * f); n.anchor = 'auto'; }
  const walk = (list) => list.forEach((n) => { n.id = `t${i}${n.id}`; if (n.children) walk(n.children); });
  walk(d.tree);
  tree.push({ id: `tf${i}`, type: 'folder', key: 'folder.gauges', name: set.name, open: true, visible: true, locked: false, children: d.tree });
});
const base = R.newDesign(ids[0], Object.keys(R.SETS[ids[0]].themes)[0]);
const design = R.cleanDesign({ ...base, name: `Test ${ids.map((id) => R.SETS[id].name).join(', ')}`, tree });
const core = readFileSync(new URL('../src/runtime/core.js', import.meta.url), 'utf8');
const sets = {};
for (const f of readdirSync(new URL('../src/runtime/sets/', import.meta.url))) sets[f.replace('.js', '')] = readFileSync(new URL(`../src/runtime/sets/${f}`, import.meta.url), 'utf8');
const out = new URL(`../test-widgets/test-${ids.length}-tachos.html`, import.meta.url);
writeFileSync(out, widgetHtml(design, { core, sets }, { bestLap: 'Best lap' }));
console.log(out.pathname, elements(design).length, 'parts');
