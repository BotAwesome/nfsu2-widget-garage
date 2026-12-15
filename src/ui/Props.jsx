// Properties: of the design when nothing is selected, of one part, or of several parts at once.
import { Icon } from './Icons.jsx';
import { find } from '../lib/tree.js';
import { expand } from './Canvas.jsx';
import { nameOf } from './Layers.jsx';
import { applyPalette, presetOf, adaptToPalette, bbox, usedSets } from '../lib/ops.js';
import { ThemeSymbol, Credit } from './Shared.jsx';

const R = () => globalThis.WidgetGarageRuntime;
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);

function Row({ label, children, htmlFor }) {
  return <div className="row"><label htmlFor={htmlFor}>{label}</label><div className="ctl">{children}</div></div>;
}

/** The palette's colours and the tacho's ready-made schemes. */
export function PaletteEditor({ design, change, t, roles = R().ROLES }) {
  const set = R().SETS[design.base];
  const preset = presetOf(design);
  return (
    <>
      {set?.palettes && (
        <div className="presets" role="group" aria-label={t('props.scheme')}>
          {Object.keys(set.palettes).map((id) => {
            const p = applyPalette(design, id).palette;
            return (
              <button key={id} className={`preset ${preset === id ? 'on' : ''}`} onClick={() => change(applyPalette(design, id))} title={t(`pal.${id}`)}>
                <span className="dots">{['base', 'text', 'accent', 'nitro'].map((r) => <i key={r} style={{ background: p[r] }} />)}</span>
                <span>{t(`pal.${id}`)}</span>
              </button>
            );
          })}
        </div>
      )}
      <div className="roles">
        {roles.map((r) => (
          <label key={r} className="role" title={t(`role.${r}`)}>
            <input type="color" value={design.palette[r]} onChange={(e) => change((d) => ({ ...d, palette: { ...d.palette, [r]: e.target.value } }), { key: `pal-${r}` })} />
            <span>{t(`role.${r}`)}</span>
          </label>
        ))}
      </div>
    </>
  );
}

export function ThemePicker({ design, onTheme, t }) {
  const set = R().SETS[design.base];
  if (!set || Object.keys(set.themes).length < 2) return null;
  return (
    <div className="themes" role="group" aria-label={t('props.theme')}>
      {Object.keys(set.themes).map((th) => (
        <button key={th} className={`theme labeled ${design.theme === th ? 'on' : ''}`} onClick={() => onTheme(th)} aria-pressed={design.theme === th}>
          <ThemeSymbol setId={design.base} theme={th} size={30} /><span>{t(`theme.${th}`)}</span>
        </button>
      ))}
    </div>
  );
}

function DesignProps({ design, change, onTheme, t }) {
  const s = design.settings;
  const setS = (k, v) => change((d) => ({ ...d, settings: { ...d.settings, [k]: v } }), { key: `set-${k}` });
  return (
    <div className="props">
      <h4><span>{t('props.design')}</span></h4>
      <Row label={t('props.name')} htmlFor="p-name">
        <input id="p-name" type="text" maxLength={60} value={design.name} placeholder={R().SETS[design.base]?.name || ''}
          onChange={(e) => change((d) => ({ ...d, name: e.target.value }), { key: 'name' })} />
      </Row>
      {R().SETS[design.base] && <Row label={t('props.base')}><span className="val">{R().SETS[design.base].name}</span></Row>}
      {usedSets(design).map((id) => <Credit key={id} set={R().SETS[id]} t={t} />)}
      <ThemePicker design={design} onTheme={onTheme} t={t} />
      <h5>{t('props.palette')}</h5>
      <PaletteEditor design={design} change={change} t={t} />
      <h5>{t('props.behaviour')}</h5>
      <Row label={t('props.units')} htmlFor="p-units">
        <select id="p-units" value={s.units} onChange={(e) => setS('units', e.target.value)}>
          {['auto', 'kmh', 'mph'].map((u) => <option key={u} value={u}>{t(`units.${u}`)}</option>)}
        </select>
      </Row>
      <Row label={t('props.shift')} htmlFor="p-shift">
        <input id="p-shift" type="range" min="80" max="100" value={s.shiftPct} onChange={(e) => setS('shiftPct', +e.target.value)} />
        <span className="val">{s.shiftPct} %</span>
      </Row>
      <Row label={t('props.hotkey')} htmlFor="p-key">
        <span className="val">Alt +</span>
        <input id="p-key" className="key" type="text" maxLength={1} value={s.hotkey}
          onChange={(e) => { const k = e.target.value.toUpperCase(); if (/^[A-Z]$/.test(k)) setS('hotkey', k); }} />
      </Row>
      <label className="check"><input type="checkbox" checked={s.nosPct} onChange={(e) => setS('nosPct', e.target.checked)} />{t('simple.nosPct')}</label>
      <p className="hint">{t('props.noneHint')}</p>
    </div>
  );
}

