// One picture with all published gauges of the Need for Speed series, oldest game first. Needs the dev server (port 8766) and Chrome.
// usage: node tools/series.cjs [set id ...]   (without ids: every gauge of the group nfs in mockup/editor2/gauges.js)
// → Discord-Forum/Anime Collection.png (1600 px wide, as high as the rows need)
const { chromium } = require('../../nfsu2-xyz/radar-ocr/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..');
const ids = process.argv.slice(2);
const year = (n) => +n.match(/\((\d{4})\)/)[1];
const list = [...fs.readFileSync(`${ROOT}/mockup/editor2/gauges.js`, 'utf8').matchAll(/set: '([^']+)', name: '([^']+)', group: 'character'/g)]
  .map(([, set, name]) => ({ set, name })).filter((g) => !['kitty','prismglitch'].includes(g.set) && (!ids.length || ids.includes(g.set)));
// rows of three, or of four from ten gauges on; a short last row stands in the middle
const cols = list.length > 9 ? 4 : 3, rows = Math.ceil(list.length / cols), W = 1600, TOP = 150, ROW = cols === 4 ? 360 : 440, H = TOP + rows * ROW + 110;
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const pg = await b.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', (e) => { throw e; });
  await pg.goto('http://localhost:8766/mockup/cars/flat.html?set=kitty&origin=0,0&k=1');
  await pg.waitForFunction((l) => l.every((g) => globalThis.WidgetGarageRuntime?.SETS?.[g.set]), list);
  await pg.evaluate(async ([list, cols, W, H, TOP, ROW]) => {
    const { INFO } = await import('/src/lib/sim.js'), R = WidgetGarageRuntime, font = 'Arial,Helvetica,sans-serif';
    document.body.style.cssText = `margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;background:#080b10`;
    document.body.innerHTML = `<div style="position:absolute;inset:0;background:linear-gradient(rgba(8,11,16,.78),rgba(8,11,16,.78)),url(/bg.webp) 50% 50%/cover"></div>
      <div style="position:absolute;left:60px;top:42px;font:italic 900 52px/60px ${font};color:#fff">Anime gauges</div>
      <div style="position:absolute;right:60px;top:56px;font:700 24px/34px ${font};letter-spacing:1px;color:#fff">WIDGET <span style="color:#ff8b2b">GARAGE</span></div>
      <div style="position:absolute;left:60px;right:60px;top:118px;height:1px;background:#ffffff50"></div>
      <div style="position:absolute;left:60px;right:60px;top:${H - 92}px;height:1px;background:#ffffff50"></div>
      <div style="position:absolute;left:0;right:0;top:${H - 70}px;text-align:center;font:italic 900 34px/44px ${font};color:#fff">All customisable: <span style="color:#ff8b2b">8 presets or your own colours</span></div>`;
    const cell = (W - 80) / cols, fw = cell - 70, fh = ROW - 110;
    list.forEach(({ set, name }, i) => {
      const row = Math.floor(i / cols), inRow = Math.min(cols, list.length - row * cols);
      const cx = W / 2 + ((i % cols) - (inRow - 1) / 2) * cell, cy = TOP + row * ROW + fh / 2 + 10;
      const d = R.newDesign(set, 'original'), drop = (l) => l.filter((n) => n.part !== `${set}/delta`).map((n) => (n.children ? { ...n, children: drop(n.children) } : n));
      d.tree = drop(d.tree);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const { n } of R.flat(d.tree)) { if (n.show === 'drag') continue; const r = R.rectOf(n); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
      const k = Math.min(fw / (x1 - x0), fh / (y1 - y0)), w = document.createElement('div');
      w.style.cssText = `position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;transform:translate(${cx - ((x0 + x1) / 2) * k}px,${cy - ((y0 + y1) / 2) * k}px) scale(${k})`;
      document.body.append(w);
      const hud = R.createHud(w, d, { preview: true }); hud.setInfo(INFO); hud.place(1, [0, 0], 1920);
      hud.update({ units: 'kmh', state: { world: true, driving: true, race: true }, speed: 184 / 3.6, rpm: 5200, rpmRedline: 7000, rpmMax: 8000, gear: 4, nitrous: 1.5, turbo: true, boost: 0.7, signals: {}, lights: 1, events: {}, race: { kind: 'circuit' } });
      const l = document.createElement('div'); l.textContent = name;
      l.style.cssText = `position:absolute;left:${cx - cell / 2}px;width:${cell}px;top:${cy + fh / 2 + 22}px;text-align:center;font:700 28px/34px ${font};letter-spacing:.5px;color:#fff`;
      document.body.append(l);
    });
  }, [list, cols, W, H, TOP, ROW]);
  await pg.waitForTimeout(700);
  await pg.screenshot({ path: `${ROOT}/Discord-Forum/Anime Collection.png` });
  await b.close(); console.log(list.map((g) => g.name).join(', '), `${W}x${H}`);
})();
