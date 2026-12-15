// Widget Garage: pick a speedometer, change every part of it, download it as a widget for nfsu2.xyz.
// Routes: #/ (start page) and #/edit/<id> (editor). Everything is kept in this browser (lib/store.js).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LANGUAGES, browserLanguage, translator } from './lib/i18n.js';
import { loadStore, saveStore, newEntryId } from './lib/store.js';
import { Start } from './ui/Start.jsx';
import { Editor } from './ui/Editor.jsx';

const R = () => globalThis.WidgetGarageRuntime;
const routeOf = () => {
  const m = location.hash.match(/^#\/edit\/([\w-]+)/);
  return m ? { page: 'edit', id: m[1] } : { page: 'start' };
};

export function App() {
  const [store, setStore] = useState(loadStore);
  const [route, setRoute] = useState(routeOf);
  const guard = useRef(null);
  const lang = store.lang || browserLanguage();
  const t = useMemo(() => translator(lang), [lang]);

  useEffect(() => { saveStore(store); }, [store]);
  useEffect(() => {
    // The editor may hold unsaved changes: it can refuse to leave (guard), then the old address comes back.
    let here = location.hash;
    const on = () => {
      if (location.hash !== here && guard.current && !guard.current()) { history.replaceState(null, '', here); return; }
      here = location.hash;
      setRoute(routeOf());
    };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const api = useMemo(() => ({
    create(design) {
      const e = { id: newEntryId(), updated: Date.now(), design };
      setStore((s) => ({ ...s, designs: [...s.designs, e] }));
      return e.id;
    },
    open(id) { location.hash = `#/edit/${id}`; },
    home() { location.hash = '#/'; },
    update(id, design) {
      setStore((s) => ({ ...s, designs: s.designs.map((e) => (e.id === id ? { ...e, design, updated: Date.now() } : e)) }));
    },
    remove(id) { setStore((s) => ({ ...s, designs: s.designs.filter((e) => e.id !== id) })); },
    setGuard(fn) { guard.current = fn; },
    setMode(mode) { setStore((s) => ({ ...s, mode })); },
    setFavorites(favorites) { setStore((s) => ({ ...s, favorites })); },
    /** Opens a design file (JSON) as a new design; returns false when it is not one. */
    async importFile(file) {
      try {
        const d = R().cleanDesign(JSON.parse(await file.text()));
        const id = api.create(d);
        api.open(id);
        return true;
      } catch { return false; }
    },
  }), []);

  const setLang = useCallback((l) => setStore((s) => ({ ...s, lang: l })), []);
  const langSelect = (
    <label className="lang">
      <span className="sr">{t('nav.lang')}</span>
      <select value={lang} onChange={(e) => setLang(e.target.value)}>
        {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
      </select>
    </label>
  );

  const entry = route.page === 'edit' ? store.designs.find((e) => e.id === route.id) : null;
  if (route.page === 'edit' && entry) {
    return <Editor key={entry.id} entry={entry} store={store} api={api} t={t} lang={lang} langSelect={langSelect} />;
  }
  return <Start store={store} api={api} t={t} lang={lang} langSelect={langSelect} missing={route.page === 'edit'} />;
}
