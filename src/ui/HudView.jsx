// A live drawing of a design, fitted into its box: the whole picture, the set, or one part.
// Used for the cards on the start page, the library and the simple mode's preview.
import { useEffect, useRef, useState } from 'react';
import { onFrame } from '../lib/ticker.js';
import { carAt, INFO } from '../lib/sim.js';
import { bbox } from '../lib/ops.js';

const R = () => globalThis.WidgetGarageRuntime;
const BASE = import.meta.env.BASE_URL;

/**
 * design: the design to draw. fit: 'set' (box around the parts) or 'screen' (the whole picture).
 * sim: test drive settings for the telemetry. fps: frames a second (thumbnails run slower).
 * bg: 'game' | 'small' (the smaller game picture) | 'checker' | 'none'. labels: texts of the parts.
 */
export function HudView({ design, fit = 'set', pad = 0.1, sim, fps = 30, bg = 'small', labels, className = '', preview = true, filter }) {
  const outer = useRef(null);
  const root = useRef(null);
  const pic = useRef(null);
  const hud = useRef(null);
  const [size, setSize] = useState([0, 0]);
  const simRef = useRef(sim);
  simRef.current = sim;
  const visible = useRef(true);

  useEffect(() => {
    hud.current = R().createHud(root.current, design, { preview, filter });
    hud.current.setInfo(INFO);
    return () => hud.current.destroy();
    // The drawing is made once; later changes go through sync().
  }, []);
  useEffect(() => { hud.current.sync(design); }, [design]);
  useEffect(() => { hud.current.setOpts({ preview, filter }); }, [preview, filter]);
  useEffect(() => { if (labels) hud.current.setLabels(labels); }, [labels]);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize([e.contentRect.width, e.contentRect.height]));
    ro.observe(outer.current);
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; });
    io.observe(outer.current);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  // Fit: the box to show, scaled into the element's size.
  useEffect(() => {
    const [W, H] = size;
    if (!W || !H) return;
    const screen = { x: 0, y: 0, w: R().REF_W, h: R().REF_H };
    const box = fit === 'screen' ? screen : bbox(design, filter || (() => true)) || screen;
    const u = Math.min(W / (box.w * (1 + 2 * pad)), H / (box.h * (1 + 2 * pad)));
    let ox = W / 2 - (box.x + box.w / 2) * u, oy = H / 2 - (box.y + box.h / 2) * u;
    // With the game picture behind, keep the picture filling the box (the set moves off centre a little).
    if (bg === 'game' || bg === 'small') {
      if (R().REF_W * u >= W) ox = Math.min(0, Math.max(W - R().REF_W * u, ox));
      if (R().REF_H * u >= H) oy = Math.min(0, Math.max(H - R().REF_H * u, oy));
    }
    Object.assign(pic.current.style, { left: `${ox}px`, top: `${oy}px`, width: `${R().REF_W * u}px`, height: `${R().REF_H * u}px` });
    hud.current.place(u, [0, 0], R().REF_W * u);
  }, [size, design, fit, pad, filter]);

  useEffect(() => {
    let last = -1;
    const t0 = performance.now() / 1000 - Math.random() * 10;
    return onFrame((t) => {
      if (!visible.current || t - last < 1 / fps) return;
      last = t;
      hud.current.update(carAt(simRef.current, t - t0));
    });
  }, [fps]);

  const bgStyle = bg === 'game' || bg === 'small' ? { backgroundImage: `url(${BASE}${bg === 'game' ? 'bg.webp' : 'bg-small.webp'})` } : undefined;
  return (
    <div ref={outer} className={`hudview ${className}`}>
      <div ref={pic} className={`pic bg-${bg}`} style={bgStyle}><div ref={root} className="hudroot" /></div>
    </div>
  );
}
