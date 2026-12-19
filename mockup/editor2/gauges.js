// Shared by the three start-page concepts: the gauge list and a live thumbnail.
await import('/src/boot.js');
const { carAt, defaultSim, INFO } = await import('/src/lib/sim.js');
const { applyPalette } = await import('/src/lib/ops.js');
export const R = globalThis.WidgetGarageRuntime;

// group: what kind of gauge; look: how it feels (filters and shelves)
export const GROUPS = { character: 'Character gauges', nfs: 'Need for Speed series', hud: 'Heads-up displays' };
export const LOOKS = { calm: 'Calm', bold: 'Bold', wide: 'Wide', drag: 'Made for drag' };
export const GAUGES = [
  { set: 'lcdcluster', name: 'LCD Cluster', group: 'hud', look: 'bold', text: 'Green monochrome LCD dashboard with a segmented rev arc and shoulder shift lights.' },
  { set: 'kitty', name: 'Kitty', group: 'character', look: 'bold', text: 'The cat gauge: costumes, a paw for boost, paw prints as nitrous.' },
  { set: 'prismglitch', name: 'Möbius', group: 'character', look: 'bold', text: 'An anime portrait with a star eye inside a neon ring.' },
  { set: 'yugimuto', name: 'Yugi Muto', group: 'character', look: 'bold', text: 'Yugi Muto fan art with the Millennium Puzzle.' },
  { set: 'sakurasamurai', name: 'Sakura Samurai', group: 'character', look: 'bold', text: 'A swordswoman with cherry blossoms in front of a red moon.' },
  { set: 'cyberpulse', name: 'Cyber Pulse', group: 'character', look: 'bold', text: 'Cyan-haired anime driver with a headset and magenta circuitry.' },
  { set: 'mechastrike', name: 'Mecha Strike', group: 'character', look: 'bold', text: 'Angular red and white anime mecha with green sensor eyes.' },
  { set: 'kitsunespirit', name: 'Kitsune Spirit', group: 'character', look: 'bold', text: 'White-haired fox spirit with red markings and a matching fox mask.' },
  { set: 'thunderspirit', name: 'Thunder Spirit', group: 'character', look: 'bold', text: 'Spiky-haired anime fighter framed by golden lightning.' },
  { set: 'lunastar', name: 'Luna Star', group: 'character', look: 'bold', text: 'Magical anime heroine with violet hair, stars and a crescent moon.' },
  { set: 'ravenblade', name: 'Raven Blade', group: 'character', look: 'bold', text: 'Silver-haired anime swordsman with a red moon and raven artwork.' },
  { set: 'tougeracer', name: 'Touge Racer', group: 'character', look: 'bold', text: 'Anime street racer against a mountain pass and hairpin road.' },
  { set: 'oceandragon', name: 'Ocean Dragon', group: 'character', look: 'bold', text: 'Blue-haired anime warrior with an ocean dragon and silver scale.' },
  { set: 'nfs94', name: 'The Need for Speed (1994)', group: 'nfs', look: 'bold', text: 'Plain white marks, red band and a tiny strip with speed, shifter knob and gear.' },
  { set: 'nfsii97', name: 'Need for Speed II (1997)', group: 'nfs', look: 'bold', text: 'Slanted techno digits and a curved yellow-to-orange rev bar on a dark brown plate.' },
  { set: 'hotpursuit98', name: 'III: Hot Pursuit (1998)', group: 'nfs', look: 'bold', text: 'Two round dials with black needles, a segmented rev ring and the gear row.' },
  { set: 'highstakes99', name: 'High Stakes (1999)', group: 'nfs', look: 'bold', text: 'Two open dials, white and orange speed numbers, red needles and a gear disc.' },
  { set: 'porsche00', name: 'Porsche Unleashed (2000)', group: 'nfs', look: 'bold', text: 'Two overlapping dials with thick black rims, yellow scales and slim red needles.' },
  { set: 'hotpursuit02', name: 'Hot Pursuit 2 (2002)', group: 'nfs', look: 'bold', text: 'Wide dark rev band, light blue needle, orange digital speed.' },
  { set: 'underground04', name: 'Underground 2 (2004)', group: 'nfs', look: 'bold', text: 'Thick rev band, N2O arc with flag, round boost dial and a slanted readout panel.' },
  { set: 'nitro09', name: 'Nitro (2009)', group: 'nfs', look: 'bold', text: 'Slanted speed plate and a two-chamber bottle for nitrous and boost.' },
  { set: 'hotpursuit10', name: 'Hot Pursuit (2010)', group: 'nfs', look: 'bold', text: 'White double arcs, red danger sector and wide digits from Hot Pursuit (2010).' },
  { set: 'therun11', name: 'The Run (2011)', group: 'nfs', look: 'bold', text: 'One thin white rev arc, speed and gear in grey brackets, two curved side meters.' },
  { set: 'mostwanted12', name: 'Most Wanted (2012)', group: 'nfs', look: 'bold', text: 'Flat teal plates, a row of white strokes for the revs, slanted seven-segment digits.' },
  { set: 'payback17', name: 'Payback (2017)', group: 'nfs', look: 'bold', text: 'Thick white rev arc, orange dashes into red, light blue nitrous arc, big digits.' },
  { set: 'rivals13', name: 'Rivals (2013)', group: 'nfs', look: 'bold', text: 'Horseshoe rev band with wide numbers, a small nitrous dial and a curved boost bar.' },
  { set: 'nfs15', name: 'Need for Speed (2015)', group: 'nfs', look: 'bold', text: 'Three open dials: big rev counter, blue LCD speed, boost and nitrous gauges.' },
  { set: 'heat19', name: 'Heat (2019)', group: 'nfs', look: 'bold', text: 'Thick white rev arc, wide techno digits, blue nitrous arc and a white boost bar.' },
  { set: 'world10', name: 'World (2010)', group: 'nfs', look: 'bold', text: 'Big slanted digits, revs as a curve of bars, nitrous ring and a flame for the boost.' },
  { set: 'undercover08', name: 'Undercover (2008)', group: 'nfs', look: 'bold', text: 'Mint rev strokes, orange needle, teal nitrous bar and an outlined boost bar.' },
  { set: 'prostreet07', name: 'ProStreet (2007)', group: 'nfs', look: 'bold', text: 'Half-round dial with white rev strokes, green nitrous bar and a boost gauge.' },
  { set: 'carbon06', name: 'Carbon (2006)', group: 'nfs', look: 'bold', text: 'Open layout with pointed nitrous and boost bars and a curved rev bar.' },
  { set: 'underground03', name: 'Underground (2003)', group: 'nfs', look: 'bold', text: 'Blue scale, green nitrous fan, orange gear digit and a turbo dial.' },
  { set: 'mostwanted05', name: 'Most Wanted (2005)', group: 'nfs', look: 'bold', text: 'Orange LCD fields, a green nitrous arc and boost at the bottom.' },
  { set: 'hudflux', name: 'Flux', group: 'hud', look: 'wide', text: 'Big speed digits between a rev and a nitrous ladder.' },
  { set: 'hudclean', name: 'Claw', group: 'hud', look: 'calm', text: 'Crescents for revs and nitrous, the speed in the middle.' },
  { set: 'hudapexv2', name: 'Arch', group: 'hud', look: 'bold', text: 'A wide arc of rev strokes over big speed digits.' },
  { set: 'huddragv2', name: 'Arrow', group: 'hud', look: 'drag', text: 'Slanted gear frame, long ladders, upshift arrows.' },
  { set: 'hudorbit', name: 'Orbit', group: 'hud', look: 'calm', text: 'Rings orbit the speed; slim ladders to both sides.' },
  { set: 'hudprism', name: 'Circuit', group: 'hud', look: 'calm', text: 'Parallel circuit lines frame a slim speed readout.' },
  { set: 'hudribbon', name: 'Ramp', group: 'hud', look: 'wide', text: 'A rising row of rev strokes beside the speed.' },
  { set: 'hudwing', name: 'Wing', group: 'hud', look: 'bold', text: 'Two wings: nitrous on the left, revs on the right.' },
  { set: 'hudhalo', name: 'Halo', group: 'hud', look: 'calm', text: 'A halo of rev strokes around the gear.' },
  { set: 'hudpulse', name: 'Pulse', group: 'hud', look: 'bold', text: 'Pulse lines for nitrous and revs around big digits.' },
  { set: 'hudvector', name: 'Vector', group: 'hud', look: 'drag', text: 'Sharp vector lines, gear and revs on the left.' },
].filter((g) => R.SETS[g.set]);

