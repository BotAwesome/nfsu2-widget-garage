// Kitty: the game's cat speedometer (custom gauge pack 03), redrawn from scratch in SVG. Themes add costumes.
// Every part is drawn in the dial's own frame (centre 254,254); `box` is the piece of that frame it shows.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, TRI, at, attr, text } = R.h;

  const C = 254;
  // From the dial's frame to the 1920x1080 picture: the size and the place of the game's own speedometer.
  const K = 0.4648;
  const ORIGIN = [1520.4 + 240 * K, 773.3 + 70 * K];
  const place = (box) => [+(ORIGIN[0] + box[0] * K).toFixed(1), +(ORIGIN[1] + box[1] * K).toFixed(1)];
  const part = (p) => ({ k: K, at: place(p.box), ...p });

  const N0 = 178, N1 = 290, N2 = 330, NR = 300;
  const A0 = 89.4, A1 = 317.2;
  const BC = [140, 144], B0 = 101.8, B1 = 318.3;
  // The game has four scale pictures; the one that fits the engine is used.
  const scaleOf = (c) => { const tex = [7500, 8500, 9500, 10500].find((t) => t >= c.rpmMax - 1) || 10500; return { tex, top: tex - 500 }; };
  const angle = (rpm, top) => A0 + ((A1 - A0) * Math.max(0, rpm)) / top;
  const GLASS = 'url(#kt-glassClip)';

  const DEFS = `
    <radialGradient id="kt-glassBg" gradientUnits="userSpaceOnUse" cx="270" cy="235" r="268">
      <stop offset="0" stop-color="#3c403c"/><stop offset="0.7" stop-color="#1c1f1c"/><stop offset="1" stop-color="#000"/></radialGradient>
    <radialGradient id="kt-vignette" gradientUnits="userSpaceOnUse" cx="275" cy="236" r="272">
      <stop offset="0.7" stop-color="#000" stop-opacity="0"/><stop offset="0.87" stop-color="#000" stop-opacity="0.4"/>
      <stop offset="0.96" stop-color="#000" stop-opacity="0.85"/><stop offset="1" stop-color="#000" stop-opacity="1"/></radialGradient>
    <radialGradient id="kt-pawBg" gradientUnits="userSpaceOnUse" cx="150" cy="130" r="132">
      <stop offset="0" stop-color="#3a3d3a"/><stop offset="0.75" stop-color="#1a1c1a"/><stop offset="1" stop-color="#000"/></radialGradient>
    <radialGradient id="kt-pawVig" gradientUnits="userSpaceOnUse" cx="150" cy="128" r="134">
      <stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="0.8" stop-color="#000" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#000" stop-opacity="1"/></radialGradient>
    <linearGradient id="kt-ear" x1="460" y1="132" x2="410" y2="190" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="kt-forehead"><path d="M0 31H124 C206 36 276 70 324 122 V280H0Z"/></clipPath>
    <clipPath id="kt-glassClip"><circle cx="254" cy="254" r="255"/></clipPath>
    <clipPath id="kt-pawClip"><circle cx="140" cy="144" r="126"/></clipPath>
    <path id="kt-pointer" fill-rule="evenodd" d="M0 145L13 175L31 187L13 194L0 210L-13 194L-31 187L-13 175Z M-10 176H10V196H-10Z"/>`;

  // A drag shift bar in Kitty's look, after the owner's pick: a cat head at the start, a thick outlined grey bar
  // with a round end, the good (blue), perfect (green) and over-rev (red) windows always fully coloured at its end,
  // and a white triangle riding inside the bar as the mark. The part of the bar before the windows fills lighter
  // with the revs; inside a window that whole part takes the window's colour and the bar glows (steady).
  // Across: head on the left, triangle points down. Upright (left edge): head at the bottom, bar grows upwards,
  // triangle points right; the head stays upright.
  const barBox = (pos, v, th, pad) => v ? [pos.x - pad, pos.y - pos.len - pad, th + 2 * pad, pos.len + 2 * pad] : [pos.x - pad, pos.y - pad, pos.len + 2 * pad, th + 2 * pad];
  // The head from the owner's own SVG (Kitty.svg, 1254 px square), colours bound to the set's keys; scaled to the bar.
  const CAT_HEAD = `<g transform="scale(0.1) translate(-572 -716)" stroke="var(--lines)" stroke-linecap="round" stroke-linejoin="round" stroke-width="48" fill="var(--fur)">
    <path d="M235 456C173 329 218 101 280 72C331 48 466 128 559 291Z"/>
    <path d="M756 337C835 252 1077 149 1159 218C1218 269 1149 486 1032 649Z"/>
    <g fill="var(--light)" stroke-width="25"><path d="M291 377Q273 274 304 185Q314 139 403 220L462 285Z"/><path d="M841 349Q979 276 1081 288Q1112 295 1065 420L1007 542Z"/></g>
    <path d="M566 255C831 240 1033 456 1044 721C1055 986 832 1178 565 1178C292 1178 86 977 100 710C112 472 298 269 566 255Z"/>
    <g stroke="none" fill="var(--lines)">
      <ellipse cx="369" cy="608" rx="81" ry="85" transform="rotate(12 369 608)"/><ellipse cx="821" cy="703" rx="77" ry="85" transform="rotate(11 821 703)"/>
      <circle cx="387" cy="578" r="31" fill="var(--light)"/><circle cx="822" cy="671" r="33" fill="var(--light)"/>
    </g>
    <path fill="none" stroke-width="30" d="M99 709Q177 716 248 734M110 838L257 800M157 936L275 865M876 850L1006 885M843 913L953 985M803 959L881 1075"/>
    <path fill="var(--light)" stroke-width="31" d="M482 851C437 983 602 1045 617 891Q570 891 560 845Q523 874 482 851Z"/>
    <path fill="var(--lines)" stroke="none" d="M549 833L545 887Q547 909 558 887L573 837Z"/>
    <path fill="none" stroke-width="35" d="M417 801C419 873 554 897 567 785C553 881 672 941 702 852"/>
    <path fill="var(--lines)" stroke="none" d="M526 723C538 703 648 725 640 748Q633 767 580 790Q566 796 553 781Q516 738 526 723Z"/>
    <path fill="var(--fur)" stroke="none" d="M544 728Q570 725 620 741Q602 744 544 728Z"/>
  </g>`;
  const kittyBar = (pos, v) => {
    const th = 46, L = pos.len, S = 104, run = L - S, id = `kitty-drag-${v ? 'v' : 'h'}`;
    const place = v ? `translate(${pos.x} ${pos.y}) rotate(-90)` : `translate(${pos.x} ${pos.y})`;
    // the head sits at u 50 on the bar's middle line; upright it is not turned with the bar
    const head = v ? `translate(${pos.x + th / 2} ${pos.y - 50})` : `translate(${pos.x + 50} ${pos.y + th / 2})`;
    const svg = () => `<defs><clipPath id="${id}"><rect x="${S - 30}" width="${L - S + 30}" height="${th}" rx="${th / 2}"/></clipPath></defs>
      <g data-p="bar"><g transform="${place}">
        <rect x="${S - 30}" width="${L - S + 30}" height="${th}" rx="${th / 2}" fill="var(--fur)" stroke="var(--lines)" stroke-width="12"/>
        <g clip-path="url(#${id})">
          <rect data-p="base" x="${S - 30}" width="0" height="${th}" fill="var(--fur)"/>
          <rect data-p="fill" x="${S - 30}" width="0" height="${th}" fill="var(--light)" fill-opacity=".55"/>
          ${['good', 'perfect', 'over'].map((z) => `<rect data-p="z${z}" height="${th}" width="0" fill="var(--${z})"/>`).join('')}
          ${['good', 'perfect', 'over'].map((z) => `<path data-p="t${z}" d="M0 0V${th}" stroke="var(--lines)" stroke-width="5"/>`).join('')}
        </g>
        <path data-p="mark" d="M-15 5H15L0 30Z" fill="var(--light)" stroke="var(--lines)" stroke-width="4" stroke-linejoin="round"/>
      </g>
      <g transform="${head}">${CAT_HEAD}</g></g>`;
    const box = v ? [pos.x - 40, pos.y - L - 20, th + 80, L + 100] : [pos.x - 20, pos.y - 70, L + 40, th + 120];
    return { kind: 'shift', k: 1, at: [box[0], box[1]], box, show: 'drag',
      colors: { fur: ['base', '#aeaeae'], lines: ['line', '#0a0a0a'], light: ['light', '#ffffff'], ...R.h.ZONE_COLORS },
      svg,
      update(p, c, vw) {
        const [g, pf, ov] = c.zones || [0.9, 0.97, 1.03];
        const lo = g * 0.7, hi = ov + (ov - pf), at = (r) => S + clamp((r - lo) / (hi - lo), 0, 1) * run;
        const key = `${g}|${pf}|${ov}`;
        if (vw.cache.barKey !== key) {
          vw.cache.barKey = key;
          attr(vw, 'bw', p.base, 'width', f1(at(g) - (S - 30)));
          for (const [z, a, b] of [['good', g, pf], ['perfect', pf, ov], ['over', ov, hi + 1]]) {
            attr(vw, `zx${z}`, p[`z${z}`], 'x', f1(at(a))); attr(vw, `zw${z}`, p[`z${z}`], 'width', f1(Math.max(0, (z === 'over' ? L : at(b)) - at(a))));
            attr(vw, `tx${z}`, p[`t${z}`], 'transform', `translate(${f1(at(a))} 0)`);
          }
        }
        const { zone } = R.h.shiftZone(c), r = c.rpm / Math.max(1, c.redline), x = at(r);
        attr(vw, 'bc', p.base, 'fill', zone ? `var(--${zone})` : 'var(--fur)');
        attr(vw, 'fw', p.fill, 'width', zone ? '0' : f1(Math.max(0, Math.min(x, at(g)) - (S - 30))));
        attr(vw, 'mt', p.mark, 'transform', `translate(${f1(x)} 0)`);
        attr(vw, 'gs', p.bar, 'style', zone ? `filter: drop-shadow(0 0 10px var(--${zone}))` : '');
      } };
  };
  const parts = {
    rim: part({
      kind: 'deco', box: [-31, -31, 570, 570],
      colors: { rim: [null, '#2c2d2b'] },
      svg: () => `<circle cx="254" cy="254" r="259" fill="var(--rim)" fill-opacity=".72"/><circle cx="254" cy="254" r="256" fill="#000"/>`,
    }),
    face: part({
      kind: 'deco', box: [-2, -2, 512, 512],
      colors: { fur: ['base', '#aeaeae'], lines: ['line', '#0b0b0d'], eye: [null, '#1b1b1c'], shine: [null, '#c9c9c9'] },
      svg: () => `<g clip-path="${GLASS}"><circle cx="254" cy="254" r="255" fill="url(#kt-glassBg)"/>
        <g transform="translate(-26 -26)" stroke-linecap="round" stroke-linejoin="round">
        <path d="M345 150 Q385 121 455 123 Q478 125 470 150 Q452 200 404 242 Z" fill="var(--fur)" stroke="var(--lines)" stroke-width="13"/>
        <path d="M398 136 Q430 128 455 131 Q462 134 458 148 Q446 176 424 198 Z" fill="url(#kt-ear)"/>
        <path d="M150 57 C232 62 302 96 350 148 C385 190 405 240 410 300 C414 345 405 385 388 412 C350 445 280 462 190 466 L0 440 L0 40 Z" fill="var(--fur)"/>
        <path d="M150 57 C232 62 302 96 350 148 C385 190 405 240 410 300 C414 345 405 385 388 412 C350 445 280 462 190 466 C150 467 110 462 60 448" fill="none" stroke="var(--lines)" stroke-width="13"/>
        <path data-detail="browL" d="M103 100 Q124 104 135 125 Q118 112 103 100 Z" fill="var(--lines)" stroke="var(--lines)" stroke-width="5"/>
        <path data-detail="browR" d="M285 177 Q328 167 341 207 Q322 182 285 177 Z" fill="var(--lines)" stroke="var(--lines)" stroke-width="5"/>
        <ellipse data-detail="eyeL" cx="88" cy="221" rx="28" ry="32" fill="var(--eye)"/><ellipse data-detail="eyeL" cx="98" cy="214" rx="12" ry="14" fill="var(--shine)"/>
        <ellipse data-detail="eyeR" cx="272" cy="280" rx="27" ry="32" fill="var(--eye)"/><ellipse data-detail="eyeR" cx="267" cy="265" rx="12" ry="15" fill="var(--shine)"/>
        <path d="M360 328 Q420 332 463 380 M343 359 Q398 378 428 437 M316 386 Q352 422 366 477" fill="none" stroke="var(--lines)" stroke-width="11"/>
        <circle cx="131" cy="470" r="11" fill="none" stroke="var(--lines)" stroke-width="7"/><circle cx="167" cy="475" r="12" fill="none" stroke="var(--lines)" stroke-width="7"/>
        </g><circle cx="254" cy="254" r="255" fill="url(#kt-vignette)"/></g>`,
    }),
    mouth: part({
      kind: 'deco', box: [50, 258, 160, 116],
      colors: { lines: ['line', '#050505'], tongue: [null, '#ffffff'], nose: [null, '#ffffff'] },
      svg: () => `<g stroke-linecap="round" stroke-linejoin="round">
        <path d="M85.5 337 C85 331 91 327 102 327 C108 327 112 328 113 331 L112.5 344 L118 339 L122 336 C128 336 135 339 138 343 L138.5 350 C137 357 131 361 122 361.5 C114 362 104 360.5 99 357.5 C92 352 87.5 345 86 337 Z" fill="var(--lines)" stroke="var(--lines)" stroke-width="17"/>
        <path d="M77.5 314 C86 318 95 318.5 100 318.2 C106 317.8 112 315 116 311 L119 308 L123 300 L127 300 L120 332 L77.5 340 Z" fill="var(--lines)"/>
        <path d="M126 294 L137 297 C132 305 131 314 135 322 C139 330 145 337 153 342 L141 350 L106 322 L116 316 L119 308 L123 300 Z" fill="var(--lines)"/>
        <path d="M61 271 C61 294 67 308 79 314.5 C84 317.5 88 319 93 320" fill="none" stroke="var(--lines)" stroke-width="8"/>
        <path d="M199 327 C187 337 171 346 150 347.5" fill="none" stroke="var(--lines)" stroke-width="8.5"/>
        <path d="M85.5 337 C85 331 91 327 102 327 C108 327 112 328 113 331 L112.5 344 L118 339 L122 336 C128 336 135 339 138 343 L138.5 350 C137 357 131 361 122 361.5 C114 362 104 360.5 99 357.5 C92 352 87.5 345 86 337 Z" fill="var(--tongue)"/>
        <path d="M109 269.5 C125 267 145 269 156 279 C161 283 164 287 166 291 C156 294 145 296 135 298 L128 296 Z" fill="var(--lines)"/>
        <path d="M117 272 C133 270 150 274.5 160 288 C148 280 133 275 117 273 Z" fill="var(--nose)"/></g>`,
    }),
    panel: part({
      kind: 'deco', box: [248, 118, 270, 340],
      colors: { panel: ['dark', '#000000'], ear: [null, '#ffffff'], lines: ['line', '#050505'] },
      svg: () => `<g stroke-linecap="round" stroke-linejoin="round">
        <path d="M341 133 Q377 111 426 121 Q420 165 377 198Z" fill="var(--ear)" stroke="var(--lines)" stroke-width="8"/>
        <path clip-path="${GLASS}" d="M246 258 Q300 262 330 236 Q352 212 372 180 Q386 152 412 148 L520 148 L520 452 L262 452 Q246 452 246 436 Z" fill="var(--panel)" fill-opacity="0.8"/></g>`,
    }),
    scale: part({
      kind: 'rpm', box: [8, 8, 430, 500],
      colors: { ring: ['light', '#ffffff'], red: ['warn', '#9a1414'], glow: ['glow', '#ff3b26'], tick: ['light', '#ffffff'] },
      svg: () => `<path data-p="ring" fill="none" stroke="var(--ring)" stroke-width="10.5"/><path data-p="red" fill="none" stroke="var(--red)" stroke-width="12"/><g data-p="ticks" fill="var(--tick)"></g>`,
      update(p, c, v) {
        const { tex, top } = scaleOf(c);
        const key = `${top}|${Math.round(c.redline / 50)}|${Math.round(c.rpmMax / 50)}`;
        if (v.cache.key !== key) {
          v.cache.key = key;
          p.ring.setAttribute('d', arc(C, C, 236.5, 88, 268));
          const r0 = angle(Math.min(c.redline, c.rpmMax - 100), top), r1 = angle(Math.min(Math.max(c.rpmMax, c.redline + 500), tex), top);
          p.red.setAttribute('d', arc(C, C, 236, r0, r1));
          let t = '';
          for (let k = 0; k <= top / 1000; k++) t += `<path d="${TRI}" transform="${at(C, C, 217, angle(k * 1000, top))}"/>`;
          p.ticks.innerHTML = t;
        }
        // The red zone lights up at the shift point and stays lit: no blinking.
        attr(v, 'red', p.red, 'stroke', c.shift ? 'var(--glow)' : 'var(--red)');
        attr(v, 'red', p.red, 'style', c.shift ? 'filter: drop-shadow(0 0 5px var(--glow))' : '');
      },
    }),
    pointer: part({
      kind: 'rpm', box: [8, 8, 492, 492],
      colors: { pointer: ['light', '#f2f2f2'] },
      svg: () => `<use data-p="marker" href="#kt-pointer" fill="var(--pointer)" stroke="#3a3a3a" stroke-opacity=".6" stroke-width="1.5" style="filter:drop-shadow(1px 2px 3px #0009)"/>`,
      update(p, c, v) {
        const { top } = scaleOf(c);
        const a = clamp(angle(c.rpm, top), A0, angle(top + 500, top));
        attr(v, 'm', p.marker, 'transform', `translate(${C} ${C}) rotate(${f1(a - 90)})`);
      },
    }),
    gear: part({
      kind: 'gear', box: [392, 186, 66, 64],
      colors: { text: ['text', '#e4e4e4'] },
      svg: () => `<text data-p="t" x="451" y="240" fill="var(--text)" font-family="Arial, sans-serif" font-style="italic" font-size="58" text-anchor="end">N</text>`,
      update(p, c, v) { text(v, 't', p.t, c.gearText); },
    }),
    speed: part({
      kind: 'speed', box: [262, 278, 236, 80],
      colors: { text: ['text', '#e4e4e4'] },
      svg: () => `<text data-p="t" x="380" y="350" fill="var(--text)" font-family="Arial, sans-serif" font-style="italic" font-size="88" letter-spacing="2" text-anchor="middle">000</text>`,
      update(p, c, v) { text(v, 't', p.t, String(c.speed).padStart(3, '0')); },
    }),
    unit: part({
      kind: 'speed', box: [330, 370, 110, 44],
      colors: { text: ['text', '#e4e4e4'] },
      svg: () => `<text data-p="t" x="385" y="407" fill="var(--text)" font-family="Arial, sans-serif" font-size="41" text-anchor="middle">MPH</text>`,
      update(p, c, v) { text(v, 't', p.t, c.unitText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [-72, -72, 650, 345],
      colors: { band: ['nitro', '#3c93c4'], dark: [null, '#0e2633'], label: [null, '#ffffff'] },
      svg: () => {
        let ticks = '';
        for (let a = N0 + 9; a < N1 - 2; a += 10) {
          const [x0, y0] = pt(C, C, NR - 15, a); const [x1, y1] = pt(C, C, NR - 5, a);
          ticks += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="var(--dark)" stroke-width="3.5"/>`;
        }
        const [a, b] = [pt(C, C, NR - 18, N1), pt(C, C, NR + 18, N1)];
        const [c, d] = [pt(C, C, NR + 18, N2), pt(C, C, NR - 18, N2)];
        const cap = `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}A${NR + 18} ${NR + 18} 0 0 1 ${f1(c[0])} ${f1(c[1])}L${f1(d[0])} ${f1(d[1])}A${NR - 18} ${NR - 18} 0 0 0 ${f1(a[0])} ${f1(a[1])}Z`;
        const [p, q] = [pt(C, C, NR - 18, N0), pt(C, C, NR + 18, N0)];
        const am = (N1 + N2) / 2 + 0.5;
        const [tx, ty] = pt(C, C, NR - 10, am);
        const [px, py] = pt(C, C, NR - 8, 268);
        return `<g data-p="top"><path d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--dark)" stroke-opacity="0.85" stroke-width="38"/>
          <path data-p="fill" d="${arc(C, C, NR, N0, N1)}" fill="none" stroke="var(--band)" stroke-width="34" pathLength="1000" stroke-dasharray="0 1000"/>
          <path d="${cap}" fill="var(--band)" stroke="var(--dark)" stroke-width="3"/>
          <path d="${arc(C, C, NR + 18, N0, N1)}M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}" fill="none" stroke="var(--dark)" stroke-width="3"/>
          ${ticks}
          <text transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(am + 90)})" text-anchor="middle" font-family="Arial, sans-serif" font-style="italic" font-weight="700" font-size="34" letter-spacing="2" fill="var(--dark)">N2O</text>
          <text data-p="pct" x="${f1(px)}" y="${f1(py)}" text-anchor="middle" font-family="Arial, sans-serif" font-style="italic" font-weight="700" font-size="19" fill="var(--label)" stroke="var(--dark)" stroke-width="5" paint-order="stroke"></text></g>`;
      },
      update(p, c, v) {
        attr(v, 'f', p.fill, 'stroke-dasharray', `${(c.nos * 1000).toFixed(0)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', at: place([-187, 317]), box: [-238, 262, 248, 248],
      colors: { fur: ['base', '#aeaeae'], red: ['warn', '#9a1414'], pointer: ['light', '#f2f2f2'], tick: ['light', '#ffffff'], lines: ['line', '#0a0a0a'] },
      svg: () => {
        let ticks = '';
        for (let k = 0; k <= 7; k++) ticks += `<path d="${TRI}" transform="${at(BC[0], BC[1], 110, B0 + ((B1 - B0) * k) / 7)}"/>`;
        return `<g transform="translate(-114 386) scale(0.917) translate(-140 -144)">
          <circle cx="140" cy="144" r="130" fill="#000"/>
          <g clip-path="url(#kt-pawClip)"><circle cx="140" cy="144" r="126" fill="url(#kt-pawBg)"/>
            <g fill="var(--fur)" stroke="var(--lines)" stroke-width="5"><circle cx="57" cy="108" r="32"/><circle cx="125" cy="90" r="35"/>
            <circle cx="195" cy="126" r="35"/><circle cx="222" cy="190" r="31"/><ellipse cx="106" cy="202" rx="83" ry="67" transform="rotate(26 106 202)"/></g>
            <circle cx="140" cy="144" r="126" fill="url(#kt-pawVig)"/></g>
          <path d="${arc(BC[0], BC[1], 112, B0, B0 + (B1 - B0) / 7)}${arc(BC[0], BC[1], 112, B1 - (B1 - B0) / 7, B1)}" fill="none" stroke="var(--red)" stroke-width="12"/>
          <g fill="var(--tick)">${ticks}</g>
          <use data-p="marker" href="#kt-pointer" fill="var(--pointer)" stroke="#3a3a3a" stroke-opacity=".6" stroke-width="1.5" style="filter:drop-shadow(1px 2px 3px #0009)"/></g>`;
      },
      update(p, c, v) {
        const ba = B0 + (B1 - B0) * c.boost;
        attr(v, 'm', p.marker, 'transform', `translate(${BC[0]} ${BC[1]}) rotate(${f1(ba - 90)}) translate(0 -112)`);
      },
      when: (c) => c.turbo,
    }),
    delta: part({
      kind: 'delta', box: [-600, 40, 330, 150],
      colors: { bubble: ['dark', '#0b0d0b'], line: ['light', '#ffffff'], fast: [null, '#6fe07a'], slow: [null, '#e23b2e'] },
      svg: () => `<rect x="-590" y="50" width="290" height="130" rx="65" fill="var(--bubble)" stroke="var(--line)" stroke-width="14"/>
        <path d="M-304 96 L-276 115 L-304 134 Z" fill="var(--line)"/>
        <text data-p="lbl" x="-445" y="91" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="#c9ccd1">BEST LAP</text>
        <text data-p="t" x="-448" y="158" text-anchor="middle" font-family="Arial, sans-serif" font-style="italic" font-weight="700" font-size="62" fill="var(--fast)">-0.00</text>`,
      update(p, c, v) {
        if (c.delta === null) return;
        text(v, 't', p.t, `${c.delta < 0 ? '−' : '+'}${Math.abs(c.delta).toFixed(2)}`);
        attr(v, 't', p.t, 'fill', c.delta <= 0 ? 'var(--fast)' : 'var(--slow)');
      },
      when: (c) => c.delta !== null,
    }),

    // Drag shift bars (no lamps, so the moment can be judged exactly): a long bar in fur and outline that fills
    // smoothly with the revs; good, perfect and over-rev windows are always faintly shown and the bar glows in the
    // game's rating colour inside them. A thin line marks the revs, a paw rides beside it. Two places to choose:
    // across the top of the screen, or up the left edge. Picture pixels (k 1).
    shift: kittyBar(R.h.DRAG_TOP, false),
    shiftleft: kittyBar(R.h.DRAG_LEFT, true),

    // ---------- Costumes ----------
    // Eyes sit at 62,195 (left) and 246,254 (right), the top of the head near 124,31.
    patch: part({
      kind: 'costume', box: [-24, 30, 322, 247],
      colors: { patch: [null, '#141416'], strap: [null, '#19191b'] },
      svg: () => `<g clip-path="${GLASS}">
        <path clip-path="url(#kt-forehead)" d="M-14 261 Q11 229 57 196 C123 143 193 94 280 72"
          fill="none" stroke="var(--strap)" stroke-width="18"/>
        <path transform="translate(63 194) rotate(17.8)"
          d="M-48 -31 Q-7 -50 41 -36 Q50 -33 49 -20 L46 5 C42 52 -28 60 -43 15 Q-50 -7 -48 -31Z"
          fill="var(--patch)" stroke="#050506" stroke-width="5" stroke-linejoin="round"/>
      </g>`,
    }),
    // The eye sockets and nose are cut out so the fur shows through in every palette.
    tattoo: part({
      kind: 'costume', box: [155, 117, 103, 105],
      colors: { ink: ['line', '#111114'] },
      svg: () => `<g transform="translate(207 165) rotate(17.8) scale(0.96)" fill="var(--ink)">
        <path fill-rule="evenodd" d="M-26 -13C-29 -44 29 -44 26 -13Q26 -1 14 2L13 10H7V4H4V10H-4V4H-7V10H-13L-14 2Q-26 -1 -26 -13Z
          M-19 -16C-19 -23 -6 -20 -4 -14C-2 -5 -21 -3 -19 -16Z
          M19 -16C19 -23 6 -20 4 -14C2 -5 21 -3 19 -16Z M0 -9L-4 0H4Z"/>
        <path d="M-32 8L32 36M-32 36L32 8" stroke="var(--ink)" stroke-width="8"/>
        <g transform="rotate(23.63 0 22)">
          <circle cx="-34" cy="18" r="5"/><circle cx="-34" cy="26" r="5"/>
          <circle cx="34" cy="18" r="5"/><circle cx="34" cy="26" r="5"/>
        </g>
        <g transform="rotate(-23.63 0 22)">
          <circle cx="-34" cy="18" r="5"/><circle cx="-34" cy="26" r="5"/>
          <circle cx="34" cy="18" r="5"/><circle cx="34" cy="26" r="5"/>
        </g>
      </g>`,
    }),
    glasses: part({
      kind: 'costume', box: [-28, 116, 380, 210],
      colors: { frame: [null, '#141414'], lens: [null, '#9fd3ff'] },
      svg: () => `<g clip-path="${GLASS}"><g stroke-linecap="round" stroke-linejoin="round">
        <path d="M296 238 Q330 226 352 236" fill="none" stroke="var(--frame)" stroke-width="10"/>
        <path d="M-6 172 Q-20 168 -26 176" fill="none" stroke="var(--frame)" stroke-width="10"/>
        <circle cx="54" cy="186" r="58" fill="var(--lens)" fill-opacity="0.22" stroke="var(--frame)" stroke-width="13"/>
        <circle cx="246" cy="252" r="58" fill="var(--lens)" fill-opacity="0.22" stroke="var(--frame)" stroke-width="13"/>
        <path d="M108 204 Q150 196 192 232" fill="none" stroke="var(--frame)" stroke-width="12"/>
        <path d="M30 156 Q44 146 60 150 M222 222 Q236 212 252 216" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="6"/></g></g>`,
    }),
    tuft: part({
      kind: 'costume', box: [180, 10, 130, 100],
      colors: { fur: ['base', '#aeaeae'], lines: ['line', '#0b0b0d'] },
      svg: () => `<g clip-path="${GLASS}"><path transform="translate(80 46) rotate(18 138 40)" d="M100 40 Q108 -10 136 -30 Q132 4 146 20 Q156 -20 190 -32 Q170 6 176 36 Z" fill="var(--fur)" stroke="var(--lines)" stroke-width="9" stroke-linejoin="round"/></g>`,
    }),
  };

  const palette = { base: '#aeaeae', dark: '#000000', line: '#0b0b0d', light: '#ffffff', text: '#e4e4e4', accent: '#3c93c4', warn: '#9a1414', glow: '#ff3b26', nitro: '#3c93c4' };

  R.addSet({
    id: 'kitty',
    name: 'Kitty',
    order: 1,
    defs: DEFS,
    palette,
    // Colour schemes for the simple mode: only what differs from the original.
    palettes: {
      // Eight presets. Fur, field and lines carry the mood; red zone and nitrous are the accents.
      // Original: the game. Mitternacht: analogous blue-violet. Sonnenuntergang: analogous warm. Eis: one cool hue.
      // Gift: green fur, magenta zone (complementary). Gold: black and gold. Mono: no hue. Bonbon: the crazy one.
      original: {},
      midnight: { base: '#8a93ab', dark: '#0a0f1f', line: '#0b1020', light: '#dfe6ff', text: '#dfe6ff', warn: '#3b2a8f', glow: '#8f7bff', nitro: '#6d5cff', accent: '#6d5cff', parts: { 'face.eye': '#0a0f1f', 'face.shine': '#dfe6ff', 'mouth.tongue': '#c7b8ff', 'mouth.nose': '#dfe6ff', 'panel.ear': '#dfe6ff', 'nitrous.dark': '#120c33', 'nitrous.label': '#dfe6ff' } },
      sunset: { base: '#e0a46a', dark: '#1a0a04', line: '#2a1206', light: '#ffe3c4', text: '#ffd9a8', warn: '#c2410c', glow: '#ff7a1a', nitro: '#ffc23d', accent: '#ffc23d', parts: { 'face.eye': '#2a1206', 'face.shine': '#ffe3c4', 'mouth.tongue': '#ff8a65', 'mouth.nose': '#ffe3c4', 'panel.ear': '#ffe3c4', 'nitrous.dark': '#3a1606', 'nitrous.label': '#fff1dc' } },
      ice: { base: '#cfe6ef', dark: '#04131c', line: '#0a2633', light: '#e8fbff', text: '#c8f4ff', warn: '#2b8fb3', glow: '#7fe3ff', nitro: '#9fe8ff', accent: '#9fe8ff', parts: { 'face.eye': '#0a2633', 'face.shine': '#e8fbff', 'mouth.tongue': '#bfefff', 'mouth.nose': '#e8fbff', 'panel.ear': '#e8fbff', 'nitrous.dark': '#06202b', 'nitrous.label': '#e8fbff' } },
      toxic: { base: '#9cc49a', dark: '#07130a', line: '#0b1a0e', light: '#eaffea', text: '#c8ffb0', warn: '#b0127a', glow: '#ff3dbb', nitro: '#7dff6a', accent: '#7dff6a', parts: { 'face.eye': '#0b1a0e', 'face.shine': '#eaffea', 'mouth.tongue': '#ff3dbb', 'mouth.nose': '#eaffea', 'panel.ear': '#eaffea', 'nitrous.dark': '#0b2a10', 'nitrous.label': '#eaffea' } },
      gold: { base: '#cdb68a', dark: '#0d0903', line: '#1d1305', light: '#ffe7b0', text: '#ffe7b0', warn: '#8a5a00', glow: '#ffc23d', nitro: '#d4a017', accent: '#d4a017', parts: { 'face.eye': '#1d1305', 'face.shine': '#ffe7b0', 'mouth.tongue': '#e8c27a', 'mouth.nose': '#ffe7b0', 'panel.ear': '#ffe7b0', 'nitrous.dark': '#2a1c05', 'nitrous.label': '#ffe7b0' } },
      mono: { base: '#d0d0d0', dark: '#000000', line: '#050505', light: '#ffffff', text: '#ffffff', warn: '#4a4a4a', glow: '#ffffff', nitro: '#bdbdbd', accent: '#bdbdbd', parts: { 'face.eye': '#000000', 'face.shine': '#ffffff', 'mouth.tongue': '#ffffff', 'mouth.nose': '#ffffff', 'panel.ear': '#ffffff', 'nitrous.dark': '#1a1a1a', 'nitrous.label': '#ffffff' } },
      candy: { base: '#ff5fd2', dark: '#1b0033', line: '#1b0033', light: '#00f0ff', text: '#fff200', warn: '#ff6a00', glow: '#39ff14', nitro: '#00f0ff', accent: '#00f0ff', parts: { 'face.eye': '#1b0033', 'face.shine': '#00f0ff', 'mouth.tongue': '#39ff14', 'mouth.nose': '#fff200', 'panel.ear': '#fff200', 'nitrous.dark': '#1b0033', 'nitrous.label': '#fff200' } },
    },
    themes: {
      original: { costume: [] },
      pirate: { costume: ['tattoo', 'patch'], palette: { nitro: '#c9a227', accent: '#c9a227' } },
      nerd: { costume: ['glasses', 'tuft'], palette: { nitro: '#4cb963', accent: '#4cb963' } },
    },
    // Where a theme's costume goes: right above the cat's head.
    costumeBefore: 'face',
    split: { hat: { at: place([3, -82]), parts: ['tattoo'] } },
    migrateParts(nodes, tree = [], replacements) {
      // Only upgrade the original folder order. Keep any custom stacking intact.
      const legacy = ['folder.extras', 'folder.readout', 'folder.scale', 'folder.cat', 'folder.gauges'];
      if (tree.length === legacy.length && tree.every((n, i) => n.type === 'folder' && n.key === legacy[i])) {
        [tree[3], tree[4]] = [tree[4], tree[3]];
      }
      // Only new replacements follow the face. Keep previously edited tattoos in place.
      const face = nodes.find(n => n.part === 'kitty/face');
      if (!face) return;
      for (const n of nodes) {
        if (n.part !== 'kitty/tattoo' || !replacements?.has(n)) continue;
        n.s = face.s;
        n.anchor = face.anchor;
        n.x = face.x + (parts.tattoo.at[0] - parts.face.at[0]) * face.s / 100;
        n.y = face.y + (parts.tattoo.at[1] - parts.face.at[1]) * face.s / 100;
      }
    },
    // Bottom of a list is drawn first, like the layers of an image editor.
    layout: [
      { folder: 'folder.extras', children: ['delta'] },
      { folder: 'folder.readout', children: ['gear', 'speed', 'unit'] },
      { folder: 'folder.scale', children: ['pointer', 'scale'] },
      { folder: 'folder.gauges', children: ['boost', 'nitrous'] },
      { folder: 'folder.cat', children: ['panel', 'mouth', { costume: true }, 'face', 'rim'] },
    ],
    parts,
  });
})();

