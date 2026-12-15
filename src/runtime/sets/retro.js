// Retro Scanner: an original 80s LED dashboard. Black gloss housing, a red scanner light that sweeps faster
// with the revs and stays lit at the shift point, LED bar graphs and seven segment digits.
// Drawn in reference pixels (k = 1); `ORIGIN` puts it where the game's own speedometer sits.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, seg7, setSeg7, attr, text } = R.h;

  const ORIGIN = [1340, 690];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const LABEL = 'font-family="Arial Narrow, Arial, sans-serif" font-weight="700" letter-spacing="1.5"';

  const DEFS = `
    <linearGradient id="rt-gloss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="0.12" stop-color="#fff" stop-opacity="0.04"/>
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></linearGradient>
    <linearGradient id="rt-screen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0.65"/><stop offset="0.08" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0.04"/></linearGradient>`;

  // Scanner: 20 lights between x 32 and 518.
  const SN = 20, SX = 32, SW = (486 - (SN - 1) * 4) / SN;
  // Rev bar: 32 lights.
  const BN = 32, BW = (486 - (BN - 1) * 3) / BN;
  // A column of lights for nitrous and boost, filled from the bottom.
  const column = (x, n, y0, y1, fill) => {
    const h = (y1 - y0 - (n - 1) * 3) / n;
    let s = '';
    for (let i = 0; i < n; i++) s += `<rect data-p="c${i}" x="${x}" y="${f1(y1 - (i + 1) * h - i * 3)}" width="34" height="${f1(h)}" rx="2" fill="var(${fill})" opacity="0.12"/>`;
    return s;
  };
  const fillColumn = (p, v, n, f) => {
    const lit = Math.round(clamp(f, 0, 1) * n);
    for (let i = 0; i < n; i++) attr(v, `c${i}`, p[`c${i}`], 'opacity', i < lit ? '1' : '0.12');
  };

  const parts = {
    body: part({
      kind: 'deco', box: [0, 70, 550, 290],
      colors: { body: ['base', '#1c1c22'], screen: ['dark', '#060608'], edge: ['line', '#3c3c46'], stripe: ['accent', '#ffb21a'] },
      svg: () => `<rect x="2" y="72" width="546" height="286" rx="22" fill="var(--body)" stroke="var(--edge)" stroke-width="3"/>
        <rect x="2" y="72" width="546" height="286" rx="22" fill="url(#rt-gloss)"/>
        <path d="M40 76 H510" stroke="var(--stripe)" stroke-opacity="0.55" stroke-width="2"/>
        <rect x="16" y="86" width="518" height="214" rx="12" fill="var(--screen)" stroke="#000" stroke-width="3"/>
        <rect x="16" y="86" width="518" height="214" rx="12" fill="url(#rt-screen)"/>
        <g fill="#000" stroke="var(--edge)" stroke-width="1.5"><circle cx="14" cy="344" r="4"/><circle cx="536" cy="344" r="4"/></g>`,
    }),
    scanner: part({
      kind: 'shift', box: [24, 92, 502, 44],
      colors: { led: ['glow', '#ff2414'] },
      svg: () => {
        let s = '';
        for (let i = 0; i < SN; i++) s += `<rect data-p="l${i}" x="${f1(SX + i * (SW + 4))}" y="100" width="${f1(SW)}" height="28" rx="3" opacity="0.1"/>`;
        return `<g fill="var(--led)" style="filter: drop-shadow(0 0 5px var(--led))">${s}</g>`;
      },
      update(p, c, v) {
        // Sweeps back and forth, faster with the revs; at the shift point every light stays on.
        const dt = clamp(c.t - (v.cache.t ?? c.t), 0, 0.1);
        v.cache.t = c.t;
        v.cache.ph = (v.cache.ph || 0) + dt * (1.4 + 3.4 * clamp(c.rpm / c.redline, 0, 1));
        const pos = c.reduced ? (SN - 1) / 2 : ((1 - Math.cos(v.cache.ph)) / 2) * (SN - 1);
        for (let i = 0; i < SN; i++) {
          const d = Math.abs(i - pos);
          const o = c.shift ? 1 : d < 0.6 ? 1 : d < 1.6 ? 0.55 : d < 2.6 ? 0.26 : 0.1;
          attr(v, `l${i}`, p[`l${i}`], 'opacity', String(o));
        }
      },
    }),
    rpmbar: part({
      kind: 'rpm', box: [24, 134, 502, 56],
      colors: { bar: ['accent', '#ffb21a'], red: ['warn', '#ff2a1a'], text: ['light', '#d8d8e0'] },
      svg: () => {
        let s = '';
        for (let i = 0; i < BN; i++) s += `<rect data-p="b${i}" x="${f1(SX + i * (BW + 3))}" y="140" width="${f1(BW)}" height="28" rx="2" fill="var(--bar)" opacity="0.12"/>`;
        return `${s}<g data-p="nums" fill="var(--text)" fill-opacity="0.7" font-size="13" text-anchor="middle" ${LABEL}></g>`;
      },
      update(p, c, v) {
        const key = `${c.dialMax}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          for (let i = 0; i < BN; i++) p[`b${i}`].setAttribute('fill', ((i + 1) / BN) * c.dialMax > c.redline ? 'var(--red)' : 'var(--bar)');
          let n = '';
          for (let k = 0; k <= c.dialMax / 1000; k++) n += `<text x="${f1(SX + (486 * k * 1000) / c.dialMax)}" y="185">${k}</text>`;
          p.nums.innerHTML = n;
        }
        const lit = Math.round(clamp(c.rpm / c.dialMax, 0, 1) * BN);
        for (let i = 0; i < BN; i++) attr(v, `b${i}`, p[`b${i}`], 'opacity', i < lit ? '1' : '0.12');
      },
    }),
    speed: part({
      kind: 'speed', box: [24, 192, 214, 108],
      colors: { digits: ['text', '#ff3324'] },
      svg: () => `<g fill="var(--digits)" style="filter: drop-shadow(0 0 4px var(--digits))">${seg7('s', 3, 34, 198, 58, 96, 12)}</g>`,
      update(p, c, v) { setSeg7(v, 's', 3, String(c.speed).padStart(3, ' ')); },
    }),
    unit: part({
      kind: 'speed', box: [236, 262, 86, 36],
      colors: { text: ['accent', '#ffb21a'] },
      svg: () => `<text data-p="t" x="244" y="292" fill="var(--text)" font-size="24" ${LABEL}>MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    gear: part({
      kind: 'gear', box: [326, 192, 92, 108],
      colors: { digits: ['text', '#ff3324'], label: ['accent', '#ffb21a'], edge: ['line', '#3c3c46'] },
      svg: () => `<rect x="330" y="196" width="84" height="100" rx="8" fill="none" stroke="var(--edge)" stroke-width="2"/>
        <text x="372" y="214" fill="var(--label)" font-size="13" text-anchor="middle" ${LABEL}>GEAR</text>
        <g fill="var(--digits)" style="filter: drop-shadow(0 0 4px var(--digits))">${seg7('g', 1, 348, 222, 46, 66, 0)}</g>`,
      update(p, c, v) { setSeg7(v, 'g', 1, c.gearText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [428, 192, 42, 108],
      colors: { led: ['nitro', '#30c8ff'], label: ['accent', '#ffb21a'] },
      svg: () => `<text x="449" y="210" fill="var(--label)" font-size="13" text-anchor="middle" ${LABEL}>N2O</text>${column(432, 8, 216, 296, '--led')}`,
      update(p, c, v) { fillColumn(p, v, 8, c.nos); },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', box: [476, 192, 50, 108],
      colors: { led: ['accent', '#ffb21a'], label: ['accent', '#ffb21a'] },
      svg: () => `<text x="501" y="210" fill="var(--label)" font-size="13" text-anchor="middle" ${LABEL}>TRB</text>${column(484, 8, 216, 296, '--led')}`,
      update(p, c, v) { fillColumn(p, v, 8, c.boostRel); },
      when: (c) => c.turbo,
    }),
    lamps: part({
      kind: 'lamps', box: [24, 306, 502, 44],
      colors: { lit: ['glow', '#ff2414'], label: ['accent', '#ffb21a'], edge: ['line', '#3c3c46'] },
      svg: () => ['N2O', 'BOOST', 'SHIFT', 'RACE'].map((t, i) => {
        const x = 32 + i * 124;
        return `<rect data-p="r${i}" x="${x}" y="312" width="114" height="30" rx="6" fill="var(--lit)" fill-opacity="0" stroke="var(--edge)" stroke-width="2"/>
          <text data-p="t${i}" x="${x + 57}" y="333" fill="var(--label)" fill-opacity="0.45" font-size="15" text-anchor="middle" ${LABEL}>${t}</text>`;
      }).join(''),
      update(p, c, v) {
        // Lamps hold their state while it lasts; nothing blinks.
        const on = [c.nosOn, c.turbo && c.boostRel > 0.25, c.shift, !!c.st.race];
        on.forEach((o, i) => {
          attr(v, `r${i}`, p[`r${i}`], 'fill-opacity', o ? '0.85' : '0');
          attr(v, `t${i}`, p[`t${i}`], 'fill', o ? '#0a0a0a' : 'var(--label)');
          attr(v, `t${i}`, p[`t${i}`], 'fill-opacity', o ? '1' : '0.45');
        });
      },
    }),
    delta: part({
      kind: 'delta', box: [328, 0, 222, 60],
      colors: { box: ['dark', '#060608'], edge: ['line', '#3c3c46'], label: ['accent', '#ffb21a'], fast: [null, '#38ff7a'], slow: ['warn', '#ff2a1a'] },
      svg: () => `<rect x="332" y="4" width="214" height="52" rx="10" fill="var(--box)" stroke="var(--edge)" stroke-width="3"/>
        <text x="346" y="26" fill="var(--label)" font-size="12" ${LABEL}>BEST</text>
        <text x="346" y="44" fill="var(--label)" font-size="12" ${LABEL}>LAP Δ</text>
        <g data-p="dg" fill="var(--fast)">
          <text data-p="sign" x="420" y="45" font-size="32" font-weight="700" text-anchor="middle" font-family="Arial, sans-serif">−</text>
          ${seg7('i', 1, 432, 12, 22, 36, 0)}<circle cx="462" cy="45" r="2.6"/>${seg7('f', 2, 468, 12, 22, 36, 6)}</g>`,
      update(p, c, v) {
        if (c.delta === null) return;
        const d = Math.min(9.99, Math.abs(c.delta)).toFixed(2);
        text(v, 'sign', p.sign, c.delta < 0 ? '−' : '+');
        setSeg7(v, 'i', 1, d[0]);
        setSeg7(v, 'f', 2, d.slice(2));
        attr(v, 'dg', p.dg, 'fill', c.delta <= 0 ? 'var(--fast)' : 'var(--slow)');
      },
      when: (c) => c.delta !== null,
    }),
  };

  const palette = { base: '#1c1c22', dark: '#060608', line: '#3c3c46', light: '#d8d8e0', text: '#ff3324', accent: '#ffb21a', warn: '#ff2a1a', glow: '#ff2414', nitro: '#30c8ff' };

  R.addSet({
    id: 'retro',
    name: 'Retro Scanner',
    order: 2,
    defs: DEFS,
    palette,
    // No costumes here: the themes are the LED colours.
    themes: {
      red: { palette: {} },
      amber: { palette: { text: '#ffb000', glow: '#ffa000', accent: '#ff6a00', warn: '#ff3a10' } },
      green: { palette: { text: '#3dff7a', glow: '#3dff7a', accent: '#c8ff3a', warn: '#ff3a1a' } },
      blue: { palette: { text: '#5ad1ff', glow: '#3aa8ff', accent: '#b78cff', warn: '#ff3a6a', nitro: '#7affea' } },
    },
    palettes: {
      original: {},
      chrome: { base: '#5a5e66', line: '#9aa0a8', dark: '#0a0b0d' },
      white: { base: '#d9d9de', line: '#8a8a94', dark: '#101014', light: '#101014' },
    },
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.readout', children: ['gear', 'unit', 'speed'] },
      { folder: 'folder.gauges', children: ['lamps', 'boost', 'nitrous', 'rpmbar', 'scanner'] },
      { folder: 'folder.housing', children: ['body'] },
    ],
    parts,
  });
})();
