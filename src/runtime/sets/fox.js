// Fuchs, an original animal-themed HUD. Coordinates use the main dial's SVG frame.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text } = R.h;
  const K = 0.4648;
  const ORIGIN = [1613, 812];
  const part = (p) => ({
    k: K,
    at: [ORIGIN[0] + p.box[0] * K, ORIGIN[1] + p.box[1] * K],
    ...p,
  });
  const C = 254;
  const font = 'font-family="Segoe UI, Arial, sans-serif" font-weight="700"';
  const palette = {
    base: '#eb7336', dark: '#33232d', line: '#9e3f2a', light: '#ffe3bb', text: '#fff5e3', accent: '#ffd37c', warn: '#ff634b', glow: '#ffac57', nitro: '#ffb266',
  };
  const paint = (role) => [role, palette[role]];
  const positionAt = (rpm, end) => clamp(rpm / end, 0, 1);
  // The straight sections follow the angular bezel and climb up the left ear.
  const rail = [[196, 483], [113, 452], [55, 396], [28, 318], [31, 222], [61, 133], [98, 53], [127, 16], [178, 62], [218, 98], [265, 93], [300, 65]];
  const segments = rail.slice(1).map(([x, y], i) => {
    const [ax, ay] = rail[i], dx = x - ax, dy = y - ay;
    return { x: ax, y: ay, dx, dy, len: Math.hypot(dx, dy) };
  });
  const length = segments.reduce((n, s) => n + s.len, 0);
  const rim = 'M' + rail.map(p => p.join(' ')).join('L');
  function point(t, fromEdge) {
    let remaining = t * length;
    for (const [i, s] of segments.entries()) {
      if (remaining <= s.len || i === segments.length - 1) {
        const f = remaining / s.len;
        return [s.x + s.dx * f - s.dy / s.len * fromEdge, s.y + s.dy * f + s.dx / s.len * fromEdge];
      }
      remaining -= s.len;
    }
  }
  const rpmLine = (t, a, b) => `M${point(t, a).map(f1).join(' ')}L${point(t, b).map(f1).join(' ')}`;

  const parts = {
    face: part({
      kind: 'deco', box: [0, 0, 510, 503],
      colors: { fur: paint('base'), mask: paint('dark'), shade: paint('line'), light: paint('light') },
      svg: () => `<path d="M194 497L111 470L50 411L21 320L24 220L57 125L97 42L127 6L177 53L215 88L272 83L318 48L381 56L441 121L477 215L495 293L479 375L415 434L316 483Z" fill="#231a1b" stroke="#6b3f32" stroke-width="7" stroke-linejoin="round"/>
      <path d="M93 220L103 62L193 145Q214 130 234 132L240 53L342 136L400 190L431 225L479 263L465 292L415 317L395 354L368 342L346 389L319 364L278 434L213 402L156 381L127 329L77 311L93 280L67 278Z" fill="var(--fur)" stroke="#25191c" stroke-width="11" stroke-linejoin="round"/>
      <path d="M135 148L124 87L177 150L150 169Z M263 83L315 138L270 136Z" fill="var(--mask)"/>
      <path d="M102 222L162 161L210 145L193 171L229 157Q281 132 337 150L396 189L429 225L384 209L363 225L324 219L273 250L225 250L191 275L135 272L93 282Z" fill="var(--shade)" fill-opacity=".72"/>
      <path d="M141 308Q167 290 188 284L218 306L280 300L327 275L362 269L392 233L432 235L477 263L465 293L414 317L394 354L367 342L346 389L319 364L278 434L212 402L157 381Z" fill="var(--light)"/>
      <path d="M318 225Q348 200 393 216L373 233Q353 253 320 239Z" fill="var(--mask)"/>
      <path d="M352 224Q360 217 368 220Q367 235 355 238Q347 234 352 224Z" fill="#ffbf64"/><circle cx="361" cy="223" r="3" fill="#fff"/>
      <path d="M480 255Q495 254 501 264Q496 281 473 290L464 272Q470 263 480 255Z" fill="#1d161b"/>
      <path d="M470 285Q450 308 414 311L387 325" fill="none" stroke="var(--mask)" stroke-width="6" stroke-linecap="round"/>
      <path d="M364 290L386 277M370 303L400 295" fill="none" stroke="var(--shade)" stroke-width="4" stroke-opacity=".55" stroke-linecap="round"/>
      <path d="M94 331L154 311L194 322L266 322L329 349L308 407L266 456L177 428L128 393Z" fill="var(--mask)" stroke="#221c21" stroke-width="6" stroke-linejoin="round"/>
      <path d="M137 416L232 437L264 441" fill="none" stroke="var(--shade)" stroke-width="4" stroke-opacity=".48"/>`,
    }),
    scale: part({
      kind: 'rpm', box: [0, 0, 490, 510], minText: 26,
      colors: { ink: paint('text'), red: paint('warn'), track: paint('line') },
      svg: () => `<path d="${rim}" stroke="#16171c" stroke-width="16" stroke-linejoin="round" fill="none"/>
        <path d="${rim}" stroke="var(--track)" stroke-width="6" stroke-linejoin="round" fill="none"/><g data-p="ticks"></g>`,
      update(p, c, v) {
        const key = c.dialMax + ':' + Math.round(c.redline / 25);
        if (v.cache.key === key) return;
        v.cache.key = key;
        let ticks = '';
        for (let n = 0; n <= c.dialMax; n += 500) {
          const t = positionAt(n, c.dialMax), major = n % 1000 === 0;
          const color = n >= c.redline ? 'var(--red)' : 'var(--ink)';
          ticks += `<path d="${rpmLine(t, -3, major ? 18 : 8)}" stroke="${color}" stroke-width="${major ? 6 : 3}"/>`;
          if (n % 2000 === 0) {
            const [x, y] = point(t, 38);
            ticks += `<text x="${f1(x)}" y="${f1(y + 9)}" text-anchor="middle" fill="${color}" stroke="#1b1920"
              stroke-width="5" paint-order="stroke" ${font} font-size="26">${n / 1000}</text>`;
          }
        }
        p.ticks.innerHTML = ticks;
      },
    }),
    pointer: part({
      kind: 'rpm', box: [0, 0, 490, 508],
      colors: { pointer: paint('accent'), glow: paint('glow') },
      svg: () => '<path data-p="marker" fill="none" stroke="var(--pointer)" stroke-width="13" stroke-linecap="round"/>',
      update(p, c, v) {
        const t = positionAt(c.rpm, c.dialMax);
        attr(v, 'rpm', p.marker, 'd', rpmLine(t, -9, 21));
        attr(v, 'shift', p.marker, 'stroke', c.shift ? 'var(--glow)' : 'var(--pointer)');
      },
    }),
    speed: part({
      kind: 'speed', box: [145, 331, 159, 64], minText: 65,
      colors: { text: paint('text') },
      svg: () => `<text data-p="value" x="224" y="391" text-anchor="middle" fill="var(--text)" ${font} font-size="65">0</text>`,
      update(p, c, v) { text(v, 's', p.value, String(c.speed)); },
    }),
    unit: part({
      kind: 'speed', box: [179, 399, 94, 29], minText: 24,
      colors: { text: paint('accent') },
      svg: () => `<text data-p="value" x="224" y="421" text-anchor="middle" fill="var(--text)" ${font} font-size="24">KM/H</text>`,
      update(p, c, v) { text(v, 'u', p.value, c.unitText); },
    }),
    gear: part({
      kind: 'gear', box: [108, 333, 49, 53], minText: 33,
      colors: { text: paint('accent') },
      svg: () => `<text data-p="value" x="133" y="371" text-anchor="middle" fill="var(--text)" ${font} font-size="33">N</text>`,
      update(p, c, v) { text(v, 'g', p.value, c.gearText); },
    }),
    nitrous: part({
      kind: 'nitrous', box: [353, -30, 222, 419], minText: 26,
      colors: { band: paint('nitro'), ink: paint('text') },
      svg: () => {
        const d = arc(C, C, 293, 310, 377);
        return `<path d="${d}" stroke="#191b21" stroke-width="28" fill="none" stroke-linecap="round"/>
          <path d="${d}" stroke="#474952" stroke-width="17" fill="none" stroke-linecap="round"/>
          <path data-p="fill" d="${d}" stroke="var(--band)" stroke-width="17" fill="none" stroke-linecap="round" pathLength="1000" stroke-dasharray="0 1000"/>
          <text x="458" y="12" text-anchor="middle" fill="var(--ink)" stroke="#17191e" stroke-width="6"
            paint-order="stroke" ${font} font-size="26">N2O</text>
          <text data-p="pct" x="522" y="370" text-anchor="middle" fill="var(--ink)" stroke="#17191e" stroke-width="6"
            paint-order="stroke" ${font} font-size="26"></text>`;
      },
      update(p, c, v) {
        attr(v, 'fill', p.fill, 'stroke-dasharray', `${Math.round(c.nos * 1000)} 1000`);
        text(v, 'pct', p.pct, c.settings.nosPct !== false ? `${Math.round(c.nos * 100)}%` : '');
      },
      when: (c) => c.hasNos,
    }),
    boost: part({
      kind: 'boost', box: [-209, 282, 225, 209], minText: 25,
      colors: { fur: paint('base'), shade: paint('line'), light: paint('light'), mark: paint('accent') },
      svg: () => `<path d="M-173 342Q-137 295 -57 301Q-31 305 -11 322L-24 336Q9 353 7 385L-3 383Q14 417 -26 454L-32 445Q-69 486 -132 466Q-167 456 -188 431L-173 430Q-216 390 -173 342Z" fill="var(--fur)" stroke="#27191d" stroke-width="8" stroke-linejoin="round"/>
      <path d="M-164 354Q-126 312 -59 313Q-30 320 -17 345Q-44 333 -61 333L-57 345Q-112 334 -135 370Q-148 393 -126 410Q-96 434 -57 406L-42 405Q-66 460 -126 452Q-154 447 -174 423L-158 419Q-187 398 -164 354Z" fill="var(--shade)"/>
      <path d="M-174 420L-153 416L-156 434L-133 425L-137 442Q-110 441 -90 432L-56 429Q-82 470 -128 459Q-153 451 -174 420Z" fill="var(--light)"/>
        <path d="${arc(-97, 388, 78, 157, 397)}" stroke="#18181e" stroke-width="13" fill="none"/>
        <path data-p="fill" d="${arc(-97, 388, 78, 157, 397)}" stroke="var(--mark)" stroke-width="6" fill="none"
          stroke-linecap="round" pathLength="1000" stroke-dasharray="0 1000"/>
        <text data-p="pct" x="-97" y="396" text-anchor="middle" fill="var(--light)" stroke="#15151b" stroke-width="6"
          paint-order="stroke" ${font} font-size="25">0</text>`,
      update(p, c, v) {
        attr(v, 'boost', p.fill, 'stroke-dasharray', `${Math.round(c.boostRel * 1000)} 1000`);
        text(v, 'boost', p.pct, `${Math.round(c.boostRel * 100)}%`);
      },
      when: (c) => c.turbo,
    }),
  };

  R.addSet({
    id: 'fox', name: 'Fuchs', order: 12, palette,
    themes: { original: {}, cream: { palette: { base: '#f4af71', line: '#bc5f45', light: '#fff2d6', accent: '#fff0bd', nitro: '#ffcb83' } } },
    layout: [
      { folder: 'folder.readout', children: ['gear', 'speed', 'unit'] },
      { folder: 'folder.scale', children: ['pointer', 'scale'] },
      { folder: 'folder.gauges', children: ['boost', 'nitrous'] },
      { folder: 'folder.dial', children: ['face'] },
    ],
    parts,
  });
})();
