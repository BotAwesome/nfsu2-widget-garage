import{d as e,u as t}from"./ops-5lYgOYRe.js";import{t as n}from"./preload-helper-DUTjbZNf.js";var r=e=>(e||`tacho`).toLowerCase().normalize(`NFKD`).replace(/[\u0300-\u036f]/g,``).replace(/[^a-z0-9]+/g,`-`).replace(/^-|-$/g,``)||`tacho`,i=e=>JSON.stringify(e).replace(/</g,`\\u003c`).replace(/\u2028/g,`\\u2028`).replace(/\u2029/g,`\\u2029`),a=(e,t)=>e.length<=t?e:`${e.slice(0,t-1).trimEnd()}…`;function o(e){let t=globalThis.WidgetGarageRuntime;return e.name||t.SETS[e.base]?.name||`Tacho`}var s={bestLap:`BEST LAP`,groupGeneral:`General`,groupLook:`Colours`,groupDrag:`Drag races`,groupShow:`Show`,units:`Speed unit`,unitAuto:`As in the game`,size:`Size`,preset:`Colour preset`,asDesigned:`As designed`,custom:`Own colours`,customHelp:`Use the colours below instead of the preset.`,good:`Good shift`,perfect:`Perfect shift`,over:`Over rev`,goodFrom:`Good from`,perfectFrom:`Perfect from`,overFrom:`Over rev from`,zoneHelp:`Revs against the red line.`,beep:`Beep in the perfect window`,beepHelp:`A short tone when the revs reach the perfect window in a drag race.`,toggle:`Show / hide`,nextPreset:`Next colour preset`,roles:{},presets:{},parts:{}},c={customtext:[`customtext`],clock:[`clock`],delta:[`delta`],shift:[`shift`],shiftleft:[`shiftleft`],boost:[`boost`],nitrous:[`nitrous`,`nosbar`],lamps:[`lamps`]},l=e=>(e=String(e||``).toLowerCase(),/^#[0-9a-f]{6}$/.test(e)?e:/^#[0-9a-f]{3}$/.test(e)?`#${[...e.slice(1)].map(e=>e+e).join(``)}`:`#ffffff`);function u(e,n=s){let r=globalThis.WidgetGarageRuntime,i=r.SETS[e.base]||{},o=r.flat(e.tree).map(e=>e.n).filter(e=>e.type===`el`&&r.PARTS[e.part]),u=e=>e.part.split(`/`)[1],d=e=>a(String(e),48),f=[];f.push({key:`units`,label:d(n.units),type:`select`,default:e.settings.units,group:n.groupGeneral,options:[{value:`auto`,label:d(n.unitAuto)},{value:`kmh`,label:`km/h`},{value:`mph`,label:`mph`}]}),f.push({key:`scale`,label:d(n.size),type:`number`,min:50,max:200,step:5,default:100,unit:`%`,group:n.groupGeneral}),o.some(e=>u(e)===`customtext`)&&f.push({key:`customText`,label:`Custom text`,type:`text`,maxLength:32,default:String(e.settings.customText??`LCD CLUSTER`).slice(0,32),group:n.groupGeneral});let p=Object.keys(i.palettes||{}),m=Object.fromEntries(p.map(n=>[n,{palette:t(e.base,e.theme,n),parts:i.palettes[n].parts||{}}]));p.length&&f.push({key:`preset`,label:d(n.preset),type:`select`,default:`design`,group:n.groupLook,options:[{value:`design`,label:d(n.asDesigned)},...p.slice(0,31).map(e=>({value:e,label:d(n.presets[e]||e)}))]});let h=r.ROLES.filter(e=>o.some(t=>Object.values(r.PARTS[t.part].colors).some(([t])=>t===e)));f.push({key:`custom`,label:d(n.custom),type:`bool`,default:!1,help:n.customHelp,group:n.groupLook});for(let t of h)f.push({key:`c_${t}`,label:d(n.roles[t]||t),type:`color`,default:l(e.palette[t]),group:n.groupLook});let g=o.filter(e=>[`shift`,`shiftleft`].includes(u(e))&&r.PARTS[e.part].colors.perfect);if(g.length){for(let e of[`good`,`perfect`,`over`])f.push({key:`z_${e}`,label:d(n[e]),type:`color`,group:n.groupDrag,default:l(g[0].colors?.[e]||r.PARTS[g[0].part].colors[e][1])});let t=e.settings;f.push({key:`shiftGood`,label:d(n.goodFrom),type:`number`,min:70,max:99,step:1,unit:`%`,default:t.shiftGood??90,help:n.zoneHelp,group:n.groupDrag}),f.push({key:`shiftPerfect`,label:d(n.perfectFrom),type:`number`,min:71,max:100,step:1,unit:`%`,default:t.shiftPerfect??97,help:n.zoneHelp,group:n.groupDrag}),f.push({key:`shiftOver`,label:d(n.overFrom),type:`number`,min:100,max:120,step:1,unit:`%`,default:t.shiftOver??103,help:n.zoneHelp,group:n.groupDrag}),f.push({key:`beep`,label:d(n.beep),type:`bool`,default:!1,help:n.beepHelp,group:n.groupDrag})}let _=[];for(let[e,t]of Object.entries(c)){let r=o.filter(e=>t.includes(u(e)));r.length&&(_.push(e),f.push({key:`show_${e}`,label:d(n.parts[e]||e),type:`bool`,default:r.some(e=>e.visible!==!1),group:n.groupShow}))}for(let e of f)e.help&&=a(e.help,120),e.group=a(e.group,40);return{settings:f.slice(0,48),presets:p,pre:m,roles:h,extras:_}}function d(t,n,l={}){let d=globalThis.WidgetGarageRuntime,f=o(t).slice(0,60),p=e(t).filter(e=>n.sets[e]),m=[n.core,...p.map(e=>n.sets[e])].join(`
`),h=p.map(e=>globalThis.WidgetGarageRuntime?.SETS[e]?.credit).filter(Boolean).map(e=>`${e.role===`idea`?`Idea`:e.role===`illustration`?`Illustration`:`Artwork`}: ${e.name} (${e.work}) ${e.url}`),g={...s,...l},_=u(t,g),v={manifestVersion:1,id:`widgetgarage.${r(f)}`.slice(0,64),name:f,version:`1.0.0`,author:`Widget Garage`,description:a([`Made with Widget Garage.`,...h.map(e=>e.replace(/ https?:\S+$/,``))].join(` `),160),games:[`ug2`],layer:`overlay`,feeds:[`car`],rateHz:60,showWhenHudHidden:!!t.settings.showHidden,capabilities:[`beep`,`storage`],settings:_.settings,hotkeys:[{id:`toggle`,label:a(g.toggle,48),default:`Alt+${t.settings.hotkey||`K`}`},..._.presets.length>1?[{id:`preset`,label:a(g.nextPreset,48),default:`Alt+Shift+${t.settings.hotkey||`K`}`}]:[]]};return`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>${f.replace(/[<&]/g,``)}</title>
<!-- Made with Widget Garage. Draws only from the read-only feeds of window.nfsu2Widget. -->${h.map(e=>`\n<!-- ${e.replace(/--/g,`-`)} -->`).join(``)}
<script type="application/json" id="nfsu2-widget">${i(v)}<\/script>
<style>
  html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: transparent; pointer-events: none; user-select: none; }
  #hud { position: absolute; inset: 0; transition: opacity 0.2s; }
  #hud.off { opacity: 0; }
