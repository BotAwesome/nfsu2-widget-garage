// Release 1: the runtime as text, only the tachos of the release (swapped in for sources.js by --mode release).
import core from '../runtime/core.js?raw';

const files = import.meta.glob('../runtime/sets/{lcdcluster,kitty,smoke,flames,tribal,wedge,outline,bronze,propeller,arc,carbon,sparkle,haze,ring,starlight,ember,oem,pro,yugimuto,sakurasamurai,cyberpulse,mechastrike,kitsunespirit,thunderspirit,lunastar,ravenblade,tougeracer,oceandragon,prismglitch}.js', { query: '?raw', import: 'default', eager: true });
const sets = {};
for (const [path, text] of Object.entries(files)) sets[path.split('/').pop().replace('.js', '')] = text;

export const SOURCES = { core, sets };
