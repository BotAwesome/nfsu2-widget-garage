// The work area: the game picture with the design on it, zoom and pan, three views (screen, set, one part),
// selection (click, Shift+click, drawing a frame), moving with snapping, sizing at the corner handle.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { onFrame } from '../lib/ticker.js';
import { carAt, INFO } from '../lib/sim.js';
import { find, all } from '../lib/tree.js';
import { elements, MINIMAP } from '../lib/ops.js';
import { Icon } from './Icons.jsx';
import { labelsOf } from './actions.js';

const R = () => globalThis.WidgetGarageRuntime;
const BASE = import.meta.env.BASE_URL;
export const ASPECTS = { '16:9': 16 / 9, '21:9': 64 / 27, '32:9': 32 / 9, '4:3': 4 / 3 };
const SNAP_PX = 6;

/** Elements a selection stands for: a folder stands for everything in it. */
export function expand(design, ids) {
  const out = new Set();
  for (const id of ids) {
    const n = find(design.tree, id);
    if (!n) continue;
    if (n.type === 'el') out.add(n);
    else for (const c of all(n.children)) if (c.type === 'el') out.add(c);
  }
  return [...out];
}
/** Whether an element and all its folders are visible. */
function shown(design, n) {
  const path = [];
  const walk = (list, trail) => list.some((x) => (x.id === n.id ? (path.push(...trail, x), true) : x.children && walk(x.children, [...trail, x])));
  walk(design.tree, []);
  return path.every((x) => x.visible !== false);
}

