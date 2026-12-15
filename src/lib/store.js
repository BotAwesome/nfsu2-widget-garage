// Designs and preferences, kept in this browser only (localStorage key `widget-garage`).
// Shape: { designs: [{ id, updated, design }], lang, mode, favorites: [set ids] }. Old version 1 designs are turned into version 2 on load.
const KEY = 'widget-garage';
const R = () => globalThis.WidgetGarageRuntime;

export function loadStore() {
  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { raw = {}; }
  const designs = [];
  for (const e of Array.isArray(raw.designs) ? raw.designs : []) {
    try { designs.push({ id: String(e.id), updated: +e.updated || Date.now(), design: R().cleanDesign(e.design) }); } catch { /* skip broken entries */ }
  }
  const favorites = Array.isArray(raw.favorites) ? raw.favorites.filter((f) => typeof f === 'string') : [];
  return { designs, lang: typeof raw.lang === 'string' ? raw.lang : '', mode: raw.mode === 'advanced' ? 'advanced' : 'simple', favorites };
}
export function saveStore(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}
export const newEntryId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