</style>
</head>
<body>
<div id="hud" class="off"></div>
<script>
${m.replace(/<\/script/gi,`<\\/script`)}
<\/script>
<script>
(() => {
  'use strict';
  const api = window.nfsu2Widget;
  if (!api) return;
  const R = globalThis.WidgetGarageRuntime;
  const design = R.cleanDesign(${i(t)});
  // what the in-game settings need: presets (palette + colours without a role), roles, switchable extras
  const PRE = ${i(_.pre)}, ROLES = ${i(_.roles)}, EXTRAS = ${i(Object.fromEntries(_.extras.map(e=>[e,c[e]])))};
  const PRESETS = ${i(_.presets)}, HUDSET = ${(d.SETS[t.base]?.order??0)>=80&&(d.SETS[t.base]?.order??0)<90};
  const root = document.getElementById('hud');
  const hud = R.createHud(root, design);
  hud.setLabels(${i({bestLap:g.bestLap})});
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
      for (const [key, names] of Object.entries(EXTRAS)) if (names.includes(nameOf(n)) && cfg['show_' + key] !== undefined) n.visible = !!cfg['show_' + key];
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
    const st = c.state;
    const hidden = st.photo || st.drone || st.skate;
    const show = userOn && !!c.car && st.world && !st.menu && !st.replay && !st.cutscene && (${!!t.settings.showHidden} || !hidden);
    root.classList.toggle('off', !show);
    if (show) hud.update(c);
    beep(c);
  });
})();
<\/script>
</body>
</html>
`}var f=`// Widget Garage runtime, core: draws a design (a tree of folders and parts) and feeds it the game's telemetry.\r
// The editor and every downloaded widget run this same code, so the editor shows what the game shows.\r
// Classic script on purpose (no import/export): the widget download puts its text into the widget as it is.\r
// Tachos ("sets") live in sets/*.js and register themselves with addSet().\r
(function () {\r
  'use strict';\r
\r
  // Positions are pixels of a 1920x1080 picture; other sizes scale with the picture's height.\r
  const REF_W = 1920;\r
  const REF_H = 1080;\r
  const NS = 'http://www.w3.org/2000/svg';\r
  // Colour roles of a palette: every part colour that follows the palette names one of these.\r
  const ROLES = ['base', 'dark', 'line', 'light', 'text', 'accent', 'warn', 'glow', 'nitro'];\r
  // A palette for a project that starts without a tacho.\r
  const BLANK_PALETTE = { base: '#9aa0a8', dark: '#08090a', line: '#111316', light: '#ffffff', text: '#eeeeee', accent: '#ff7a1a', warn: '#e0261a', glow: '#ff3b26', nitro: '#3cb4ff' };\r
  // Kinds that can be swapped between tachos (every part of a kind goes and comes together).\r
  const KINDS = ['speed', 'gear', 'rpm', 'nitrous', 'boost', 'delta', 'shift', 'lamps', 'clock', 'customtext'];\r
  const SHOW = ['always', 'race', 'roam', 'drag'];\r
  const ANCHORS = ['auto', 'l', 'c', 'r'];\r
  const COLOR = /^#[0-9a-f]{6}$/i;\r
  // Fonts: an id of design.fonts (a font file carried as a data URL) or \`s:<name>\`, a font installed on the PC.\r
  const FONT_ID = /^[a-z][a-z0-9-]{0,39}$/;\r
  const FONT_SYS = /^s:[\\p{L}\\p{N} ._-]{1,60}$/u;\r
  const FONT_DATA = /^data:[a-z]+\\/[a-z0-9.+-]{1,40};base64,[A-Za-z0-9+/]+=*$/;\r
  const FONT_MAX = 3e6;\r
\r
  const SETS = {};\r
  const PARTS = {};\r
\r
  // ---------- Drawing helpers for the sets ----------\r
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));\r
  const f1 = (v) => (Math.round(v * 10) / 10).toString();\r
  const pt = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];\r
  const arc = (cx, cy, r, a0, a1) => {\r
    const [x0, y0] = pt(cx, cy, r, a0);\r
    // Near half a circle the two possible arcs swap and rounding makes the line jump: long arcs go in pieces of\r
    // at most 120 degrees, so each piece is unambiguous.\r
    const n = Math.max(1, Math.ceil((a1 - a0) / 120));\r
    let d = \`M\${f1(x0)} \${f1(y0)}\`;\r
    for (let i = 1; i <= n; i++) {\r
      const [x, y] = pt(cx, cy, r, a0 + ((a1 - a0) * i) / n);\r
      d += \`A\${r} \${r} 0 0 1 \${f1(x)} \${f1(y)}\`;\r
    }\r
    return d;\r
  };\r
  // The end of a speed scale: the first of the given ends the car's top speed fits on (with a little room to spare).\r
  // Drag shift rating as the game colours its rev counter, by revs against the red line: under \`good\` (90 %) too\r
  // early (''), up to \`perfect\` (97 %) 'good' (blue), up to \`over\` (103 %) 'perfect' (green), above 'over' (over rev,\r
  // red). The limits are settings of the design (shiftGood, shiftPerfect, shiftOver). \`fill\` is how far a light\r
  // filling up towards the good window is (0..1, from 64 % of the good limit).\r
  const ZONES = [90, 97, 103];\r
  const zonesOf = (s = {}) => {\r
    const g = clamp(+s.shiftGood || ZONES[0], 70, 99), p = clamp(+s.shiftPerfect || ZONES[1], g + 1, 100), o = clamp(+s.shiftOver || ZONES[2], 100, 120);\r
    return [g / 100, p / 100, Math.max(o, p + 1) / 100];\r
  };\r
  const shiftZone = (c) => {\r
    const [g, p, o] = c.zones || ZONES.map((z) => z / 100);\r
    const r = c.gear > 0 ? c.rpm / Math.max(1, c.redline) : 0;\r
    return { zone: r > o ? 'over' : r >= p ? 'perfect' : r >= g ? 'good' : '', fill: clamp((r - g * 0.64) / (g * 0.36), 0, 1) };\r
  };\r
  // Drag shift bar: one long bar that fills smoothly with the revs (no lamps, so the moment can be judged exactly).\r
  // It shows only the range around the shift point (from 70 % of the good limit to 5 % past over rev), with the\r
  // good, perfect and over-rev windows always faintly coloured; the fill and the marker take the rating colour\r
  // inside a window and the whole bar glows in it (steady). Drawn along u (0..len) and across w (0..th):\r
  // o = { v: vertical (grows upwards, x/y = bottom left) or horizontal (x/y = top left), x, y, len, th, rx, skew,\r
  //       track, trackOp, frame, frameW, tick, fill (colours as 'var(--key)'), marker (svg drawn at the tip, along u) }.\r
  const dragBar = (o) => {\r
    const rx = o.rx ?? o.th / 2;\r
    const place = o.v ? \`translate(\${o.x} \${o.y}) rotate(-90)\` : \`translate(\${o.x} \${o.y})\`;\r
    const svg = () => \`<g data-p="bar" transform="\${place}\${o.skew ? \` skewX(\${o.skew})\` : ''}">\r
      <rect width="\${o.len}" height="\${o.th}" rx="\${rx}" fill="\${o.track}" fill-opacity="\${o.trackOp ?? 0.4}"/>\r
      \${['good', 'perfect', 'over'].map((z) => \`<rect data-p="z\${z}" y="0" height="\${o.th}" width="0" fill="var(--\${z})" fill-opacity=".32"/>\`).join('')}\r
      <rect data-p="fill" width="0" height="\${o.th}" rx="\${Math.min(rx, o.th / 2)}" fill="\${o.fill}"/>\r
      \${['good', 'perfect', 'over'].map((z) => \`<path data-p="t\${z}" d="M0 -6V\${o.th + 6}" stroke="\${o.tick || o.frame || o.fill}" stroke-width="2.5"/>\`).join('')}\r
      \${o.frame ? \`<rect width="\${o.len}" height="\${o.th}" rx="\${rx}" fill="none" stroke="\${o.frame}" stroke-width="\${o.frameW ?? 3}"/>\` : ''}\r
      <g data-p="mark">\${o.marker || ''}</g></g>\`;\r
    const update = (p, c, v) => {\r
      const [g, pf, ov] = c.zones || ZONES.map((z) => z / 100);\r
      const lo = g * 0.7, hi = ov + 0.05, at = (r) => clamp((r - lo) / (hi - lo), 0, 1) * o.len;\r
      const key = \`\${g}|\${pf}|\${ov}\`;\r
      if (v.cache.barKey !== key) {\r
        v.cache.barKey = key;\r
        for (const [z, a, b] of [['good', g, pf], ['perfect', pf, ov], ['over', ov, hi]]) {\r
          attr(v, \`zx\${z}\`, p[\`z\${z}\`], 'x', f1(at(a))); attr(v, \`zw\${z}\`, p[\`z\${z}\`], 'width', f1(at(b) - at(a)));\r
          attr(v, \`tx\${z}\`, p[\`t\${z}\`], 'transform', \`translate(\${f1(at(a))} 0)\`);\r
        }\r
      }\r
      const { zone } = shiftZone(c), x = at(c.rpm / Math.max(1, c.redline));\r
      const col = zone ? \`var(--\${zone})\` : o.fill;\r
      attr(v, 'fw', p.fill, 'width', f1(x)); attr(v, 'fc', p.fill, 'fill', col);\r
      attr(v, 'mt', p.mark, 'transform', \`translate(\${f1(x)} 0)\`); attr(v, 'mc', p.mark, 'color', col);\r
      attr(v, 'bs', p.bar, 'style', zone ? \`filter: drop-shadow(0 0 8px var(--\${zone}))\` : '');\r
      return zone;\r
    };\r
    return { svg, update };\r
  };\r
  // Where the two drag bars sit on the 1920 x 1080 picture: across the top, and up the left edge.\r
  const DRAG_TOP = { x: 360, y: 186, len: 1200 }, DRAG_LEFT = { x: 34, y: 880, len: 680 };\r
\r
  // ---------- Heads-up displays imported from the owner's named SVGs (tools/hud-import.mjs writes the specs) ----------\r
  // A spec: { id, name, order, h (viewBox height; width 1200), colors { key: default }, parts { id: { svg, box, slots,\r
  // ticks, unit } }, drag { svg parts, anchors, yc, ref, box } }. Colour keys are the SVG's class names.\r
  const HUD_ROLE = { text: 'text', dim: 'base', line: 'line', accent: 'accent', glow: 'glow', nitro: 'nitro', warn: 'warn' };\r
  const HUD_PRESETS = {\r
    ice: { base: '#4f6a7d', line: '#d8f6ff', text: '#e8fbff', light: '#e8fbff', accent: '#7fe3ff', warn: '#ff5f7a', glow: '#7fe3ff', nitro: '#b8f1ff' },\r
    midnight: { base: '#4a4f7a', line: '#dcdcff', text: '#eeeeff', light: '#eeeeff', accent: '#8f7bff', warn: '#ff4f9a', glow: '#8f7bff', nitro: '#ff7ad9' },\r
    sunset: { base: '#7a5a4f', line: '#ffe3c4', text: '#fff1dc', light: '#fff1dc', accent: '#ffc23d', warn: '#ff3b3b', glow: '#ff7a1a', nitro: '#ffd23f' },\r
    toxic: { base: '#4f6a52', line: '#eaffea', text: '#eaffea', light: '#eaffea', accent: '#7dff6a', warn: '#ff3dbb', glow: '#7dff6a', nitro: '#f4ff5e' },\r
    gold: { base: '#6a5a3c', line: '#ffe7b0', text: '#ffe7b0', light: '#ffe7b0', accent: '#d4a017', warn: '#ff4a2a', glow: '#ffc23d', nitro: '#ff9354' },\r
    mono: { base: '#5a5a5a', line: '#ffffff', text: '#ffffff', light: '#ffffff', accent: '#ffffff', warn: '#ff2a2a', glow: '#ffffff', nitro: '#bdbdbd' },\r
    candy: { base: '#7a3aa0', line: '#00f0ff', text: '#fff200', light: '#fff200', accent: '#39ff14', warn: '#ff2bd6', glow: '#ff5fd2', nitro: '#39ff14' },\r
  };\r
  function hudBuild(S) {\r
    const K = 0.6, O = [960 - 600 * K, 1080 - 20 - S.h * K];\r
    const cols = (keys) => Object.fromEntries(keys.map((k) => [k, [HUD_ROLE[k] || null, S.colors[k] || '#888888']]));\r
    const glyph = (v, el, key, sl, ch, col) => {\r
      attr(v, \`\${key}d\`, el, 'd', GLYPH[ch] || '');\r
      attr(v, \`\${key}t\`, el, 'transform', \`matrix(\${sl[0]} 0 0 \${sl[1]} \${sl[2]} \${sl[3]})\`);\r
      attr(v, \`\${key}w\`, el, 'stroke-width', f1((sl[4] / sl[0]) * 10) / 10 + '');\r
      if (col) attr(v, \`\${key}c\`, el, 'stroke', col);\r
    };\r
    // writes digits into the slots that held digits in the drawing; zeros in front dim\r
    const digits = (p, v, pid, slots, value) => {\r
      const idx = slots.map((sl, i) => (/\\d/.test(sl[6]) ? i : -1)).filter((i) => i >= 0), n = idx.length;\r
      const str = String(Math.round(clamp(value, 0, 10 ** n - 1))).padStart(n, '0');\r
      const lead = str.match(/^0*(?=.)/)[0].length;\r
      idx.forEach((si, j) => glyph(v, p[\`\${pid}\${si}\`], \`\${pid}\${si}\`, slots[si], str[j], j < lead ? 'var(--dim)' : \`var(--\${slots[si][5]})\`));\r
    };\r
    const ladder = (p, v, pid, ticks, level, redFrom) => {\r
      const n = ticks.length, lit = Math.round(clamp(level, 0, 1) * n);\r
      const litCls = ticks.find((t) => t !== 'dim' && t !== 'warn') || 'text';\r
      for (let i = 0; i < n; i++) {\r
        const red = ticks[i] === 'warn' || i >= redFrom;\r
        const cls = red ? 'warn' : ticks[i] === 'dim' ? litCls : ticks[i];\r
        attr(v, \`\${pid}c\${i}\`, p[\`\${pid}\${i}\`], 'stroke', i < lit ? \`var(--\${cls})\` : red ? 'var(--warn)' : 'var(--dim)');\r
        attr(v, \`\${pid}o\${i}\`, p[\`\${pid}\${i}\`], 'stroke-opacity', i < lit || !red ? '1' : '.35');\r
      }\r
    };\r
    const parts = {};\r
    for (const [pid, P] of Object.entries(S.parts)) {\r
      const keys = [...new Set([...P.keys, ...(P.slots || P.ticks ? ['dim'] : []), ...(P.ticks ? ['warn'] : [])])];\r
      const part = { kind: P.kind, k: K, at: [+(O[0] + P.box[0] * K).toFixed(1), +(O[1] + P.box[1] * K).toFixed(1)], box: P.box, minText: 10,\r
        colors: cols(keys), svg: () => \`<g fill="none" stroke-linecap="round" stroke-linejoin="round">\${P.svg}</g>\` };\r
      const sl = P.slots;\r
      if (pid === 'speed') part.update = (p, c, v) => digits(p, v, 'speed', sl, c.speed);\r
      if (pid === 'tach') part.update = (p, c, v) => digits(p, v, 'tach', sl, Math.round(c.rpm / 10) * 10);\r
      if (pid === 'nitrous') { part.when = (c) => c.hasNos; if (sl) part.update = (p, c, v) => digits(p, v, 'nitrous', sl, c.nos * 100); }\r
      if (pid === 'nosbar') { part.when = (c) => c.hasNos; part.update = (p, c, v) => ladder(p, v, 'nosbar', P.ticks, c.nos, Infinity); }\r
      if (pid === 'rpmbar') part.update = (p, c, v) => {\r
        const max = Math.max(1000, c.dialMax);\r
        ladder(p, v, 'rpmbar', P.ticks, c.rpm / max, Math.floor((c.redline / max) * P.ticks.length));\r
      };\r
      if (pid === 'gear') part.update = (p, c, v) => {\r
        const g = c.gear < 0 ? 'R' : c.gear === 0 ? 'N' : String(Math.min(9, c.gear));\r
        glyph(v, p.gear0, 'gear0', sl[0], g);\r
      };\r
      if (pid === 'unit' && P.unit) part.update = (p, c, v) => {\r
        // KM/H as drawn, or MPH centred on the same place\r
        const u = P.unit, mph = c.unitText === 'MPH', str = mph ? 'MPH' : u.map((q) => q[6]).join('');\r
        const step = u.length > 1 ? (u[u.length - 1][2] - u[0][2]) / (u.length - 1) : 0, x0 = u[0][2] + ((u.length - str.length) * step) / 2;\r
        u.forEach((q, i) => {\r
          const ch = str[i] || '';\r
          glyph(v, p[\`u\${i}\`], \`u\${i}\`, mph ? [q[0], q[1], x0 + i * step, q[3], q[4]] : q, ch);\r
        });\r
      };\r
      if (pid === 'lamps') part.update = (p, c, v) => { attr(v, 'l', p.l, 'opacity', c.sigL ? '1' : '.22'); attr(v, 'r', p.r, 'opacity', c.sigR ? '1' : '.22'); };\r
      if (pid === 'shiftup') part.update = (p, c, v) => attr(v, 'o', p.a, 'opacity', c.shift ? '1' : '.22');\r
      parts[pid] = part;\r
    }\r
    // best lap: as drawn in the SVG (5 characters, e.g. -0.42), else above the display in the same characters\r
    if (S.parts.delta?.slots) {\r
      const P = S.parts.delta, sl = P.slots;\r
      // Optical anchors of the label or the time column for inline designs.\r
      const [cx, dy] = ({\r
        hudclean: [600, 4], hudapexv2: [601, 2], hudwing: [601, 0],\r
        hudorbit: [601, 2], hudprism: [601, 1], hudhalo: [316, 0],\r
        hudpulse: [552, 0], hudvector: [1000, 0],\r
        huddragv2: [306, 0], hudribbon: [212, 0],\r
      })[S.id] || [P.box[0] + P.box[2] / 2, 0];\r
      parts.delta.when = (c) => c.delta != null;\r
      parts.delta.update = (p, c, v) => {\r
        if (c.delta == null) return;\r
        const d = clamp(c.delta, -9.99, 9.99), str = (d < 0 ? '-' : '+') + Math.abs(d).toFixed(2);\r
        if (v.cache.deltaString === str) return;\r
        v.cache.deltaString = str;\r
        // Use the digit scale even for the decimal point. The imported dot\r
        // can be a tiny placeholder. Centre by ink bounds, without DOM reads.\r
        const [sx, sy, , y, weight] = sl[1];\r
        const widths = [...str].map(ch => ch === '.' ? 0 : ch === '1' ? 35 : /[+-]/.test(ch) ? 56 : 90);\r
        const gap = 25;\r
        let x = cx - (widths.reduce((a, b) => a + b, 0) + gap * (str.length - 1)) * sx / 2;\r
        [...str].forEach((ch, i) => {\r
          const left = ch === '1' ? 21 : (100 - widths[i]) / 2;\r
          const slot = [sx, sy, x - left * sx, y + dy, weight];\r
          glyph(v, p['delta' + i], 'delta' + i, slot, ch, d <= 0 ? 'var(--accent)' : 'var(--warn)');\r
          x += (widths[i] + gap) * sx;\r
        });\r
      };\r
      if (!P.keys.includes('warn')) parts.delta.colors = cols([...P.keys, 'warn']);\r
    }\r
    const top = Math.min(...Object.values(S.parts).map((P) => P.box[1]));\r
    if (!S.parts.delta?.slots) parts.delta = { kind: 'delta', k: K, at: [+(O[0] + 420 * K).toFixed(1), +(O[1] + (top - 120) * K).toFixed(1)], box: [420, top - 120, 360, 110], minText: 10,\r
      colors: cols(['dim', 'accent', 'warn']),\r
      svg: () => hudText('BEST LAP', { cx: 600, y: top - 96, s: 0.24, sy: 1.2, step: 30, sw: 11, col: 'var(--dim)' }) + hudSlots('d', 6, { y: top - 45, sy: 1.2, sw: 11 }),\r
      when: (c) => c.delta != null,\r
      update(p, c, v) {\r
        if (c.delta == null) return;\r
        const d = clamp(c.delta, -99.99, 99.99);\r
        hudSet(p, v, 'd', 6, (d < 0 ? '-' : '+') + Math.abs(d).toFixed(2), { cx: 600, step: 62, s: 0.5 }, d <= 0 ? 'var(--accent)' : 'var(--warn)');\r
      } };\r
    // drag bars: the drawing across the top, and squeezed up the left edge\r
    if (S.drag) {\r
      const D = S.drag, A = D.anchors;\r
      const yc = (x) => { const i = clamp(Math.floor((x - D.yc[0]) / D.yc[1]), 0, D.yc.length - 4); const t = clamp((x - D.yc[0]) / D.yc[1] - i, 0, 1); return D.yc[2 + i] * (1 - t) + D.yc[3 + i] * t; };\r
      const mk = (pos, up) => {\r
        const k = pos.len / 1200, y0 = up ? 0 : 206 - yc(600);\r
        const place = up ? \`translate(\${pos.x - D.box[1]} \${pos.y}) rotate(-90)\` : \`translate(\${pos.x} \${y0})\`;\r
        const box = up ? [pos.x, pos.y - (D.box[0] + D.box[2]) * k, D.box[3], D.box[2] * k] : [pos.x + D.box[0], y0 + D.box[1], D.box[2], D.box[3]];\r
        return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag', colors: cols(D.keys),\r
          svg: () => { const u = \`\${S.id}-\${up ? 'v' : 'h'}-\${Math.random().toString(36).slice(2, 8)}\`;\r
            return \`<g transform="\${place}" fill="none" stroke-linecap="round" stroke-linejoin="round"><g transform="scale(\${k} 1)">\${D.frame}<g data-p="sc">\r
              <g data-p="trk" fill="var(--track)">\${D.track}</g>\r
              <clipPath id="\${u}"><rect data-p="fc" x="\${A[0] - 10}" y="-100" width="0" height="300"/></clipPath>\r
              <g clip-path="url(#\${u})" fill="var(--\${D.fillKey})">\${D.track}</g>\${D.windows}</g></g>\r
              <g data-p="mark">\${D.mark}</g></g>\`; },\r
          update(p, c, v) {\r
            const [g, pf, ov] = c.zones || ZONES.map((z) => z / 100), lo = g * 0.7, hi = ov + (ov - pf);\r
            const Rr = [lo, g, pf, ov, hi], r = clamp(c.rpm / Math.max(1, c.redline), lo, hi);\r
            let i = 0; while (i < 3 && r > Rr[i + 1]) i++;\r
            const x = A[i] + ((A[i + 1] - A[i]) * (r - Rr[i])) / Math.max(1e-6, Rr[i + 1] - Rr[i]);\r
            const { zone } = shiftZone(c);\r
            attr(v, 'tk', p.trk, 'fill', zone ? \`var(--\${zone})\` : 'var(--track)');\r
            attr(v, 'fw', p.fc, 'width', zone ? '0' : f1(Math.max(0, Math.min(x, A[1]) - A[0] + 10)));\r
            attr(v, 'mk', p.mark, 'transform', \`translate(\${f1(x * k)} \${f1(yc(x) - D.ref)})\`);\r
            attr(v, 'gl', p.sc, 'style', zone ? \`filter: drop-shadow(0 0 8px var(--\${zone}))\` : '');\r
          } };\r
      };\r
      parts.shift = mk(DRAG_TOP, false);\r
      parts.shiftleft = mk(DRAG_LEFT, true);\r
    }\r
    const palette = { base: S.colors.dim || '#708999', dark: '#000000', line: S.colors.line || '#a2c6df', light: S.colors.text || '#f9fcff', text: S.colors.text || '#f9fcff',\r
      accent: S.colors.accent || '#51f4c7', warn: S.colors.warn || '#ff597d', glow: S.colors.glow || '#24e7f3', nitro: S.colors.nitro || '#ffb421' };\r
    const has = (k) => Object.values(S.parts).some((P) => P.keys.includes(k));\r
    addSet({\r
      id: S.id, name: S.name, order: S.order, palette, palettes: { original: {}, ...HUD_PRESETS }, themes: { original: { palette: {} } },\r
      layout: [\r
        { folder: 'folder.extras', children: ['delta'] },\r
        { folder: 'folder.readout', children: ['speed', 'unit', 'gear', 'lamps', 'shiftup', 'frame'].filter((k) => parts[k]) },\r
        { folder: 'folder.gauges', children: ['tach', 'rpmbar', 'nitrous', 'nosbar'].filter((k) => parts[k]) },\r
      ].filter((f) => f.children.length),\r
      parts,\r
    });\r
    return has;\r
  }\r
\r
  // ---------- Kit for the heads-up displays drawn from the owner's SVGs (HUD-SVG: Fahrt, Dragrennen, Zeichensatz) ----------\r
  // Glyphs: the owner's character set, each in a 100 x 80 box, drawn as a round stroke; x is the glyph's centre.\r
  const GLYPH = {\r
    0: 'M25 5H75Q95 5 95 25V55Q95 75 75 75H25Q5 75 5 55V25Q5 5 25 5Z', 1: 'M21 27L51 5H56V75',\r
    2: 'M5 22Q5 5 25 5H75Q95 5 95 22Q95 40 75 40H25Q5 40 5 60V75H95', 3: 'M6 16Q9 5 26 5H74Q94 5 94 22Q94 40 74 40H34M74 40Q95 40 95 58Q95 75 74 75H26Q9 75 5 63',\r
    4: 'M94 57H5V54L72 5H77V75', 5: 'M93 5H7V38Q14 32 27 32H74Q95 32 95 51V56Q95 75 74 75H26Q7 75 6 62',\r
    6: 'M91 15Q87 5 70 5H29Q5 5 5 28V55Q5 75 26 75H75Q95 75 95 55Q95 36 75 36H26Q5 36 5 55', 7: 'M5 5H95L39 75',\r
    8: 'M25 40Q7 40 7 22Q7 5 25 5H75Q93 5 93 22Q93 40 75 40ZM25 40Q5 40 5 57Q5 75 25 75H75Q95 75 95 57Q95 40 75 40',\r
    9: 'M9 65Q13 75 30 75H71Q95 75 95 52V25Q95 5 74 5H25Q5 5 5 25Q5 44 25 44H74Q95 44 95 25',\r
    A: 'M4 75L44 5H56L96 75M22 48H78', B: 'M5 5H74Q93 5 93 22Q93 40 74 40H5M74 40Q95 40 95 58Q95 75 74 75H5V5',\r
    C: 'M95 24Q95 5 75 5H25Q5 5 5 25V55Q5 75 25 75H75Q95 75 95 56', D: 'M5 5H64Q95 5 95 36V44Q95 75 64 75H5Z',\r
    E: 'M94 5H5V75H94M5 40H82', F: 'M95 5H5V75M5 40H78', G: 'M94 21Q94 5 75 5H25Q5 5 5 25V55Q5 75 25 75H75Q95 75 95 55V43H55',\r
    H: 'M5 5V75M95 5V75M5 40H95', I: 'M50 5V75', J: 'M75 5V55Q75 75 55 75H25Q5 75 5 55', K: 'M5 5V75M92 5L31 40H5M31 40L93 75',\r
    L: 'M5 5V75H95', M: 'M5 75V5L50 71L95 5V75', N: 'M5 75V5L95 75V5', O: 'M25 5H75Q95 5 95 25V55Q95 75 75 75H25Q5 75 5 55V25Q5 5 25 5Z',\r
    P: 'M5 75V5H75Q95 5 95 25Q95 45 75 45H5', Q: 'M25 5H75Q95 5 95 25V55Q95 75 75 75H25Q5 75 5 55V25Q5 5 25 5ZM69 53L96 78',\r
    R: 'M5 75V5H75Q95 5 95 25Q95 45 75 45H5M57 45L95 75', S: 'M95 6H23Q5 6 5 23Q5 40 23 40H77Q95 40 95 57Q95 74 77 74H5',\r
    T: 'M5 5H95M50 5V75', U: 'M5 5V54Q5 75 26 75H74Q95 75 95 54V5', V: 'M5 5L45 75H55L95 5', W: 'M3 5L25 75L50 16L75 75L97 5',\r
    X: 'M5 5L95 75M5 75L95 5', Y: 'M5 5L50 44L95 5M50 44V75', Z: 'M5 5H95L5 75H95',\r
    '/': 'M27 81L73 -1', '.': 'M50 72V75', '-': 'M22 40H78', '+': 'M22 40H78M50 12V68', '%': 'M19 75L81 5M36 19a14 14 0 1 1-28 0a14 14 0 1 1 28 0M92 61a14 14 0 1 1-28 0a14 14 0 1 1 28 0',\r
    '!': 'M50 5V48M50 72v3', '↑': 'M50 75V5M16 39L50 5L84 39',\r
  };\r
  const GLYPH_X = { 1: 39 };\r
  const gAdv = (ch) => (ch === '.' ? 0.45 : ch === ' ' ? 0.55 : ch === '1' || ch === 'I' ? 0.8 : 1);\r
  // centres of a row of glyphs: start at x (or centred on cx, or ending at rx), advance \`step\` per glyph\r
  const gCentres = (str, o) => {\r
    const w = [...str].reduce((a, ch) => a + gAdv(ch) * o.step, 0);\r
    let x = o.cx != null ? o.cx - w / 2 : o.rx != null ? o.rx - w : o.x;\r
    return [...str].map((ch) => { const c = x + (gAdv(ch) * o.step) / 2; x += gAdv(ch) * o.step; return c; });\r
  };\r
  const gAt = (ch, cx, s) => \`translate(\${f1(cx - (GLYPH_X[ch] ?? 50) * s)} \${f1(-40 * s)}) scale(\${s})\`;\r
  // static text: o = { x | cx | rx, y, s, sy (vertical stretch), step, sw (stroke), col }\r
  const hudText = (str, o) => {\r
    const xs = gCentres(str, o);\r
    return \`<g transform="translate(0 \${o.y}) scale(1 \${o.sy || 1})" fill="none" stroke="\${o.col}" stroke-width="\${o.sw || 11}" stroke-linecap="round" stroke-linejoin="round">\${\r
      [...str].map((ch, i) => \`<path transform="\${gAt(ch, xs[i], o.s)}" d="\${GLYPH[ch] || ''}"/>\`).join('')}</g>\`;\r
  };\r
  // a row of n changing glyphs; data-p \`\${key}\${i}\`\r
  const hudSlots = (key, n, o) => \`<g transform="translate(0 \${o.y}) scale(1 \${o.sy || 1})" fill="none" stroke-width="\${o.sw || 11}" stroke-linecap="round" stroke-linejoin="round">\${\r
    Array.from({ length: n }, (_, i) => \`<path data-p="\${key}\${i}"/>\`).join('')}</g>\`;\r
  // writes str into the slots; col(i, ch, lead) gives each glyph's colour; lead = zeros in front\r
  const hudSet = (p, v, key, n, str, o, col) => {\r
    str = String(str).slice(0, n);\r
    const lead = str.length > 1 ? str.match(/^0*(?=.)/)[0].length : 0;\r
    const xs = o.fixed ? Array.from({ length: n }, (_, i) => o.x + (i + 0.5) * o.step) : gCentres(str, o);\r
    for (let i = 0; i < n; i++) {\r
      const ch = str[i] ?? '', el = p[\`\${key}\${i}\`];\r
      attr(v, \`\${key}d\${i}\`, el, 'd', GLYPH[ch] || '');\r
      if (ch) attr(v, \`\${key}t\${i}\`, el, 'transform', gAt(ch, xs[i], o.s));\r
      attr(v, \`\${key}c\${i}\`, el, 'stroke', typeof col === 'function' ? col(i, ch, i < lead) : col);\r
    }\r
  };\r
  // Lines of strokes (rpm and nitrous ladders): segs = [[x1, y1, x2, y2], …]; lights the first \`lit\`.\r
  const hudTicks = (key, segs, sw) => segs.map((q, i) => \`<path data-p="\${key}\${i}" d="M\${f1(q[0])} \${f1(q[1])}L\${f1(q[2])} \${f1(q[3])}" stroke-width="\${sw}" stroke-linecap="round"/>\`).join('');\r
  const hudLight = (p, v, key, n, col) => { for (let i = 0; i < n; i++) attr(v, \`\${key}\${i}\`, p[\`\${key}\${i}\`], 'stroke', col(i)); };\r
\r
  // The three rating colours: own colours of each shift light, no preset changes them.\r
  const ZONE_COLORS = { good: [null, '#2f8bff'], perfect: [null, '#22e05a'], over: [null, '#ff2b2b'] };\r
  const dialSpeed = (c, mphEnds, kmhEnds) => { const l = c.mph ? mphEnds : kmhEnds; return l.find((m) => m >= c.topSpeed * 1.04) ?? l[l.length - 1]; };\r
  const TRI = 'M0 -9 L10 7.5 L-10 7.5 Z';\r
  const at = (cx, cy, r, a) => { const [x, y] = pt(cx, cy, r, a); return \`translate(\${f1(x)} \${f1(y)}) rotate(\${f1(a - 90)})\`; };\r
\r
  // Seven segment digits: \`count\` cells, segments a..g as polygons named <prefix><cell><segment>.\r
  const SEG_ON = {\r
    0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg',\r
    '-': 'g', ' ': '', N: 'ceg', R: 'eg', P: 'abefg', E: 'adefg', L: 'def', H: 'bcefg',\r
  };\r
  function seg7(prefix, count, x, y, w, h, gap, skew = 0.12) {\r
    const t = w * 0.2, t2 = t / 2, g = t * 0.12;\r
    let out = '';\r
    for (let i = 0; i < count; i++) {\r
      const x0 = x + i * (w + gap), x1 = x0 + w, y0 = y, y1 = y + h, ym = y + h / 2;\r
      const sk = (px, py) => \`\${f1(px + (y1 - py) * skew)},\${f1(py)}\`;\r
      const H = (xa, xb, yy) => [sk(xa, yy), sk(xa + t2, yy - t2), sk(xb - t2, yy - t2), sk(xb, yy), sk(xb - t2, yy + t2), sk(xa + t2, yy + t2)].join(' ');\r
      const V = (xx, ya, yb) => [sk(xx, ya), sk(xx + t2, ya + t2), sk(xx + t2, yb - t2), sk(xx, yb), sk(xx - t2, yb - t2), sk(xx - t2, ya + t2)].join(' ');\r
      const segs = {\r
        a: H(x0 + t2 + g, x1 - t2 - g, y0 + t2), g: H(x0 + t2 + g, x1 - t2 - g, ym), d: H(x0 + t2 + g, x1 - t2 - g, y1 - t2),\r
        f: V(x0 + t2, y0 + t2 + g, ym - g), b: V(x1 - t2, y0 + t2 + g, ym - g), e: V(x0 + t2, ym + g, y1 - t2 - g), c: V(x1 - t2, ym + g, y1 - t2 - g),\r
      };\r
      for (const [s, p] of Object.entries(segs)) out += \`<polygon data-p="\${prefix}\${i}\${s}" points="\${p}" opacity="0.1"/>\`;\r
    }\r
    return out;\r
  }\r
  /** Lights the cells for \`text\` (right aligned). Unknown characters stay dark. */\r
  function setSeg7(v, prefix, count, text) {\r
    const s = String(text).slice(-count).padStart(count, ' ');\r
    for (let i = 0; i < count; i++) {\r
      const ch = s[i].toUpperCase();\r
      const key = \`\${prefix}\${i}\`;\r
      if (v.cache[key] === ch) continue;\r
      v.cache[key] = ch;\r
      const on = SEG_ON[ch] ?? '';\r
      for (const seg of 'abcdefg') v.parts[\`\${key}\${seg}\`]?.setAttribute('opacity', on.includes(seg) ? '1' : '0.1');\r
    }\r
  }\r
  /** Sets an attribute only when it changes (the car message comes 60 times a second). */\r
  function attr(v, key, el, name, value) {\r
    const k = \`\${key}:\${name}\`;\r
    if (!el || v.cache[k] === value) return;\r
    v.cache[k] = value;\r
    el.setAttribute(name, value);\r
  }\r
  function text(v, key, el, value) {\r
    if (!el || v.cache[key] === value) return;\r
    v.cache[key] = value;\r
    el.textContent = value;\r
  }\r
\r
  // ---------- Sets and parts ----------\r
  /**\r
   * A set (a tacho) brings: id, name, defs (gradients etc.), palette (role -> colour), palettes (presets for the simple\r
   * mode), themes (id -> { palette, costume: [part keys] }), layout (the layer tree of a new design) and parts.\r
   * A part: kind, box [x, y, w, h] in its own units, k (reference pixels per unit), at [x, y] (where the box sits on\r
   * the 1920x1080 picture), colors (key -> [role or null, default]), svg(), update(parts, ctx, node), when(ctx).\r
   */\r
  function addSet(set) {\r
    SETS[set.id] = set;\r
    for (const [key, p] of Object.entries(set.parts)) PARTS[\`\${set.id}/\${key}\`] = { k: 1, anchor: 'auto', ...p, set: set.id, key, id: \`\${set.id}/\${key}\` };\r
  }\r
  const partsOf = (setId) => Object.values(PARTS).filter((p) => p.set === setId);\r
\r
  // ---------- Designs ----------\r
  let uid = 0;\r
  const newId = () => \`n\${Date.now().toString(36)}\${(uid++).toString(36)}\`;\r
\r
  /** A new element of a part. \`palette\`: store the colours explicitly (a part from another tacho keeps its look). */\r
  function element(partId, palette) {\r
    const p = PARTS[partId];\r
    const colors = {};\r
    for (const [key, [role]] of Object.entries(p.colors)) colors[key] = palette && role ? palette[role] ?? null : null;\r
    return { id: newId(), type: 'el', part: partId, x: p.at[0], y: p.at[1], s: 100, o: 100, visible: true, locked: false, show: p.show || 'always', anchor: p.anchor, colors };\r
  }\r
  function folder(key, children, extra) {\r
    return { id: newId(), type: 'folder', key, open: true, visible: true, locked: false, children, ...extra };\r
  }\r
  const costumeFolder = (setId, keys) => folder('folder.costume', keys.map((k) => element(\`\${setId}/\${k}\`)), { costume: true });\r
  /** A new design from a tacho and one of its themes; without a tacho (setId '') an empty project. */\r
  function newDesign(setId, themeId) {\r
    const set = SETS[setId];\r
    if (!set) {\r
      return { app: 'widget-garage', version: 2, name: '', base: '', theme: '', palette: { ...BLANK_PALETTE },\r
        settings: { units: 'auto', shiftPct: 96, nosPct: true, hotkey: 'K' }, tree: [] };\r
    }\r
    const theme = set.themes?.[themeId] ? themeId : Object.keys(set.themes || {})[0] || '';\r
    const th = set.themes?.[theme] || {};\r
    const build = (spec) => {\r
      if (typeof spec === 'string') return element(\`\${setId}/\${spec}\`);\r
      // An empty costume folder would only clutter the layers: it comes with the first theme that has one.\r
      if (spec.costume) return th.costume?.length ? costumeFolder(setId, th.costume) : null;\r
      return folder(spec.folder, spec.children.map(build).filter(Boolean));\r
    };\r
    return {\r
      app: 'widget-garage', version: 2, name: '', base: setId, theme,\r
      palette: { ...set.palette, ...(th.palette || {}) },\r
      settings: { units: 'auto', shiftPct: 96, nosPct: true, hotkey: 'K' },\r
      tree: set.layout.map(build).filter(Boolean),\r
    };\r
  }\r
\r
  // Only what the app knows gets through: a design file from someone else can carry nothing else.\r
  // Version 1 files (Kitty only, \`kind\` and \`style\`) are turned into version 2.\r
  function cleanDesign(d) {\r
    if (!d || d.app !== 'widget-garage') throw new Error('not a design');\r
    const v1 = d.version === 1 || (!d.version && d.style);\r
    const base = v1 ? 'kitty' : SETS[d.base] ? d.base : '';\r
    const set = SETS[base] || { palette: BLANK_PALETTE, themes: {} };\r
    let theme = v1 ? ({ pirate: 'pirate', nerd: 'nerd' }[d.style] || 'original') : d.theme;\r
    if (!set.themes?.[theme]) theme = Object.keys(set.themes || {})[0] || '';\r
    const num = (v, lo, hi, dflt) => (Number.isFinite(+v) ? clamp(+v, lo, hi) : dflt);\r
    const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : undefined);\r
    const replacements = new Set();\r
    const clean = (n, depth) => {\r
      if (!n || depth > 8) return null;\r
      if (n.type === 'folder') {\r
        const costume = !!n.costume || n.key === 'folder.costume';\r
        return { id: newId(), type: 'folder', key: str(n.key, 40), name: str(n.name, 60), open: n.open !== false, visible: n.visible !== false,\r
          locked: !!n.locked, ...(costume ? { costume: true } : {}), children: (Array.isArray(n.children) ? n.children : []).flatMap((c) => clean(c, depth + 1)).filter(Boolean) };\r
      }\r
      const partId = v1 ? \`kitty/\${n.kind}\` : n.part;\r
      const p = PARTS[partId];\r
      // A part a set later split into several (\`split: { old: { at, parts } }\`) becomes those parts, same place and size.\r
      const [sid, skey] = String(partId).split('/');\r
      const sp = !p && n.type === 'el' && SETS[sid]?.split?.[skey];\r
      if (sp) {\r
        const f = num(n.s, 20, 400, 100) / 100, ox = num(n.x, -REF_W, 2 * REF_W, sp.at[0]), oy = num(n.y, -REF_H, 2 * REF_H, sp.at[1]);\r
        return sp.parts.map((k) => PARTS[\`\${sid}/\${k}\`]).filter(Boolean).map((q) => {\r
          const part = clean({ ...n, part: q.id, kind: q.key, name: undefined, colors: {},\r
            x: ox + (q.at[0] - sp.at[0]) * f, y: oy + (q.at[1] - sp.at[1]) * f }, depth);\r
          replacements.add(part);\r
          return part;\r
        });\r
      }\r
      if (n.type !== 'el' || !p) return null;\r
      const colors = {};\r
      for (const [key, [, dflt]] of Object.entries(p.colors)) {\r
        const c = n.colors?.[key];\r
        // Version 1 stored every colour; one equal to the default follows the palette from now on.\r
        colors[key] = COLOR.test(c) && !(v1 && c.toLowerCase() === dflt.toLowerCase()) ? c.toLowerCase() : null;\r
      }\r
      return { id: newId(), type: 'el', part: partId, name: str(n.name, 60),\r
        x: num(n.x, -REF_W, 2 * REF_W, p.at[0]), y: num(n.y, -REF_H, 2 * REF_H, p.at[1]), s: num(n.s, 20, 400, 100), o: num(n.o, 0, 100, 100),\r
        visible: n.visible !== false, locked: !!n.locked, show: SHOW.includes(n.show) ? n.show : 'always',\r
        ...(partId === "kitty/face" && Array.isArray(n.hiddenDetails) ? { hiddenDetails: ["eyeL","eyeR","browL","browR"].filter(k => n.hiddenDetails.includes(k)) } : {}),\r
        anchor: ANCHORS.includes(n.anchor) ? n.anchor : p.anchor, colors,\r
        ...(Number.isFinite(+n.r) && +n.r ? { r: num(n.r, -180, 180, 0) } : {}),\r
        ...(n.font && (FONT_ID.test(n.font.f) || FONT_SYS.test(n.font.f) || n.font.f === '') && (n.font.f || +n.font.s !== 100 || +n.font.skew)\r
          ? { font: { f: n.font.f, s: num(n.font.s, 40, 250, 100), ...(+n.font.skew ? {skew:num(n.font.skew,-30,30,0)} : {}) } } : {}) };\r
    };\r
    const s = d.settings || {};\r
    const palette = { ...set.palette };\r
    for (const r of ROLES) if (COLOR.test(d.palette?.[r])) palette[r] = d.palette[r].toLowerCase();\r
    const tree = (Array.isArray(d.tree) ? d.tree : []).flatMap((n) => clean(n, 0)).filter(Boolean);\r
    set.migrateParts?.(flat(tree).map(({ n }) => n), tree, replacements);\r
    // Only font files a part uses are kept; a part whose font file is missing falls back to the drawn font.\r
    const fonts = {};\r
    for (const { n } of flat(tree)) {\r
      const id = n.font?.f;\r
      if (!id || !FONT_ID.test(id)) continue;\r
      const f = d.fonts?.[id];\r
      if (f && typeof f.data === 'string' && f.data.length <= FONT_MAX && FONT_DATA.test(f.data)) {\r
        fonts[id] = { name: str(f.name, 60) || id, data: f.data, ...(typeof f.italic === 'boolean' ? { italic: f.italic } : {}) };\r
      } else delete n.font;\r
    }\r
    return {\r
      app: 'widget-garage', version: 2, name: str(d.name, 60) || '', base, theme, palette,\r
      settings: { units: ['auto', 'kmh', 'mph'].includes(s.units) ? s.units : 'auto', shiftPct: clamp(+s.shiftPct || 96, 80, 100),\r
        nosPct: s.nosPct !== false, hotkey: /^[A-Z]$/.test(s.hotkey) ? s.hotkey : 'K',\r
        ...(() => { const [g, p, o] = zonesOf(s); return { shiftGood: Math.round(g * 100), shiftPerfect: Math.round(p * 100), shiftOver: Math.round(o * 100) }; })(),\r
        showHidden: !!s.showHidden, ...(s.customText!==undefined?{customText:String(s.customText).slice(0,32)}:{}) },\r
      ...(Object.keys(fonts).length ? { fonts } : {}),\r
      tree,\r
    };\r
  }\r
\r
  function flat(list, path = [], out = []) {\r
    for (const n of list) {\r
      if (n.type === 'folder') flat(n.children, [...path, n], out);\r
      else out.push({ n, path: [...path, n] });\r
    }\r
    return out;\r
  }\r
  const colorOf = (n, key, palette) => {\r
    const [role, dflt] = PARTS[n.part].colors[key];\r
    return n.colors?.[key] || (role && palette?.[role]) || dflt;\r
  };\r
\r
  /**\r
   * Where an element sits on a picture \`worldW\` reference pixels wide (1920 for 16:9): x, y, w, h in reference pixels.\r
   * On wider or narrower pictures an element keeps its distance to the side it hangs on (anchor; auto = nearest).\r
   */\r
  function rectOf(n, worldW = REF_W) {\r
    const p = PARTS[n.part];\r
    const w = p.box[2] * p.k * (n.s / 100), h = p.box[3] * p.k * (n.s / 100);\r
    let a = n.anchor || 'auto';\r
    if (a === 'auto') { const cx = n.x + w / 2; a = cx < REF_W / 3 ? 'l' : cx > (2 * REF_W) / 3 ? 'r' : 'c'; }\r
    const extra = worldW - REF_W;\r
    return { x: n.x + (a === 'l' ? 0 : a === 'r' ? extra : extra / 2), y: n.y, w, h, anchor: a };\r
  }\r
\r
  // ---------- Drawing ----------\r
  function ensureDefs(doc) {\r
    let defs = doc.getElementById('wg-defs');\r
    if (!defs) {\r
      // Gradients and clips once per page, outside every HUD: a clip inside a hidden part of the page stops working.\r
      defs = doc.createElementNS(NS, 'svg');\r
      defs.id = 'wg-defs';\r
      defs.setAttribute('aria-hidden', 'true');\r
      defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';\r
      doc.body.appendChild(defs);\r
    }\r
    const have = defs.dataset.sets ? defs.dataset.sets.split(',') : [];\r
    const missing = Object.keys(SETS).filter((s) => !have.includes(s));\r
    if (missing.length) {\r
      defs.insertAdjacentHTML('beforeend', \`<defs>\${missing.map((s) => SETS[s].defs || '').join('')}</defs>\`);\r
      defs.dataset.sets = [...have, ...missing].join(',');\r
    }\r
  }\r
\r
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;\r
\r
  function createHud(root, design, opts = {}) {\r
    const doc = root.ownerDocument;\r
    ensureDefs(doc);\r
    let unit = 1;\r
    let off = [0, 0];\r
    let worldW = REF_W;       // width of the picture in reference pixels\r
    let current = design;\r
    let info = null;\r
    let last = null;\r
    let ctx = null;\r
    let labels = {};\r
    let sig = '';\r
    const nodes = new Map();\r
    let faces = null, facesKey = '';\r
    function fontFaces() {\r
      const ids = Object.keys(current.fonts || {});\r
      const key = ids.map((id) => \`\${id}:\${current.fonts[id].data.length}\`).join('|');\r
      if (key === facesKey) return;\r
      facesKey = key;\r
      if (!faces) { faces = doc.createElement('style'); (doc.head || root).appendChild(faces); }\r
      faces.textContent = ids.map((id) => \`@font-face{font-family:"wgf-\${id}";src:url("\${current.fonts[id].data}");font-display:block}\`).join('\\n');\r
    }\r
    function fontOf(f) {\r
      if (!f) return null;\r
      if (f.startsWith('s:')) return { family: \`"\${f.slice(2)}", Arial, sans-serif\` };\r
      const e = current.fonts?.[f];\r
      return e ? { family: \`"wgf-\${f}", Arial, sans-serif\`, italic: e.italic } : null;\r
    }\r
    // Measure a full readout once, even when the live value has only one digit.\r
    // Keep the original SVG nodes alive so resets and colour changes stay lossless.\r
    function fontRuns(v) {\r
      const [id, key] = v.n.part.split('/');\r
      const hud = id.startsWith('hud'), flux = id === 'hudflux';\r
      const svg = v.svg, runs = [];\r
      const field = { speed: 's', gear: 'g', unit: 'u', delta: 'x' }[key];\r
      if (!['speed','unit','gear','nitrous','tach','delta'].includes(key) || (!hud && !field)) return runs;\r
      const prefix = flux ? /^d\\d+$/ : hud ? new RegExp('^' + (key === 'unit' ? 'u' : key) + '\\\\d+$')\r
        : new RegExp('^' + field + '[uec]?\\\\d+[a-g]?$');\r
      const nodes = [...svg.querySelectorAll('[data-p]')].filter(el => prefix.test(el.dataset.p));\r
      if (!nodes.length && (!hud || flux)) return runs;\r
      const probe = svg.cloneNode(true), p = {};\r
      probe.style.cssText = 'position:absolute;visibility:hidden;overflow:visible';\r
      for (const el of probe.querySelectorAll('[data-p]')) p[el.dataset.p] = el;\r
      doc.body.append(probe);\r
      try {\r
        const copies = new Map([...svg.querySelectorAll('*')].map((el,i)=>[el,probe.getElementsByTagName('*')[i]]));\r
        const sample = {shift:false, mph:false,speed:888,gear:8,gearText:'8',unitText:'KM/H',rpm:8880,nos:.88,delta:-8.88};\r
        v.part.update?.(p, sample, {...v,svg:probe,parts:p,cache:{}});\r
        const add = (els, value, colour) => {\r
          if (!els.length) return;\r
          const points = [];\r
          for (const el of els) {\r
            const copy = copies.get(el);\r
            const b = copy.getBBox();\r
            el._fontBaseline=b.y+b.height;\r
            if (!b.width && !b.height) continue;\r
            const m = probe.getCTM().inverse().multiply(copy.getCTM());\r
            for (const x of [b.x,b.x+b.width]) for (const y of [b.y,b.y+b.height])\r
              points.push(new DOMPoint(x,y).matrixTransform(m));\r
          }\r
          if (!points.length) return;\r
          const xs = points.map(a=>a.x), ys = points.map(a=>a.y);\r
          const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs)-x, h = Math.max(...ys)-y;\r
          if (!w || !h) return;\r
          const t = doc.createElementNS(NS,'text');\r
          t.setAttribute('font-size',h*1.32);\r
          t.setAttribute('text-anchor','middle');\r
          t.setAttribute('font-weight','400');\r
          t.style.fontVariantNumeric='tabular-nums';\r
          t.setAttribute('x',x+w/2);\r
          t.setAttribute('y',y+h*.98);\r
          runs.push({els,t,value,colour,w,h,x,y,dim:hud && ['speed','tach'].includes(key) && !(flux && key==='tach')});\r
        };\r
        if (nodes.length) {\r
          let els = nodes;\r
          if (key==='delta' && !hud) els = [v.parts.d,...svg.querySelectorAll('polygon[data-p*="u"]')].filter(Boolean);\r
          const ref = nodes.at(-1);\r
          const colour = () => {\r
            if (key==='delta' && !hud) return v.parts.d.style.getPropertyValue('--lap') || v.parts.d.getAttribute('fill') || v.parts.d.getAttribute('stroke') || 'var(--fast)';\r
            const prop = ref.tagName==='polygon' ? 'fill':'stroke';\r
            return ref.closest('['+prop+']')?.getAttribute(prop) || 'var(--text)';\r
          };\r
          add(els,c=>{\r
            if(key==='speed')return String(Math.round(clamp(c.speed,0,999))).padStart(hud || id==='heat19' ? 3 : 1,'0');\r
            if(key==='unit')return c.unitText;\r
            if(key==='gear')return c.gearText;\r
            if(key==='nitrous')return String(Math.round(c.nos*100));\r
            if(key==='tach')return flux ? (c.rpm<10000?(c.rpm/1000).toFixed(1):String(Math.round(c.rpm/1000))) : String(Math.min(9999,Math.round(c.rpm/10)*10)).padStart(4,'0');\r
            const d=clamp(c.delta||0,flux?-99.99:-9.99,flux?99.99:9.99);\r
            return (d<0?'-':'+')+Math.abs(d).toFixed(2);\r
          },colour);\r
        }\r
        if (hud && !flux) {\r
          const label={gear:'GEAR',tach:'RPM',nitrous:'NOS',delta:'BEST LAP'}[key];\r
          const group=svg.querySelector('g > g:not([data-p])');\r
          if(label && group) add([group],()=>label,()=>group.querySelector('path').getAttribute('stroke'));\r
          if(key==='nitrous' && nodes.length) {\r
            const pct=svg.querySelector('svg > g > path:not([data-p])');\r
            if(pct)add([pct],()=>'%',()=>pct.getAttribute('stroke'));\r
          }\r
        }\r
      } finally { probe.remove(); }\r
      return runs;\r
    }\r
    function refreshRuns(v,c) {\r
      for(const r of v.runs) {\r
        const str=r.value(c), col=r.colour();\r
        if(col!==r.col){r.t.setAttribute('fill',col);r.col=col;}\r
        if(str===r.str)continue;\r
        r.str=str;\r
        const zeros=r.dim ? str.match(/^0+(?=.)/)?.[0] : '';\r
        if(zeros){\r
          const lead=doc.createElementNS(NS,'tspan');\r
          lead.setAttribute('fill','var(--dim)');\r
          lead.textContent=zeros;\r
          r.t.replaceChildren(lead,str.slice(zeros.length));\r
        }else r.t.textContent=str;\r
        // Fit using the chosen font's actual metrics.\r
        v.measure.font=r.h*1.32+'px '+r.t.style.fontFamily;\r
        const width=v.measure.measureText(str).width;\r
        const k=Math.min(1,r.w/Math.max(1,width));\r
        const cx=r.x+r.w/2,cy=r.y+r.h/2;\r
        r.t.setAttribute('transform','translate('+cx+' '+cy+') scale('+k*v.fontScale+' '+v.fontScale+') translate('+(-cx)+' '+(-cy)+')');\r
      }\r
    }\r
    function skewFont(el,angle){\r
      let g=el._fontSkew;\r
      if(!angle){if(g?.parentNode){g.replaceWith(el);}el._fontSkew=null;return;}\r
      if(!g||el.parentNode!==g){g=doc.createElementNS(NS,'g');el.parentNode.insertBefore(g,el);g.append(el);el._fontSkew=g;}\r
      const b=el.getBBox(),baseline=el._fontBaseline??(b.y+b.height),k=Math.tan(-angle*Math.PI/180);\r
      g.setAttribute('transform',\`matrix(1 0 \${k} 1 \${-k*baseline} 0)\`);\r
    }\r
    function applyFont(v) {\r
      const ft = v.n.font;\r
      if (!ft && !v.fontSet) return;\r
      const e = fontOf(ft?.f);\r
      v.runs ??= fontRuns(v);\r
      v.fontScale=(ft?.s||100)/100;\r
      if(v.runs.length && !v.measure)v.measure=doc.createElement('canvas').getContext('2d');\r
      for(const r of v.runs){\r
        for(const el of r.els){\r
          el.style.display=e?'none':'';\r
          el.style.transformBox=!e && v.fontScale!==1?'fill-box':'';\r
          el.style.transformOrigin=!e && v.fontScale!==1?'center':'';\r
          el.style.scale=!e && v.fontScale!==1 ? String(v.fontScale):'';\r
          skewFont(el,!e?clamp(+ft?.skew||0,-30,30):0);\r
        }\r
        r.t._fontSkew?.remove();\r
        r.t.remove();\r
        if(e){v.svg.append(r.t);r.str=null;}\r
      }\r
      v.useRuns=!!e && v.runs.length>0;\r
\r
      for (const t of v.svg.querySelectorAll('text')) {\r
        if (t.dataset.fs == null) t.dataset.fs = t.getAttribute('font-size') || '';\r
        t.style.fontFamily = e ? e.family : '';\r
        t.style.fontStyle = e && typeof e.italic === 'boolean' ? (e.italic ? 'italic' : 'normal') : '';\r
        t.style.fontSize = !v.runs.some(r=>r.t===t) && ft && ft.s !== 100 && t.dataset.fs ? \`\${(+t.dataset.fs * ft.s) / 100}px\` : '';\r
      }\r
      if(v.useRuns && doc.fonts && v.measuredFamily!==e.family){\r
        v.measuredFamily=e.family;\r
        doc.fonts.load('36px '+e.family,'0123456789').then(()=>{\r
          if(v.useRuns && ctx && v.svg.isConnected){\r
            for(const r of v.runs)r.str=null;\r
            refreshRuns(v,ctx);\r
          }\r
        }).catch(()=>{});\r
      }\r
      for(const t of v.svg.querySelectorAll('text'))skewFont(t,clamp(+ft?.skew||0,-30,30));\r
      v.fontSet = !!ft;\r
    }\r
    // Turning: around the middle of what is drawn, not of the part's box.\r
    function applyTurn(v, r) {\r
      const deg = v.n.r || 0;\r
      if (!deg && !v.turned) return;\r
      v.turned = !!deg;\r
      v.svg.style.rotate = deg ? \`\${deg}deg\` : '';\r
      if (!deg) return;\r
      let b = v.cache.bb;\r
      if (!b) { try { const g = v.svg.getBBox(); if (g.width) b = v.cache.bb = g; } catch { /* not drawn yet */ } }\r
      const box = v.part.box, k = (r.w * unit) / box[2];\r
      v.svg.style.transformOrigin = b ? \`\${(b.x + b.width / 2 - box[0]) * k}px \${(b.y + b.height / 2 - box[1]) * k}px\` : '50% 50%';\r
    }\r
\r
    // Lap delta: the time at the same point of the best lap.\r
    const STEPS = 200;\r
    let best = null, cur = [], lapKey = '', lastLaps = 0;\r
\r
    const signature = (d) => flat(d.tree).map(({ n }) => \`\${n.id}:\${n.part}\`).join('|');\r
    function build() {\r
      for (const v of nodes.values()) v.svg.remove();\r
      nodes.clear();\r
      // The top of the layer list is in front: draw from the bottom up.\r
      for (const { n, path } of flat(current.tree).reverse()) {\r
        const part = PARTS[n.part];\r
        const svg = doc.createElementNS(NS, 'svg');\r
        svg.setAttribute('viewBox', part.box.join(' '));\r
        svg.setAttribute('overflow', 'visible');\r
        svg.innerHTML = part.svg();\r
        svg.style.position = 'absolute';\r
        svg.style.overflow = 'visible';\r
        svg.dataset.id = n.id;\r
        const parts = {};\r
        for (const p of svg.querySelectorAll('[data-p]')) parts[p.dataset.p] = p;\r
        root.appendChild(svg);\r
        const v = { svg, n, path, part, parts, cache: {} };\r
        nodes.set(n.id, v);\r
        part.init?.(parts, v);\r
      }\r
      sig = signature(current);\r
      applyLabels();\r
      style();\r
      if (last) update(last);\r
    }\r
    function sync(d) {\r
      current = d;\r
      if (signature(d) !== sig) { build(); return; }\r
      const byId = new Map(flat(d.tree).map((x) => [x.n.id, x]));\r
      for (const v of nodes.values()) { const x = byId.get(v.n.id); v.n = x.n; v.path = x.path; }\r
      style();\r
      if (last) update(last);\r
    }\r
    function applyLabels() { for (const v of nodes.values()) if (v.parts.lbl && labels.bestLap) v.parts.lbl.textContent = labels.bestLap; }\r
    function style() {\r
      fontFaces();\r
      for (const v of nodes.values()) {\r
        const { n, svg } = v;\r
        const r = rectOf(n, worldW);\r
        svg.style.left = \`\${off[0] + r.x * unit}px\`;\r
        svg.style.top = \`\${off[1] + r.y * unit}px\`;\r
        svg.style.width = \`\${r.w * unit}px\`;\r
        svg.style.height = \`\${r.h * unit}px\`;\r
        svg.style.opacity = String(n.o / 100);\r
        for (const key of Object.keys(v.part.colors)) svg.style.setProperty(\`--\${key}\`, colorOf(n, key, current.palette));\r
        applyFont(v);\r
        applyTurn(v, r);\r
        if (n.part === 'kitty/face') for (const el of svg.querySelectorAll('[data-detail]')) {\r
          el.style.display = n.hiddenDetails?.includes(el.dataset.detail) ? 'none' : '';\r
        }\r
        v.hidden = !v.path.every((x) => x.visible !== false) || (opts.filter && !opts.filter(n));\r
        applyShow(v);\r
      }\r
    }\r
    function applyShow(v) {\r
      let ok = true;\r
      if (!opts.preview) {\r
        const st = last?.state || {};\r
        const s = v.n.show;\r
        ok = s === 'always' || (s === 'race' && !!st.race) || (s === 'roam' && !st.race) || (s === 'drag' && ctx?.raceKind === 'drag');\r
        if (ok && ctx && v.part.when) ok = v.part.when(ctx);\r
      }\r
      const show = !v.hidden && ok;\r
      if (v.shown !== show) { v.shown = show; v.svg.style.display = show ? '' : 'none'; }\r
    }\r
\r
    function update(c) {\r
      last = c;\r
      const st = c.state || {};\r
      const settings = current.settings || {};\r
      const rpm = Math.max(0, c.rpm || 0);\r
      const rpmMax = c.rpmMax || 8000;\r
      const redline = c.rpmRedline || rpmMax * 0.88;\r
      const mph = settings.units === 'mph' || (settings.units === 'auto' && c.units === 'mph');\r
      const gear = c.gear ?? 0;\r
      const shiftAt = redline * (clamp(Number(settings.shiftPct) || 96, 80, 100) / 100);\r
      const nosMax = info ? info.nitrousMax : 2;\r
      const r = c.race || {};\r
      const raceKind = st.race ? r.kind || 'none' : 'none';\r
\r
      // Lap delta bookkeeping runs even while no part shows it.\r
      const done = c.events?.lapsCompleted || 0;\r
      const key = st.race ? \`\${r.kind}|\${r.name}|\${r.reverse}|\${r.laps}\` : '';\r
      if (key !== lapKey) { lapKey = key; best = null; cur = []; lastLaps = done; }\r
      if (key && done > lastLaps) {\r
        if (r.lastLap > 0 && r.lastLap <= (r.bestLap || Infinity) + 1e-3 && cur.length > STEPS * 0.8) best = cur;\r
        cur = []; lastLaps = done;\r
      }\r
      let delta = null;\r
      if (key && r.laps > 1 && r.lapTime >= 0 && !st.countdown) {\r
        const k = Math.floor(clamp((r.progress || 0) - Math.floor(r.progress || 0), 0, 0.9999) * STEPS);\r
        if (cur[k] === undefined) cur[k] = r.lapTime;\r
        if (best && best[k] !== undefined) delta = r.lapTime - best[k];\r
      }\r
      if (c.previewDelta !== undefined && c.previewDelta !== null) delta = c.previewDelta;\r
\r
      ctx = {\r
        c, st, info, settings, labels, reduced, raceKind, theme: current.theme,\r
        t: (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000,\r
        rpm, rpmMax, redline, shiftAt, zones: zonesOf(settings),\r
        shift: gear > 0 && rpm >= shiftAt && (!info || gear < (info.gears || 9)),\r
        mph, unitText: mph ? 'MPH' : 'KM/H',\r
        speed: Math.round(Math.max(0, c.speed || 0) * (mph ? 2.236936 : 3.6)),\r
        // speedRaw: not rounded, for needles; topSpeed: what the car can do, in the unit shown (0 = not known yet).\r
        speedRaw: Math.max(0, c.speed || 0) * (mph ? 2.236936 : 3.6),\r
        topSpeed: Math.max(0, info?.topSpeed || 0) * (mph ? 2.236936 : 3.6),\r
        gears: clamp(info?.gears || 6, 1, 9),\r
        gear, gearText: gear < 0 ? 'R' : gear === 0 ? 'N' : String(gear),\r
        hasNos: nosMax > 0, nos: clamp((c.nitrous || 0) / 2, 0, 1), nosOn: !!c.nitrousOn,\r
        // dialMax: a whole thousand above the engine's top, for scales that count in thousands.\r
        dialMax: Math.max(6000, Math.ceil(rpmMax / 1000) * 1000),\r
        nosRaw: clamp(c.nitrous || 0, 0, 2),\r
        // boost: vacuum to full as 0..1 (the cat's paw); boostRel: 0 to the car's highest boost.\r
        turbo: !!c.turbo, boost: clamp(((c.boost || 0) + 1) / 2, 0, 1),\r
        boostRel: clamp((c.boost || 0) / (info?.boostMax > 0 ? info.boostMax : 1), 0, 1),\r
        sigL: !!(c.signals?.lit && (c.signals.left || c.signals.hazards)),\r
        sigR: !!(c.signals?.lit && (c.signals.right || c.signals.hazards)),\r
        beam: c.lights ?? 1,\r
        delta,\r
      };\r
      for (const v of nodes.values()) {\r
        if (v.part.update) v.part.update(v.parts, ctx, v);\r
        if(v.useRuns)refreshRuns(v,ctx);\r
        applyShow(v);\r
      }\r
    }\r
\r
    build();\r
    return {\r
      nodes,\r
      sync,\r
      update,\r
      setInfo(m) { info = m; },\r
      setLabels(l) { labels = { ...l }; applyLabels(); },\r
      setOpts(o) { Object.assign(opts, o); style(); },\r
      /** u: screen pixels per reference pixel; o: where the picture starts; w: picture width in screen pixels. */\r
      place(u, o, w) { unit = u; off = o; worldW = (w ?? REF_W * u) / u; style(); },\r
      rect(id) { const v = nodes.get(id); return v ? rectOf(v.n, worldW) : null; },\r
      destroy() { for (const v of nodes.values()) v.svg.remove(); nodes.clear(); faces?.remove(); faces = null; },\r
    };\r
  }\r
\r
  const api = {\r
    REF_W, REF_H, ROLES, KINDS, SHOW, ANCHORS, SETS, PARTS, BLANK_PALETTE,\r
    addSet, partsOf, element, folder, costumeFolder, newDesign, cleanDesign, flat, colorOf, rectOf, createHud, newId,\r
    h: { clamp, f1, pt, arc, TRI, at, seg7, setSeg7, attr, text, dialSpeed, shiftZone, zonesOf, ZONE_COLORS, dragBar, DRAG_TOP, DRAG_LEFT,\r
      hud: { build: hudBuild, GLYPH, text: hudText, slots: hudSlots, set: hudSet, ticks: hudTicks, light: hudLight } },\r
  };\r
  globalThis.WidgetGarageRuntime = api;\r
})();\r
`,p=Object.assign({"../../src/runtime/sets/carbon06.js":()=>n(()=>import(`./carbon06-Drmy5rrM.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/cyberpulse.js":()=>n(()=>import(`./cyberpulse-DAd7Snb3.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/heat19.js":()=>n(()=>import(`./heat19-BQylrmQS.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/highstakes99.js":()=>n(()=>import(`./highstakes99-CE6iuUN4.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hotpursuit02.js":()=>n(()=>import(`./hotpursuit02-CfwMHhx6.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hotpursuit10.js":()=>n(()=>import(`./hotpursuit10-Dnjp8yYq.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hotpursuit98.js":()=>n(()=>import(`./hotpursuit98-3wRLMnMB.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hudapexv2.js":()=>n(()=>import(`./hudapexv2-CvSxXisX.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hudclean.js":()=>n(()=>import(`./hudclean-jcMT92Z1.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/huddragv2.js":()=>n(()=>import(`./huddragv2-DJ8APFVn.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hudflux.js":()=>n(()=>import(`./hudflux-BRoeljH4.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hudhalo.js":()=>n(()=>import(`./hudhalo-CAT-zj75.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hudorbit.js":()=>n(()=>import(`./hudorbit-CMQmk6rR.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hudprism.js":()=>n(()=>import(`./hudprism-C0J3tWcX.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hudpulse.js":()=>n(()=>import(`./hudpulse-BCk0ckqD.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hudribbon.js":()=>n(()=>import(`./hudribbon-BKI-Ox_u.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hudvector.js":()=>n(()=>import(`./hudvector-BiJV25Sp.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/hudwing.js":()=>n(()=>import(`./hudwing-BBYV_-1H.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/kitsunespirit.js":()=>n(()=>import(`./kitsunespirit-BXwMaGJq.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/kitty.js":()=>n(()=>import(`./kitty-COGv7ki0.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/lcdcluster.js":()=>n(()=>import(`./lcdcluster-B5Xx-0ZY.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/lunastar.js":()=>n(()=>import(`./lunastar-DW_MXvrE.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/mechastrike.js":()=>n(()=>import(`./mechastrike-D15DcST-.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/mostwanted05.js":()=>n(()=>import(`./mostwanted05-BEhLmvFV.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/mostwanted12.js":()=>n(()=>import(`./mostwanted12-CNYeya0a.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/nfs15.js":()=>n(()=>import(`./nfs15-CCRfrs2j.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/nfs94.js":()=>n(()=>import(`./nfs94-DTEpgo3x.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/nfsii97.js":()=>n(()=>import(`./nfsii97-Kv4RO3d4.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/nitro09.js":()=>n(()=>import(`./nitro09-YsFqkzls.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/oceandragon.js":()=>n(()=>import(`./oceandragon-CglVcPdE.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/payback17.js":()=>n(()=>import(`./payback17-ermtNNQO.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/porsche00.js":()=>n(()=>import(`./porsche00-B6rRxBDs.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/prismglitch.js":()=>n(()=>import(`./prismglitch-Cn7Uy3Ow.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/prostreet07.js":()=>n(()=>import(`./prostreet07-_CF0iPYv.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/ravenblade.js":()=>n(()=>import(`./ravenblade-CgY42xy5.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/rivals13.js":()=>n(()=>import(`./rivals13-CY3LAKpl.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/sakurasamurai.js":()=>n(()=>import(`./sakurasamurai-DcAUHZBE.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/therun11.js":()=>n(()=>import(`./therun11-D9nifoYk.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/thunderspirit.js":()=>n(()=>import(`./thunderspirit-D0cTY3yl.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/tougeracer.js":()=>n(()=>import(`./tougeracer-DibcRFvx.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/undercover08.js":()=>n(()=>import(`./undercover08-DOBJ5Io1.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/underground03.js":()=>n(()=>import(`./underground03-DiWanRfT.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/underground04.js":()=>n(()=>import(`./underground04-quZualLG.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/world10.js":()=>n(()=>import(`./world10-D9ohBhVT.js`).then(e=>e.default),[],import.meta.url),"../../src/runtime/sets/yugimuto.js":()=>n(()=>import(`./yugimuto-BrJhVO5-.js`).then(e=>e.default),[],import.meta.url)}),m={},h=document.querySelector(`meta[name="wg-set"]`)?.content||new URLSearchParams(location.search).get(`set`);await Promise.all(Object.entries(p).filter(([e])=>!h||e.endsWith(`/`+h+`.js`)).map(async([e,t])=>{m[e.split(`/`).pop().replace(`.js`,``)]=await t()}));var g={core:f,sets:m};function _(e,t,n){let r=document.createElement(`a`);r.href=URL.createObjectURL(new Blob([t],{type:n})),r.download=e,document.body.appendChild(r),r.click(),r.remove(),setTimeout(()=>URL.revokeObjectURL(r.href),2e3)}var v=()=>globalThis.WidgetGarageRuntime,y=[`groupGeneral`,`groupLook`,`groupDrag`,`groupShow`,`units`,`unitAuto`,`size`,`preset`,`asDesigned`,`custom`,`customHelp`,`goodFrom`,`perfectFrom`,`overFrom`,`zoneHelp`,`beep`,`beepHelp`,`toggle`,`nextPreset`],b=e=>({bestLap:e(`delta.label`),...Object.fromEntries(y.map(t=>[t,e(`ws.${t}`)])),good:e(`color.good`),perfect:e(`color.perfect`),over:e(`color.over`),roles:Object.fromEntries(v().ROLES.map(t=>[t,e(`role.${t}`)])),presets:new Proxy({},{get:(t,n)=>typeof n==`string`?e(`pal.${n}`):void 0}),parts:{customtext:e(`el.customtext`),clock:e(`el.clock`),delta:e(`el.delta`),shift:e(`el.shift`),shiftleft:e(`el.shiftleft`),boost:e(`el.boost`),nitrous:e(`el.nitrous`),lamps:e(`el.lamps`)}}),x=(e,t)=>d(e,g,b(t));function S(e,t){_(`${r(o(e))}.html`,x(e,t),`text/html`)}function C(e){_(`${r(o(e))}.widget-design.json`,JSON.stringify(e,null,1),`application/json`)}export{C as downloadDesign,S as downloadWidget,b as labelsOf,x as widgetText};