// the editor sits next to the start page; pages elsewhere name it in <meta name="wg-editor">
const EDITOR = document.querySelector('meta[name="wg-editor"]')?.content || 'editor.html';
export const editorUrl = (set, preset) => `${EDITOR}?set=${set}${preset && preset !== 'original' ? `&preset=${preset}` : ''}`;
export const presetsOf = (set) => Object.keys(R.SETS[set].palettes || { original: 1 }).slice(0, 8);
export const paletteOf = (set, id) => applyPalette(R.newDesign(set, 'original'), id).palette;
export const swatch = (p) => `linear-gradient(135deg,${p.glow || p.accent || p.base} 50%,${p.base} 50%)`;

// every element on: the default design leaves out the drag bars, which only show in a drag race
const EXTRA_PARTS = ['delta', 'shift', 'shiftleft'];
export function full(set) {
  const d = R.newDesign(set, 'original'), have = new Set(R.flat(d.tree).map(({ n }) => n.part.split('/')[1]));
  for (const k of EXTRA_PARTS) if (R.SETS[set].parts[k] && !have.has(k)) d.tree.unshift(R.element(`${set}/${k}`));
  return d;
}

const sim = { ...defaultSim(), playing: true, scene: 'race' };
const still = carAt(sim, 6);
const live = new Set();

