// Minimal: an original, quiet design of thin lines. A ring for the revs, a large light number for the speed,
// short hairline bars for boost and nitrous, the lap delta as plain text. No housing, only a soft shade for reading.
// Drawn in reference pixels (k = 1).
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const ORIGIN = [1580, 730];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const C = 150, A0 = 135, SWEEP = 270;
  const FONT = 'font-family="Segoe UI, Helvetica Neue, Arial, sans-serif"';
  const angleOf = (c, rpm) => A0 + SWEEP * clamp(rpm / c.dialMax, 0, 1);

  const DEFS = `
    <radialGradient id="mn-shade"><stop offset="0.55" stop-color="#000" stop-opacity="0.42"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;

  // A hairline bar with a short label: boost and nitrous.
  const hair = (x, label) => `<text x="${x}" y="268" fill="var(--label)" font-size="10" letter-spacing="2" ${FONT}>${label}</text>
    <path d="M${x} 276 H${x + 56}" stroke="var(--label)" stroke-opacity="0.3" stroke-width="2"/>
    <path data-p="f" d="M${x} 276 H${x}" stroke="var(--fill)" stroke-width="2.5" stroke-linecap="round"/>`;
  const setHair = (v, p, x, f) => attr(v, 'f', p.f, 'd', `M${x} 276 H${f1(x + 56 * clamp(f, 0, 1))}`);

  const parts = {
    shade: part({
      kind: 'deco', box: [0, 0, 300, 300],
      colors: {},
      svg: () => `<circle cx="${C}" cy="${C}" r="150" fill="url(#mn-shade)"/>`,
    }),
    ring: part({
      kind: 'rpm', box: [8, 8, 284, 284], minText: 10,
      colors: { line: ['light', '#ffffff'], fill: ['accent', '#5fd3c6'], red: ['warn', '#ff5a4f'] },
      svg: () => `<path data-p="track" fill="none" stroke="var(--line)" stroke-opacity="0.16" stroke-width="3"/>
        <path data-p="red" fill="none" stroke="var(--red)" stroke-width="1.5"/>
        <path data-p="fill" fill="none" stroke="var(--fill)" stroke-width="4" stroke-linecap="round" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="1000"/>
        <g data-p="dots" fill="var(--line)"></g>`,
      update(p, c, v) {
        const key = `${c.dialMax}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          const d = arc(C, C, 128, A0, A0 + SWEEP);
          p.track.setAttribute('d', d);
          p.fill.setAttribute('d', d);
          p.red.setAttribute('d', arc(C, C, 137, angleOf(c, Math.min(c.redline, c.dialMax)), A0 + SWEEP));
          let s = '';
          for (let k = 0; k <= c.dialMax / 1000; k++) {
            const a = angleOf(c, k * 1000), [x, y] = pt(C, C, 137, a), [tx, ty] = pt(C, C, 112, a);
            s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.6"/><text x="${f1(tx)}" y="${f1(ty + 4)}" text-anchor="middle" font-size="10" fill-opacity="0.55" ${FONT}>${k}</text>`;
          }
          p.dots.innerHTML = s;
        }
        attr(v, 'fill', p.fill, 'stroke-dashoffset', f1(1000 * (1 - clamp(c.rpm / c.dialMax, 0, 1))));
        // At the shift point the line takes the warning colour; it does not blink.
        attr(v, 'fill', p.fill, 'stroke', c.shift ? 'var(--red)' : 'var(--fill)');
      },
    }),
    speed: part({
      kind: 'speed', box: [50, 100, 200, 90], minText: 88,
      colors: { text: ['text', '#ffffff'] },
      svg: () => `<text data-p="t" x="${C}" y="178" text-anchor="middle" fill="var(--text)" font-size="88" font-weight="200" letter-spacing="-2" ${FONT}>0</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed)); },
    }),
    unit: part({
      kind: 'speed', box: [100, 190, 100, 18], minText: 11,
      colors: { text: ['light', '#ffffff'] },
      svg: () => `<text data-p="t" x="${C}" y="203" text-anchor="middle" fill="var(--text)" fill-opacity="0.6" font-size="11" letter-spacing="4" ${FONT}>KM/H</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    gear: part({
      kind: 'gear', box: [128, 214, 44, 40], minText: 20,
      colors: { text: ['text', '#ffffff'], line: ['light', '#ffffff'], hot: ['warn', '#ff5a4f'] },
      svg: () => `<circle data-p="o" cx="${C}" cy="234" r="17" fill="none" stroke="var(--line)" stroke-opacity="0.45" stroke-width="1.2"/>
        <text data-p="t" x="${C}" y="241" text-anchor="middle" fill="var(--text)" font-size="20" font-weight="300" ${FONT}>N</text>`,
      update(p, c, v) {
        text(v, 't', p.t, c.gearText);
        attr(v, 'o', p.o, 'stroke', c.shift ? 'var(--hot)' : 'var(--line)');
        attr(v, 'o', p.o, 'stroke-opacity', c.shift ? '1' : '0.45');
      },
    }),
    boost: part({
      kind: 'boost', box: [76, 256, 64, 24], minText: 10,
      colors: { label: ['light', '#ffffff'], fill: ['accent', '#5fd3c6'] },
      svg: () => hair(80, 'BOOST'),
      update(p, c, v) { setHair(v, p, 80, c.boostRel); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [160, 256, 64, 24], minText: 10,
      colors: { label: ['light', '#ffffff'], fill: ['nitro', '#7fb4ff'] },
      svg: () => hair(164, 'N₂O'),
      update(p, c, v) {
        setHair(v, p, 164, c.nos);
        attr(v, 'f', p.f, 'stroke-width', c.nosOn ? '4' : '2.5');
      },
      when: (c) => c.hasNos,
    }),
    delta: part({
      kind: 'delta', box: [100, 72, 100, 24], minText: 16,
      colors: { fast: [null, '#7be495'], slow: ['warn', '#ff5a4f'] },
      svg: () => `<text data-p="t" x="${C}" y="90" text-anchor="middle" font-size="16" font-weight="300" letter-spacing="1" ${FONT}></text>`,
      update(p, c, v) {
        if (c.delta === null) return;
        text(v, 't', p.t, `${c.delta < 0 ? '−' : '+'}${Math.min(9.99, Math.abs(c.delta)).toFixed(2)}`);
        attr(v, 't', p.t, 'fill', c.delta <= 0 ? 'var(--fast)' : 'var(--slow)');
      },
      when: (c) => c.delta !== null,
    }),
  };

  const palette = { base: '#2a2f36', dark: '#000000', line: '#3a3f46', light: '#ffffff', text: '#ffffff', accent: '#5fd3c6', warn: '#ff5a4f', glow: '#ff5a4f', nitro: '#7fb4ff' };

  R.addSet({
    id: 'minimal',
    name: 'Minimal',
    order: 6,
    defs: DEFS,
    palette,
    themes: {
      mint: { palette: {} },
      sand: { palette: { accent: '#e3c48a', text: '#f3eee4', light: '#f3eee4', nitro: '#9cc3e6' } },
      rose: { palette: { accent: '#f29e9e', text: '#ffffff', nitro: '#b8a6ff', warn: '#ffcf5a' } },
    },
    palettes: { original: {}, mono: { accent: '#ffffff', nitro: '#bbbbbb', warn: '#ff5a4f' } },
    layout: [
      { folder: 'folder.readout', children: ['delta', 'gear', 'unit', 'speed'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost', 'ring'] },
      { folder: 'folder.housing', children: ['shade'] },
    ],
    parts,
  });
})();
