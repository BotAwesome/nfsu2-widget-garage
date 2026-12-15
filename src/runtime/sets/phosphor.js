// Phosphor: an original design in the look of an old monochrome car computer. A dark screen with faint scan lines,
// everything in one phosphor colour: block bars, monospaced numbers, an inverted SHIFT block that stays lit.
// Drawn in reference pixels (k = 1); the glow is soft and nothing blinks.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, attr, text } = R.h;

  const ORIGIN = [1505, 830];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const MONO = 'font-family="Consolas, Lucida Console, Courier New, monospace"';
  const GLOW = 'style="filter: drop-shadow(0 0 2.5px var(--fg))"';

  const DEFS = `
    <pattern id="ph-scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect y="2" width="4" height="1" fill="#000" fill-opacity="0.3"/></pattern>
    <radialGradient id="ph-vig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.65"/></radialGradient>`;

  // A row of block cells from x0, `n` wide; `hollow` from cell index on (the redline) when unlit.
  const cells = (x0, y, n, w, h, gap) => {
    let s = '';
    for (let i = 0; i < n; i++) s += `<rect data-p="c${i}" x="${f1(x0 + i * (w + gap))}" y="${y}" width="${w}" height="${h}" fill="var(--fg)" fill-opacity="0.12" stroke="var(--fg)" stroke-width="0"/>`;
    return s;
  };
  const fill = (v, p, n, lit, hollowFrom = n) => {
    for (let i = 0; i < n; i++) {
      attr(v, `c${i}`, p[`c${i}`], 'fill-opacity', i < lit ? '1' : i >= hollowFrom ? '0' : '0.12');
      attr(v, `c${i}`, p[`c${i}`], 'stroke-width', i >= hollowFrom && i >= lit ? '1' : '0');
    }
  };
  // Boost and nitrous: label, ten cells, a value on the right.
  const gauge = (y, label) => `<g ${GLOW}><text x="22" y="${y + 12}" fill="var(--fg)" font-size="13" ${MONO}>${label}</text>
    ${cells(70, y + 1, 10, 18, 12, 4)}<text data-p="v" x="358" y="${y + 12}" text-anchor="end" fill="var(--fg)" font-size="13" ${MONO}></text></g>`;

  const parts = {
    screen: part({
      kind: 'deco', box: [0, 0, 380, 200], minText: 11,
      colors: { screen: ['base', '#06120b'], bezel: ['line', '#1b1f1c'], fg: ['text', '#57ff8a'] },
      svg: () => `<rect x="0" y="0" width="380" height="200" rx="16" fill="var(--bezel)"/>
        <rect x="6" y="6" width="368" height="188" rx="12" fill="var(--screen)"/>
        <rect x="6" y="6" width="368" height="188" rx="12" fill="url(#ph-scan)"/>
        <rect x="6" y="6" width="368" height="188" rx="12" fill="url(#ph-vig)"/>
        <rect x="6.5" y="6.5" width="367" height="187" rx="12" fill="none" stroke="#000" stroke-width="2"/>
        <text x="22" y="28" fill="var(--fg)" fill-opacity="0.45" font-size="11" letter-spacing="1" ${MONO}>CAR.SYS  v2.0</text>`,
    }),
    rpmbar: part({
      kind: 'rpm', box: [18, 38, 344, 28], minText: 13,
      colors: { fg: ['text', '#57ff8a'] },
      svg: () => `<g ${GLOW}><text x="22" y="58" fill="var(--fg)" font-size="13" ${MONO}>RPM</text>${cells(60, 45, 28, 6.5, 14, 1.8)}
        <text data-p="v" x="358" y="58" text-anchor="end" fill="var(--fg)" font-size="13" ${MONO}>0</text></g>`,
      update(p, c, v) {
        // Cells past the redline are hollow until lit.
        fill(v, p, 28, Math.round(clamp(c.rpm / c.dialMax, 0, 1) * 28), Math.floor((c.redline / c.dialMax) * 28));
        text(v, 'v', p.v, String(Math.round(c.rpm / 10) * 10).padStart(5, ' '));
      },
    }),
    speed: part({
      kind: 'speed', box: [18, 74, 150, 66], minText: 66,
      colors: { fg: ['text', '#57ff8a'] },
      svg: () => `<g ${GLOW}><text data-p="t" x="22" y="132" fill="var(--fg)" font-size="66" ${MONO}>000</text></g>`,
      update(p, c, v) { text(v, 't', p.t, String(Math.min(999, c.speed)).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [140, 116, 60, 20], minText: 13,
      colors: { fg: ['text', '#57ff8a'] },
      svg: () => `<g ${GLOW}><text data-p="t" x="144" y="132" fill="var(--fg)" fill-opacity="0.7" font-size="13" ${MONO}>KM/H</text></g>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    shift: part({
      kind: 'shift', box: [206, 74, 74, 26], minText: 13,
      colors: { fg: ['text', '#57ff8a'], screen: ['base', '#06120b'] },
      svg: () => `<g ${GLOW}><rect data-p="b" x="210" y="78" width="66" height="20" fill="var(--fg)" fill-opacity="0" stroke="var(--fg)" stroke-opacity="0.25"/>
        <text data-p="t" x="243" y="93" text-anchor="middle" fill="var(--fg)" fill-opacity="0.25" font-size="13" font-weight="700" ${MONO}>SHIFT</text></g>`,
      update(p, c, v) {
        attr(v, 'b', p.b, 'fill-opacity', c.shift ? '1' : '0');
        attr(v, 't', p.t, 'fill', c.shift ? 'var(--screen)' : 'var(--fg)');
        attr(v, 't', p.t, 'fill-opacity', c.shift ? '1' : '0.25');
      },
    }),
    gear: part({
      kind: 'gear', box: [286, 72, 76, 70], minText: 11,
      colors: { fg: ['text', '#57ff8a'] },
      svg: () => `<g ${GLOW}><rect x="290" y="76" width="68" height="62" fill="none" stroke="var(--fg)" stroke-opacity="0.45"/>
        <text x="324" y="90" text-anchor="middle" fill="var(--fg)" fill-opacity="0.7" font-size="11" letter-spacing="1" ${MONO}>GEAR</text>
        <text data-p="t" x="324" y="131" text-anchor="middle" fill="var(--fg)" font-size="44" ${MONO}>N</text></g>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [18, 146, 344, 18], minText: 13,
      colors: { fg: ['text', '#57ff8a'] },
      svg: () => gauge(148, 'N2O'),
      update(p, c, v) {
        fill(v, p, 10, Math.round(c.nos * 10));
        text(v, 'v', p.v, c.nosOn ? '>>>' : `${Math.round(c.nos * 100)}%`);
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', box: [18, 168, 344, 18], minText: 13,
      colors: { fg: ['text', '#57ff8a'] },
      svg: () => gauge(170, 'BST'),
      update(p, c, v) {
        fill(v, p, 10, Math.round(c.boostRel * 10));
        const b = (c.c.boost || 0);
        text(v, 'v', p.v, `${b < 0 ? '-' : '+'}${Math.abs(b).toFixed(2)}`);
      },
      when: (c) => c.turbo,
    }),
    delta: part({
      kind: 'delta', box: [220, 16, 142, 16], minText: 11,
      colors: { fg: ['text', '#57ff8a'] },
      svg: () => `<g ${GLOW}><text data-p="t" x="358" y="28" text-anchor="end" fill="var(--fg)" font-size="11" letter-spacing="1" ${MONO}></text></g>`,
      update(p, c, v) {
        if (c.delta === null) return;
        text(v, 't', p.t, `LAP ${c.delta < 0 ? '-' : '+'}${Math.min(9.99, Math.abs(c.delta)).toFixed(2)}`);
      },
      when: (c) => c.delta !== null,
    }),
  };

  const palette = { base: '#06120b', dark: '#000000', line: '#1b1f1c', light: '#b8ffd0', text: '#57ff8a', accent: '#57ff8a', warn: '#b8ffd0', glow: '#57ff8a', nitro: '#57ff8a' };

  R.addSet({
    id: 'phosphor',
    name: 'Phosphor',
    order: 8,
    defs: DEFS,
    palette,
    themes: {
      green: { palette: {} },
      amber: { palette: { base: '#140c02', text: '#ffb347', accent: '#ffb347', light: '#ffe0b0', warn: '#ffe0b0', glow: '#ffb347', nitro: '#ffb347' } },
      ice: { palette: { base: '#060b14', text: '#bfe3ff', accent: '#bfe3ff', light: '#ffffff', warn: '#ffffff', glow: '#bfe3ff', nitro: '#bfe3ff' } },
    },
    palettes: { original: {}, beige: { line: '#c9c2b0' }, black: { line: '#050505' } },
    layout: [
      { folder: 'folder.readout', children: ['delta', 'gear', 'shift', 'unit', 'speed'] },
      { folder: 'folder.gauges', children: ['boost', 'nitrous', 'rpmbar'] },
      { folder: 'folder.housing', children: ['screen'] },
    ],
    parts,
  });
})();
