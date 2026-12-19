// Sakura Samurai on the Möbius frame. Colours of the portrait: class names in sakurasamurai.svg.
const petals = (fill, extra = '') => [0, 72, 144, 216, 288].map((a) => `<path d="M0 -2C-9 -8 -9 -19 -3.5 -24L0 -20L3.5 -24C9 -19 9 -8 0 -2Z" transform="rotate(${a})" fill="${fill}"${extra}/>`).join('');
const P = (roles, f) => ({ ...roles, parts: { 'face.moon': f.moon, 'face.hair': f.hair, 'face.cord': f.cord, 'face.eyes': f.eyes, 'face.lips': f.lips, 'rim.metal': f.metal, 'boost.metal': f.metal, ...(f.letter ? { 'gear.letter': f.letter } : {}) } });
export default {
  id: 'sakurasamurai', name: 'Sakura Samurai', order: 49, short: 'sk',
  de: 'Anime-Schwertkämpferin mit Kirschblüten vor einem roten Mond.',
  en: 'Anime swordswoman with cherry blossoms in front of a red moon.',
  palette: { base: '#270b19', dark: '#11111b', line: '#fff1ed', light: '#ffc39b', text: '#fff8f4', accent: '#b82036', warn: '#ee4450', glow: '#ef9fba', nitro: '#d9ac62' },
  metal: '#8a6470',
  letter: 'text',
  artAt: 'translate(135 16) scale(.21531)',
  band: 0.36, // how dark the ring under the numbers is: light enough to see the blossoms
  // portrait colours: class in the svg -> [palette role or null, colour]
  face: {
    back: ['base'], moon: [null, '#de3948'], hair: [null, '#3d2d3b'], skin: ['light'], outline: ['dark'], blossom: ['glow'],
    kimono: ['accent'], collar: ['line'], cord: [null, '#cb2d3f'], eyes: [null, '#c22b3c'], lips: [null, '#d4615e'],
  },
  // the sign beside the drag bar (drawn in the bar's colour) and the picture in the boost gauge
  mark: petals('currentColor', ' stroke="var(--ink)" stroke-width="3" paint-order="stroke"') + '<circle r="4" fill="var(--ink)"/>',
  icon: petals('var(--glow)') + '<circle r="4.5" fill="var(--ring)"/><circle r="2" fill="var(--on)"/>',
  // drag bar: never red before the shift point
  barFill: 'glow', barFrame: 'on',
  palettes: {
    original: {},
    midnight: P({ base: '#10132b', dark: '#070814', light: '#f2c6ad', glow: '#a9b4ff', accent: '#3b46a8', warn: '#ff4f6b', nitro: '#7fd4ff' }, { moon: '#dfe4ff', hair: '#262a4d', cord: '#7a5cff', eyes: '#5a78ff', lips: '#c9667c', metal: '#565d8c' }),
    ice: P({ base: '#0e2433', dark: '#06121b', line: '#effaff', light: '#f3d9cc', text: '#f4fcff', glow: '#bdeaff', accent: '#1f6f9c', warn: '#ff5f7a', nitro: '#e2f7ff' }, { moon: '#8fd6f2', hair: '#c3d9e6', cord: '#2f9bd0', eyes: '#2a9ad6', lips: '#d27f88', metal: '#7f9fb0' }),
    rose: P({ base: '#3a1630', dark: '#180812', light: '#ffd3bd', glow: '#ffc0dc', accent: '#b83a78', warn: '#ff4a5e', nitro: '#ffd08a' }, { moon: '#ff8fb8', hair: '#7a3a5c', cord: '#e0508c', eyes: '#c23a7c', lips: '#e0607c', metal: '#a8748e' }),
    sunset: P({ base: '#2b1030', dark: '#130718', light: '#ffc08c', glow: '#ffb07a', accent: '#a83a1c', warn: '#ff3f3f', nitro: '#ffd23f' }, { moon: '#ff9a3c', hair: '#4a2440', cord: '#d9531e', eyes: '#d9701e', lips: '#d45a4a', metal: '#94665c' }),
    gold: P({ base: '#1c150a', dark: '#0c0905', line: '#fff3d6', light: '#f5c79a', text: '#fff6e0', glow: '#ffd98a', accent: '#7c5a12', warn: '#ff4a2a', nitro: '#ffb52e' }, { moon: '#e0b040', hair: '#2e261c', cord: '#c8952a', eyes: '#b9851c', lips: '#c46a52', metal: '#a08040' }),
    mono: P({ base: '#161616', dark: '#070707', line: '#ffffff', light: '#d8d8d8', text: '#ffffff', glow: '#e8e8e8', accent: '#4c4c4c', warn: '#ff2a2a', nitro: '#ffffff' }, { moon: '#bdbdbd', hair: '#303030', cord: '#8a8a8a', eyes: '#6a6a6a', lips: '#9a9a9a', metal: '#8a8a8a' }),
    // the crazy one: pink hair, green moon, yellow numbers
    candy: P({ base: '#25004a', dark: '#0e001c', line: '#fff200', light: '#c9a2ff', text: '#fff200', glow: '#39ff9c', accent: '#6a1fd0', warn: '#ff6a00', nitro: '#00e5ff' }, { moon: '#39ff14', hair: '#ff3fb4', cord: '#00d0ff', eyes: '#00b8ff', lips: '#ff2b9c', metal: '#c45fff' }),
  },
};
