// Local-only original-asset reference. No direct game memory, network or page-global access.
(async()=>{
'use strict';
const D=JSON.parse(document.getElementById('native-data').textContent),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),api=window.nfsu2Widget;
const hash=s=>{let h=0xffffffff;for(const c of s.toUpperCase())h=(Math.imul(h,33)+c.charCodeAt(0))>>>0;return h};
const nodes=new Map(D.objects.map(o=>[o.guid,o])),byHash=new Map(D.objects.map(o=>[parseInt(o.hash),o])),images=new Map(),tints=new Map();
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
await Promise.all(Object.entries(D.textures).map(async([k,v])=>{const im=new Image();im.src=v.url;await im.decode();images.set(+k,im)}));
const modes={speedbreaker:[967101,931704],pursuit:[1010305,1011156,958430,1030654,967101,931704],cooldown:[1028320,958430,1030654,967101,931704],tollbooth:[923680,7808,927120],speedtrap:[1075865],layout:[967101,931704,1010305,1011156,958430,1030654]};
let layout=null;
let mode='layout',car=null,started=performance.now(),config={},lastTrap=null,trapSpeed=0,trapAt=-Infinity,previewFade=false;
const sample={charge:.75,bust:.3,evade:.65,remaining:42.6,active:false};
if(api){api.on('layout',l=>{layout=l});document.body.classList.add('ingame');api.on('car',c=>{const trap=c.mw?.speedtrap;if(trap){if(lastTrap&&trap.count>lastTrap.count&&trap.totalSpeed>=lastTrap.totalSpeed){trapSpeed=trap.totalSpeed-lastTrap.totalSpeed;trapAt=performance.now()}lastTrap={count:trap.count,totalSpeed:trap.totalSpeed}}car=c});api.on('settings',c=>{config={...config,...c}})}
const controls=document.getElementById('controls');
if(!api){document.getElementById('mode').onchange=e=>{mode=e.target.value;previewFade=false;started=performance.now()};for(const k of ['charge','bust','evade','remaining'])document.getElementById(k).oninput=e=>{sample[k]=+e.target.value};document.getElementById('wide').onchange=()=>{};document.getElementById('replay').onclick=()=>{started=performance.now();previewFade=true};document.getElementById('download').onclick=()=>{const blob=new Blob(['<!doctype html>'+document.documentElement.outerHTML],{type:'text/html'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MW-Native-Reference.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}}
const idmat=()=>[1,0,0,1,0,0],mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
function applyScript(o,v,id,time,depth=0){if(depth>8)return;const s=o.scripts.find(s=>s.id===id);if(!s)return;let t=time;if(s.length&&s.flags%4===1)t%=s.length;if(s.length&&s.flags%4===2){t%=s.length*2;if(t>s.length)t=s.length*2-t}t=Math.min(t,s.length);
 for(const tr of s.tracks){const base=tr.keys.find(k=>k[0]<0)?.[1];if(!base)continue;const keys=tr.keys.filter(k=>k[0]>=0);let delta=base.map(()=>0);if(keys.length){let a=keys[0],b=a;for(const k of keys){if(k[0]<=t)a=k;if(k[0]>=t){b=k;break}b=k}const f=b[0]===a[0]||tr.interp===0?0:clamp((t-a[0])/(b[0]-a[0]));delta=a[1].map((x,i)=>x+(b[1][i]-x)*f)}base.forEach((b,i)=>v[tr.offset+i]=b+delta[i])}
 if(s.chain&&time>=s.length&&!(s.flags%4))applyScript(o,v,s.chain,time-s.length,depth+1)
}
function state(o,t){const buf=new ArrayBuffer(o.words.length*4),u=new Uint32Array(buf);u.set(o.words);const f=new Float32Array(buf),v=Array.from(f);v.splice(0,4,...o.words.slice(0,4));applyScript(o,v,hash('INIT'),t);return v}
function descendants(id,root){if(id===root)return true;const o=nodes.get(id);return !!o?.parent&&descendants(o.parent,root)}
function tinted(key,col){const tag=key+':'+col.slice(0,3).map(Math.round).join(',');if(tints.has(tag))return tints.get(tag);const im=images.get(key);if(!im)return null;const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){d.data[i]*=col[2]/255;d.data[i+1]*=col[1]/255;d.data[i+2]*=col[0]/255}g.putImageData(d,0,0);if(tints.size>700)tints.clear();tints.set(tag,c);return c}
function glyphs(o,v,colour){const key=hash(o.resource.replace(/\.[^.]*$/,'')),font=D.fonts[key],atlas=tinted(key,colour);if(!font||!atlas)return;const s=o.liveText??o.text??'',gg=[...s].map(c=>font.glyphs[c.codePointAt(0)]),width=gg.reduce((n,g)=>n+(g?.[9]||0),0),height=font.ascent+font.descent;let x=o.justify&2?-width:o.justify&1?-width/2:0,y=o.justify&8?-height:o.justify&4?-height/2:0;for(const g of gg){if(!g)continue;ctx.drawImage(atlas,g[2],g[3],g[0],g[1],x+g[5],y+g[6],g[0],g[1]);x+=g[9]}}
function picture(o,v,colour){const key=hash(o.resource.replace(/\.[^.]*$/,'')),im=tinted(key,colour);if(!im)return;const u=v[17]??0,w=v[19]??1,top=v[18]??0,bottom=v[20]??1;let img=im;
 if(o.kind===12&&o.masks[0]){const mask=images.get(o.masks[0]);if(mask){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const m=document.createElement('canvas');m.width=c.width;m.height=c.height;const mc=m.getContext('2d');const px=(v[33]??.5)*c.width,py=(v[34]??.5)*c.height;mc.translate(px,py);mc.rotate((o.maskAngle??v[35]??0)*Math.PI/180);mc.translate(-px,-py);mc.drawImage(mask,0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);img=c}}
 ctx.drawImage(img,u*im.width,top*im.height,(w-u)*im.width,(bottom-top)*im.height,-.5,-.5,1,1)
}
const barHashes=[0xe0e0169b,0x8eeebd33,0x47a4e2a9,0x8e3653a6,0x30f39a6f];
let lastMode='',transition=null,bounds=[];
function draw(now){const W=innerWidth,H=innerHeight,dpr=devicePixelRatio||1;if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 let t=(now-started)*1.2;const wide=api?W/H>1.5:document.getElementById('wide').checked;const rect=layout?.remote?[0,0,1,1]:(layout?.rect||[0,0,1,1]),lw=layout?.remote?W:layout?.width||W,lh=layout?.remote?H:layout?.height||H,pw=lw*rect[2],ph=lh*rect[3],cx=lw*rect[0]+pw/2,cy=lh*rect[1]+ph/2;const S=ph/480;let current=mode;
 const charge=clamp(car?.mw?.breaker?.charge??(api?0:sample.charge)),bust=clamp(car?.mw?.pursuit?.bustProgress??(api?0:sample.bust)),evade=clamp(car?.mw?.pursuit?.evadeProgress??(api?0:sample.evade)),remaining=Math.max(0,car?.mw?.tollbooth?.remaining??(api?0:sample.remaining));
 if(api){if(!car?.state?.world||car.state.menu){requestAnimationFrame(draw);return}current=config.instrument||'auto';if(current==='auto')current=now-trapAt<1500?'speedtrap':car.police?.on?(car.police?.pursuit==='cooldown'?'cooldown':'pursuit'):car.race?.kind==='tollbooth'?'tollbooth':'speedbreaker'}
 if(current!==lastMode){transition=['pursuit','cooldown'].includes(current)&&['pursuit','cooldown'].includes(lastMode)?{from:lastMode,to:current,at:now}:null;started=now;lastMode=current}t=(now-started)*1.2;let roots=[...(modes[current]||modes.layout)];if(transition&&now-transition.at<250)roots=[...new Set([...roots,...modes[transition.from]])];const states=new Map();
 for(const o of D.objects){const v=state(o,t);o.liveText=undefined;o.maskAngle=undefined;states.set(o.guid,v)}
 // Native WIDE script, not a guessed percentage offset.
 if(wide)for(const id of [957893,958003]){const o=nodes.get(id);if(o)applyScript(o,states.get(id),hash('WIDE'),t)}
 for(const id of [1010305,1028320,1075865,1011156,958430,1030654])if(roots.includes(id))applyScript(nodes.get(id),states.get(id),hash('APPEAR'),t);
 for(const o of D.objects)if([958430,1030654,1011461].some(id=>roots.some(r=>descendants(id,r))&&descendants(o.guid,id)))applyScript(o,states.get(o.guid),hash('APPEAR'),t);
 if(transition&&now-transition.at<250){const outgoing=nodes.get(transition.from==='pursuit'?1010305:1028320),incoming=nodes.get(transition.to==='pursuit'?1010305:1028320);applyScript(outgoing,states.get(outgoing.guid),0x92975065,t);applyScript(incoming,states.get(incoming.guid),0x13f51124,t);if(transition.to==='cooldown')applyScript(nodes.get(1011156),states.get(1011156),hash('LEAVE'),t)}
 for(const hashcode of barHashes){const o=byHash.get(hashcode);if(o)applyScript(o,states.get(o.guid),hash('SHOW'),t)}
 if(roots.includes(1075865)){const r=nodes.get(1075865);if(api||previewFade)applyScript(r,states.get(r.guid),0xbcbfcc87,api?(now-trapAt)*1.2:t);nodes.get(1075866).liveText=Math.floor(api?trapSpeed*3.6:184)+' KM/H'}
 const signed=bust>0?bust:-evade;
 const widths=[clamp((signed-.5)*2),signed>.1?Math.min(.9,signed*2-.1):0,1,signed<-.1?Math.min(1,-signed*2-.1):0,clamp((-signed-.5)*2)];
 for(let i=0;i<5;i++){const o=byHash.get(barHashes[i]);if(!o)continue;const v=states.get(o.guid),w=o.size[0]*widths[i];v[14]=w;v[7]=o.position[0]+(i<2?1:-1)*(o.size[0]-w)/2;if(i===2){applyScript(o,v,signed>-.1&&signed<.1?0x03826a28:hash('SHOW'),t)}if((i===0&&signed>.5)||(i===4&&signed<-.5))applyScript(o,v,0x026ded57,t)}
 const cool=byHash.get(0xcf817638);if(cool){const v=states.get(cool.guid),w=cool.size[0]*evade;v[14]=w;v[7]=cool.position[0]-(cool.size[0]-w)/2}
 nodes.get(931704).maskAngle=175*(1-charge);const icon=nodes.get(957470);applyScript(icon,states.get(icon.guid),charge>0?0x77031c70:hash('INIT'),t);
 const counter=(id,value)=>{const o=nodes.get(id);if(o)o.liveText=String(value)};
 counter(934405,api?'-':12);counter(1029065,car?.mw?.pursuit?.copsDamaged??(api?0:17));counter(1010245,car?.mw?.pursuit?.copsDestroyed??(api?0:15));
 const duration=car?.police?.time??(api?0:320.27);counter(958250,String(Math.floor(duration/60)).padStart(2,'0')+':'+(duration%60).toFixed(2).padStart(5,'0'));counter(958790,Math.floor(car?.police?.bounty??(api?0:1610007)).toLocaleString('en-US'));
 for(const o of D.objects)if(descendants(o.guid,1030654)&&o.kind===2&&o.text&&!/[A-Za-z]/.test(o.text))o.liveText=api?'-':'4';
 const timer=nodes.get(7808);if(remaining<10)applyScript(timer,states.get(timer.guid),0x03826a28,t);timer.liveText=String(Math.floor(remaining/60)).padStart(2,'0')+':'+(remaining%60).toFixed(2).padStart(5,'0');
 const world=new Map();function transform(o){if(world.has(o.guid))return world.get(o.guid);const v=states.get(o.guid),p=nodes.get(o.parent),parent=p?transform(p):{m:idmat(),c:[255,255,255,255],z:0};const [x,y,z,q]=v.slice(10,14),a=1-2*(y*y+z*z),b=2*(x*y+z*q),c=2*(x*y-z*q),d=1-2*(x*x+z*z),px=v[4],py=v[5];const local=[a*v[14],b*v[14],c*v[15],d*v[15],v[7]+px-a*px-c*py,v[8]+py-b*px-d*py];const n={m:mul(parent.m,local),c:parent.c.map((q,i)=>clamp(v[i],0,255)*q/255),z:parent.z+v[9]};world.set(o.guid,n);return n}
 const unavailable=[1011613,1028336,1028520,1077457];
 const visible=D.objects.filter(o=>o.kind!==5&&!unavailable.some(id=>descendants(o.guid,id))&&roots.some(id=>descendants(o.guid,id)));visible.sort((a,b)=>transform(a).z-transform(b).z);bounds=[];
 for(const o of visible){const v=states.get(o.guid),n=transform(o);if(n.c[3]<.1||o.flags&8)continue;ctx.save();ctx.translate(cx,cy);ctx.scale(S,S);ctx.transform(...n.m);ctx.globalAlpha=n.c[3]/255;if(o.kind===2)glyphs(o,v,n.c);else picture(o,v,n.c);ctx.restore();const [a,b,c,d,x,y]=n.m;if(o.kind!==2)bounds.push({id:o.guid,name:o.name||o.resource,x:cx+(x-(Math.abs(a)+Math.abs(c))/2)*S,y:cy+(y-(Math.abs(b)+Math.abs(d))/2)*S,w:(Math.abs(a)+Math.abs(c))*S,h:(Math.abs(b)+Math.abs(d))*S})}
 window.nativeReference={bounds,source:D.source,mode:current,logicalHeight:480,objects:D.objects.length,live:!!api};if(!api)document.getElementById('measure').textContent=`${W} × ${H} · ${S.toFixed(3)} px / native unit · ${wide?'native WIDE script':'native 4:3 context'} · Original assets / FEng tracks; web-game parity unverified`;
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
})();