function ColorRow({ n, k, design, change, t }) {
  const [role, dflt] = R().PARTS[n.part].colors[k];
  const own = n.colors[k];
  const value = R().colorOf(n, k, design.palette);
  const set = (c) => change((d) => {
    const out = structuredClone(d);
    const m = find(out.tree, n.id);
    m.colors[k] = c;
    return out;
  }, { key: `col-${n.id}-${k}` });
  return (
    <div className="color">
      <input type="color" value={value} onChange={(e) => set(e.target.value.toLowerCase())} aria-label={t(`color.${k}`)} />
      <span className="cname">{t(`color.${k}`)}</span>
      {role && (own
        ? <button className="link" onClick={() => set(null)} title={t('props.bind')}>{t('props.own')}</button>
        : <span className="bound" title={t('props.bound')}>{t(`role.${role}`)}</span>)}
      {!role && own && own !== dflt && <button className="link" onClick={() => set(null)}>{t('props.reset')}</button>}
    </div>
  );
}

function ElementProps({ n, design, change, onSwap, onDuplicate, onDelete, t }) {
  const p = R().PARTS[n.part];
  const set = (fn, key) => change((d) => { const out = structuredClone(d); fn(find(out.tree, n.id)); return out; }, { key });
  const rect = R().rectOf(n);
  return (
    <div className="props">
      <h4><span>{nameOf(n, t)}</span><span className="sp" /><span className="tag">{R().SETS[p.set]?.name}</span></h4>
      <Row label={t('props.kind')}><span className="val">{t(`kind.${p.kind}`)}</span>
        {R().KINDS.includes(p.kind) && <button className="small" onClick={() => onSwap(p.kind)}><Icon name="swap" size={14} />{t('props.swap')}</button>}
      </Row>
      <Row label={t('props.position')}>
        <span className="xy">X <input type="number" value={Math.round(n.x)} disabled={n.locked} onChange={(e) => set((m) => { m.x = num(e.target.value, m.x); }, `x-${n.id}`)} /></span>
        <span className="xy">Y <input type="number" value={Math.round(n.y)} disabled={n.locked} onChange={(e) => set((m) => { m.y = num(e.target.value, m.y); }, `y-${n.id}`)} /></span>
      </Row>
      <Row label={t('props.size')}>
        <input type="range" min="20" max="400" value={n.s} disabled={n.locked} onChange={(e) => set((m) => { m.s = +e.target.value; }, `s-${n.id}`)} />
        <input type="number" className="pct" min="20" max="400" value={Math.round(n.s)} disabled={n.locked} onChange={(e) => set((m) => { m.s = Math.min(400, Math.max(20, num(e.target.value, 100))); }, `s-${n.id}`)} />
      </Row>
      <Row label={t('props.anchor')}>
        <div className="seg small" role="group" aria-label={t('props.anchor')}>
          {R().ANCHORS.map((a) => <button key={a} className={n.anchor === a ? 'on' : ''} title={t(`anchor.${a}`)} onClick={() => set((m) => { m.anchor = a; })}>{t(`anchor.${a}`)}</button>)}
        </div>
      </Row>
      <Row label={t('props.opacity')}>
        <input type="range" min="0" max="100" value={n.o} onChange={(e) => set((m) => { m.o = +e.target.value; }, `o-${n.id}`)} />
        <span className="val">{n.o} %</span>
      </Row>
      <Row label={t('props.show')}>
        <select value={n.show} onChange={(e) => set((m) => { m.show = e.target.value; })}>
          {R().SHOW.map((s) => <option key={s} value={s}>{t(`show.${s}`)}</option>)}
        </select>
      </Row>
      <h5><span>{t('props.colors')}</span><span className="sp" />
        {Object.values(n.colors).some(Boolean) && <button className="link" onClick={() => change(adaptToPalette(design, [n.id]))}>{t('props.adapt')}</button>}</h5>
      {Object.keys(p.colors).map((k) => <ColorRow key={k} n={n} k={k} design={design} change={change} t={t} />)}
      <p className="hint">{t('props.sizeInfo', { w: Math.round(rect.w), h: Math.round(rect.h) })}</p>
      <div className="acts">
        <button onClick={onDuplicate}><Icon name="copy" size={15} />{t('props.duplicate')}</button>
        <button className="danger" onClick={onDelete} disabled={n.locked}><Icon name="trash" size={15} />{t('props.delete')}</button>
      </div>
    </div>
  );
}

