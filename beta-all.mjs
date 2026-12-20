import {R} from './test/setup.js';
import {widgetHtml} from './src/lib/widget.js';
import fs from 'node:fs';
const sources={core:fs.readFileSync('src/runtime/core.js','utf8'),sets:{}};
for(const f of fs.readdirSync('src/runtime/sets'))sources.sets[f.slice(0,-3)]=fs.readFileSync('src/runtime/sets/'+f,'utf8');
let count=0;
for(const id of Object.keys(R.SETS))for(const game of ['ug2','mw']){let d=R.newDesign(id);d.settings.game=game;if(game==='mw')for(const key of ['speedbreaker','pursuit','tollbooth','speedtrap'])d.tree.unshift(R.element(id+'/'+key));let h=widgetHtml(d,sources);let m=JSON.parse(h.match(/id="nfsu2-widget">([\s\S]*?)<\/script>/)[1]);if(m.games[0]!==game||m.settings.length>48)throw Error(id);for(let script of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(script[1]);count++;}console.log(count+' exports validated');
