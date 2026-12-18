// Start page ("Night Drive"): a big live stage with the chosen tacho over the game picture, a category bar that
// belongs to it, and the catalog below. Scrolling down shrinks the stage smoothly to half its height; it stays on top.
// Download the widget directly, or open it in the editor to change it. Projects and favorites live in the store.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { HudView } from './HudView.jsx';
import Logo from './Logo.jsx';
import { DEMO } from '../lib/sim.js';
import { Credit } from './Shared.jsx';
import { designName } from '../lib/widget.js';
import { themePalette, swapKind } from '../lib/ops.js';
import { pickFile } from '../lib/files.js';
import { downloadWidget, labelsOf } from './actions.js';
import './start.css';

const R = () => globalThis.WidgetGarageRuntime;
const BASE = import.meta.env.BASE_URL;

// The game's own gauge packs (Kitty is pack 03); the first ones shown; categories.
const GAME = ['kitty', 'smoke', 'flames', 'tribal', 'wedge', 'outline', 'bronze', 'propeller', 'arc', 'carbon', 'sparkle', 'haze', 'ring', 'starlight', 'ember', 'oem', 'pro'];
const FIRST = ['prismglitch', 'kitty', 'raccoon', 'fox', 'bluecarbon', 'retro', 'orangealloy', 'cluster', 'cyancircuit', 'sakurasamurai', 'classic', 'timemachine', 'initiald', 'ember', 'kitsunespirit', 'ivorybrass', 'crtgreen'];
const groupOf = (s) => GAME.includes(s.id) ? 'game'
  : s.order >= 70 && s.order < 80 ? 'cars'
  : s.order >= 80 && s.order < 90 ? 'hud'
  : (s.order >= 49 && s.order <= 57) || s.id === 'prismglitch' ? 'anime'
  : s.order >= 40 && s.id !== 'crtgreen' ? 'tuning' : 'own';
const GROUPS = ['all', 'game', 'cars', 'hud', 'tuning', 'anime', 'own'];

function setsInOrder() {
  const rank = (s) => (FIRST.includes(s.id) ? FIRST.indexOf(s.id) : 100 + (s.order ?? 99));
  return Object.values(R().SETS).sort((a, b) => rank(a) - rank(b));
}
/** A new design of a tacho, for now without the best-lap delta: release 1 is tachos only. */
const fresh = (id, theme) => swapKind(R().newDesign(id, theme), 'delta', '');
const themesOf = (s) => Object.keys(s.themes || {});
/** The colour that stands for a theme: its accent (Blue Carbon: its glow). */
function toneOf(setId, theme) {
  const p = themePalette(setId, theme);
  return (setId === 'bluecarbon' && p.glow) || p.accent || p.line || '#adb6c5';
}

const PATHS = {
  folder: 'M3 19V5h7l2 3h9v11H3Z M3 11h18', heart: 'M12 21S2 15 2 8.5C2 3 8 1.7 12 6.5 16 1.7 22 3 22 8.5 22 15 12 21 12 21Z',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9.1 9a3 3 0 1 1 4.5 2.6C12.2 12.3 12 12.9 12 14m0 3h.01',
  right: 'M5 12h14m-6-6 6 6-6 6', prev: 'm15 6-6 6 6 6', next: 'm9 6 6 6-6 6', pause: 'M8 5h2v14H8zM15 5h2v14h-2z', play: 'M7 4v16l12-8Z',
  expand: 'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5', shrink: 'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5', grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12', plus: 'M4 12h16M12 4v16', check: 'm5 12 5 5L20 6', close: 'M5 5l14 14M19 5 5 19',
  menu: 'M5 11h.5v1H5zM12 11h.5v1H12zM19 11h.5v1H19z', download: 'M12 3v12m-5-5 5 5 5-5M4 20h16',
};
const I = ({ n }) => <svg aria-hidden="true" className="i" viewBox="0 0 24 24"><path d={PATHS[n]} /></svg>;

/** A card preview: drawn only once it comes near the screen, then animated smoothly while it is on screen. */
function Thumb({ design }) {
  const el = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(el.current);
    return () => io.disconnect();
  }, []);
  return <span className="thumb" aria-hidden="true" ref={el}>{near && <HudView design={design} sim={DEMO} bg="none" pad={0.08} fps={30} />}</span>;
}