function MultiProps({ list, ids, design, change, onDuplicate, onDelete, t }) {
  const free = list.filter((n) => !n.locked);
  const each = (fn, key) => change((d) => {
    const out = structuredClone(d);
    for (const n of free) fn(find(out.tree, n.id));
    return out;
  }, { key });
  const b = bbox(design, (n) => free.some((x) => x.id === n.id));
  const align = (how) => change((d) => {
    const out = structuredClone(d);
    for (const n of free) {
      const m = find(out.tree, n.id), r = R().rectOf(m);
      if (how === 'l') m.x += b.x - r.x;
      if (how === 'c') m.x += b.x + b.w / 2 - (r.x + r.w / 2);
      if (how === 'r') m.x += b.x + b.w - (r.x + r.w);
      if (how === 't') m.y += b.y - r.y;
      if (how === 'm') m.y += b.y + b.h / 2 - (r.y + r.h / 2);
      if (how === 'b') m.y += b.y + b.h - (r.y + r.h);
    }
    return out;
  });
  const folder = ids.length === 1 && find(design.tree, ids[0]);
  return (
    <div className="props">
      <h4><span>{folder && folder.type === 'folder' ? nameOf(folder, t) : t('props.selected', { n: list.length })}</span></h4>
      {b && <Row label={t('props.align')}>
        <div className="seg small">
          {['l', 'c', 'r', 't', 'm', 'b'].map((a) => <button key={a} title={t(`align.${a}`)} onClick={() => align(a)}>{t(`align.${a}`)}</button>)}
        </div>
      </Row>}
      <Row label={t('props.opacity')}>
        <input type="range" min="0" max="100" value={free[0]?.o ?? 100} onChange={(e) => each((m) => { m.o = +e.target.value; }, 'o-multi')} />
      </Row>
      <Row label={t('props.show')}>
        <select value={free.every((n) => n.show === free[0]?.show) ? free[0]?.show : ''} onChange={(e) => each((m) => { m.show = e.target.value; })}>
          <option value="" disabled>–</option>
          {R().SHOW.map((s) => <option key={s} value={s}>{t(`show.${s}`)}</option>)}
        </select>
      </Row>
      <div className="acts">
        <button onClick={() => change(adaptToPalette(design, free.map((n) => n.id)))}><Icon name="palette" size={15} />{t('props.adapt')}</button>
        <button onClick={onDuplicate}><Icon name="copy" size={15} />{t('props.duplicate')}</button>
        <button className="danger" onClick={onDelete}><Icon name="trash" size={15} />{t('props.delete')}</button>
      </div>
    </div>
  );
}

export function Props(props) {
  const { design, sel } = props;
  const list = expand(design, sel);
  if (!sel.length || !sel.some((id) => find(design.tree, id))) return <DesignProps {...props} />;
  const only = sel.length === 1 && find(design.tree, sel[0]);
  if (only?.type === 'el') return <ElementProps n={only} {...props} />;
  return <MultiProps list={list} ids={sel} {...props} />;
}
