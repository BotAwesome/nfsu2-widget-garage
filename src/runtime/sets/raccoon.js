// Waschbär, an original animal-themed HUD. Coordinates use the main dial's SVG frame.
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
    base: '#9fa9b6', dark: '#282c38', line: '#646f80', light: '#e4e9ef', text: '#f7faff', accent: '#a6e9ff', warn: '#ff676b', glow: '#ff977f', nitro: '#7cdbf5',
  };
  const paint = (role) => [role, palette[role]];
  const positionAt = (rpm, end) => clamp(rpm / end, 0, 1);
  const START = 93, END = 311;
  const rim = arc(C, C, 233, START, END);
  const point = (t, fromEdge) => pt(C, C, 233 - fromEdge, START + (END - START) * t);
  const rpmLine = (t, a, b) => `M${point(t, a).map(f1).join(' ')}L${point(t, b).map(f1).join(' ')}`;

  const parts = {
    face: part({
      kind: 'deco', box: [0, 0, 510, 503],
      colors: { fur: paint('base'), mask: paint('dark'), shade: paint('line'), light: paint('light') },
      svg: () => `<path d="M253 18C389 17 498 112 503 248C510 391 403 497 267 500C125 503 15 417 8 268C3 127 111 19 253 18Z" fill="#14171d" stroke="#424650" stroke-width="9"/>
      <path d="M78 155C42 127 47 62 77 48C113 30 157 47 184 92M324 90C359 52 421 39 442 74C460 105 438 146 417 165" fill="var(--fur)" stroke="#14171d" stroke-width="13" stroke-linejoin="round"/>
      <path d="M85 130C64 112 67 83 82 75C104 64 132 72 146 91M356 93C376 72 414 64 422 83C431 102 413 120 403 132" fill="var(--shade)"/>
      <path d="M50 246C51 166 111 105 175 97Q225 80 255 89C302 81 381 95 435 158Q471 198 472 245L487 313L456 310L465 337L426 331C385 406 318 454 250 446C165 449 103 405 78 342L44 350L55 320L27 324Z" fill="var(--fur)" stroke="#14171d" stroke-width="11" stroke-linejoin="round"/>
      <path d="M43 280C88 216 152 228 195 270L252 309L306 273C359 219 427 224 472 276L487 313L456 310L465 337L426 331C392 402 320 451 250 447C166 449 105 405 78 343L44 350L55 320L27 324Z" fill="var(--light)"/>
      <path d="M54 209C82 173 129 152 173 164Q222 173 250 201Q286 167 330 161C396 149 447 187 469 231L446 288Q408 329 342 302L266 265Q248 249 221 267L198 286C135 338 71 301 46 258Z" fill="var(--mask)"/>
      <path d="M201 172Q225 182 250 200Q272 182 298 170L278 245L267 266L251 276L231 264L219 243Z" fill="var(--fur)"/>
      <path d="M91 251Q125 224 164 233Q171 236 185 242Q149 282 113 266Z" fill="var(--light)"/>
      <ellipse cx="145" cy="248" rx="12" ry="15" fill="#101219"/><circle cx="149" cy="243" r="4" fill="#fff"/>
      <path d="M329 196Q358 177 392 189L407 198Q372 212 344 204Z" fill="var(--light)"/>
      <ellipse cx="371" cy="195" rx="9" ry="11" fill="#101219"/><circle cx="374" cy="191" r="3" fill="#fff"/>
      <path d="M214 313Q235 295 269 305Q283 312 278 326Q265 344 247 346Q226 338 214 323Q210 318 214 313Z" fill="var(--mask)"/>
      <path d="M222 314Q240 305 261 312" fill="none" stroke="var(--light)" stroke-opacity=".62" stroke-width="4" stroke-linecap="round"/>
      <path d="M247 341Q236 377 198 350M247 341Q259 360 278 354" fill="none" stroke="var(--mask)" stroke-width="6" stroke-linecap="round"/>
      <path d="M301 218Q361 211 421 220L435 313L399 372H302Q295 372 295 361V238Q295 225 301 218Z" fill="var(--mask)" stroke="var(--shade)" stroke-width="4"/>
      <path d="M313 323H407" stroke="var(--shade)" stroke-width="3"/>`,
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
      kind: 'speed', box: [299, 235, 132, 91], minText: 66,
      colors: { text: paint('text') },
      svg: () => `<text data-p="value" x="366" y="309" text-anchor="middle" fill="var(--text)" ${font} font-size="66">0</text>`,
      update(p, c, v) { text(v, 's', p.value, String(c.speed)); },
    }),
    unit: part({
      kind: 'speed', box: [318, 324, 91, 36], minText: 24,
      colors: { text: paint('accent') },
      svg: () => `<text data-p="value" x="363" y="352" text-anchor="middle" fill="var(--text)" ${font} font-size="24">KM/H</text>`,
      update(p, c, v) { text(v, 'u', p.value, c.unitText); },
    }),
    gear: part({
      kind: 'gear', box: [346, 209, 44, 46], minText: 31,
      colors: { text: paint('accent') },
      svg: () => `<text data-p="value" x="368" y="245" text-anchor="middle" fill="var(--text)" ${font} font-size="31">N</text>`,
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
      svg: () => `<circle cx="-98" cy="390" r="91" fill="#20232b" stroke="#12151b" stroke-width="9"/>
        <path d="M-30 426C-43 466 -101 472 -140 445C-183 415 -181 350 -143 326C-112 305 -64 314 -56 350
          C-49 377 -80 399 -102 384C-117 374 -119 358 -110 346C-141 354 -145 384 -129 408
          C-111 434 -77 437 -54 418Q-43 402 -30 410Z" fill="var(--fur)" stroke="#101218" stroke-width="6"/>
        <path d="M-56 416Q-48 434 -52 450L-68 458Q-68 442 -80 432Z
          M-107 429Q-108 447 -99 461L-121 455Q-129 436 -124 417Z
          M-138 393Q-152 392 -166 401L-170 384Q-155 374 -140 378Z
          M-129 354Q-140 342 -151 335L-136 320Q-122 329 -118 349Z
          M-81 319Q-89 333 -86 348Q-73 348 -62 338Q-69 325 -81 319Z" fill="#2a2d37"/>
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
    id: 'raccoon', name: 'Waschbär', order: 11, palette,
    themes: { original: {}, graphite: { palette: { base: '#81909c', line: '#475968', light: '#d8e6e9', accent: '#aef4d4', nitro: '#76e5bf' } } },
    layout: [
      { folder: 'folder.readout', children: ['gear', 'speed', 'unit'] },
      { folder: 'folder.scale', children: ['pointer', 'scale'] },
      { folder: 'folder.gauges', children: ['boost', 'nitrous'] },
      { folder: 'folder.dial', children: ['face'] },
    ],
    parts,
  });
})();
