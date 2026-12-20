// Builds the widget file for nfsu2.xyz: manifest, the runtime (core plus only the tachos the design uses),
// the design, and the glue to the game's read-only feeds. Tested in test/widget.test.js.
import { usedSets, themePalette } from './ops.js';

export const slug = (s) => (s || 'tacho').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tacho';
// JSON inside a <script> must not be able to close it.
const safe = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const short = (s, max) => (s.length <= max ? s : `${s.slice(0, max - 1).trimEnd()}…`);

/** The name a design shows when it has none of its own. */
export function designName(design) {
  const R = globalThis.WidgetGarageRuntime;
  return design.name || R.SETS[design.base]?.name || 'Tacho';
}


// English texts of the in-game settings; the garage passes them in the user's language (labelsOf in ui/actions.js).
export const EN = {
  bestLap: 'BEST LAP', groupGeneral: 'General', groupLook: 'Colours', groupDrag: 'Drag races', groupShow: 'Show',
  units: 'Speed unit', unitAuto: 'As in the game', size: 'Size', preset: 'Colour preset', asDesigned: 'As designed',
  custom: 'Own colours', customHelp: 'Use the colours below instead of the preset.',
  good: 'Good shift', perfect: 'Perfect shift', over: 'Over rev',
  goodFrom: 'Good from', perfectFrom: 'Perfect from', overFrom: 'Over rev from', zoneHelp: 'Revs against the red line.',
  beep: 'Beep in the perfect window', beepHelp: 'A short tone when the revs reach the perfect window in a drag race.',
  toggle: 'Show / hide', nextPreset: 'Next colour preset',
  roles: {}, presets: {}, parts: {},
};
// parts that can be switched on and off in the game, by the name of their part in the set
const EXTRAS = { speedbreaker:['speedbreaker'], pursuit:['pursuit'], tollbooth:['tollbooth'], speedtrap:['speedtrap'], customtext: ['customtext'], clock: ['clock'], delta: ['delta'], shift: ['shift'], shiftleft: ['shiftleft'], boost: ['boost'], nitrous: ['nitrous', 'nosbar'], lamps: ['lamps'] };
const hex6 = (c) => { c = String(c || '').toLowerCase(); return /^#[0-9a-f]{6}$/.test(c) ? c : /^#[0-9a-f]{3}$/.test(c) ? `#${[...c.slice(1)].map((x) => x + x).join('')}` : '#ffffff'; };

/** The settings the widget offers in the game (F9 > Settings > Widgets) and what the widget needs to apply them. */
export function widgetSettings(design, L = EN) {
  const R = globalThis.WidgetGarageRuntime;
  const set = R.SETS[design.base] || {};
  const nodes = R.flat(design.tree).map((x) => x.n).filter((n) => n.type === 'el' && R.PARTS[n.part]);
  const nameOf = (n) => n.part.split('/')[1];
  const lbl = (s) => short(String(s), 48);
  const out = [];
  out.push({ key: 'units', label: lbl(L.units), type: 'select', default: design.settings.units, group: L.groupGeneral,
    options: [{ value: 'auto', label: lbl(L.unitAuto) }, { value: 'kmh', label: 'km/h' }, { value: 'mph', label: 'mph' }] });
  out.push({ key: 'scale', label: lbl(L.size), type: 'number', min: 50, max: 200, step: 5, default: 100, unit: '%', group: L.groupGeneral });
  if(nodes.some(n=>nameOf(n)==='customtext'))out.push({key:'customText',label:'Custom text',type:'text',maxLength:32,default:String(design.settings.customText??'LCD CLUSTER').slice(0,32),group:L.groupGeneral});
  // colour presets of the tacho, each as its palette and the colours that follow no role
  const presets = Object.keys(set.palettes || {});
  const pre = Object.fromEntries(presets.map((id) => [id, { palette: themePalette(design.base, design.theme, id), parts: set.palettes[id].parts || {} }]));
  if (presets.length) out.push({ key: 'preset', label: lbl(L.preset), type: 'select', default: 'design', group: L.groupLook,
    options: [{ value: 'design', label: lbl(L.asDesigned) }, ...presets.slice(0, 31).map((id) => ({ value: id, label: lbl(L.presets[id] || id) }))] });
  // own colours: the palette roles the design uses
  const roles = R.ROLES.filter((r) => nodes.some((n) => Object.values(R.PARTS[n.part].colors).some(([role]) => role === r)));
  out.push({ key: 'custom', label: lbl(L.custom), type: 'bool', default: false, help: L.customHelp, group: L.groupLook });
  for (const r of roles) out.push({ key: `c_${r}`, label: lbl(L.roles[r] || r), type: 'color', default: hex6(design.palette[r]), group: L.groupLook });
  // drag races: rating colours, limits, beep
  const drag = nodes.filter((n) => ['shift', 'shiftleft'].includes(nameOf(n)) && R.PARTS[n.part].colors.perfect);
  if (drag.length) {
    for (const z of ['good', 'perfect', 'over']) out.push({ key: `z_${z}`, label: lbl(L[z]), type: 'color', group: L.groupDrag,
      default: hex6(drag[0].colors?.[z] || R.PARTS[drag[0].part].colors[z][1]) });
    const st = design.settings;
    out.push({ key: 'shiftGood', label: lbl(L.goodFrom), type: 'number', min: 70, max: 99, step: 1, unit: '%', default: st.shiftGood ?? 90, help: L.zoneHelp, group: L.groupDrag });
    out.push({ key: 'shiftPerfect', label: lbl(L.perfectFrom), type: 'number', min: 71, max: 100, step: 1, unit: '%', default: st.shiftPerfect ?? 97, help: L.zoneHelp, group: L.groupDrag });
    out.push({ key: 'shiftOver', label: lbl(L.overFrom), type: 'number', min: 100, max: 120, step: 1, unit: '%', default: st.shiftOver ?? 103, help: L.zoneHelp, group: L.groupDrag });
    out.push({ key: 'beep', label: lbl(L.beep), type: 'bool', default: false, help: L.beepHelp, group: L.groupDrag });
  }
  // switches for the extras the design has
  const extras = [];
  for (const [key, names] of Object.entries(EXTRAS)) {
    const has = nodes.filter((n) => names.includes(nameOf(n)) || R.PARTS[n.part].mwGroup===key);
    if (!has.length) continue;
    extras.push(key);
    out.push({ key: `show_${key}`, label: lbl(L.parts[key] || key), type: 'bool', default: has.some((n) => n.visible !== false), group: L.groupShow });
  }
  for (const o of out) { if (o.help) o.help = short(o.help, 120); o.group = short(o.group, 40); }
  return { settings: out.slice(0, 48), presets, pre, roles, extras };
}

/**
 * sources: { core: text of runtime/core.js, sets: { id: text of runtime/sets/<id>.js } }.
 * labels: texts the parts show in the user's language (bestLap).
 */
export function widgetHtml(design, sources, labels = {}) {
  const R0 = globalThis.WidgetGarageRuntime;
  const name = designName(design).slice(0, 60);
  const sets = usedSets(design).filter((id) => sources.sets[id]);
  const runtime = [sources.core, ...sets.map((id) => sources.sets[id])].join('\n');
  // Artwork credits of the tachos used (e.g. an illustration a set is drawn after) travel with the widget.
  const credits = sets.map((id) => globalThis.WidgetGarageRuntime?.SETS[id]?.credit).filter(Boolean)
    .map((c) => `${c.role === 'idea' ? 'Idea' : c.role === 'illustration' ? 'Illustration' : 'Artwork'}: ${c.name} (${c.work}) ${c.url}`);
  const L = { ...EN, ...labels };
  const S = widgetSettings(design, L);
  const manifest = {
    manifestVersion: 1,
    id: `widgetgarage.${slug(name)}`.slice(0, 64),
    name,
    version: '1.0.0',
    author: 'Widget Garage',
    // nfsu2.xyz allows 160 characters; the full credits are also in the comments at the top of the file.
    description: short(['Made with Widget Garage.', ...credits.map((c) => c.replace(/ https?:\S+$/, ''))].join(' '), 160),
    games: [design.settings.game === 'mw' ? 'mw' : 'ug2'],
    layer: 'overlay',
    feeds: ['car', 'standings'],
    rateHz: 60,
    showWhenHudHidden: !!design.settings.showHidden,
    capabilities: ['beep', 'storage'],
    settings: S.settings,
    hotkeys: [{ id: 'toggle', label: short(L.toggle, 48), default: `Alt+${design.settings.hotkey || 'K'}` },
      ...(S.presets.length > 1 ? [{ id: 'preset', label: short(L.nextPreset, 48), default: `Alt+Shift+${design.settings.hotkey || 'K'}` }] : [])],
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
  // what the in-game settings need: presets (palette + colours without a role), roles, switchable extras
  const PRE = ${safe(S.pre)}, ROLES = ${safe(S.roles)}, EXTRAS = ${safe(Object.fromEntries(S.extras.map((k) => [k, [...new Set([...EXTRAS[k], ...Object.values(R0.PARTS).filter(p=>p.mwGroup===k).map(p=>p.key)])]])))};
  const PRESETS = ${safe(S.presets)}, HUDSET = ${(R0.SETS[design.base]?.order ?? 0) >= 80 && (R0.SETS[design.base]?.order ?? 0) < 90};
  const originalVisibility = new Map(R.flat(design.tree).map(({n}) => [n.id, n.visible !== false]));
  const root = document.getElementById('hud');
  const hud = R.createHud(root, design, { game: api.game });
  hud.setLabels({bestLap: api.game === 'mw' ? 'SECTOR DELTA' : ${safe(L.bestLap)}});
  let cfg = { units: design.settings.units, scale: 100, preset: 'design', ...(api.settings || {}) };
  // the preset hotkey picks a preset on its own; it is kept and dropped again when the preset setting changes
  let picked = null;
  try { picked = api.getKV && api.getKV('preset'); } catch (e) { picked = null; }
  const nameOf = (n) => String(n.part || '').split('/')[1];
  function build() {
    const d = JSON.parse(JSON.stringify(design));
    const pid = picked || cfg.preset;
    const all = R.flat(d.tree).map((x) => x.n).filter((n) => n.type === 'el' && R.PARTS[n.part]);
    if (pid && PRE[pid]) {
      d.palette = { ...PRE[pid].palette };
      for (const n of all) {
        if (!n.part.startsWith(d.base + '/')) continue;
        for (const [key, [role]] of Object.entries(R.PARTS[n.part].colors)) if (!role) n.colors = { ...n.colors, [key]: PRE[pid].parts[nameOf(n) + '.' + key] || null };
      }
    }
    if (cfg.custom) for (const r of ROLES) if (cfg['c_' + r]) d.palette[r] = cfg['c_' + r];
    for (const n of all) {
      if (['shift', 'shiftleft'].includes(nameOf(n))) for (const z of ['good', 'perfect', 'over']) if (cfg['z_' + z]) n.colors = { ...n.colors, [z]: cfg['z_' + z] };
      for (const [key, names] of Object.entries(EXTRAS)) if (names.includes(nameOf(n)) && cfg['show_' + key] !== undefined) n.visible = !!cfg['show_' + key] && (!R.PARTS[n.part].mwGroup || originalVisibility.get(n.id));
    }
    d.settings = { ...d.settings, units: cfg.units || d.settings.units, ...(cfg.customText!==undefined?{customText:String(cfg.customText).slice(0,32)}:{}) };
    for (const k of ['shiftGood', 'shiftPerfect', 'shiftOver']) if (cfg[k] !== undefined) d.settings[k] = cfg[k];
    return R.cleanDesign(d);
  }
  let shown = build();
  hud.sync(shown);
  let layout = { width: innerWidth, height: innerHeight, rect: [0, 0, 1, 1] };
  function place() {
    const r = layout.rect || [0, 0, 1, 1];
    const w = layout.width || innerWidth, h = layout.height || innerHeight;
    const pw = r[2] * w, ph = r[3] * h;
    // Size scales around the bottom right corner, where a speedometer sits; a heads-up display around the bottom middle.
    const k = Math.min(200, Math.max(50, Number(cfg.scale) || 100)) / 100, fx = HUDSET ? 0.5 : 1;
    const u = (ph / R.REF_H) * k;
    hud.place(u, [r[0] * w + (pw - pw * k) * fx, r[1] * h + ph - ph * k], pw * k);
  }
  const refresh = () => { shown = build(); hud.sync(shown); place(); };
  api.on('layout', (l) => { if (l) { layout = l; place(); } });
  api.on('settings', (s) => {
    const before = cfg.preset;
    cfg = { ...cfg, ...(s || {}) };
    if (cfg.preset !== before && picked) { picked = null; try { api.setKV && api.setKV('preset', null); } catch (e) {} }
    refresh();
  });
  addEventListener('resize', place);
  place();
  let userOn = true;
  api.on('hotkey', (id) => {
    if (id === 'toggle') userOn = !userOn;
    if (id === 'preset' && PRESETS.length) {
      const cur = picked || cfg.preset, i = PRESETS.indexOf(cur);
      picked = PRESETS[(i + 1) % PRESETS.length];
      try { api.setKV && api.setKV('preset', picked); } catch (e) {}
      refresh();
    }
  });
  // MW supplies discrete sector comparisons, not continuous UG2 lap timing.
  let mwSector = null, mwTrack = null;
  api.on('standings', (m) => {
    if (api.game !== 'mw') return;
    if (!m?.active || mwTrack !== m.track) mwSector = null;
    mwTrack = m?.active ? m.track : null;
  });
  api.on('sector', (m) => {
    if (api.game !== 'mw' || !m?.valid || !Number.isFinite(m.deltaMs)) { mwSector = null; return; }
    if (mwTrack !== null && m.track !== mwTrack) return;
    mwSector = { delta: m.deltaMs / 1000, lap: m.lap };
  });
  function mwCar(c) {
    if (api.game !== 'mw') return c;
    if (!c.state.race || c.state.countdown) mwSector = null;
    return { ...c, previewDelta: mwSector?.delta ?? null };
  }
  api.on('car-info', (m) => { if (m) hud.setInfo(m); });
  // a short tone when the revs reach the perfect window in a drag race (once per window, never repeating)
  let lastZone = '';
  function beep(c) {
    const st = c.state, drag = st.race && c.race && c.race.kind === 'drag';
    const zones = R.h.zonesOf(shown.settings), redline = c.rpmRedline || (c.rpmMax || 8000) * 0.88;
    const zone = drag ? R.h.shiftZone({ rpm: c.rpm || 0, redline, gear: c.gear || 0, zones }).zone : '';
    if (cfg.beep && zone === 'perfect' && lastZone !== 'perfect' && api.beep) api.beep(1320, 90, 0.18);
    lastZone = zone;
  }
  api.on('car', (c) => {
    if (!c || !c.state) return;
    c = mwCar(c);
    const st = c.state;
    const hidden = st.photo || st.drone || st.skate;
    const show = userOn && !!c.car && st.world && !st.menu && !st.replay && !st.cutscene && (${!!design.settings.showHidden} || !hidden);
    root.classList.toggle('off', !show);
    if (show) hud.update(c);
    beep(c);
  });
})();
</script>
</body>
</html>
`;
}
