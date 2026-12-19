// Pictures of a tacho for Discord and for shared links. Needs the dev server (npm run dev, port 8766), Chrome and ffmpeg.
// usage: node tools/promo.cjs <set id> [--colours]   (--colours: only the picture with all presets)
// → Discord-Forum/<name>/<name>.png (1440 x 1080) and .gif (960 x 720, 75 frames of 80 ms),
//   <name> Colours.png (1600 x 990, all presets), mockup/editor2/public/share/<slug>.png
const { chromium } = require('../../nfsu2-xyz/radar-ocr/node_modules/playwright-core');
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), set = process.argv[2];
const entry = fs.readFileSync(`${ROOT}/mockup/editor2/gauges.js`, 'utf8').match(new RegExp(`set: '${set}', name: '([^']+)', group: '([^']+)'`));
if (!entry) throw Error(`${set} is not in mockup/editor2/gauges.js`);
const [, name, group] = entry, label = { character: 'CHARACTER', nfs: 'NFS SERIES', hud: 'HUD' }[group];
const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const pg = await b.newPage({ viewport: { width: 1440, height: 1080 } });
  pg.on('pageerror', (e) => { throw e; });
  await pg.goto('http://localhost:8766/mockup/cars/flat.html?set=kitty&origin=0,0&k=1');
  await pg.waitForFunction((s) => globalThis.WidgetGarageRuntime?.SETS?.[s], set);
  // the gauge (without Best lap and drag bars) fitted into fit = [middle x, middle y, width, height]
  const stage = (W, H, fit, bg, extra = '') => pg.evaluate(async ([set, W, H, [cx, cy, w, h], bg, extra]) => {
    const { INFO } = await import('/src/lib/sim.js'), R = WidgetGarageRuntime;
    const d = R.newDesign(set, 'original'), drop = (l) => l.filter((n) => n.part !== `${set}/delta`).map((n) => (n.children ? { ...n, children: drop(n.children) } : n));
    d.tree = drop(d.tree);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const { n } of R.flat(d.tree)) { if (n.show === 'drag') continue; const r = R.rectOf(n); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
    const k = Math.min(w / (x1 - x0), h / (y1 - y0));
    document.body.style.cssText = `margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;background:#080b10`;
    document.body.innerHTML = `<div style="position:absolute;inset:0;background:${bg}"></div><div id="w" style="position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;transform:translate(${cx - ((x0 + x1) / 2) * k}px,${cy - ((y0 + y1) / 2) * k}px) scale(${k})"></div>${extra}`;
    const hud = R.createHud(document.getElementById('w'), d, { preview: true }); hud.setInfo(INFO); hud.place(1, [0, 0], 1920);
    // a six second loop: 100 to 188 km/h through third, fourth and fifth, and back
    window.car = (t) => {
      const u = t / 6, up = 0.62, rise = u < up;
      const v = rise ? 100 + 88 * Math.sin((u / up) * Math.PI / 2) : 100 + 88 * (0.5 + 0.5 * Math.cos(((u - up) / (1 - up)) * Math.PI));
      const g = v < 126 ? 3 : v < 166 ? 4 : 5, acc = rise ? Math.cos((u / up) * Math.PI / 2) : -Math.sin(((u - up) / (1 - up)) * Math.PI);
      hud.update({ units: 'kmh', state: { world: true, driving: true, race: true }, speed: v / 3.6, rpm: v * { 3: 53, 4: 41, 5: 33 }[g], rpmRedline: 7000, rpmMax: 8000, gear: g,
        nitrous: 2 * (rise ? 0.92 - 0.5 * (u / up) : 0.42 + 0.5 * ((u - up) / (1 - up))), turbo: true, boost: 0.52 + 0.28 * acc, signals: {}, lights: 1, events: {}, race: { kind: 'circuit' } });
    };
    window.car(0.15);
  }, [set, W, H, fit, bg, extra]);
  const dim = (a, b = a) => `linear-gradient(rgba(8,11,16,${a}),rgba(8,11,16,${a}) 70%,rgba(8,11,16,${b})),url(/bg.webp) 50% 50%/cover`;

  const file = name.replace(/:/g, ''), out = `${ROOT}/Discord-Forum/${file}`, frames = fs.mkdtempSync(path.join(os.tmpdir(), 'wg-promo-'));
  fs.mkdirSync(out, { recursive: true });

  // all colour presets side by side
  await pg.setViewportSize({ width: 1600, height: 990 });
  await pg.evaluate(async ([set, bg]) => {
    const { INFO } = await import('/src/lib/sim.js'), { applyPalette } = await import('/src/lib/ops.js'), R = WidgetGarageRuntime;
    document.body.style.cssText = 'margin:0;width:1600px;height:990px;position:relative;overflow:hidden;background:#080b10';
    document.body.innerHTML = `<div style="position:absolute;inset:0;background:${bg}"></div>
      <div style="position:absolute;left:60px;right:60px;top:896px;height:1px;background:#ffffff50"></div>
      <div style="position:absolute;left:0;right:0;top:920px;text-align:center;font:italic 900 34px/44px Arial,Helvetica,sans-serif;color:#fff">Or make it yours: <span style="color:#ff8b2b">pick your own colours</span></div>`;
    const drop = (l) => l.filter((n) => n.part !== `${set}/delta`).map((n) => (n.children ? { ...n, children: drop(n.children) } : n));
    Object.keys(R.SETS[set].palettes).forEach((id, i) => {
      const d = applyPalette(R.newDesign(set, 'original'), id); d.tree = drop(d.tree);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const { n } of R.flat(d.tree)) { if (n.show === 'drag') continue; const r = R.rectOf(n); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
      const k = Math.min(344 / (x1 - x0), 344 / (y1 - y0)), cx = 212 + (i % 4) * 392, cy = 208 + Math.floor(i / 4) * 430;
      const w = document.createElement('div');
      w.style.cssText = `position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;transform:translate(${cx - ((x0 + x1) / 2) * k}px,${cy - ((y0 + y1) / 2) * k}px) scale(${k})`;
      document.body.append(w);
      const hud = R.createHud(w, d, { preview: true }); hud.setInfo(INFO); hud.place(1, [0, 0], 1920);
      hud.update({ units: 'kmh', state: { world: true, driving: true, race: true }, speed: 184 / 3.6, rpm: 5200, rpmRedline: 7000, rpmMax: 8000, gear: 4, nitrous: 1.5, turbo: true, boost: 0.7, signals: {}, lights: 1, events: {}, race: { kind: 'circuit' } });
      const l = document.createElement('div'); l.textContent = id[0].toUpperCase() + id.slice(1);
      l.style.cssText = `position:absolute;left:${cx - 196}px;width:392px;top:${cy + 184}px;text-align:center;font:700 24px/30px Arial,Helvetica,sans-serif;letter-spacing:1px;color:#fff`;
      document.body.append(l);
    });
  }, [set, dim(0.78)]);
  await pg.waitForTimeout(600); await pg.screenshot({ path: `${out}/${file} Colours.png` });
  if (process.argv.includes('--colours')) { fs.rmSync(frames, { recursive: true }); await b.close(); return; }
  await pg.setViewportSize({ width: 1440, height: 1080 });
  await stage(1440, 1080, [720, 542, 972, 762], dim(0.68)); await pg.waitForTimeout(500);
  await pg.screenshot({ path: `${out}/${file}.png` });
  for (let i = 0; i < 75; i++) { await pg.evaluate((t) => window.car(t), i * 0.08); await pg.waitForTimeout(30); await pg.screenshot({ path: `${frames}/${String(i).padStart(3, '0')}.png` }); }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '12.5', '-i', `${frames}/%03d.png`, '-vf', 'scale=960:720:flags=lanczos,split[a][b];[a]palettegen=max_colors=200:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', `${out}/${file}.gif`]);
  fs.rmSync(frames, { recursive: true });

  await pg.setViewportSize({ width: 1200, height: 630 });
  const icon = fs.readFileSync(`${ROOT}/docs/assets/icon.svg`).toString('base64'), F = 'font-family:Arial,Helvetica,sans-serif;color:#fff;position:absolute;white-space:nowrap;';
  await stage(1200, 630, [600, 294, 452, 352], dim(0.74, 0.96), `<img src="data:image/svg+xml;base64,${icon}" style="position:absolute;left:56px;top:41px;width:54px;height:54px">
    <div style="${F}left:126px;top:53px;font-weight:700;font-size:24px;letter-spacing:2px;line-height:28px">WIDGET <span style="color:#ff8b2b">GARAGE</span></div>
    <div style="${F}right:60px;top:55px;font-weight:700;font-size:20px;letter-spacing:1px;line-height:24px;color:#e6e8ec">NFS Underground 2</div>
    <div style="position:absolute;left:60px;right:60px;top:493px;height:1px;background:#ffffff50"></div>
    <div style="${F}left:64px;top:512px;font-weight:900;font-style:italic;font-size:74px;letter-spacing:-2px;line-height:84px">${name}</div>
    <div style="${F}right:104px;top:541px;font-weight:700;font-size:20px;letter-spacing:3px;line-height:24px">${label}</div>
    <svg style="position:absolute;left:1110px;top:540px" width="40" height="28"><path d="M1 28L12 0h4L5 28zM12 28L23 0h4L16 28zM23 28L34 0h4L27 28z" fill="#ff8b2b"/></svg>`);
  await pg.waitForTimeout(500); await pg.screenshot({ path: `${ROOT}/mockup/editor2/public/share/${slug}.png` });
  await b.close();
  console.log(name, '→', slug);
})();
