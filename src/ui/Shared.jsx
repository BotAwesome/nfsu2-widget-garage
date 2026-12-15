// Small pieces shared by the start page and the editor.
import { KittyIcon, Swatch } from './Icons.jsx';
import { themePalette } from '../lib/ops.js';

/** Credit line for a set drawn after someone's artwork, with a link to the source. */
export function Credit({ set, t }) {
  const c = set?.credit;
  if (!c) return null;
  return (
    <p className="credit">{t(c.role === 'illustration' ? 'credit.illustration' : 'credit.artwork')}: <b>{c.name}</b> · {' '}
      <a href={c.url} target="_blank" rel="noopener noreferrer">{c.work}</a></p>
  );
}

/** The symbol of a theme: Kitty shows the costume, the others three colours of the theme's palette. */
export function ThemeSymbol({ setId, theme, size }) {
  if (setId === 'kitty') return <KittyIcon theme={theme} size={size} />;
  const p = themePalette(setId, theme);
  return <Swatch colors={[p.base, p.text, p.accent]} size={size} />;
}
