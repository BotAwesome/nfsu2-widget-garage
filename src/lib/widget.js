// Builds the widget file for nfsu2.xyz: manifest, the runtime (core plus only the tachos the design uses),
// the design, and the glue to the game's read-only feeds. Tested in test/widget.test.js.
import { usedSets } from './ops.js';

export const slug = (s) => (s || 'tacho').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tacho';
// JSON inside a <script> must not be able to close it.
const safe = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const short = (s, max) => (s.length <= max ? s : `${s.slice(0, max - 1).trimEnd()}…`);

/** The name a design shows when it has none of its own. */
export function designName(design) {
  const R = globalThis.WidgetGarageRuntime;
  return design.name || R.SETS[design.base]?.name || 'Tacho';
}

/**
 * sources: { core: text of runtime/core.js, sets: { id: text of runtime/sets/<id>.js } }.
 * labels: texts the parts show in the user's language (bestLap).
 */
export function widgetHtml(design, sources, labels = {}) {
  const name = designName(design).slice(0, 60);
  const sets = usedSets(design).filter((id) => sources.sets[id]);
  const runtime = [sources.core, ...sets.map((id) => sources.sets[id])].join('\n');
  // Artwork credits of the tachos used (e.g. an illustration a set is drawn after) travel with the widget.
  const credits = sets.map((id) => globalThis.WidgetGarageRuntime?.SETS[id]?.credit).filter(Boolean)
    .map((c) => `${c.role === 'illustration' ? 'Illustration' : 'Artwork'}: ${c.name} (${c.work}) ${c.url}`);
  const manifest = {
    manifestVersion: 1,
    id: `widgetgarage.${slug(name)}`.slice(0, 64),
    name,
    version: '1.0.0',
    author: 'Widget Garage',
    // nfsu2.xyz allows 160 characters; the full credits are also in the comments at the top of the file.
    description: short(['Made with Widget Garage.', ...credits.map((c) => c.replace(/ https?:\S+$/, ''))].join(' '), 160),
    games: ['ug2'],
    layer: 'overlay',
    feeds: ['car'],
    rateHz: 60,
    showWhenHudHidden: false,
    settings: [
      { key: 'units', label: 'Speed unit', type: 'select', default: design.settings.units,
        options: [{ value: 'auto', label: 'As in the game' }, { value: 'kmh', label: 'km/h' }, { value: 'mph', label: 'mph' }] },
      { key: 'scale', label: 'Size', type: 'number', min: 50, max: 200, step: 5, default: 100, unit: '%' },
    ],
    hotkeys: [{ id: 'toggle', label: 'Show / hide', default: `Alt+${design.settings.hotkey || 'K'}` }],
  };
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>${name.replace(/[<&]/g, '')}</title>
<!-- Made with Widget Garage. Draws only from the read-only feeds of window.nfsu2Widget. -->${credits.map((c) => `\n<!-- ${c.replace(/--/g, '-')} -->`).join('')}
<script type="application/json" id="nfsu2-widget">${safe(manifest)}</script>
<style>
  html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: transparent; pointer-events: none; user-select: none; }
  #hud { position: absolute; inset: 0; transition: opacity 0.2s; }
  #hud.off { opacity: 0; }
</style>
</head>
<body>
<div id="hud" class="off"></div>
<script>
${runtime.replace(/<\/script/gi, '<\\/script')}
</script>
<script>
(() => {
  'use strict';
  const api = window.nfsu2Widget;
  if (!api) return;
  const R = globalThis.WidgetGarageRuntime;
  const design = R.cleanDesign(${safe(design)});
  const root = document.getElementById('hud');
  const hud = R.createHud(root, design);
  hud.setLabels(${safe(labels)});
  let cfg = { units: design.settings.units, scale: 100, ...(api.settings || {}) };
  let layout = { width: innerWidth, height: innerHeight, rect: [0, 0, 1, 1] };
  function place() {
    const r = layout.rect || [0, 0, 1, 1];
    const w = layout.width || innerWidth, h = layout.height || innerHeight;
    const pw = r[2] * w, ph = r[3] * h;
    // Size scales around the bottom right corner, where the speedometer sits.
    const k = Math.min(200, Math.max(50, Number(cfg.scale) || 100)) / 100;
    const u = (ph / R.REF_H) * k;
    hud.place(u, [r[0] * w + pw - pw * k, r[1] * h + ph - ph * k], pw * k);
  }
  api.on('layout', (l) => { if (l) { layout = l; place(); } });
  api.on('settings', (s) => { cfg = { ...cfg, ...(s || {}) }; design.settings.units = cfg.units; hud.sync(design); place(); });
  addEventListener('resize', place);
  place();
  let userOn = true;
  api.on('hotkey', (id) => { if (id === 'toggle') userOn = !userOn; });
  api.on('car-info', (m) => { if (m) hud.setInfo(m); });
  api.on('car', (c) => {
    if (!c || !c.state) return;
    const st = c.state;
    const show = userOn && !!c.car && st.world && !st.menu && !st.photo && !st.drone && !st.skate && !st.replay && !st.cutscene;
    root.classList.toggle('off', !show);
    if (show) hud.update(c);
  });
})();
</script>
</body>
</html>
`;
}