// A gauge on the game picture inside `box`. mode 'crop': zoom on the gauge; 'screen': the whole 16:9 screen.
export function thumb(box, set, { mode = 'crop', preset = 'original' } = {}) {
  box.classList.add('wg-shot');
  const world = document.createElement('div'); world.className = 'wg-world'; box.replaceChildren(world);
  const design = applyPalette(full(set), preset);
  const hud = R.createHud(world, design, { preview: true });
  hud.setInfo(INFO); hud.place(1, [0, 0], 1920); hud.update(still);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const { n } of R.flat(design.tree)) { if (n.show === 'drag') continue; const r = R.rectOf(n); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
  const fit = () => {
    const W = box.clientWidth, H = box.clientHeight; if (!W) return;
    if (mode === 'screen') {
      // fill the box with the screen, bottom on bottom; slide sideways so the gauge stays in view
      const k = Math.max(W / 1920, H / 1080), m = 16;
      let tx = (W - 1920 * k) / 2;
      if (x1 * k + tx > W - m) tx = W - m - x1 * k;
      if (x0 * k + tx < m) tx = m - x0 * k;
      tx = Math.min(0, Math.max(W - 1920 * k, tx));
      world.style.transform = `translate(${tx}px,${H - 1080 * k}px) scale(${k})`; return;
    }
    const k = Math.max(Math.min(W / (x1 - x0), H / (y1 - y0)) * 0.8, W / 1920, H / 1080), vw = W / k, vh = H / k;
    const cx = Math.min(Math.max((x0 + x1) / 2, vw / 2), 1920 - vw / 2), cy = Math.min(Math.max((y0 + y1) / 2, vh / 2), 1080 - vh / 2);
    world.style.transform = `translate(${W / 2 - cx * k}px,${H / 2 - cy * k}px) scale(${k})`;
  };
  new ResizeObserver(fit).observe(box); fit();
  const t = { hud, fit, play() { live.add(hud); }, stop() { live.delete(hud); hud.update(still); }, destroy() { live.delete(hud); hud.destroy(); } };
  return t;
}

// one clock for every gauge that plays; reduced motion keeps the still frame
const t0 = performance.now();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
  (function run() { if (live.size) { const c = carAt(sim, (performance.now() - t0) / 1000); live.forEach((h) => h.update(c)); } requestAnimationFrame(run); })();

const BG = new URL('../../public/bg.webp', import.meta.url).href;
export const BASE_CSS = `
:root{--accent:#ff7a1a;--ink:#f2efe9;--mute:#a29d94;--line:#ffffff1f;--bg:#0e0d0c;--panel:#161513;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;background:var(--bg);color:var(--ink);font:15px/1.45 "Segoe UI Variable","Segoe UI",system-ui}
a{color:inherit}
.logo{font:700 17px Bahnschrift,sans-serif;letter-spacing:.14em;text-decoration:none}.logo b{color:var(--accent)}
.wg-shot{position:relative;overflow:hidden;background:#050505}
.wg-world{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;background:url(${BG}) 0 0/1920px 1080px}
.visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
`;
document.head.insertAdjacentHTML('afterbegin', `<style>${BASE_CSS}</style>`);
