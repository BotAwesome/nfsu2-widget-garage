import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from './setup.js';
import { MESSAGES, browserLanguage, translator } from '../src/lib/i18n.js';

test('every language has every key of English, and no extra ones', () => {
  const keys = Object.keys(MESSAGES.en).sort();
  for (const [code, m] of Object.entries(MESSAGES)) {
    assert.deepEqual(Object.keys(m).sort().filter((k) => !keys.includes(k)), [], `${code} has extra keys`);
    assert.deepEqual(keys.filter((k) => !(k in m)), [], `${code} misses keys`);
  }
});

test('every part, colour, theme, palette, folder, kind and tacho has a name', () => {
  const need = new Set();
  for (const p of Object.values(R.PARTS)) { need.add(`el.${p.key}`); need.add(`kind.${p.kind}`); for (const k of Object.keys(p.colors)) need.add(`color.${k}`); }
  for (const s of Object.values(R.SETS)) {
    need.add(`set.desc.${s.id}`);
    for (const k of Object.keys(s.themes)) need.add(`theme.${k}`);
    for (const k of Object.keys(s.palettes || {})) need.add(`pal.${k}`);
    const walk = (l) => l.forEach((x) => { if (x.folder) { need.add(x.folder); walk(x.children); } });
    walk(s.layout);
  }
  for (const r of R.ROLES) need.add(`role.${r}`);
  for (const k of R.KINDS) need.add(`kind.${k}`);
  for (const k of need) assert.ok(k in MESSAGES.en, `missing ${k}`);
});

test('the browser language picks one of the eight, placeholders are filled in', () => {
  assert.equal(browserLanguage(['de-AT', 'en']), 'de');
  assert.equal(browserLanguage(['pt-PT']), 'pt-BR');
  assert.equal(browserLanguage(['ja']), 'en');
  assert.equal(translator('de')('card.copy', { name: 'X' }), 'X (Kopie)');
});
