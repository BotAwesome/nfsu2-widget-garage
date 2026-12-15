// The parts library across all tachos: sorted by tacho or by kind, search, live previews, packs.
// Click adds a part in the middle of the picture, dragging drops it onto the picture.
// In swap mode it lists the tachos that have parts of one kind; a click swaps them (same as the simple mode).
import { useMemo, useState } from 'react';
import { HudView } from './HudView.jsx';
import { Icon } from './Icons.jsx';
import { DEMO } from '../lib/sim.js';
import { layoutOrder, kindSource, setsWithKind } from '../lib/ops.js';
import { labelsOf } from './actions.js';

const R = () => globalThis.WidgetGarageRuntime;
const KIND_ORDER = ['speed', 'gear', 'rpm', 'shift', 'nitrous', 'boost', 'delta', 'lamps', 'deco', 'costume'];
const setsInOrder = () => Object.values(R().SETS).sort((a, b) => (a.order || 9) - (b.order || 9));

/** A small design holding the given parts of one tacho where they belong, for a preview. */
const previewOf = (partIds) => {
  const setId = R().PARTS[partIds[0]].set;
  return { ...R().newDesign(setId), tree: partIds.map((id) => R().element(id)) };
};

function PartCard({ ids, title, sub, t, onAdd }) {
  const design = useMemo(() => previewOf(ids), [ids.join()]);
  return (
    <button className="part" draggable title={t('lib.hint')}
      onDragStart={(e) => { e.dataTransfer.setData('application/x-wg-part', JSON.stringify(ids)); e.dataTransfer.effectAllowed = 'copy'; }}
      onClick={() => onAdd(ids)}>
      <HudView design={design} sim={DEMO} fps={10} bg="checker" pad={0.12} labels={labelsOf(t)} />
      <span className="pname">{title}</span>
      {sub && <span className="psub">{sub}</span>}
    </button>
  );
}

export function Library({ mode, design, t, onAdd, onSwap, onClose, adapt, setAdapt }) {
  const [tab, setTab] = useState('tacho');
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const nameOfPart = (p) => t(`el.${p.key}`);
  const hit = (p) => !query || [nameOfPart(p), t(`kind.${p.kind}`), R().SETS[p.set].name].some((s) => s.toLowerCase().includes(query));

  if (mode.type === 'swap') {
    const kind = mode.kind;
    const cur = kindSource(design, kind);
    return (
      <div className="library" role="dialog" aria-label={t('lib.swapTitle', { kind: t(`kind.${kind}`) })}>
        <header><h3>{t('lib.swapTitle', { kind: t(`kind.${kind}`) })}</h3><span className="sp" />
          <button className="icon" aria-label={t('exp.close')} onClick={onClose}><Icon name="close" /></button></header>
        <div className="parts">
          {setsWithKind(kind).map((s) => {
            const ids = layoutOrder(s).map((k) => `${s}/${k}`).filter((id) => R().PARTS[id].kind === kind);
            return (
              <div key={s} className={`swapcard ${cur === s ? 'on' : ''}`}>
                <PartCard ids={ids} title={R().SETS[s].name} sub={cur === s ? t('lib.current') : ''} t={t} onAdd={() => onSwap(kind, s)} />
              </div>
            );
          })}
          <button className="part off" onClick={() => onSwap(kind, '')}><span className="offic"><Icon name="eyeOff" size={28} /></span><span className="pname">{t('lib.off')}</span></button>
        </div>
      </div>
    );
  }

  const groups = [];
  if (tab === 'tacho') {
    for (const s of setsInOrder()) {
      const order = layoutOrder(s.id);
      const parts = order.map((k) => R().PARTS[`${s.id}/${k}`]).filter(hit);
      if (!parts.length) continue;
      const cards = [];
      // Packs: parts of one kind that belong together (a dial with its needle).
      for (const kind of KIND_ORDER) {
        const ofKind = parts.filter((p) => p.kind === kind);
        if (ofKind.length > 1 && kind !== 'costume' && kind !== 'deco') cards.push({ ids: ofKind.map((p) => p.id), title: t(`kind.${kind}`), sub: t('lib.pack', { n: ofKind.length }) });
      }
      for (const p of parts) cards.push({ ids: [p.id], title: nameOfPart(p), sub: t(`kind.${p.kind}`) });
      groups.push({ key: s.id, title: s.name, cards });
    }
  } else {
    for (const kind of KIND_ORDER) {
      const cards = setsInOrder().flatMap((s) => layoutOrder(s.id).map((k) => R().PARTS[`${s.id}/${k}`]))
        .filter((p) => p.kind === kind && hit(p)).map((p) => ({ ids: [p.id], title: nameOfPart(p), sub: R().SETS[p.set].name }));
      if (cards.length) groups.push({ key: kind, title: t(`kind.${kind}`), cards });
    }
  }

  return (
    <div className="library" role="dialog" aria-label={t('lib.title')}>
      <header>
        <h3>{t('lib.title')}</h3>
        <div className="seg small" role="tablist">
          <button role="tab" aria-selected={tab === 'tacho'} className={tab === 'tacho' ? 'on' : ''} onClick={() => setTab('tacho')}>{t('lib.byTacho')}</button>
          <button role="tab" aria-selected={tab === 'kind'} className={tab === 'kind' ? 'on' : ''} onClick={() => setTab('kind')}>{t('lib.byKind')}</button>
        </div>
        <input type="search" placeholder={t('lib.search')} aria-label={t('lib.search')} value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="check"><input type="checkbox" checked={adapt} onChange={(e) => setAdapt(e.target.checked)} />{t('lib.adapt')}</label>
        <span className="sp" />
        <button className="icon" aria-label={t('exp.close')} onClick={onClose}><Icon name="close" /></button>
      </header>
      <p className="hint">{t('lib.hint')}</p>
      <div className="groups">
        {groups.map((g) => (
          <section key={g.key}>
            <h4>{g.title}</h4>
            <div className="parts">{g.cards.map((c) => <PartCard key={c.ids.join()} {...c} t={t} onAdd={onAdd} />)}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
