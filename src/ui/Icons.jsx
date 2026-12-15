// Small line icons (no emoji anywhere in the app). 20x20 grid, stroke in the current colour.
const P = {
  undo: 'M7 5 L3 9 L7 13 M3 9 H12 A5 5 0 0 1 12 19 H9',
  redo: 'M13 5 L17 9 L13 13 M17 9 H8 A5 5 0 0 0 8 19 H11',
  grid: 'M3 3 H17 V17 H3 Z M3 8 H17 M3 12.5 H17 M8 3 V17 M12.5 3 V17',
  image: 'M3 4 H17 V16 H3 Z M3 13 L7.5 9 L11 12 L13 10 L17 13.5 M12.5 7.5 h.01',
  checker: 'M3 3 H17 V17 H3 Z M3 3 H10 V10 H3 Z M10 10 H17 V17 H10 Z',
  move: 'M4 3 L15 9 L10 10.5 L13 16.5 L11 17.5 L8 11.5 L4.5 15 Z',
  hand: 'M7 10 V4.5 A1.3 1.3 0 0 1 9.6 4.5 V9 V3.5 A1.3 1.3 0 0 1 12.2 3.5 V9 V4.8 A1.3 1.3 0 0 1 14.8 4.8 V12 A5.5 5.5 0 0 1 9.3 17.5 C7 17.5 5.8 16.5 4.5 14.5 L2.8 11.5 A1.3 1.3 0 0 1 5 10.2 L7 12.5',
  plus: 'M10 4 V16 M4 10 H16',
  magnet: 'M5 4 V10 A5 5 0 0 0 15 10 V4 M5 7 H8 M12 7 H15 M8 4 V10 A2 2 0 0 0 12 10 V4',
  eye: 'M2 10 C5 5 15 5 18 10 C15 15 5 15 2 10 Z M10 7.5 A2.5 2.5 0 1 0 10 12.5 A2.5 2.5 0 1 0 10 7.5',
  eyeOff: 'M2 10 C5 5 15 5 18 10 C15 15 5 15 2 10 Z M3 17 L17 3',
  lock: 'M5 9 H15 V17 H5 Z M7 9 V6.5 A3 3 0 0 1 13 6.5 V9',
  unlock: 'M5 9 H15 V17 H5 Z M7 9 V6.5 A3 3 0 0 1 12.8 5.5',
  folder: 'M2.5 5 H8 L9.5 7 H17.5 V16 H2.5 Z',
  chevR: 'M8 5 L13 10 L8 15',
  chevD: 'M5 8 L10 13 L15 8',
  trash: 'M4 6 H16 M8 6 V4 H12 V6 M5.5 6 L6.5 17 H13.5 L14.5 6',
  copy: 'M7 7 H16 V16 H7 Z M4 13 V4 H13',
  download: 'M10 3 V13 M6 9 L10 13 L14 9 M4 17 H16',
  upload: 'M10 14 V4 M6 8 L10 4 L14 8 M4 17 H16',
  play: 'M6 4 L16 10 L6 16 Z',
  pause: 'M6 4 V16 M14 4 V16',
  mirror: 'M10 2 V18 M8 5 L3 15 H8 Z M12 5 L17 15 H12 Z',
  fit: 'M3 7 V3 H7 M13 3 H17 V7 M17 13 V17 H13 M7 17 H3 V13',
  zoomIn: 'M8.5 3.5 A5 5 0 1 0 8.5 13.5 A5 5 0 1 0 8.5 3.5 M12.5 12.5 L17 17 M6 8.5 H11 M8.5 6 V11',
  zoomOut: 'M8.5 3.5 A5 5 0 1 0 8.5 13.5 A5 5 0 1 0 8.5 3.5 M12.5 12.5 L17 17 M6 8.5 H11',
  layers: 'M10 3 L18 7 L10 11 L2 7 Z M2 11 L10 15 L18 11',
  swap: 'M4 7 H15 M12 4 L15 7 L12 10 M16 13 H5 M8 10 L5 13 L8 16',
  check: 'M4 10.5 L8 14.5 L16 5.5',
  dots: 'M5 10 h.01 M10 10 h.01 M15 10 h.01',
  zones: 'M3 3 H17 V17 H3 Z M3 12 A5 5 0 0 1 8 17',
  close: 'M5 5 L15 15 M15 5 L5 15',
  palette: 'M10 3 A7 7 0 1 0 10 17 C11.5 17 11.5 15 10.5 14 C9.5 13 10.5 11.5 12 11.5 H14 A3 3 0 0 0 17 8.5 C17 5.5 14 3 10 3 Z M6.5 9 h.01 M8.5 6 h.01 M12 6 h.01',
  warn: 'M10 3 L18 17 H2 Z M10 8 V12 M10 14.5 h.01',
  open: 'M2.5 16 V4 H8 L9.5 6 H16 V9 M2.5 16 L5 9 H18 L15.5 16 Z',
  game: 'M4 6 H16 A2 2 0 0 1 18 8 V12 A2 2 0 0 1 16 14 H4 A2 2 0 0 1 2 12 V8 A2 2 0 0 1 4 6 Z M6 8.5 V11.5 M4.5 10 H7.5 M13 9 h.01 M15 11 h.01',
  back: 'M12 4 L6 10 L12 16',
};

