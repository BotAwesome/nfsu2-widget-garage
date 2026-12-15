// Loads the runtime and every tacho, like the app does (core first).
import { readdirSync } from 'node:fs';
await import('../src/runtime/core.js');
for (const f of readdirSync(new URL('../src/runtime/sets/', import.meta.url)).sort()) await import(`../src/runtime/sets/${f}`);
export const R = globalThis.WidgetGarageRuntime;
