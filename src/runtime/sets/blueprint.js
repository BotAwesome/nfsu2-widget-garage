// Blueprint: an original design in the look of a technical drawing. Blue sheet with a fine grid, a protractor
// for the revs, the speed in a title block, the gear in a callout circle, rulers for boost and nitrous.
// Drawn in reference pixels (k = 1); nothing moves but the readings.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;

  const ORIGIN = [1465, 770];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const CX = 128, CY = 176, RR = 108;
  const FONT = 'font-family="Consolas, Lucida Console, monospace"';
  const angleOf = (c, rpm) => 180 + 180 * clamp(rpm / c.dialMax, 0, 1);

  const DEFS = `
    <pattern id="bp-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0 H0 V10" fill="none" stroke="#fff" stroke-opacity="0.08" stroke-width="0.6"/></pattern>
    <pattern id="bp-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="5" fill="#fff" fill-opacity="0.9"/></pattern>`;

  // A ruler with ticks every tenth and a triangle marker under it.
  const ruler = (y, label) => {
    let t = '';
    for (let i = 0; i <= 10; i++) t += `<path d="M${300 + i * 10} ${y} v${i % 5 === 0 ? 7 : 4}" stroke="var(--line)" stroke-width="0.8"/>`;
    return `<text x="258" y="${y + 9}" fill="var(--line)" font-size="10" letter-spacing="1" ${FONT}>${label}</text>
      <path d="M300 ${y} H400" stroke="var(--line)" stroke-width="1"/>${t}
      <rect data-p="h" x="300" y="${y - 8}" width="0" height="7" fill="url(#bp-hatch)" stroke="var(--mark)" stroke-width="1"/>
      <path data-p="m" d="M0 0 l-5 9 h10 Z" fill="var(--mark)" transform="translate(300 ${y + 9})"/>`;
  };
  const setRuler = (v, p, y, f) => {
    const w = 100 * clamp(f, 0, 1);
    attr(v, 'h', p.h, 'width', f1(w));
    attr(v, 'm', p.m, 'transform', `translate(${f1(300 + w)} ${y + 9})`);
  };

  const parts = {
    sheet: part({
      kind: 'deco', box: [0, 0, 420, 260], minText: 10,
      colors: { paper: ['base', '#1d4f8f'], line: ['line', '#ffffff'] },
      svg: () => `<rect x="0" y="0" width="420" height="260" fill="var(--paper)" fill-opacity="0.94"/>
        <rect x="0" y="0" width="420" height="260" fill="url(#bp-grid)"/>
        <rect x="5" y="5" width="410" height="250" fill="none" stroke="var(--line)" stroke-opacity="0.85" stroke-width="1.3"/>
        <rect x="9" y="9" width="402" height="242" fill="none" stroke="var(--line)" stroke-opacity="0.35" stroke-width="0.6"/>
        <text x="16" y="24" fill="var(--line)" fill-opacity="0.6" font-size="10" letter-spacing="1.5" ${FONT}>DWG. TACHO-01  SCALE 1:1</text>`,
    }),
    protractor: part({
      kind: 'rpm', box: [8, 54, 244, 150], minText: 10,
      colors: { line: ['line', '#ffffff'], red: ['warn', '#ff8a7a'] },
      svg: () => `<path data-p="red" fill="none" stroke="var(--red)" stroke-width="7" stroke-dasharray="2 2"/>
        <path d="M${CX - RR - 6} ${CY} H${CX + RR + 6}" stroke="var(--line)" stroke-width="1"/>
        <path d="M${CX} ${CY + 6} V${CY - RR - 10}" stroke="var(--line)" stroke-opacity="0.35" stroke-width="0.7" stroke-dasharray="8 3 2 3"/>
        <g data-p="scale"></g>
        <text data-p="n" x="${CX}" y="${CY + 22}" text-anchor="middle" fill="var(--line)" font-size="11" letter-spacing="1" ${FONT}>n = 0 min⁻¹</text>`,
      update(p, c, v) {
        const key = `${c.dialMax}|${Math.round(c.redline / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          p.red.setAttribute('d', arc(CX, CY, RR - 4, angleOf(c, Math.min(c.redline, c.dialMax)), 360));
          let s = `<path d="${arc(CX, CY, RR, 180, 360)}" fill="none" stroke="var(--line)" stroke-width="1.4"/>
            <path d="${arc(CX, CY, RR - 30, 180, 360)}" fill="none" stroke="var(--line)" stroke-opacity="0.4" stroke-width="0.7"/>`;
          for (let rpm = 0; rpm <= c.dialMax; rpm += 250) {
            const lvl = rpm % 1000 === 0 ? 2 : rpm % 500 === 0 ? 1 : 0;
            const a = angleOf(c, rpm), [x0, y0] = pt(CX, CY, RR, a), [x1, y1] = pt(CX, CY, RR + [4, 7, 11][lvl], a);
            s += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="var(--line)" stroke-width="${lvl ? 1.2 : 0.7}"/>`;
            if (lvl === 2) {
              const [tx, ty] = pt(CX, CY, RR - 16, a);
              s += `<text x="${f1(tx)}" y="${f1(ty + 4)}" text-anchor="middle" fill="var(--line)" font-size="11" ${FONT}>${rpm / 1000}</text>`;
            }
          }
          p.scale.innerHTML = s;
        }
        text(v, 'n', p.n, `n = ${Math.round(c.rpm / 10) * 10} min⁻¹`);
      },
    }),
    needle: part({
      kind: 'rpm', box: [CX - RR, CY - RR, 2 * RR, RR + 8],
      colors: { mark: ['accent', '#ffd76a'], paper: ['base', '#1d4f8f'] },
      svg: () => `<g data-p="g"><path d="M${CX} ${CY} L${CX + RR - 8} ${CY}" stroke="var(--mark)" stroke-width="2"/>
        <path d="M${CX + RR - 8} ${CY} l-12 -4 v8 Z" fill="var(--mark)"/></g>
        <circle cx="${CX}" cy="${CY}" r="5" fill="var(--paper)" stroke="var(--mark)" stroke-width="2"/>`,
      update(p, c, v) { attr(v, 'g', p.g, 'transform', `rotate(${f1(angleOf(c, c.rpm))} ${CX} ${CY})`); },
    }),
    stamp: part({
      kind: 'shift', box: [58, 196, 140, 34], minText: 12,
      colors: { ink: ['warn', '#ff8a7a'] },
      svg: () => `<g data-p="g" opacity="0" transform="rotate(-4 128 213)"><rect x="64" y="200" width="128" height="26" rx="3" fill="none" stroke="var(--ink)" stroke-width="2"/>
        <text x="128" y="218" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="700" letter-spacing="2" ${FONT}>SHIFT UP</text></g>`,
      update(p, c, v) { attr(v, 'g', p.g, 'opacity', c.shift ? '1' : '0'); },
    }),
    gear: part({
      kind: 'gear', box: [286, 26, 118, 64], minText: 10,
      colors: { line: ['line', '#ffffff'], mark: ['accent', '#ffd76a'] },
      svg: () => `<circle cx="372" cy="58" r="26" fill="none" stroke="var(--line)" stroke-width="1.4"/>
        <path d="M346 58 H300 L290 76" fill="none" stroke="var(--line)" stroke-width="0.9"/><circle cx="290" cy="76" r="2" fill="var(--line)"/>
        <text x="300" y="52" fill="var(--line)" font-size="10" letter-spacing="1" ${FONT}>GEAR</text>
        <text data-p="t" x="372" y="69" text-anchor="middle" fill="var(--mark)" font-size="30" font-weight="700" ${FONT}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    boost: part({
      kind: 'boost', box: [254, 96, 156, 24], minText: 10,
      colors: { line: ['line', '#ffffff'], mark: ['accent', '#ffd76a'] },
      svg: () => ruler(108, 'BOOST'),
      update(p, c, v) { setRuler(v, p, 108, c.boostRel); },
      when: (c) => c.turbo,
    }),
    nitrous: part({
      kind: 'nitrous', box: [254, 126, 156, 24], minText: 10,
      colors: { line: ['line', '#ffffff'], mark: ['nitro', '#9fe3ff'] },
      svg: () => ruler(138, 'N₂O'),
      update(p, c, v) { setRuler(v, p, 138, c.nos); },
      when: (c) => c.hasNos,
    }),
    speed: part({
      kind: 'speed', box: [276, 166, 136, 86], minText: 10,
      colors: { line: ['line', '#ffffff'], text: ['text', '#ffffff'] },
      svg: () => `<rect x="280" y="170" width="131" height="81" fill="none" stroke="var(--line)" stroke-width="1.3"/>
        <path d="M280 186 H411" stroke="var(--line)" stroke-width="0.8"/>
        <text x="286" y="182" fill="var(--line)" font-size="10" letter-spacing="1.5" ${FONT}>SPEED</text>
        <text data-p="t" x="404" y="236" text-anchor="end" fill="var(--text)" font-size="44" font-weight="700" ${FONT}>0</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [340, 172, 72, 14], minText: 10,
      colors: { line: ['line', '#ffffff'] },
      svg: () => `<text data-p="t" x="404" y="182" text-anchor="end" fill="var(--line)" font-size="10" letter-spacing="1.5" ${FONT}>KM/H</text>`,
      update(p, c, v) { text(v, 't', p.t, `[${c.unitText}]`); },
    }),
  };

  const palette = { base: '#1d4f8f', dark: '#163e72', line: '#ffffff', light: '#cfe0f5', text: '#ffffff', accent: '#ffd76a', warn: '#ff8a7a', glow: '#ffd76a', nitro: '#9fe3ff' };

  R.addSet({
    id: 'blueprint',
    name: 'Blueprint',
    order: 7,
    defs: DEFS,
    palette,
    themes: {
      blue: { palette: {} },
      white: { palette: { base: '#eef2f7', line: '#1d4f8f', text: '#1d4f8f', accent: '#d9541e', warn: '#c62828', nitro: '#1e88e5', light: '#3a6aa8' } },
      graphite: { palette: { base: '#24272c', line: '#d6dbe2', text: '#ffffff', accent: '#ffb02e', warn: '#ff6b5b', nitro: '#7fd1ff' } },
    },
    palettes: { original: {}, soft: { line: '#dce8f7', accent: '#ffe6a3' } },
    layout: [
      { folder: 'folder.readout', children: ['unit', 'speed', 'gear', 'stamp'] },
      { folder: 'folder.gauges', children: ['nitrous', 'boost', 'needle', 'protractor'] },
      { folder: 'folder.housing', children: ['sheet'] },
    ],
    parts,
  });
})();
