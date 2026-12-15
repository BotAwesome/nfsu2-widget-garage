// Layers like an image editor: folders, drag to sort (onto a folder = into it, between = before or after,
// far left = out of the folder), eye (Alt+click: solo), lock, rename by double click, search, tacho badge.
import { useState } from 'react';
import { Icon } from './Icons.jsx';
import { move, find, all, parentOf } from '../lib/tree.js';

const R = () => globalThis.WidgetGarageRuntime;
const SHORT = { kitty: 'KT', retro: 'RS', initiald: 'ID', timemachine: 'TM', classic: 'CL', minimal: 'MN', blueprint: 'BP', phosphor: 'PH', sketch: 'SK', cluster: 'CU', smoke: 'SM', flames: 'FL', tribal: 'TR', wedge: 'WD', outline: 'OL', bronze: 'BZ', propeller: 'PP', arc: 'AC', carbon: 'CB', sparkle: 'SP', haze: 'HZ', ring: 'RG', starlight: 'ST', ember: 'EM', oem: 'OE', pro: 'PR', graphitecarbon: 'GC', cyancircuit: 'CC', redceramic: 'RC', orangealloy: 'OA', violetwing: 'VW', ivorybrass: 'IB', hazardsteel: 'HS', checkersport: 'CS', icefacet: 'IF', sakurasamurai: 'SS', cyberpulse: 'CP', mechastrike: 'MS', kitsunespirit: 'KS', thunderspirit: 'TS', lunastar: 'LS', ravenblade: 'RB', tougeracer: 'TG', oceandragon: 'OD', bluecarbon: 'BC', crtgreen: 'CG', prismglitch: 'PG' };

export const nameOf = (n, t) => n.name || (n.type === 'folder' ? t(n.key || 'folder.new') : t(`el.${R().PARTS[n.part]?.key}`));

