// Sketch: an original design drawn like felt pen on a notebook card. Wobbly hand-drawn rings and strokes
// (fixed, so they never jitter), handwritten numbers, a nitrous bottle and a boost thermometer as doodles.
// Drawn in reference pixels (k = 1); "shift!" is written on the card at the shift point and stays.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, attr, text } = R.h;

  const ORIGIN = [1545, 730];
  const part = (p) => ({ k: 1, at: [ORIGIN[0] + p.box[0], ORIGIN[1] + p.box[1]], ...p });
  const CX = 160, CY = 150, A0 = 140, SWEEP = 260;
  const HAND = 'font-family="Segoe Print, Bradley Hand, Comic Sans MS, cursive"';
  const angleOf = (c, rpm) => A0 + SWEEP * clamp(rpm / c.dialMax, 0, 1);

  // The same wobble every time: a small seeded random.
  const rnd = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  /** A hand-drawn ring: starts and ends a little past each other, like a pen stroke. */
  function ring(cx, cy, r, seed, amp = 1.8) {
    const rand = rnd(seed), n = 20, start = rand() * 360, pts = [];
    for (let i = 0; i <= n + 1; i++) pts.push(pt(cx, cy, r + (rand() - 0.5) * 2 * amp, start + (i * 375) / n));
    let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += ` Q${f1(pts[i][0])} ${f1(pts[i][1])} ${f1(mx)} ${f1(my)}`;
    }
    return d;
  }
  /** A slightly bent stroke from a to b. */
  const stroke = (x0, y0, x1, y1, seed) => {
    const rand = rnd(seed), mx = (x0 + x1) / 2 + (rand() - 0.5) * 2.5, my = (y0 + y1) / 2 + (rand() - 0.5) * 2.5;
    return `M${f1(x0)} ${f1(y0)} Q${f1(mx)} ${f1(my)} ${f1(x1)} ${f1(y1)}`;
  };
  const PEN = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

  const DEFS = `
    <pattern id="sk-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="2.2" height="6" fill="#000" fill-opacity="0.22"/></pattern>`;

  const parts = {
    card: part({
      kind: 'deco', box: [0, 0, 340, 300],
      colors: { paper: ['base', '#f3efe4'], rule: ['light', '#9ab3d6'], margin: ['warn', '#c62828'] },
      svg: () => {
        let lines = '';
        for (let y = 56; y < 286; y += 22) lines += `<path d="M14 ${y} H326" stroke="var(--rule)" stroke-opacity="0.45" stroke-width="1"/>`;
        return `<g transform="rotate(-2 170 150)">
          <rect x="16" y="16" width="316" height="278" rx="3" fill="#000" fill-opacity="0.28"/>
          <rect x="10" y="10" width="316" height="278" rx="3" fill="var(--paper)"/>${lines}
          <path d="M48 10 V288" stroke="var(--margin)" stroke-opacity="0.35" stroke-width="1.2"/>
          <rect x="135" y="0" width="70" height="22" fill="#fff" fill-opacity="0.5" transform="rotate(5 170 11)"/></g>`;
      },
    }),
    dial: part({
      kind: 'rpm', box: [52, 42, 216, 216], minText: 15,
      colors: { ink: ['line', '#2a2a33'], red: ['warn', '#c62828'] },
      svg: () => `<g data-p="red" stroke="var(--red)" stroke-width="2" ${PEN}></g>
        <path d="${ring(CX, CY, 100, 7)}" stroke="var(--ink)" stroke-width="3" ${PEN}/>
        <path d="${ring(CX, CY, 101.5, 19, 1.2)}" stroke="var(--ink)" stroke-width="1.2" stroke-opacity="0.6" ${PEN}/>
        <g data-p="scale" stroke="var(--ink)" stroke-width="2.4" ${PEN}></g><g data-p="nums" fill="var(--ink)"></g>
        <text x="${CX}" y="${CY - 28}" text-anchor="middle" fill="var(--ink)" fill-opacity="0.6" font-size="11" ${HAND}>x1000 rpm</text>`,
      update(p, c, v) {
        const key = `${c.dialMax}|${Math.round(c.redline / 50)}`;
        if (v.cache.key === key) return;
        v.cache.key = key;
        let s = '', n = '', r = '';
        for (let k = 0; k <= c.dialMax / 1000; k++) {
          const a = angleOf(c, k * 1000), [x0, y0] = pt(CX, CY, 97, a), [x1, y1] = pt(CX, CY, 85, a), [tx, ty] = pt(CX, CY, 70, a);
          s += `<path d="${stroke(x0, y0, x1, y1, k + 3)}"/>`;
          n += `<text x="${f1(tx)}" y="${f1(ty + 6)}" text-anchor="middle" font-size="15" ${HAND}>${k}</text>`;
        }
        // The red zone is hatched with short strokes.
        for (let a = angleOf(c, Math.min(c.redline, c.dialMax)); a <= A0 + SWEEP; a += 5) {
          const [x0, y0] = pt(CX, CY, 97, a), [x1, y1] = pt(CX, CY, 89, a + 4);
          r += `<path d="M${f1(x0)} ${f1(y0)} L${f1(x1)} ${f1(y1)}"/>`;
        }
        p.scale.innerHTML = s;
        p.nums.innerHTML = n;
        p.red.innerHTML = r;
      },
    }),
    needle: part({
      kind: 'rpm', box: [CX - 90, CY - 90, 180, 180],
      colors: { marker: ['accent', '#d9541e'], ink: ['line', '#2a2a33'] },
      svg: () => `<g data-p="g" stroke="var(--marker)" stroke-width="4" ${PEN}><path d="M${CX - 10} ${CY + 1} Q${CX + 40} ${CY - 2} ${CX + 84} ${CY}"/>
        <path d="M${CX + 72} ${CY - 8} L${CX + 85} ${CY} L${CX + 71} ${CY + 7}"/></g>
        <path d="${ring(CX, CY, 6, 5, 0.8)}" fill="var(--ink)" stroke="var(--ink)" stroke-width="2"/>`,
      update(p, c, v) { attr(v, 'g', p.g, 'transform', `rotate(${f1(angleOf(c, c.rpm))} ${CX} ${CY})`); },
    }),
    shift: part({
      kind: 'shift', box: [176, 20, 92, 34], minText: 18,
      colors: { marker: ['warn', '#c62828'] },
      svg: () => `<g data-p="g" opacity="0" transform="rotate(-6 220 38)"><text x="220" y="42" text-anchor="middle" fill="var(--marker)" font-size="18" font-weight="700" ${HAND}>shift!</text>
        <path d="${stroke(188, 50, 254, 47, 11)}" stroke="var(--marker)" stroke-width="2.5" ${PEN}/></g>`,
      update(p, c, v) { attr(v, 'g', p.g, 'opacity', c.shift ? '1' : '0'); },
    }),
    speed: part({
      kind: 'speed', box: [100, 170, 120, 50], minText: 38,
      colors: { ink: ['text', '#1f2a44'] },
      svg: () => `<text data-p="t" x="${CX}" y="210" text-anchor="middle" fill="var(--ink)" font-size="38" font-weight="700" ${HAND}>0</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed)); },
    }),
    unit: part({
      kind: 'speed', box: [130, 218, 60, 20], minText: 12,
      colors: { ink: ['text', '#1f2a44'] },
      svg: () => `<text data-p="t" x="${CX}" y="232" text-anchor="middle" fill="var(--ink)" font-size="12" ${HAND}>km/h</text>`,
      update(p, c, v) { text(v, 't', p.t, c.mph ? 'mph' : 'km/h'); },
    }),
    gear: part({
      kind: 'gear', box: [256, 196, 70, 76], minText: 11,
      colors: { ink: ['line', '#2a2a33'], marker: ['accent', '#d9541e'] },
      svg: () => `<text x="276" y="210" fill="var(--ink)" fill-opacity="0.7" font-size="11" ${HAND}>gear</text>
        <path d="${ring(292, 244, 22, 31)}" stroke="var(--marker)" stroke-width="2.6" ${PEN}/>
        <text data-p="t" x="292" y="256" text-anchor="middle" fill="var(--ink)" font-size="28" font-weight="700" ${HAND}>N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [272, 30, 48, 124], minText: 11,
      colors: { ink: ['line', '#2a2a33'], fill: ['nitro', '#1e88e5'] },
      svg: () => `<rect data-p="f" x="286" y="118" width="22" height="0" fill="var(--fill)" fill-opacity="0.7"/>
        <rect data-p="h" x="286" y="118" width="22" height="0" fill="url(#sk-hatch)"/>
        <path d="M290 62 Q284 62 284 70 L284 112 Q284 120 292 120 L303 120 Q310 120 310 112 L310 70 Q310 62 304 62 L304 50 L290 50 Z" stroke="var(--ink)" stroke-width="2.4" ${PEN}/>
        <path d="M287 42 L307 42 L306 50 L288 50 Z" stroke="var(--ink)" stroke-width="2" fill="var(--ink)" fill-opacity="0.25" stroke-linejoin="round"/>
        <text x="297" y="140" text-anchor="middle" fill="var(--ink)" font-size="11" ${HAND}>N₂O</text>`,
      update(p, c, v) {
        const h = f1(54 * clamp(c.nos, 0, 1)), y = f1(118 - 54 * clamp(c.nos, 0, 1));
        for (const k of ['f', 'h']) { attr(v, k, p[k], 'height', h); attr(v, k, p[k], 'y', y); }
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', box: [14, 160, 46, 116], minText: 11,
      colors: { ink: ['line', '#2a2a33'], fill: ['accent', '#d9541e'] },
      svg: () => `<text x="36" y="174" text-anchor="middle" fill="var(--ink)" font-size="11" ${HAND}>boost</text>
        <rect data-p="f" x="32" y="256" width="8" height="0" fill="var(--fill)"/>
        <circle cx="36" cy="262" r="8" fill="var(--fill)"/>
        <path d="M31 254 L31 186 Q31 180 36 180 Q41 180 41 186 L41 254 Q48 258 46 266 Q43 274 36 274 Q28 274 26 266 Q24 258 31 254 Z" stroke="var(--ink)" stroke-width="2.2" ${PEN}/>
        <path d="M43 200 h5 M43 220 h5 M43 240 h5" stroke="var(--ink)" stroke-width="1.6" ${PEN}/>`,
      update(p, c, v) {
        const h = 66 * clamp(c.boostRel, 0, 1);
        attr(v, 'f', p.f, 'height', f1(h));
        attr(v, 'f', p.f, 'y', f1(256 - h));
      },
      when: (c) => c.turbo,
    }),
    delta: part({
      kind: 'delta', box: [56, 22, 120, 28], minText: 14,
      colors: { fast: [null, '#2e7d32'], slow: ['warn', '#c62828'] },
      svg: () => `<text data-p="t" x="60" y="42" font-size="14" font-weight="700" ${HAND}></text>`,
      update(p, c, v) {
        if (c.delta === null) return;
        text(v, 't', p.t, `lap ${c.delta < 0 ? '−' : '+'}${Math.min(9.99, Math.abs(c.delta)).toFixed(2)}`);
        attr(v, 't', p.t, 'fill', c.delta <= 0 ? 'var(--fast)' : 'var(--slow)');
      },
      when: (c) => c.delta !== null,
    }),
  };

  const palette = { base: '#f3efe4', dark: '#2b2b2b', line: '#2a2a33', light: '#9ab3d6', text: '#1f2a44', accent: '#d9541e', warn: '#c62828', glow: '#c62828', nitro: '#1e88e5' };

  R.addSet({
    id: 'sketch',
    name: 'Sketch',
    order: 9,
    defs: DEFS,
    palette,
    themes: {
      notebook: { palette: {} },
      kraft: { palette: { base: '#c9a777', light: '#8a6a3e', text: '#2b1d0e', line: '#2b1d0e', accent: '#b33a1a' } },
      chalk: { palette: { base: '#2c3a33', light: '#6f8a7c', text: '#f4f4ec', line: '#f4f4ec', accent: '#ffd36b', warn: '#ff8a80', nitro: '#8fd3ff' } },
    },
    palettes: { original: {}, pencil: { accent: '#555555', text: '#333333' } },
    layout: [
      { folder: 'folder.readout', children: ['delta', 'gear', 'unit', 'speed', 'shift'] },
      { folder: 'folder.gauges', children: ['needle', 'dial', 'nitrous', 'boost'] },
      { folder: 'folder.housing', children: ['card'] },
    ],
    parts,
  });
})();
