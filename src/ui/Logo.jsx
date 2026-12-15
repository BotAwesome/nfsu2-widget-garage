// The tool's own mark: a stack of three widget tiles, the front one with a small gauge, beside its name in drawn
// letters, so it looks the same with every font. Drawn like the marks of Design Garage and Dyno Garage.
// Nothing of it comes from the game or its publisher.

/** Letters on a grid 10 wide and 14 high. */
const LETTERS = {
  W: 'M0 0H3L3.7 8.6L5 4.2L6.3 8.6L7 0H10L8.6 14H6.2L5 9.8L3.8 14H1.4Z',
  I: 'M1 0H9V3H6.5V11H9V14H1V11H3.5V3H1Z',
  D: 'M0 0H7L10 3V11L7 14H0ZM3 3V11H6L7 10V4L6 3Z',
  G: 'M3 0H10V3H4L3 4V10L4 11H7V9H5V6H10V14H3L0 11V3Z',
  E: 'M0 0H10V3H3V5.5H8V8.5H3V11H10V14H0Z',
  T: 'M0 0H10V3H6.5V14H3.5V3H0Z',
  A: 'M0 14V4L4 0H6L10 4V14H7V10H3V14ZM3 7H7V5L5.5 3.5H4.5L3 5Z',
  R: 'M0 0H7L10 3V6L8 8L10.5 14H7.2L5 8.5H3V14H0ZM3 3V5.5H6.5L7 5V3.5L6.5 3Z',
};

const word = (text, step = 12) => [...text].map((letter, i) => <path key={i} d={LETTERS[letter]} transform={`translate(${i * step} 0)`} />);

// GARAGE is spread to the width of WIDGET (70 units) at the smaller size.
const SMALL = 0.657;
const SPREAD = (70 / SMALL - 10) / 5;

export default function Logo({ label, className = '' }) {
  return (
    <svg className={className} viewBox="-1 0 112 28" role="img" aria-label={label}>
      <g transform="translate(0 1.5)" stroke="#0b0c0b" strokeWidth="0.8">
        <path d="M9 1H26L28 3V14L26 16H9L7 14V3Z" fill="#2bb8e0" />
        <path d="M5 5H22L24 7V18L22 20H5L3 18V7Z" fill="#d29b12" />
        <path d="M2 9H19L21 11V22L19 24H2L0 22V11Z" fill="#d5281d" />
        <path d="M4 20A6.5 6.5 0 0 1 17 20" fill="none" stroke="#fff" strokeWidth="1.8" />
        <path d="M10.5 20 14.8 13.8" stroke="#fff" strokeWidth="1.6" />
      </g>
      <g transform="translate(36.5 1.2) skewX(-12)" fillRule="evenodd">
        <g fill="#fff">{word('WIDGET')}</g>
        <g fill="#ffb27a" transform={`translate(0 16.4) scale(${SMALL})`}>{word('GARAGE', SPREAD)}</g>
      </g>
    </svg>
  );
}