export function Layers({ design, sel, setSel, change, t }) {
  const [q, setQ] = useState('');
  const [drop, setDrop] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [edit, setEdit] = useState(null);
  const query = q.trim().toLowerCase();
  const matches = (n) => !query || nameOf(n, t).toLowerCase().includes(query) || (n.children || []).some(matches);

  const update = (id, fn) => change((d) => { const out = structuredClone(d); const n = find(out.tree, id); if (n) fn(n, out); return out; });
  const toggleEye = (n, alt) => {
    if (!alt) { update(n.id, (m) => { m.visible = m.visible === false; }); return; }
    // Solo: only this layer (and its folders) stays visible; again shows everything.
    change((d) => {
      const out = structuredClone(d);
      const keep = new Set([n.id]);
      for (let p = parentOf(out.tree, n.id); p; p = parentOf(out.tree, p.id)) keep.add(p.id);
      const inside = new Set(all(find(out.tree, n.id).children || []).map((x) => x.id));
      const others = all(out.tree).filter((x) => !keep.has(x.id) && !inside.has(x.id));
      const soloNow = others.every((x) => x.visible === false);
      for (const x of others) x.visible = soloNow;
      find(out.tree, n.id).visible = true;
      return out;
    });
  };

  const onDrop = (e, target) => {
    e.preventDefault();
    const id = dragId;
    setDrop(null); setDragId(null);
    if (!id || !drop) return;
    change((d) => { const out = structuredClone(d); return move(out.tree, id, target.id, drop.where) ? out : d; });
  };
  const whereOf = (e, n, depth) => {
    const b = e.currentTarget.getBoundingClientRect();
    const y = (e.clientY - b.top) / b.height;
    if (depth > 0 && e.clientX - b.left < 14) return 'out';
    if (n.type === 'folder' && y > 0.25 && y < 0.75) return 'into';
    return y < 0.5 ? 'before' : 'after';
  };

  const rows = [];
  const walk = (list, depth) => {
    for (const n of list) {
      if (!matches(n)) continue;
      const isSel = sel.includes(n.id);
      const p = n.type === 'el' && R().PARTS[n.part];
      const cls = ['layer', n.type, isSel ? 'sel' : '', n.visible === false ? 'hid' : '', drop?.id === n.id ? `drop-${drop.where}` : ''].join(' ');
      rows.push(
        <div key={n.id} className={cls} style={{ '--d': depth }} draggable={edit !== n.id}
          onDragStart={(e) => { setDragId(n.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', n.id); }}
          onDragOver={(e) => { if (!dragId || dragId === n.id) return; e.preventDefault(); setDrop({ id: n.id, where: whereOf(e, n, depth) }); }}
          onDragLeave={() => setDrop((x) => (x?.id === n.id ? null : x))}
          onDrop={(e) => onDrop(e, n)}
          onDragEnd={() => { setDrop(null); setDragId(null); }}
          onClick={(e) => setSel(e.shiftKey || e.ctrlKey ? (isSel ? sel.filter((x) => x !== n.id) : [...sel, n.id]) : [n.id])}>
          {n.type === 'folder'
            ? <button className="tw" aria-label={nameOf(n, t)} onClick={(e) => { e.stopPropagation(); update(n.id, (m) => { m.open = !m.open; }); }}><Icon name={n.open ? 'chevD' : 'chevR'} size={12} /></button>
            : <span className="tw" />}
          <button className={`eye ${n.visible === false ? 'off' : ''}`} title={t('layers.eye')} aria-label={t('layers.eye')} aria-pressed={n.visible !== false}
            onClick={(e) => { e.stopPropagation(); toggleEye(n, e.altKey); }}><Icon name={n.visible === false ? 'eyeOff' : 'eye'} size={15} /></button>
          {n.type === 'folder' && <Icon name="folder" size={15} className="ic" />}
          {edit === n.id
            ? <input className="rename" autoFocus defaultValue={nameOf(n, t)} onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setEdit(null); e.stopPropagation(); }}
                onBlur={(e) => { const v = e.currentTarget.value.trim().slice(0, 60); setEdit(null); update(n.id, (m) => { m.name = v && v !== nameOf({ ...m, name: '' }, t) ? v : undefined; }); }} />
            : <span className="nm" onDoubleClick={(e) => { e.stopPropagation(); setEdit(n.id); }}>{nameOf(n, t)}</span>}
          {p && <span className="badge" title={R().SETS[p.set]?.name}>{SHORT[p.set] || p.set.slice(0, 2).toUpperCase()}</span>}
          <button className={`lock ${n.locked ? 'on' : ''}`} title={t('layers.lock')} aria-label={t('layers.lock')} aria-pressed={!!n.locked}
            onClick={(e) => { e.stopPropagation(); update(n.id, (m) => { m.locked = !m.locked; }); }}><Icon name={n.locked ? 'lock' : 'unlock'} size={14} /></button>
        </div>,
      );
      if (n.type === 'folder' && (n.open || query)) walk(n.children, depth + 1);
    }
  };
  walk(design.tree, 0);

  const newFolder = () => change((d) => {
    const out = structuredClone(d);
    const f = R().folder('folder.new', []);
    const ids = sel.filter((id) => find(out.tree, id));
    // Selected layers go into the new folder, which takes the place of the first one.
    if (ids.length) {
      const first = find(out.tree, ids[0]);
      const list = parentOf(out.tree, first.id)?.children ?? out.tree;
      list.splice(list.indexOf(first), 0, f);
      for (const id of ids) { const n = find(out.tree, id); if (n && n !== f) { const l = parentOf(out.tree, id)?.children ?? out.tree; l.splice(l.indexOf(n), 1); f.children.push(n); } }
    } else out.tree.unshift(f);
    return out;
  });

  return (
    <div className="layers">
      <h4>
        <Icon name="layers" size={14} /><span>{t('layers.title')}</span><span className="sp" />
        <button className="icon" title={t('layers.newFolder')} aria-label={t('layers.newFolder')} onClick={newFolder}><Icon name="folder" size={15} /></button>
        <button className="icon" title={t('layers.delete')} aria-label={t('layers.delete')} disabled={!sel.length} onClick={() => deleteLayers(change, sel, setSel)}><Icon name="trash" size={15} /></button>
      </h4>
      <input type="search" className="lsearch" placeholder={t('layers.search')} aria-label={t('layers.search')} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="list" onDragOver={(e) => { if (dragId) e.preventDefault(); }}
        onDrop={(e) => { if (e.target === e.currentTarget && dragId) { change((d) => { const out = structuredClone(d); move(out.tree, dragId, null, 'end'); return out; }); setDragId(null); setDrop(null); } }}>
        {rows}
        <p className="hint">{t('layers.hint')}</p>
      </div>
    </div>
  );
}

/** Deletes the selected layers (folders with everything in them). */
export function deleteLayers(change, sel, setSel) {
  change((d) => {
    const out = structuredClone(d);
    for (const id of sel) { const n = find(out.tree, id); if (!n || n.locked) continue; const l = parentOf(out.tree, id)?.children ?? out.tree; l.splice(l.indexOf(n), 1); }
    return out;
  });
  setSel([]);
}