/** Shrinks the stage with the scroll: --p runs 0 (full) to 1 (half height); the category bar hangs under it. */
function useShrinkingStage(page, stage, bar, spacer, head, on) {
  useLayoutEffect(() => {
    if (!on) return undefined;
    const st = stage.current, root = page.current.style;
    let h0 = 0, frame = 0;
    const update = () => {
      frame = 0;
      const top = Math.max(0, head.current.getBoundingClientRect().bottom);
      const p = Math.min(1, Math.max(0, scrollY - (spacer.current.offsetTop - top)) / (h0 / 2));
      root.setProperty('--top', `${top}px`);
      root.setProperty('--p', p.toFixed(4));
      root.setProperty('--sh', `${(h0 - (p * h0) / 2).toFixed(1)}px`);
      st.classList.toggle('slim', p > 0.5);
    };
    const measure = () => {
      st.classList.add('measuring');
      h0 = st.offsetHeight;
      st.classList.remove('measuring');
      root.setProperty('--h0', `${h0}px`);
      root.setProperty('--cb', `${bar.current.offsetHeight}px`);
      update();
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', measure);
    measure();
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', measure); cancelAnimationFrame(frame); };
  }, [on]);
}

function SetCard({ set, chosen, fav, t, onPick, onFav }) {
  const design = useMemo(() => fresh(set.id, themesOf(set)[0]), [set.id]);
  return (
    <article className={`card ${chosen ? 'chosen' : ''}`} style={{ '--tone': toneOf(set.id, themesOf(set)[0]) }}>
      <button className="pick" aria-pressed={chosen} onClick={() => onPick(set)}>
        <span className="picture">
          <Thumb design={design} />
          {chosen && <span className="check"><I n="check" /></span>}
        </span>
        <span className="meta">
          <span><strong>{set.name}</strong><small>{t(`filter.${groupOf(set)}`)}</small></span>
          <span className="dots">{themesOf(set).map((th) => <i key={th} className="dot" style={{ '--color': toneOf(set.id, th) }} />)}</span>
        </span>
      </button>
      <button className="save" aria-pressed={fav} title={t(fav ? 'start.unfav' : 'start.fav')} aria-label={t(fav ? 'start.unfav' : 'start.fav')} onClick={() => onFav(set.id)}><I n="heart" /></button>
    </article>
  );
}

function ProjectCard({ e, t, api, onMenu }) {
  const d = e.design;
  return (
    <article className="card" style={{ '--tone': toneOf(d.base, d.theme) }}>
      <button className="pick" onClick={() => api.open(e.id)}>
        <span className="picture">
          {d.tree.length ? <Thumb design={d} /> : <span className="thumb" aria-hidden="true" />}
        </span>
        <span className="meta">
          <span><strong>{designName(d)}</strong><small>{t('card.open')}</small></span>
          <span className="dots"><I n="right" /></span>
        </span>
      </button>
      <button className="menu" title={t('card.menu')} aria-label={t('card.menu')} onClick={() => onMenu(e)}><I n="menu" /></button>
    </article>
  );
}

export function Start({ store, api, t, langSelect, missing }) {
  const sets = useMemo(setsInOrder, []);
  const [section, setSection] = useState('catalog');
  const [group, setGroup] = useState('all');
  const [q, setQ] = useState('');
  const [mode, setMode] = useState('grid');
  const [active, setActive] = useState(sets[0]);
  const [theme, setTheme] = useState(themesOf(sets[0])[0]);
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [big, setBig] = useState(false);
  const [error, setError] = useState(missing ? t('msg.notFound') : '');
  const [dropping, setDropping] = useState(false);
  const [menu, setMenu] = useState(null);
  const [help, setHelp] = useState(false);
  const favs = store.favorites || [];
  const page = useRef(null), head = useRef(null), stage = useRef(null), bar = useRef(null), spacer = useRef(null), dialog = useRef(null);
  const projects = section === 'projects';
  useShrinkingStage(page, stage, bar, spacer, head, !projects);

  const query = q.trim().toLowerCase();
  const listing = projects
    ? [...store.designs].sort((a, b) => b.updated - a.updated).filter((e) => designName(e.design).toLowerCase().includes(query))
    : sets.filter((s) => (section !== 'favorites' || favs.includes(s.id)) && (group === 'all' || groupOf(s) === group)
      && [s.name, s.id, t(`filter.${groupOf(s)}`)].join(' ').toLowerCase().includes(query));
  const ring = !projects && listing.includes(active) ? listing : sets;
  const pick = (s, th) => { setActive(s); setTheme(th || themesOf(s)[0]); };
  const step = (n) => pick(ring[(ring.indexOf(active) + n + ring.length) % ring.length]);
  const design = useMemo(() => fresh(active.id, theme), [active.id, theme]);
  const labels = useMemo(() => labelsOf(t), [t]);
  const fav = (id) => api.setFavorites(favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id]);
  const create = (d) => api.open(api.create(d));
  const openFile = async (file) => { if (file && !(await api.importFile(file))) setError(t('msg.bad')); };
  const desc = t(`set.desc.${active.id}`);
  const favLabel = t(favs.includes(active.id) ? 'start.unfav' : 'start.fav');

  useEffect(() => {
    const on = (e) => {
      if (dialog.current?.open || e.target.matches('input,select,textarea') || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'Escape' && big) setBig(false);
      if (!projects && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) step(e.key === 'ArrowRight' ? 1 : -1);
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  });
  useEffect(() => {
    const d = dialog.current;
    if (menu || help) { if (!d.open) d.showModal(); } else if (d.open) d.close();
  }, [menu, help]);
  useEffect(() => { document.body.style.overflow = big ? 'hidden' : 'auto'; return () => { document.body.style.overflow = ''; }; }, [big]);

  const change = (next) => { setSection(next); setGroup('all'); setQ(''); scrollTo({ top: 0 }); };
  const choose = (g) => {
    setGroup(g);
    const shown = sets.filter((s) => g === 'all' || groupOf(s) === g);
    if (!shown.includes(active)) pick(shown[0]);
  };
  // A click on the slim stage itself (not on a button) goes back up to the full one.
  const stageClick = (e) => {
    if (!stage.current.classList.contains('slim') || e.target.closest('button,a,input,select,label')) return;
    scrollTo({ top: 0, behavior: paused ? 'auto' : 'smooth' });
  };
  const closeDialog = () => { setMenu(null); setHelp(false); };
  const act = (fn) => () => { closeDialog(); fn(); };

  return (
    <div className="nd" ref={page} style={{ '--scene': `url(${BASE}bg.webp)` }}
      onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setDropping(true); } }}
      onDragLeave={(e) => { if (e.currentTarget === e.target) setDropping(false); }}
      onDrop={(e) => { e.preventDefault(); setDropping(false); openFile(e.dataTransfer.files[0]); }}>
      <header className="inner" ref={head}>
        <button className="brand" onClick={() => { change('catalog'); pick(sets[0]); }}><Logo label="Widget Garage" className="logo" /></button>
        <nav className="nav">
          {[['catalog', 'nav.catalog'], ['projects', 'start.projects', store.designs.length], ['favorites', 'nav.favorites', favs.length || '']].map(([id, key, n]) => (
            <button key={id} aria-pressed={section === id} onClick={() => change(id)}>{t(key)}{n !== undefined && n !== '' && <span className="num">{n}</span>}</button>
          ))}
        </nav>
        <div className="tools">
          <button className="help" title={t('start.howto')} aria-label={t('start.howto')} onClick={() => setHelp(true)}><I n="help" /></button>
          <button className="btn" onClick={async () => openFile(await pickFile('.json,application/json'))}><I n="folder" /><span>{t('nav.open')}</span></button>
          {langSelect}
        </div>
      </header>

      {!projects && <>
        <div className="stage-spacer" ref={spacer} />
        <section className={`stage ${big ? 'big' : ''}`} ref={stage} onClick={stageClick}>
          <div className="copy">
            <div className="label"><i className="slashes" /><span>{t(`filter.${groupOf(active)}`)}  /  {t('start.live')}</span></div>
            <h1>{active.name}</h1>
            <p className="desc">{desc.startsWith('set.desc.') ? '' : desc}</p>
            <div className="theme">
              {themesOf(active).map((th) => (
                <button key={th} aria-pressed={theme === th} onClick={() => setTheme(th)}><i className="dot" style={{ '--color': toneOf(active.id, th) }} />{t(`theme.${th}`)}</button>
              ))}
            </div>
            <div className="actions">
              <button className="btn primary" onClick={() => downloadWidget(design, t)}><I n="download" />{t('start.download')}</button>
              <button className="ghost" onClick={() => create(fresh(active.id, theme))}>{t('start.customize')}<I n="right" /></button>
              <button className="btn save" aria-pressed={favs.includes(active.id)} title={favLabel} aria-label={favLabel} onClick={() => fav(active.id)}><I n="heart" /></button>
            </div>
            <Credit set={active} t={t} />
          </div>
          <div className="display" aria-hidden="true">
            <HudView key={active.id} design={design} sim={DEMO} bg="none" pad={0.045} fps={paused ? 0.001 : 30} labels={labels} />
          </div>
          <div className="paging">
            <button className="glass" title={t('start.prev')} aria-label={t('start.prev')} disabled={ring.length < 2} onClick={() => step(-1)}><I n="prev" /></button>
            <div className="ticker">{String(ring.indexOf(active) + 1).padStart(2, '0')}<em /><span>{String(ring.length).padStart(2, '0')}</span></div>
            <button className="glass" title={t('start.next')} aria-label={t('start.next')} disabled={ring.length < 2} onClick={() => step(1)}><I n="next" /></button>
          </div>
          <div className="view">
            <span className={`live ${paused ? 'off' : ''}`}>{t(paused ? 'start.paused' : 'start.live').toUpperCase()}</span>
            <button className="glass" title={t(paused ? 'start.play' : 'start.pause')} aria-label={t(paused ? 'start.play' : 'start.pause')} onClick={() => setPaused(!paused)}><I n={paused ? 'play' : 'pause'} /></button>
            <button className="glass" title={t(big ? 'start.small' : 'start.big')} aria-label={t(big ? 'start.small' : 'start.big')} onClick={() => setBig(!big)}><I n={big ? 'shrink' : 'expand'} /></button>
          </div>
        </section>
        <div className="catbar" ref={bar}>
          <div className="filters">
            <div className="groups">
              {GROUPS.filter((g) => g === 'all' || sets.some((s) => groupOf(s) === g)).map((g) => <button key={g} className="filter" aria-pressed={group === g} onClick={() => choose(g)}>{t(`filter.${g}`)}</button>)}
            </div>
            <button className="blank" onClick={() => create(R().newDesign(''))}><I n="plus" />{t('start.blank')}</button>
          </div>
        </div>
      </>}

      <main className="inner" style={projects ? { paddingTop: 32 } : undefined}>
        {error && <p className="error" role="alert">{error} <button className="btn" onClick={() => setError('')}>{t('exp.close')}</button></p>}
        <div className="toolbar">
          <div className="catalogtitle"><h2>{t(projects ? 'start.projects' : section === 'favorites' ? 'nav.favorites' : 'nav.catalog')}</h2><span className="num">{listing.length}</span></div>
          <div className="right">
            <label className="search"><I n="search" />
              <input type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)}
                placeholder={t(projects ? 'start.search' : 'start.searchSets')} aria-label={t(projects ? 'start.search' : 'start.searchSets')} /></label>
            <div className="modes">
              {[['grid', 'start.gridView'], ['list', 'start.listView']].map(([m, key]) => (
                <button key={m} aria-pressed={mode === m} title={t(key)} aria-label={t(key)} onClick={() => setMode(m)}><I n={m} /></button>
              ))}
            </div>
          </div>
        </div>
        <div className={`grid ${mode === 'list' ? 'list' : ''}`} aria-live="polite">
          {projects
            ? listing.map((e) => <ProjectCard key={e.id} e={e} t={t} api={api} onMenu={setMenu} />)
            : listing.map((s) => <SetCard key={s.id} set={s} chosen={s.id === active.id} fav={favs.includes(s.id)} t={t} onPick={pick} onFav={fav} />)}
          {!listing.length && (
            <div className="nothing">{t(section === 'favorites' && !favs.length ? 'start.noFav' : projects && !q ? 'start.none' : 'start.noMatch')}<br />
              {(q || group !== 'all') && <button className="btn" onClick={() => { setQ(''); setGroup('all'); }}>{t('start.all')}</button>}</div>
          )}
        </div>
        <section className="howto">
          <h2>{t('start.howto')}</h2>
          <ol>{[1, 2, 3].map((n) => <li key={n}><b>{n}</b>{t(`howto.${n}`)}</li>)}</ol>
        </section>
        <footer className="foot"><button onClick={() => setHelp(true)}><I n="help" />{t('start.howto')}</button><span>{t('start.drop')}</span></footer>
      </main>

      <dialog ref={dialog} onClose={closeDialog}>
        <div className="modalhead"><h2>{menu ? designName(menu.design) : t('start.howto')}</h2>
          <button className="small" aria-label={t('exp.close')} onClick={closeDialog}><I n="close" /></button></div>
        {help && <ol>{[1, 2, 3].map((n) => <li key={n}>{t(`howto.${n}`)}</li>)}</ol>}
        {menu && <>
          <button className="item" onClick={act(() => api.open(menu.id))}>{t('card.open')}</button>
          <button className="item" onClick={act(() => {
            const name = prompt(t('card.rename'), designName(menu.design));
            if (name !== null) api.update(menu.id, { ...menu.design, name: name.slice(0, 60) });
          })}>{t('card.rename')}</button>
          <button className="item" onClick={act(() => api.create({ ...structuredClone(menu.design), name: t('card.copy', { name: designName(menu.design) }).slice(0, 60) }))}>{t('card.duplicate')}</button>
          <button className="item" onClick={act(() => downloadWidget(menu.design, t))}>{t('card.widget')}</button>
          <button className="item" onClick={act(() => { if (confirm(t('confirm.delete'))) api.remove(menu.id); })}>{t('card.delete')}</button>
        </>}
      </dialog>
      {dropping && <div className="dropzone"><span>{t('start.drop')}</span></div>}
    </div>
  );
}
