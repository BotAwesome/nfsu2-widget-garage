// The runtime as text, for the widget download (only the tachos a design uses go in).
import core from '../runtime/core.js?raw';

const files = import.meta.glob('../runtime/sets/*.js', { query: '?raw', import: 'default', eager: true });
const sets = {};
for (const [path, text] of Object.entries(files)) sets[path.split('/').pop().replace('.js', '')] = text;

export const SOURCES = { core, sets };
