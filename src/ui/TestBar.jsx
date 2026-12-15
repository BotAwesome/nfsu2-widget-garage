// Test drive: scene, play and pause, sliders to hold a state, turbo, unit and "show all parts".
import { SCENES } from '../lib/sim.js';
import { Icon } from './Icons.jsx';

export function TestBar({ sim, setSim, t }) {
  const set = (k, v) => setSim((s) => ({ ...s, [k]: v }));
  // Moving a slider holds that state: the drive stops.
  const hold = (k, v) => setSim((s) => ({ ...s, playing: false, [k]: v }));
  const slider = (k, label, min, max, step, fmt) => (
    <label className="sl">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={sim[k]} onChange={(e) => hold(k, +e.target.value)} />
      <b>{fmt(sim[k])}</b>
    </label>
  );
  return (
    <div className="testbar" role="group" aria-label={t('sim.title')}>
      <select value={sim.scene} onChange={(e) => set('scene', e.target.value)} aria-label={t('sim.scene')}>
        {SCENES.map((s) => <option key={s} value={s}>{t(`scene.${s}`)}</option>)}
      </select>
      <button className={`play ${sim.playing ? 'on' : ''}`} onClick={() => set('playing', !sim.playing)}>
        <Icon name={sim.playing ? 'pause' : 'play'} size={15} />{sim.playing ? t('sim.pause') : t('sim.play')}
      </button>
      {slider('rpm', t('sim.rpm'), 0, 8000, 50, (v) => v)}
      <label className="sl short">
        <span>{t('sim.gear')}</span>
        <select value={sim.gear} onChange={(e) => hold('gear', +e.target.value)}>
          {[-1, 0, 1, 2, 3, 4, 5, 6].map((g) => <option key={g} value={g}>{g < 0 ? 'R' : g === 0 ? 'N' : g}</option>)}
        </select>
      </label>
      {slider('speed', t('sim.speed'), 0, 320, 1, (v) => `${v}`)}
      {slider('nos', t('sim.nos'), 0, 100, 1, (v) => `${v}%`)}
      {slider('boost', t('sim.boost'), -1, 1, 0.05, (v) => v.toFixed(2))}
      {slider('delta', t('sim.delta'), -2, 2, 0.01, (v) => (v > 0 ? '+' : '') + v.toFixed(2))}
      <label className="check"><input type="checkbox" checked={sim.turbo} onChange={(e) => set('turbo', e.target.checked)} />{t('sim.turbo')}</label>
      <div className="seg small" role="group" aria-label={t('props.units')}>
        {['kmh', 'mph'].map((u) => <button key={u} className={sim.units === u ? 'on' : ''} onClick={() => set('units', u)}>{t(`units.${u}`)}</button>)}
      </div>
      <label className="check"><input type="checkbox" checked={sim.showAll} onChange={(e) => set('showAll', e.target.checked)} />{t('sim.showAll')}</label>
    </div>
  );
}
