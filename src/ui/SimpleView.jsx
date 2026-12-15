// Simple editor: the tacho over the game picture (zoomed onto the widget, or the whole screen), and beside it
// character, colour (presets or own colours) and size. Then download.
import { useState } from 'react';
import { HudView } from './HudView.jsx';
import { Icon } from './Icons.jsx';
import { ThemeSymbol } from './Shared.jsx';
import { applyPalette, presetOf, scaleSet, setSize } from '../lib/ops.js';
import { downloadWidget, labelsOf } from './actions.js';
import './simple.css';

const R = () => globalThis.WidgetGarageRuntime;
const SIZES = [60, 80, 100, 120, 150];
const ROLES = ['base', 'line', 'text', 'accent', 'warn', 'nitro'];

export function SimpleView({ design, change, onTheme, sim, t }) {
  const set = R().SETS[design.base];
  const themes = Object.keys(set?.themes || {});
  const palettes = Object.keys(set?.palettes || {});
  const preset = presetOf(design);
  const size = setSize(design);
  const [whole, setWhole] = useState(false);
  const resize = (pct) => change((d) => scaleSet(d, pct / setSize(d)), { key: 'set-size' });
  return (
    <div className="sv">
      <section className="sv-stage">
        <HudView key={whole ? 'screen' : 'set'} design={design} fit={whole ? 'screen' : 'set'} pad={whole ? 0 : 0.12} bg="game" sim={sim} labels={labelsOf(t)} />
        <div className="sv-view" role="group" aria-label={t('view.title')}>
          <button aria-pressed={!whole} onClick={() => setWhole(false)}>{t('view.set')}</button>
          <button aria-pressed={whole} onClick={() => setWhole(true)}>{t('view.screen')}</button>
        </div>
      </section>
      <aside className="sv-panel">
        <h2>{set?.name || design.name}</h2>
        {themes.length > 1 && (
          <section>
            <h3>{t('simple.theme')}</h3>
            <div className="sv-chars">
              {themes.map((th) => (
                <button key={th} aria-pressed={design.theme === th} onClick={() => onTheme(th)}>
                  <ThemeSymbol setId={design.base} theme={th} size={34} /><span>{t(`theme.${th}`)}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        {palettes.length > 1 && (
          <section>
            <h3>{t('simple.colors')}</h3>
            <div className="sv-colors">
              {palettes.map((id) => {
                const p = applyPalette(design, id).palette;
                return (
                  <button key={id} aria-pressed={preset === id} onClick={() => change(applyPalette(design, id))} title={t(`pal.${id}`)}>
                    <span className="sv-chip" style={{ '--a': p.base, '--b': p.accent, '--c': p.nitro, '--d': p.text }} />
                    <span>{t(`pal.${id}`)}</span>
                  </button>
                );
              })}
            </div>
            <details className="sv-own">
              <summary>{t('simple.own')}</summary>
              <div className="sv-roles">
                {ROLES.map((r) => (
                  <label key={r}>
                    <input type="color" value={design.palette[r]} onChange={(e) => change((d) => ({ ...d, palette: { ...d.palette, [r]: e.target.value } }), { key: `pal-${r}` })} />
                    <span>{t(`role.${r}`)}</span>
                  </label>
                ))}
              </div>
            </details>
          </section>
        )}
        <section>
          <h3>{t('simple.size')} <b>{size} %</b></h3>
          <input className="sv-range" type="range" min="40" max="200" value={size} aria-label={t('simple.size')} onChange={(e) => resize(+e.target.value)} />
          <div className="sv-sizes">
            {SIZES.map((s) => <button key={s} aria-pressed={Math.abs(size - s) < 2} onClick={() => resize(s)}>{s} %</button>)}
          </div>
        </section>
        <div className="sv-go">
          <button className="sv-download" onClick={() => downloadWidget(design, t)}><Icon name="download" size={20} />{t('start.download')}</button>
          <ol className="sv-howto">{[1, 2, 3].map((n) => <li key={n}>{t(`howto.${n}`)}</li>)}</ol>
        </div>
      </aside>
    </div>
  );
}
