// "Into the game": name, hotkey, file size, checks before the download, the download and the steps in the game.
import { useEffect, useMemo, useRef } from 'react';
import { Icon } from './Icons.jsx';
import { exportChecks } from '../lib/ops.js';
import { find } from '../lib/tree.js';
import { nameOf } from './Layers.jsx';
import { widgetText, downloadWidget } from './actions.js';

const R = () => globalThis.WidgetGarageRuntime;

export function ExportDialog({ design, change, t, onClose, onShow }) {
  const dlg = useRef(null);
  useEffect(() => { dlg.current.showModal(); }, []);
  const checks = useMemo(() => exportChecks(design), [design]);
  const kb = useMemo(() => (new Blob([widgetText(design, t)]).size / 1024).toFixed(0), [design, t]);
  const s = design.settings;
  return (
    <dialog ref={dlg} className="export" onClose={onClose} onCancel={onClose} aria-labelledby="exp-title">
      <header><h3 id="exp-title">{t('exp.title')}</h3><span className="sp" />
        <button className="icon" aria-label={t('exp.close')} onClick={() => dlg.current.close()}><Icon name="close" /></button></header>
      <div className="exbody">
        <div className="row"><label htmlFor="e-name">{t('props.name')}</label>
          <input id="e-name" type="text" maxLength={60} value={design.name} placeholder={R().SETS[design.base]?.name || 'Tacho'}
            onChange={(e) => change((d) => ({ ...d, name: e.target.value }), { key: 'name' })} /></div>
        <div className="row"><label htmlFor="e-key">{t('props.hotkey')}</label>
          <div className="ctl"><span className="val">Alt +</span><input id="e-key" className="key" type="text" maxLength={1} value={s.hotkey}
            onChange={(e) => { const k = e.target.value.toUpperCase(); if (/^[A-Z]$/.test(k)) change((d) => ({ ...d, settings: { ...d.settings, hotkey: k } })); }} /></div></div>
        <label className="row" style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}><input type="checkbox" checked={!!s.showHidden}
          onChange={(e) => change((d) => ({ ...d, settings: { ...d.settings, showHidden: e.target.checked } }))} /><span>{t('exp.showHidden')}</span></label>
        <div className="row"><label>{t('exp.size')}</label><span className="val">{kb} KB</span></div>

        <h5>{t('exp.checks')}</h5>
        {checks.length === 0
          ? <p className="ok"><Icon name="check" size={16} />{t('exp.ok')}</p>
          : <ul className="checks">{checks.map((c, i) => {
              const n = find(design.tree, c.id);
              return <li key={i}><Icon name="warn" size={15} /><span>{t(`check.${c.type}`, { part: n ? nameOf(n, t) : '' })}</span>
                {onShow && <button className="link" onClick={() => { dlg.current.close(); onShow(c.id); }}>{t('exp.show')}</button>}</li>;
            })}</ul>}
        {checks.length > 0 && <p className="hint">{t('exp.checksHint')}</p>}

        <button className="primary big" onClick={() => downloadWidget(design, t)}><Icon name="download" />{t('foot.widget')}</button>

        <h5>{t('exp.steps')}</h5>
        <ol className="steps small">
          <li><span className="stepic"><Icon name="download" size={24} /></span><p>{t('howto.1')}</p></li>
          <li><span className="stepic"><Icon name="game" size={24} /></span><p>{t('howto.2')}</p></li>
          <li><span className="stepic"><Icon name="eyeOff" size={24} /></span><p>{t('howto.3')}</p></li>
        </ol>
      </div>
    </dialog>
  );
}
