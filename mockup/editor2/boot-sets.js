// The editor draft: only the tachos it offers (Kitty, Möbius, Flux HUD).
const files=import.meta.glob('../../src/runtime/sets/{lcdcluster,kitty,prismglitch,yugimuto,sakurasamurai,cyberpulse,mechastrike,kitsunespirit,thunderspirit,lunastar,ravenblade,tougeracer,oceandragon,mostwanted05,underground03,carbon06,prostreet07,undercover08,world10,heat19,nfs15,rivals13,payback17,mostwanted12,therun11,hotpursuit10,nitro09,underground04,hotpursuit02,porsche00,highstakes99,hotpursuit98,nfsii97,nfs94,hudflux,hudclean,hudapexv2,huddragv2,hudorbit,hudprism,hudribbon,hudwing,hudhalo,hudpulse,hudvector}.js');

const chosen=document.querySelector('meta[name="wg-set"]')?.content||new URLSearchParams(location.search).get('set');
const editor=location.pathname.endsWith('editor.html');
await Promise.all(Object.entries(files).filter(([path])=>!editor||path.endsWith('/'+(chosen||'kitty')+'.js')).map(([,load])=>load()));