export function Icon({ name, size = 18, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
      {name === 'dots' && <path d="M5 10 h.01 M10 10 h.01 M15 10 h.01" strokeWidth="3" />}
    </svg>
  );
}

/** Kitty theme symbols: the cat's head, with the costume of the theme. */
export function KittyIcon({ theme, size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M8 14 L9 4 L16 10 Q20 9 24 10 L31 4 L32 14 Q35 19 33 25 Q30 34 20 35 Q10 34 7 25 Q5 19 8 14 Z" fill="#aeaeae" stroke="#0d130e" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="14.5" cy="20" rx="2.6" ry="3.2" fill="#1e201e" /><ellipse cx="25.5" cy="20" rx="2.6" ry="3.2" fill="#1e201e" />
      <path d="M18 26 Q20 28 22 26" fill="none" stroke="#0d130e" strokeWidth="1.6" strokeLinecap="round" />
      {theme === 'pirate' && <>
          <path d="M8 25 L25 10" stroke="#1a1a1a" strokeWidth="2.6" />
          <path d="M10 17 Q14 15 19 18 L18 22 Q14 28 10 22Z" fill="#111" />
          <path d="M20 17a2.6 2.4 0 1 1 4.8 0L24 18h-3Z M20 19L24 21M20 21L24 19" fill="#111" stroke="#111" strokeWidth="1" />
          <circle cx="21.4" cy="16" r=".75" fill="#aeaeae" /><circle cx="23.4" cy="16" r=".75" fill="#aeaeae" />
      </>}
      {theme === 'nerd' && <>
        <circle cx="14.5" cy="20" r="5" fill="#9fd3ff" fillOpacity="0.3" stroke="#141414" strokeWidth="1.8" />
        <circle cx="25.5" cy="20" r="5" fill="#9fd3ff" fillOpacity="0.3" stroke="#141414" strokeWidth="1.8" />
        <path d="M19.5 20 H20.5" stroke="#141414" strokeWidth="1.8" /><path d="M18 6 Q20 1 23 3 Q21 5 22 8" fill="#aeaeae" stroke="#0d130e" strokeWidth="1.4" />
      </>}
    </svg>
  );
}

/** A theme without a costume: three colours of its palette. */
export function Swatch({ colors, size = 30 }) {
  const [a, b, c] = colors;
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="13" fill={a} stroke="#000" strokeOpacity="0.5" />
      <path d="M15 2 A13 13 0 0 1 28 15 L15 15 Z" fill={b} />
      <path d="M15 28 A13 13 0 0 1 2 15 L15 15 Z" fill={c} />
    </svg>
  );
}