export function Canvas(props) {
  const { design, sel, setSel, change, begin, view, setView, solo, setSolo, aspect, setAspect, bg, grid, gridSize, snap, zones, tool, sim, readOnly,
    onContext, onDropPart, t } = props;
  const work = useRef(null), pic = useRef(null), root = useRef(null), hud = useRef(null);
  const [size, setSize] = useState([0, 0]);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState([0, 0]);
  const [marquee, setMarquee] = useState(null);
  const [guides, setGuides] = useState([]);
  const simRef = useRef(sim);
  simRef.current = sim;
  const space = useRef(false);
  const worldW = Math.round(R().REF_H * ASPECTS[aspect]);
  const rect = (n) => R().rectOf(n, worldW);

  // Made before the layout effect below places it.
  useLayoutEffect(() => {
    hud.current = R().createHud(root.current, design, { preview: sim.showAll });
    hud.current.setInfo(INFO);
    return () => hud.current.destroy();
  }, []);
  useEffect(() => { hud.current.sync(design); }, [design]);
  useEffect(() => { hud.current.setLabels(labelsOf(t)); }, [t]);
  useEffect(() => { hud.current.setOpts({ preview: sim.showAll, filter: solo ? (n) => n.id === solo : null }); }, [sim.showAll, solo]);
  useEffect(() => onFrame((t0) => hud.current.update(carAt(simRef.current, t0))), []);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize([e.contentRect.width, e.contentRect.height]));
    ro.observe(work.current);
    return () => ro.disconnect();
  }, []);
  // A new view starts fitted.
  useEffect(() => { setZoom(1); setPan([0, 0]); }, [view, solo, aspect]);

  // ---------- Where the picture is ----------
  const els = elements(design);
  const screen = { x: 0, y: 0, w: worldW, h: R().REF_H };
  let box = screen;
  const soloEl = solo && els.find((n) => n.id === solo);
  if (soloEl) box = rect(soloEl);
  else if (view === 'set' && els.length) {
    const rs = els.map(rect);
    const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
    box = { x: x0, y: y0, w: Math.max(...rs.map((r) => r.x + r.w)) - x0, h: Math.max(...rs.map((r) => r.y + r.h)) - y0 };
  }
  const [W, H] = size;
  const padK = box === screen ? 1.04 : 1.3;
  const fitU = W && H ? Math.min((W - 24) / (box.w * padK), (H - 60) / (box.h * padK)) : 0.3;
  const u = fitU * zoom;
  const ox = W / 2 - (box.x + box.w / 2) * u + pan[0];
  const oy = (H + 36) / 2 - (box.y + box.h / 2) * u + pan[1];
  const metrics = useRef({});
  metrics.current = { u, ox, oy, fitU, zoom, pan };

  useLayoutEffect(() => {
    Object.assign(pic.current.style, { left: `${ox}px`, top: `${oy}px`, width: `${worldW * u}px`, height: `${R().REF_H * u}px` });
    hud.current.place(u, [0, 0], worldW * u);
  });

  const toWorld = (e) => {
    const b = work.current.getBoundingClientRect();
    const m = metrics.current;
    return { x: (e.clientX - b.left - m.ox) / m.u, y: (e.clientY - b.top - m.oy) / m.u, sx: e.clientX - b.left, sy: e.clientY - b.top };
  };

  // ---------- Zoom ----------
  const zoomAt = (z, sx = W / 2, sy = (H + 36) / 2) => {
    const m = metrics.current;
    const nz = Math.min(12 / m.fitU, Math.max(0.1, z));
    const wx = (sx - m.ox) / m.u, wy = (sy - m.oy) / m.u, nu = m.fitU * nz;
    setZoom(nz);
    setPan([sx - wx * nu - (W / 2 - (box.x + box.w / 2) * nu), sy - wy * nu - ((H + 36) / 2 - (box.y + box.h / 2) * nu)]);
  };
  useEffect(() => {
    const el = work.current;
    const onWheel = (e) => {
      e.preventDefault();
      const m = metrics.current;
      if (e.ctrlKey || e.metaKey) {
        const b = el.getBoundingClientRect();
        zoomAt(m.zoom * Math.exp(-e.deltaY * 0.0015), e.clientX - b.left, e.clientY - b.top);
      } else setPan(([x, y]) => [x - e.deltaX, y - e.deltaY]);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    const kd = (e) => { if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { space.current = true; if (!e.repeat) e.preventDefault(); } };
    const ku = (e) => { if (e.code === 'Space') space.current = false; };
    addEventListener('keydown', kd);
    addEventListener('keyup', ku);
    return () => { el.removeEventListener('wheel', onWheel); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
  });
  // Zoom requests from the editor (keys and buttons).
  useEffect(() => {
    if (!props.zoomCmd) return;
    const c = props.zoomCmd.cmd;
    if (c === 'in') zoomAt(zoom * 1.25);
    else if (c === 'out') zoomAt(zoom / 1.25);
    else if (c === 'fit') { setZoom(1); setPan([0, 0]); }
    else if (c === '100') zoomAt(1 / fitU);
    else if (c === '200') zoomAt(2 / fitU);
    else if (c === 'sel') {
      const s = expand(design, sel).map(rect);
      if (!s.length) return;
      const x0 = Math.min(...s.map((r) => r.x)), y0 = Math.min(...s.map((r) => r.y));
      const bw = Math.max(...s.map((r) => r.x + r.w)) - x0, bh = Math.max(...s.map((r) => r.y + r.h)) - y0;
      const nu = Math.min((W - 24) / (bw * 1.4), (H - 60) / (bh * 1.4));
      const nz = nu / fitU;
      setZoom(nz);
      setPan([W / 2 - (x0 + bw / 2) * nu - (W / 2 - (box.x + box.w / 2) * nu), (H + 36) / 2 - (y0 + bh / 2) * nu - ((H + 36) / 2 - (box.y + box.h / 2) * nu)]);
    }
  }, [props.zoomCmd]);

  // ---------- Pointer ----------
  const drag = (e, onMove, onUp) => {
    e.preventDefault();
    const id = e.pointerId;
    work.current.setPointerCapture?.(id);
    const mv = (ev) => onMove(ev);
    const up = (ev) => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); onUp?.(ev); };
    addEventListener('pointermove', mv);
    addEventListener('pointerup', up);
  };

  function startPan(e) {
    const p0 = [...pan], s = [e.clientX, e.clientY];
    work.current.classList.add('panning');
    drag(e, (ev) => setPan([p0[0] + ev.clientX - s[0], p0[1] + ev.clientY - s[1]]), () => work.current?.classList.remove('panning'));
  }

  function startMove(e, ids) {
    const list = expand(design, ids).filter((n) => !n.locked);
    if (!list.length) return;
    const start = new Map(list.map((n) => [n.id, [n.x, n.y]]));
    const rs = list.map(rect);
    const gb = { x: Math.min(...rs.map((r) => r.x)), y: Math.min(...rs.map((r) => r.y)) };
    gb.w = Math.max(...rs.map((r) => r.x + r.w)) - gb.x;
    gb.h = Math.max(...rs.map((r) => r.y + r.h)) - gb.y;
    const others = els.filter((n) => !start.has(n.id) && shown(design, n)).map(rect);
    const xs = [0, worldW / 2, worldW, ...others.flatMap((r) => [r.x, r.x + r.w / 2, r.x + r.w])];
    const ys = [0, R().REF_H / 2, R().REF_H, ...others.flatMap((r) => [r.y, r.y + r.h / 2, r.y + r.h])];
    const p0 = toWorld(e);
    let begun = false;
    drag(e, (ev) => {
      const p = toWorld(ev);
      let dx = p.x - p0.x, dy = p.y - p0.y;
      if (!begun && Math.hypot(dx * u, dy * u) < 3) return;
      if (!begun) { begun = true; begin(); }
      const g = [];
      if (snap && !ev.altKey) {
        const thr = SNAP_PX / metrics.current.u;
        const best = (edges, cands) => {
          let b = null;
          for (const ed of edges) for (const c of cands) { const d = c - ed; if (Math.abs(d) < thr && (!b || Math.abs(d) < Math.abs(b.d))) b = { d, c }; }
          return b;
        };
        const bx = best([gb.x + dx, gb.x + gb.w / 2 + dx, gb.x + gb.w + dx], xs);
        const by = best([gb.y + dy, gb.y + gb.h / 2 + dy, gb.y + gb.h + dy], ys);
        if (bx) { dx += bx.d; g.push({ x: bx.c }); } else if (grid) dx = Math.round((gb.x + dx) / gridSize) * gridSize - gb.x;
        if (by) { dy += by.d; g.push({ y: by.c }); } else if (grid) dy = Math.round((gb.y + dy) / gridSize) * gridSize - gb.y;
      }
      setGuides(g);
      change((d) => {
        const out = structuredClone(d);
        for (const n of elements(out)) {
          const s = start.get(n.id);
          if (s) { n.x = Math.round((s[0] + dx) * 10) / 10; n.y = Math.round((s[1] + dy) * 10) / 10; }
        }
        return out;
      }, { commit: false });
    }, () => setGuides([]));
  }

  function startResize(e, n) {
    const r0 = rect(n), s0 = n.s, p0 = toWorld(e);
    begin();
    drag(e, (ev) => {
      const p = toWorld(ev);
      const f = Math.max((r0.w + p.x - p0.x) / r0.w, (r0.h + p.y - p0.y) / r0.h);
      const s = Math.min(400, Math.max(20, Math.round(s0 * f)));
      change((d) => {
        const out = structuredClone(d);
        const m = find(out.tree, n.id);
        if (m) m.s = s;
        return out;
      }, { commit: false });
    });
  }

  // Several parts grow together around the top left corner of their box: same factor for all, so the layout holds.
  function startGroupResize(e, els) {
    const r0 = new Map(els.map((n) => [n.id, rect(n)])), s0 = new Map(els.map((n) => [n.id, n.s]));
    const rs = [...r0.values()];
    const ax = Math.min(...rs.map((r) => r.x)), ay = Math.min(...rs.map((r) => r.y));
    const bw = Math.max(...rs.map((r) => r.x + r.w)) - ax, bh = Math.max(...rs.map((r) => r.y + r.h)) - ay;
    const lo = Math.max(...els.map((n) => 20 / n.s)), hi = Math.min(...els.map((n) => 400 / n.s));
    const p0 = toWorld(e);
    begin();
    drag(e, (ev) => {
      const p = toWorld(ev);
      const f = Math.min(hi, Math.max(lo, Math.max((bw + p.x - p0.x) / bw, (bh + p.y - p0.y) / bh)));
      change((d) => {
        const out = structuredClone(d);
        for (const id of r0.keys()) {
          const m = find(out.tree, id);
          if (!m) continue;
          const r = r0.get(id);
          m.s = Math.round(s0.get(id) * f * 10) / 10;
          const r1 = rect(m);
          m.x = Math.round((m.x + ax + (r.x - ax) * f - r1.x) * 10) / 10;
          m.y = Math.round((m.y + ay + (r.y - ay) * f - r1.y) * 10) / 10;
        }
        return out;
      }, { commit: false });
    });
  }

  function startMarquee(e) {
    const p0 = toWorld(e);
    const add = e.shiftKey ? [...sel] : [];
    let moved = false;
    drag(e, (ev) => {
      const p = toWorld(ev);
      moved = moved || Math.hypot(p.sx - p0.sx, p.sy - p0.sy) > 3;
      setMarquee({ x: Math.min(p0.x, p.x), y: Math.min(p0.y, p.y), w: Math.abs(p.x - p0.x), h: Math.abs(p.y - p0.y) });
    }, (ev) => {
      setMarquee(null);
      if (!moved) { if (!ev.shiftKey) setSel([]); return; }
      const p = toWorld(ev);
      const m = { x: Math.min(p0.x, p.x), y: Math.min(p0.y, p.y), w: Math.abs(p.x - p0.x), h: Math.abs(p.y - p0.y) };
      const hit = els.filter((n) => !n.locked && shown(design, n) && (!solo || n.id === solo)).filter((n) => {
        const r = rect(n);
        return r.x < m.x + m.w && r.x + r.w > m.x && r.y < m.y + m.h && r.y + r.h > m.y;
      }).map((n) => n.id);
      setSel([...new Set([...add, ...hit])]);
    });
  }

  const hitOf = (e) => {
    const svg = e.target.closest?.('svg[data-id]');
    const n = svg && find(design.tree, svg.dataset.id);
    return n && !n.locked ? n : null;
  };

  function onPointerDown(e) {
    if (e.button === 2) return;
    if (e.button === 1 || tool === 'pan' || space.current || readOnly) { startPan(e); return; }
    if (e.target.closest('[data-handle]')) {
      const els = expand(design, sel).filter((n) => !n.locked);
      if (els.length === 1) startResize(e, els[0]); else if (els.length) startGroupResize(e, els);
      return;
    }
    const n = hitOf(e);
    if (!n) { startMarquee(e); return; }
    const selected = expand(design, sel).some((x) => x.id === n.id);
    if (e.shiftKey) { setSel(selected ? sel.filter((id) => id !== n.id) : [...sel, n.id]); return; }
    const ids = selected ? sel : [n.id];
    if (!selected) setSel(ids);
    startMove(e, ids);
  }

  // ---------- Overlay ----------
  const sx = (x) => ox + x * u, sy = (y) => oy + y * u;
  const selEls = expand(design, sel).filter((n) => shown(design, n));
  const one = selEls.length === 1 && !selEls[0].locked && !readOnly ? selEls[0] : null;
  const folderSel = sel.length === 1 && find(design.tree, sel[0])?.type === 'folder';
  const gbox = selEls.length > 1 || folderSel ? (() => {
    const rs = selEls.map(rect);
    if (!rs.length) return null;
    const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
    return { x: x0, y: y0, w: Math.max(...rs.map((r) => r.x + r.w)) - x0, h: Math.max(...rs.map((r) => r.y + r.h)) - y0 };
  })() : null;

  const bgStyle = bg === 'game' ? { backgroundImage: `url(${BASE}bg.webp)` } : undefined;
  const gridStyle = grid ? { backgroundSize: `${gridSize * u}px ${gridSize * u}px` } : undefined;

  return (
    <section className={`work tool-${tool} ${readOnly ? 'readonly' : ''}`} ref={work}
      onPointerDown={onPointerDown}
      onDoubleClick={(e) => { const n = hitOf(e); if (n && !readOnly) { setSolo(n.id); setSel([n.id]); } }}
      onContextMenu={(e) => {
        e.preventDefault();
        if (readOnly) return;
        const n = hitOf(e);
        if (!n) return;
        if (!expand(design, sel).some((x) => x.id === n.id)) setSel([n.id]);
        onContext({ x: e.clientX, y: e.clientY, id: n.id });
      }}
      onDragOver={(e) => { if (e.dataTransfer.types.includes('application/x-wg-part')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } }}
      onDrop={(e) => {
        const data = e.dataTransfer.getData('application/x-wg-part');
        if (!data) return;
        e.preventDefault();
        const p = toWorld(e);
        onDropPart(JSON.parse(data), { x: p.x - (worldW - R().REF_W) / 2, y: p.y });
      }}>
      <div ref={pic} className={`pic stage bg-${bg}`} style={bgStyle}>
        <div ref={root} className={`hudroot ${readOnly ? '' : 'editable'}`} />
        {grid && <div className="gridlines" style={gridStyle} />}
      </div>
      <svg className="overlay" width={W} height={H} aria-hidden="true">
        {zones && (() => {
          const off = (worldW - R().REF_W) / 2;
          const mx = MINIMAP.x, my = MINIMAP.y;
          return <g className="zones">
            <circle cx={sx(mx + MINIMAP.w / 2)} cy={sy(my + MINIMAP.h / 2)} r={(MINIMAP.w / 2) * u} />
            <text x={sx(mx + MINIMAP.w / 2)} y={sy(my + MINIMAP.h / 2)} textAnchor="middle">{t('zone.minimap')}</text>
            <rect x={sx(off + 1500)} y={sy(760)} width={385 * u} height={290 * u} />
            <text x={sx(off + 1692)} y={sy(905)} textAnchor="middle">{t('zone.speedo')}</text>
          </g>;
        })()}
        {selEls.map((n) => { const r = rect(n); return <rect key={n.id} className={`selbox ${n.locked ? 'locked' : ''}`} x={sx(r.x)} y={sy(r.y)} width={r.w * u} height={r.h * u} />; })}
        {gbox && <rect className="groupbox" x={sx(gbox.x) - 4} y={sy(gbox.y) - 4} width={gbox.w * u + 8} height={gbox.h * u + 8} />}
        {one && (() => { const r = rect(one); return <rect data-handle="1" className="handle" x={sx(r.x + r.w) - 5} y={sy(r.y + r.h) - 5} width="10" height="10" />; })()}
        {!one && gbox && !readOnly && selEls.some((n) => !n.locked) && <rect data-handle="1" className="handle" x={sx(gbox.x + gbox.w) - 1} y={sy(gbox.y + gbox.h) - 1} width="10" height="10" />}
        {marquee && <rect className="marquee" x={sx(marquee.x)} y={sy(marquee.y)} width={marquee.w * u} height={marquee.h * u} />}
        {guides.map((g, i) => (g.x !== undefined
          ? <line key={i} className="guide" x1={sx(g.x)} x2={sx(g.x)} y1={0} y2={H} />
          : <line key={i} className="guide" y1={sy(g.y)} y2={sy(g.y)} x1={0} x2={W} />))}
      </svg>

      <div className="viewbar" onPointerDown={(e) => e.stopPropagation()}>
        <div className="seg" role="group" aria-label={t('view.title')}>
          <button className={!solo && view === 'screen' ? 'on' : ''} onClick={() => { setSolo(null); setView('screen'); }}>{t('view.screen')}</button>
          <button className={!solo && view === 'set' ? 'on' : ''} onClick={() => { setSolo(null); setView('set'); }}>{t('view.set')}</button>
          {solo && <button className="on" onClick={() => setSolo(null)} title={t('view.back')}>{t('view.part')} <Icon name="close" size={12} /></button>}
        </div>
        <select value={aspect} onChange={(e) => setAspect(e.target.value)} aria-label={t('ed.aspect')}>
          {Object.keys(ASPECTS).map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        {!readOnly && <>
          <button className="icon" title={t('zoom.out')} aria-label={t('zoom.out')} onClick={() => zoomAt(zoom / 1.25)}><Icon name="zoomOut" /></button>
          <button className="zoomval" title={t('zoom.100')} onClick={() => zoomAt(1 / fitU)}>{Math.round(u * 100)} %</button>
          <button className="icon" title={t('zoom.in')} aria-label={t('zoom.in')} onClick={() => zoomAt(zoom * 1.25)}><Icon name="zoomIn" /></button>
          <button className="icon" title={t('zoom.fit')} aria-label={t('zoom.fit')} onClick={() => { setZoom(1); setPan([0, 0]); }}><Icon name="fit" /></button>
        </>}
      </div>
    </section>
  );
}
