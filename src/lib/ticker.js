// One animation frame loop for every live drawing on the page (cards, library, editor).
const subs = new Set();
let raf = 0;
function loop() {
  raf = subs.size ? requestAnimationFrame(loop) : 0;
  const t = performance.now() / 1000;
  for (const fn of subs) fn(t);
}
export function onFrame(fn) {
  subs.add(fn);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => subs.delete(fn);
}
