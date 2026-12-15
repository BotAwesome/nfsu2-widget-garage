// The editor: header, tool bar, work area, properties and layers (advanced) or the simple panel, test drive bar,
// parts library, context menu and the "Into the game" dialog. Saves by itself; undo and redo keep 100 steps.
import Logo from './Logo.jsx';
import { SimpleView } from './SimpleView.jsx';
import { RELEASE } from '../lib/release.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './Icons.jsx';
import { Canvas, expand } from './Canvas.jsx';
import { Layers, deleteLayers } from './Layers.jsx';
import { Props } from './Props.jsx';
import { Simple } from './Simple.jsx';
import { Library } from './Library.jsx';
import { TestBar } from './TestBar.jsx';
import { ExportDialog } from './ExportDialog.jsx';
import { defaultSim } from '../lib/sim.js';
import { find } from '../lib/tree.js';
import * as ops from '../lib/ops.js';
import { designName } from '../lib/widget.js';
import { pickFile } from '../lib/files.js';
import { downloadDesign, downloadWidget } from './actions.js';

const R = () => globalThis.WidgetGarageRuntime;
const CLIP = 'widget-garage-clip';

export function Editor({ entry, store, api, t, langSelect }) {
  const mode = RELEASE ? 'simple' : store.mode;
  const [design, setDesign] = useState(entry.design);
  const cur = useRef(entry.design);
  const past = useRef([]), future = useRef([]), lastKey = useRef({ key: null, t: 0 });
  const [, bump] = useState(0);
  const [sel, setSelRaw] = useState([]);
  const [view, setView] = useState(mode === 'simple' ? 'set' : 'screen');
  const [solo, setSolo] = useState(null);
  const [aspect, setAspect] = useState('16:9');
  const [bg, setBg] = useState('game');
  const [grid, setGrid] = useState(false);
  const [snap, setSnap] = useState(true);
  const [zones, setZones] = useState(false);
  const [tool, setTool] = useState('select');
  const [sim, setSim] = useState(defaultSim);
  const [lib, setLib] = useState(null);
  const [adapt, setAdapt] = useState(false);
  const [exp, setExp] = useState(false);
  const [menu, setMenu] = useState(null);
  const [saved, setSaved] = useState(true);
  const [zoomCmd, setZoomCmd] = useState(null);
  const [error, setError] = useState('');

  const selValid = sel.filter((id) => find(design.tree, id));
  const setSel = useCallback((ids) => setSelRaw(ids), []);

  // ---------- Changes, undo, redo ----------
  const change = useCallback((next, opts = {}) => {
    const prev = cur.current;
    const d = typeof next === 'function' ? next(prev) : next;
    if (!d || d === prev) return;
    const now = Date.now();
    // Slider drags and typing make one step, not one per change.
    const same = opts.key && lastKey.current.key === opts.key && now - lastKey.current.t < 1500;
    if (opts.commit !== false && !same) {
      past.current.push(prev);
      if (past.current.length > 100) past.current.shift();
      future.current = [];
    }
    lastKey.current = { key: opts.key || null, t: now };
    cur.current = d;
    setDesign(d);
  }, []);
  const begin = useCallback(() => {
    past.current.push(cur.current);
    if (past.current.length > 100) past.current.shift();
    future.current = [];
    lastKey.current = { key: null, t: 0 };
    bump((x) => x + 1);
  }, []);
  const undo = useCallback(() => {
    if (!past.current.length) return;
    future.current.push(cur.current);
    cur.current = past.current.pop();
    lastKey.current = { key: null, t: 0 };
    setDesign(cur.current);
  }, []);
  const redo = useCallback(() => {
    if (!future.current.length) return;
    past.current.push(cur.current);
    cur.current = future.current.pop();
    setDesign(cur.current);
  }, []);

  // ---------- Saving: only when the user saves (button or Ctrl+S); a warning before leaving unsaved ----------
  const savedDesign = useRef(entry.design);
  const dirty = design !== savedDesign.current;
  const save = useCallback(() => { api.update(entry.id, cur.current); savedDesign.current = cur.current; setSaved((x) => !x); }, [entry.id]);
  const dirtyRef = useRef(false);
  dirtyRef.current = dirty;
  useEffect(() => {
    const onUnload = (e) => { if (dirtyRef.current) { e.preventDefault(); e.returnValue = ''; } };
    api.setGuard(() => !dirtyRef.current || confirm(t('msg.leaveUnsaved')));
    addEventListener('beforeunload', onUnload);
    return () => { removeEventListener('beforeunload', onUnload); api.setGuard(null); };
  }, []);
  const goHome = api.home;

  const onTheme = (th) => {
    if (th === design.theme) return;
    if (ops.costumeChanged(design) && !confirm(t('msg.themeConfirm'))) return;
    change(ops.applyTheme(design, th));
  };

  // ---------- Actions on the selection ----------
  const duplicate = () => { const r = ops.duplicate(cur.current, selValid); change(r.design); setSel(r.ids); };
  const remove = () => deleteLayers(change, selValid, setSel);
  const copy = () => {
    const ids = expand(cur.current, selValid).map((n) => n.id);
    if (ids.length) localStorage.setItem(CLIP, JSON.stringify(ops.copyOut(cur.current, ids)));
  };
  const paste = () => {
    try {
      const items = JSON.parse(localStorage.getItem(CLIP) || '[]');
      const r = ops.paste(cur.current, Array.isArray(items) ? items : []);
      if (r.ids.length) { change(r.design); setSel(r.ids); }
    } catch { /* nothing to paste */ }
  };
  const nudge = (dx, dy) => change((d) => {
    const out = structuredClone(d);
    for (const n of expand(out, selValid)) if (!n.locked) { n.x += dx; n.y += dy; }
    return out;
  }, { key: 'nudge' });
  const addParts = (ids, at) => {
    const r = ops.addParts(cur.current, ids, at || { x: R().REF_W / 2, y: R().REF_H / 2 }, adapt);
    change(r.design);
    setSel(r.ids);
  };
  const swap = (kind, setId) => { change(ops.swapKind(cur.current, kind, setId)); setLib(null); setMenu(null); };
  const showPart = (id) => { api.setMode('advanced'); setSolo(null); setView('screen'); setSel([id]); };

  // ---------- Keys ----------
  useEffect(() => {
    const onKey = (e) => {
      const inField = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
      const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (e.key === 'Escape') { if (menu) setMenu(null); else if (lib) setLib(null); else if (solo) setSolo(null); else if (!inField) setSel([]); return; }
      if (inField || exp) return;
      if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return; }
      if (mode === 'simple') return;
      if (mod && k === 'd') { e.preventDefault(); duplicate(); }
      else if (mod && k === 'c') copy();
      else if (mod && k === 's') { e.preventDefault(); save(); }
      else if (mod && k === 'v') { e.preventDefault(); paste(); }
      else if (mod && k === 'a') { e.preventDefault(); setSel(ops.elements(cur.current).map((n) => n.id)); }
      else if (mod && k === '0') { e.preventDefault(); setZoomCmd({ cmd: 'fit', n: Date.now() }); }
      else if (mod && k === '1') { e.preventDefault(); setZoomCmd({ cmd: '100', n: Date.now() }); }
      else if (mod && k === '2') { e.preventDefault(); setZoomCmd({ cmd: 'sel', n: Date.now() }); }
      else if (mod && (k === '+' || k === '=')) { e.preventDefault(); setZoomCmd({ cmd: 'in', n: Date.now() }); }
      else if (mod && k === '-') { e.preventDefault(); setZoomCmd({ cmd: 'out', n: Date.now() }); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(); }
      else if (e.key.startsWith('Arrow') && selValid.length) {
        e.preventDefault();
        const s = e.shiftKey ? 10 : 1;
        nudge(e.key === 'ArrowLeft' ? -s : e.key === 'ArrowRight' ? s : 0, e.key === 'ArrowUp' ? -s : e.key === 'ArrowDown' ? s : 0);
      } else if (!mod && k === 'v') setTool('select');
      else if (!mod && k === 'h') setTool('pan');
      else if (!mod && k === 'g') setGrid((x) => !x);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const simple = mode === 'simple';
  const canUndo = past.current.length > 0, canRedo = future.current.length > 0;

  return (
    <div className={`page editor ${simple ? 'is-simple' : 'is-advanced'}`} onClick={() => menu && setMenu(null)}>
      <header className="top">
        <button className="logo plain" onClick={goHome} title={t('nav.back')}><h1><Logo label="Widget Garage" className="logomark" /></h1></button>
        <button className="ghost" onClick={goHome}><Icon name="back" size={14} />{t('nav.back')}</button>
        <input className="dname" type="text" maxLength={60} value={design.name} placeholder={designName(design)} aria-label={t('props.name')}
          onChange={(e) => change((d) => ({ ...d, name: e.target.value }), { key: 'name' })} />
        <button className={`saved ${dirty ? 'dirty' : 'ok'}`} onClick={save} disabled={!dirty} title={`${t('ed.save')} (Ctrl+S)`} aria-live="polite">
          <Icon name="check" size={14} />{dirty ? t('ed.save') : t('ed.saved')}</button>
        <button className="icon" onClick={undo} disabled={!canUndo} title={t('tool.undo')} aria-label={t('tool.undo')}><Icon name="undo" /></button>
        <button className="icon" onClick={redo} disabled={!canRedo} title={t('tool.redo')} aria-label={t('tool.redo')}><Icon name="redo" /></button>
        <span className="sp" />
        {!RELEASE && <div className="seg" role="group" aria-label={t('mode.title')}>
          <button className={simple ? 'on' : ''} onClick={() => { api.setMode('simple'); setView('set'); setSolo(null); }}>{t('mode.simple')}</button>
          <button className={!simple ? 'on' : ''} onClick={() => { api.setMode('advanced'); setView('screen'); }}>{t('mode.advanced')}</button>
        </div>}
        <button className="primary" onClick={() => setExp(true)}><Icon name="game" />{t('ed.toGame')}</button>
        {langSelect}
      </header>

      {simple ? <SimpleView design={design} change={change} onTheme={onTheme} sim={sim} t={t} /> : <div className="body">
        <nav className="tools" aria-label={t('tool.title')}>
          {!simple && <>
            <button className={tool === 'select' ? 'on' : ''} onClick={() => setTool('select')} title={t('tool.select')} aria-label={t('tool.select')}><Icon name="move" /></button>
            <button className={tool === 'pan' ? 'on' : ''} onClick={() => setTool('pan')} title={t('tool.pan')} aria-label={t('tool.pan')}><Icon name="hand" /></button>
            <button className={lib?.type === 'add' ? 'on' : ''} onClick={() => setLib(lib?.type === 'add' ? null : { type: 'add' })} title={t('tool.library')} aria-label={t('tool.library')}><Icon name="plus" /></button>
            <hr />
            <button className={grid ? 'on' : ''} onClick={() => setGrid(!grid)} title={t('tool.grid')} aria-label={t('tool.grid')}><Icon name="grid" /></button>
            <button className={snap ? 'on' : ''} onClick={() => setSnap(!snap)} title={t('tool.snap')} aria-label={t('tool.snap')}><Icon name="magnet" /></button>
            <button className={zones ? 'on' : ''} onClick={() => setZones(!zones)} title={t('tool.zones')} aria-label={t('tool.zones')}><Icon name="zones" /></button>
          </>}
          <button className={bg === 'game' ? 'on' : ''} onClick={() => setBg(bg === 'game' ? 'checker' : 'game')} title={t('tool.bg')} aria-label={t('tool.bg')}><Icon name={bg === 'game' ? 'image' : 'checker'} /></button>
          {!simple && <>
            <hr />
            <button onClick={() => change(ops.mirror(cur.current))} title={t('tool.mirror')} aria-label={t('tool.mirror')}><Icon name="mirror" /></button>
            <button onClick={() => setZoomCmd({ cmd: 'sel', n: Date.now() })} disabled={!selValid.length} title={t('zoom.sel')} aria-label={t('zoom.sel')}><Icon name="zoomIn" /></button>
          </>}
        </nav>

        <div className="center">
          <Canvas design={design} sel={selValid} setSel={setSel} change={change} begin={begin} view={view} setView={setView} solo={solo} setSolo={setSolo}
            aspect={aspect} setAspect={setAspect} bg={bg} grid={grid && !simple} gridSize={20} snap={snap} zones={zones && !simple} tool={tool} sim={sim}
            readOnly={simple} zoomCmd={zoomCmd} t={t} onContext={setMenu} onDropPart={(ids, at) => addParts(ids, at)} />
          {lib && <Library mode={lib} design={design} t={t} onAdd={(ids) => addParts(ids)} onSwap={swap} onClose={() => setLib(null)} adapt={adapt} setAdapt={setAdapt} />}
          <TestBar sim={sim} setSim={setSim} t={t} />
        </div>

        <aside className="side">
          <div className="sidescroll">
            {simple
              ? <Simple design={design} change={change} onTheme={onTheme} sim={sim} t={t} onExport={() => setExp(true)} onAdvanced={RELEASE ? null : () => { api.setMode('advanced'); setView('screen'); }} />
              : <Props design={design} sel={selValid} change={change} onTheme={onTheme} t={t}
                  onSwap={(kind) => setLib({ type: 'swap', kind })} onDuplicate={duplicate} onDelete={remove} />}
          </div>
          {!simple && <Layers design={design} sel={selValid} setSel={setSel} change={change} t={t} />}
          <div className="foot">
            {error && <p className="error" role="alert">{error}</p>}
            <div className="two">
              <button onClick={async () => { const f = await pickFile('.json,application/json'); if (f && !(await api.importFile(f))) setError(t('msg.bad')); }}><Icon name="open" size={15} />{t('foot.open')}</button>
              <button onClick={() => downloadDesign(design)}><Icon name="download" size={15} />{t('foot.export')}</button>
            </div>
            <button className="primary" onClick={() => downloadWidget(design, t)}><Icon name="download" />{t('foot.widget')}</button>
            <span className="hint">{t('howto.short')}</span>
          </div>
        </aside>
      </div>}

      {menu && (() => {
        const n = find(design.tree, menu.id);
        if (!n) return null;
        const p = R().PARTS[n.part];
        return (
          <div className="ctxmenu" role="menu" style={{ left: menu.x, top: menu.y }} onClick={(e) => e.stopPropagation()}>
            {R().KINDS.includes(p.kind) && <button role="menuitem" onClick={() => { setLib({ type: 'swap', kind: p.kind }); setMenu(null); }}><Icon name="swap" size={15} />{t('props.swap')}</button>}
            <button role="menuitem" onClick={() => { duplicate(); setMenu(null); }}><Icon name="copy" size={15} />{t('props.duplicate')}</button>
            <button role="menuitem" onClick={() => { change(ops.adaptToPalette(design, expand(design, selValid).map((x) => x.id))); setMenu(null); }}><Icon name="palette" size={15} />{t('props.adapt')}</button>
            <button role="menuitem" onClick={() => { setSolo(n.id); setMenu(null); }}><Icon name="fit" size={15} />{t('view.part')}</button>
            <button role="menuitem" onClick={() => { change((d) => { const o = structuredClone(d); for (const x of expand(o, selValid)) x.locked = true; return o; }); setMenu(null); }}><Icon name="lock" size={15} />{t('layers.lock')}</button>
            <button role="menuitem" className="danger" onClick={() => { remove(); setMenu(null); }}><Icon name="trash" size={15} />{t('props.delete')}</button>
          </div>
        );
      })()}

      {exp && <ExportDialog design={design} change={change} t={t} onClose={() => setExp(false)} onShow={RELEASE ? undefined : showPart} />}
    </div>
  );
}

