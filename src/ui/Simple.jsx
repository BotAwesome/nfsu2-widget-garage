// Simple mode: theme, colours, corner and size of the whole set, swapping gauges between tachos, extras.
import { useCallback } from 'react';
import { Icon } from './Icons.jsx';
import { HudView } from './HudView.jsx';
import { PaletteEditor, ThemePicker } from './Props.jsx';
import { CORNERS, cornerOf, moveSetToCorner, scaleSet, setSize, kindSource, setsWithKind, swapKind, elements, kindOf } from '../lib/ops.js';
import { labelsOf } from './actions.js';

const R = () => globalThis.WidgetGarageRuntime;
const SWAP_KINDS = ['speed', 'gear', 'rpm', 'shift', 'nitrous', 'boost', 'delta', 'lamps'];

function KindThumb({ design, kind, sim, t }) {
  const filter = useCallback((n) => kindOf(n) === kind, [kind]);
  if (!elements(design).some(filter)) return <span className="kthumb empty" />;
  return <HudView className="kthumb" design={design} filter={filter} sim={sim} fps={8} bg="checker" pad={0.08} labels={labelsOf(t)} />;
}

export function Simple({ design, change, onTheme, sim, t, onExport, onAdvanced }) {
  const corner = cornerOf(design);
  const size = setSize(design);
  const defaultSetFor = (kind) => (setsWithKind(kind).includes(design.base) ? design.base : setsWithKind(kind)[0]);
  return (
    <div className="simple">
      {R().SETS[design.base] && Object.keys(R().SETS[design.base].themes).length > 1 && (
        <section><h5>{t('simple.theme')}</h5><ThemePicker design={design} onTheme={onTheme} t={t} /></section>
      )}
      <section>
        <h5>{t('simple.colors')}</h5>
        <PaletteEditor design={design} change={change} t={t} roles={['base', 'line', 'text', 'accent', 'warn', 'nitro']} />
      </section>
      <section>
        <h5>{t('simple.place')}</h5>
        <div className="corners" role="group" aria-label={t('simple.place')}>
          {CORNERS.map((c) => (
            <button key={c} className={`corner c-${c} ${corner === c ? 'on' : ''}`} title={t(`corner.${c}`)} aria-label={t(`corner.${c}`)} aria-pressed={corner === c}
              onClick={() => change(moveSetToCorner(design, c))}><i /></button>
          ))}
        </div>
        <label className="sl wide">
          <span>{t('simple.size')}</span>
          <input type="range" min="40" max="250" value={size} onChange={(e) => change((d) => scaleSet(d, +e.target.value / setSize(d)), { key: 'set-size' })} />
          <b>{size} %</b>
        </label>
      </section>
      <section>
        <h5>{t('simple.swap')}</h5>
        <div className="swaps">
          {SWAP_KINDS.filter((k) => setsWithKind(k).length).map((kind) => {
            const src = kindSource(design, kind);
            return (
              <div className="swaprow" key={kind}>
                <KindThumb design={design} kind={kind} sim={sim} t={t} />
                <span className="kname">{t(`kind.${kind}`)}</span>
                <select value={src} aria-label={t(`kind.${kind}`)} onChange={(e) => change(swapKind(design, kind, e.target.value))}>
                  {src === 'mixed' && <option value="mixed" disabled>{t('simple.mixed')}</option>}
                  {setsWithKind(kind).map((s) => <option key={s} value={s}>{R().SETS[s].name}</option>)}
                  <option value="">{t('lib.off')}</option>
                </select>
              </div>
            );
          })}
        </div>
      </section>
      <section>
        <h5>{t('simple.extras')}</h5>
        <label className="check"><input type="checkbox" checked={!!kindSource(design, 'delta')}
          onChange={(e) => change(swapKind(design, 'delta', e.target.checked ? defaultSetFor('delta') : ''))} />{t('simple.delta')}</label>
        <label className="check"><input type="checkbox" checked={!!kindSource(design, 'boost')}
          onChange={(e) => change(swapKind(design, 'boost', e.target.checked ? defaultSetFor('boost') : ''))} />{t('simple.boost')}</label>
        <label className="check"><input type="checkbox" checked={design.settings.nosPct}
          onChange={(e) => change((d) => ({ ...d, settings: { ...d.settings, nosPct: e.target.checked } }))} />{t('simple.nosPct')}</label>
      </section>
      <section className="go">
        <button className="primary big" onClick={onExport}><Icon name="game" />{t('ed.toGame')}</button>
        {onAdvanced && <button onClick={onAdvanced}>{t('simple.more')}<Icon name="chevR" size={14} /></button>}
      </section>
    </div>
  );
}
