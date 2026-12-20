// LCD Cluster — green monochrome motorsport dashboard, original SVG drawing.
(function(){
 'use strict';
 const R=globalThis.WidgetGarageRuntime,{clamp,f1,attr,text,seg7,setSeg7}=R.h;
 const ID='lcdcluster',K=.43,O=[1420,800];
 const palette={base:'#a4d600',dark:'#181b17',line:'#565b51',light:'#30362a',text:'#15220c',accent:'#19330b',warn:'#ff3547',glow:'#65f887',nitro:'#ffce39'};
 const colors=Object.fromEntries(Object.entries({lcd:'base',ink:'dark',edge:'line',off:'light',text:'text',accent:'accent',red:'warn',green:'glow',amber:'nitro'}).map(([k,r])=>[k,[r,palette[r]]]));
 const pick=(...keys)=>Object.fromEntries(keys.map(k=>[k,colors[k]]));
 const part=p=>({k:K,at:[O[0]+p.box[0]*K,O[1]+p.box[1]*K],...p});
 const label=(x,y,s,size=25)=>`<text x="${x}" y="${y}" font-size="${size}" font-family="Arial,sans-serif" font-weight="700" fill="var(--text)">${s}</text>`;
 const customFont="data:font/woff;base64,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";
 const screen='M105 201L302 83Q318 73 337 73H668Q688 73 704 83L898 201Q919 216 919 244V452Q919 464 904 464H96Q81 464 81 452V244Q81 217 105 201Z';
 const bez=(t,a,b,c,d)=>(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d;
 const point=(t,r=1)=>{const u=(1-r)/.16,x=bez(t,103,135,400,695),y=bez(t,300,130,45,110);return [x+(bez(t,154,179,410,674)-x)*u,y+(bez(t,300,170,100,160)-y)*u]};
 const cell=(key,n,x,y,w,h,gap)=>`<g fill="var(--text)">${seg7(key,n,x,y,w,h,gap,0)}</g>`;
 const bar=(pos,vertical)=>{
  const th=24,r=vertical?6:8,len=pos.len,box=vertical?[pos.x-8,pos.y-len-12,190,len+24]:[pos.x-12,pos.y-48,len+24,84];
  const point=f=>vertical?[pos.x+12,pos.y-len*f]:[pos.x+len*f,pos.y+12];
  const col=i=>i<24?'line':i<30?'good':i<36?'perfect':'over';
  return {kind:'shift',k:1,at:box.slice(0,2),box,show:'drag',minText:20,colors:{...pick('ink','edge'),line:[null,'#eef7ff'],...R.h.ZONE_COLORS},svg:()=>{
   let s=vertical?`<rect x="${pos.x}" y="${pos.y-len-12}" width="24" height="${len+24}" rx="12" fill="var(--ink)" stroke="var(--edge)" stroke-width="2"/>`:`<rect x="${pos.x-12}" y="${pos.y}" width="${len+24}" height="24" rx="12" fill="var(--ink)" stroke="var(--edge)" stroke-width="2"/>`;
   for(let i=0;i<40;i++){const [x,y]=point(i/39);s+=`<circle data-p="led${i}" cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="var(--${col(i)})" opacity=".15"/>`;}
   for(const [word,a,b] of [['GOOD',.6,.75],['PERFECT',.75,.9],['OVER REV',.9,1]]){
    const [x,y]=point((a+b)/2),[ax,ay]=point(a),[bx,by]=point(b);
    s+=vertical?`<path d="M${pos.x+32} ${ay}h10V${by}h-10" fill="none" stroke="var(--line)" stroke-width="1.5"/><text x="${pos.x+49}" y="${y+6}" font-family="Arial" font-size="20" fill="var(--line)">${word}</text>`:`<path d="M${ax} ${pos.y-9}v-6H${bx}v6" fill="none" stroke="var(--line)" stroke-width="1.5"/><text x="${x}" y="${pos.y-25}" text-anchor="middle" font-family="Arial" font-size="20" fill="var(--line)">${word}</text>`;
   }return s;
  },update(p,c,v){
   const [g,pf,ov]=c.zones||R.h.zonesOf(),lo=g*.7,hi=ov+.05,ratio=c.gear>0?c.rpm/Math.max(1,c.redline):0;
   const f=ratio<g?.6*clamp((ratio-lo)/(g-lo),0,1):ratio<pf?.6+.15*(ratio-g)/(pf-g):ratio<ov?.75+.15*(ratio-pf)/(ov-pf):.9+.1*clamp((ratio-ov)/(hi-ov),0,1);
   for(let i=0;i<40;i++)attr(v,'led'+i,p['led'+i],'opacity',f>0&&(i/39<=f||i===24&&ratio>=g||i===30&&ratio>=pf||i===36&&ratio>ov)?'1':'.15');
  }};
 };
 const parts={
 rim:part({kind:'deco',box:[0,0,1000,550],colors:pick('ink','edge'),svg:()=>'<path d="M26 166L251 17Q270 4 293 4H707Q730 4 749 17L974 166Q996 181 996 214V512Q996 546 962 546H38Q4 546 4 512V214Q4 181 26 166Z" fill="var(--ink)" stroke="var(--edge)" stroke-width="7"/><g fill="var(--edge)"><circle cx="35" cy="285" r="11"/><circle cx="35" cy="380" r="11"/><circle cx="965" cy="285" r="11"/><circle cx="965" cy="380" r="11"/></g>'}),
 dial:part({kind:'deco',box:[75,65,850,405],colors:pick('lcd','edge'),svg:()=>`<path d="${screen}" fill="var(--lcd)" stroke="var(--edge)" stroke-width="6"/>`}),
 rpmbar:part({kind:'rpm',box:[90,65,620,245],colors:pick('text','off'),svg:()=>Array.from({length:36},(_,i)=>{let d='';for(let j=0;j<3;j++){const t=(i*3+j)/107,[x,y]=point(t),[u,w]=point(t,.84);d+=`M${f1(x)} ${f1(y)}L${f1(u)} ${f1(w)}`;}return `<path data-p="r${i}" d="${d}" stroke="var(--text)" stroke-width="3"/>`;}).join(''),update(p,c,v){let count=Math.round(clamp(c.rpm/Math.max(1000,c.dialMax),0,1)*36);for(let i=0;i<36;i++)attr(v,'r'+i,p['r'+i],'opacity',i<count?'1':'.13');}}),
 scale:part({kind:'rpm',box:[140,120,650,220],minText:25,colors:pick('text'),svg:()=>'<g data-p="scale"/>'+`<g font-style="italic">${label(712,155,'RPM')+label(712,183,'x1000',23)}</g>`,update(p,c,v){if(v.cache.max===c.dialMax)return;v.cache.max=c.dialMax;let line='';for(let j=0;j<=96;j++){const [x,y]=point(j/96,.79);line+=(j?'L':'M')+f1(x)+' '+f1(y);}let s=`<path d="${line}" fill="none" stroke="var(--text)" stroke-width="2"/>`;for(let i=0;i<=8;i++){const t=i/8,[x,y]=point(t,.82),[u,w]=point(t,.765),[nx,ny]=point(t,.72);s+=`<path d="M${f1(x)} ${f1(y)}L${f1(u)} ${f1(w)}" stroke="var(--text)" stroke-width="2"/><text x="${f1(nx)}" y="${f1(ny+11)}" text-anchor="middle" font-size="25" font-family="Arial" font-weight="700" font-style="italic" fill="var(--text)">${Math.round(i*c.dialMax/8000)}</text>`;}p.scale.innerHTML=s;}}),
 speed:part({kind:'speed',box:[428,216,250,138],colors:pick('text'),svg:()=>cell('s',3,438,221,65,123,14),update(p,c,v){setSeg7(v,'s',3,String(Math.round(clamp(c.speed,0,999))));}}),
 unit:part({kind:'speed',box:[678,313,95,34],minText:25,colors:pick('text'),svg:()=>'<text data-p="t" x="681" y="339" font-size="25" font-family="Arial" font-weight="700" fill="var(--text)">KM/H</text>',update(p,c,v){text(v,'t',p.t,c.unitText);}}),
 gear:part({kind:'gear',box:[760,230,110,127],colors:pick('text'),svg:()=>label(762,254,'GEAR')+cell('g',1,779,267,52,80,0),update(p,c,v){setSeg7(v,'g',1,c.gearText);}}),
 nitrous:part({kind:'nitrous',box:[295,216,130,77],minText:25,colors:pick('text'),when:c=>c.hasNos,svg:()=>label(300,241,'NOS')+cell('n',3,300,252,24,35,5)+label(397,283,'%',25),update(p,c,v){setSeg7(v,'n',3,String(Math.round(c.nos*100)));}}),
 boost:part({kind:'boost',box:[295,289,160,65],minText:25,colors:pick('text'),when:c=>c.turbo,svg:()=>label(300,314,'BOOST')+'<text data-p="t" x="300" y="348" font-size="25" font-family="monospace" fill="var(--text)">0.00 BAR</text>',update(p,c,v){text(v,'t',p.t,(c.c.boost||0).toFixed(2)+' BAR');}}),
 delta:part({kind:'delta',box:[100,345,300,115],minText:25,colors:{...pick('text'),fast:colors.text,slow:colors.text},when:c=>c.delta!==null,svg:()=>label(110,371,'BEST TIME')+`<g data-p="d" fill="var(--text)">${seg7('x',1,110,382,35,66,0,0)}${seg7('y',1,163,382,40,66,0,0)}<rect x="218" y="440" width="7" height="7"/>${seg7('z',2,240,382,40,66,23,0)}</g>`,update(p,c,v){if(c.delta===null)return;const t=Math.abs(clamp(c.delta,-9.99,9.99)).toFixed(2);setSeg7(v,'x',1,c.delta<0?'-':'+');setSeg7(v,'y',1,t[0]);setSeg7(v,'z',2,t.slice(2));}}),
 clock:part({kind:'clock',box:[515,345,390,115],minText:25,colors:pick('text'),svg:()=>`<g id="clock">${label(530,371,'CLOCK')}<g fill="var(--text)">${seg7('h',2,530,382,40,66,17,0)}${seg7('m',2,665,382,40,66,17,0)}${seg7('c',2,800,382,40,66,17,0)}<path d="M645 401h7v7h-7ZM645 427h7v7h-7ZM780 401h7v7h-7ZM780 427h7v7h-7Z"/></g></g>`,update(p,c,v){const sec=Math.floor(Date.now()/1000);if(v.cache.clockSecond===sec)return;v.cache.clockSecond=sec;const now=new Date(sec*1000);setSeg7(v,'h',2,String(now.getHours()).padStart(2,'0'));setSeg7(v,'m',2,String(now.getMinutes()).padStart(2,'0'));setSeg7(v,'c',2,String(now.getSeconds()).padStart(2,'0'));}}),
 customtext:part({kind:'customtext',box:[205,492,590,43],minText:25,colors:{line:['base',palette.base]},svg:()=>`<style>@font-face{font-family:LCDClusterLabel;src:url("${customFont}");font-display:block}</style><g id="customtext"><text data-p="t" x="500" y="525" text-anchor="middle" font-size="36" font-family="LCDClusterLabel,monospace" font-weight="400" letter-spacing="3" style="text-transform:uppercase" fill="var(--line)">LCD CLUSTER</text></g>`,update(p,c,v){const value=String(c.settings.customText??'LCD CLUSTER').slice(0,32).toUpperCase();if(v.cache.customtextValue===value)return;v.cache.customtextValue=value;text(v,'customtext',p.t,value);if(value.length>22){p.t.setAttribute('textLength','560');p.t.setAttribute('lengthAdjust','spacingAndGlyphs');}else{p.t.removeAttribute('textLength');p.t.removeAttribute('lengthAdjust');}}}),
 lamps:part({kind:'lamps',box:[107,490,785,35],colors:pick('green'),svg:()=>'<path data-p="l" d="M112 508L132 494V502H151V514H132V522Z" fill="var(--green)"/><path data-p="r" d="M888 508L868 494V502H849V514H868V522Z" fill="var(--green)"/>',update(p,c,v){attr(v,'l',p.l,'opacity',c.sigL?'1':'.15');attr(v,'r',p.r,'opacity',c.sigR?'1':'.15');}}),
 shiftlamp:part({kind:'shift',box:[120,0,760,148],colors:pick('green','amber','red'),svg:()=>[0,1,2,3,4,5,6,7].map(i=>{let j=i%4,x=i<4?154+j*36:846-j*36,y=137-j*24;return `<circle data-p="l${i}" cx="${x}" cy="${y}" r="10" fill="var(--${j<2?'green':j===2?'amber':'red'})"/>`}).join(''),update(p,c,v){for(let i=0;i<8;i++){let j=i%4;attr(v,'l'+i,p['l'+i],'opacity',j===3?(c.shift?'1':'.18'):(c.rpm/c.redline> .6+j*.12?'1':'.18'));}}}),
 shift:bar(R.h.DRAG_TOP,false),shiftleft:bar(R.h.DRAG_LEFT,true)
 };

 // MW instruments: every housing, label, icon, readout and charge track is independent.
 const mwGroups={};
 const mwSample={speedbreaker:.75,bust:.30,evade:.65,tollbooth:42.6,speedtrap:684/3.6};
 const value=(c,key)=>{
  const actual=key==='speedbreaker'?c.c.mw?.breaker?.charge:key==='bust'?c.c.mw?.pursuit?.bustProgress:key==='evade'?c.c.mw?.pursuit?.evadeProgress:key==='tollbooth'?c.c.mw?.tollbooth?.remaining:c.c.mw?.speedtrap?.totalSpeed;
  return actual??(c.preview?mwSample[key]:0);
 };
 const active=(c,key)=>c.game==='mw'&&(c.preview||(key==='speedbreaker'?!!c.c.mw?.breaker:key==='pursuit'?!!c.c.mw?.pursuit&&(c.c.mw.pursuit.bustProgress>0||c.c.mw.pursuit.evadeProgress>0||c.c.police?.on):c.raceKind===key));
 const origins={speedbreaker:[1600,680],pursuit:[1560,290],tollbooth:[1690,66],speedtrap:[1690,170]};
 const mwScale={speedbreaker:.32,pursuit:.40,tollbooth:.27,speedtrap:.27};
 const add=(group,suffix,name,box,svg,update)=>{
  const key=suffix?group+'_'+suffix:group, [ox,oy]=origins[group], k=mwScale[group];
  parts[key]={kind:'mwinfo',mwGroup:group,mwName:name,k,at:[ox+box[0]*k,oy+box[1]*k],box,colors:pick('ink','edge','lcd','text','off'),svg,when:c=>active(c,group),...(update?{update}:{})};
  (mwGroups[group]??=[]).push(key);
 };
 const housing=(g,w,h)=>{
  add(g,'','Housing',[0,0,w,h],()=>`<path d="M4 61L78 7Q85 3 98 3H${w-98}Q${w-85} 3 ${w-78} 7L${w-4} 61V${h-19}Q${w-4} ${h-3} ${w-22} ${h-3}H22Q4 ${h-3} 4 ${h-19}Z" fill="var(--ink)" stroke="var(--edge)" stroke-width="6"/>`);
  add(g,'screen','LCD background',[26,53,w-52,h-78],()=>`<rect x="29" y="56" width="${w-58}" height="${h-84}" rx="25" fill="var(--lcd)" stroke="var(--edge)" stroke-width="6"/>`);
 };
 const word=(g,key,name,x,y,word,size=26)=>add(g,key,name,[x,y-size,word.length*size*.7,size+5],()=>label(x,y,word,size));
 const digits=(g,key,name,x,y,n,w,h,gap,read)=>add(g,key,name,[x,y,n*w+(n-1)*gap,h],()=>cell('v',n,x,y,w,h,gap),(p,c,v)=>setSeg7(v,'v',n,read(c)));
 const meter=(g,key,source,x,y,w,h)=>add(g,key,'Charge segments',[x,y,w,h],()=>Array.from({length:20},(_,i)=>`<rect data-p="v${i}" x="${x+i*w/20}" y="${y}" width="${w/20-4}" height="${h}" fill="var(--text)"/>`).join(''),(p,c,v)=>{const count=Math.round(clamp(value(c,source),0,1)*20);for(let i=0;i<20;i++)attr(v,'v'+i,p['v'+i],'opacity',i<count?'1':'.13');});
 const icon=(g,key,name,x,y,d)=>add(g,key,name,[x,y,48,48],()=>`<path d="${d}" fill="var(--text)"/>`);
 housing('speedbreaker',720,280);
 word('speedbreaker','label','Label',49,109,'SPEEDBREAKER',27);
 icon('speedbreaker','icon','Hourglass',49,151,'M49 151h42v8h-5v7l-12 9 12 10v7h5v8H49v-8h5v-7l12-10-12-9v-7h-5Zm13 8v5l8 6 8-6v-5Zm0 29v4h16v-4l-8-7Z');
 meter('speedbreaker','bar','speedbreaker',104,157,340,43);
 digits('speedbreaker','value','Charge value',465,98,3,48,108,10,c=>String(Math.round(clamp(value(c,'speedbreaker'),0,1)*100)).padStart(3,' '));
 word('speedbreaker','unit','Percent',635,199,'%',31);
 housing('pursuit',720,280);
 for(const [key,y] of [['bust',78],['evade',159]]){
  word('pursuit',key+'label',key==='bust'?'Bust label':'Evade label',104,y+20,key.toUpperCase(),24);
  meter('pursuit',key+'bar',key,104,y+32,430,33);
  digits('pursuit',key+'value',key==='bust'?'Bust value':'Evade value',555,y+27,3,25,40,5,c=>String(Math.round(value(c,key)*100)).padStart(3,' '));
  word('pursuit',key+'unit','Percent',647,y+64,'%',24);
 }
 icon('pursuit','busticon','Lock',48,100,'M48 119h44v30H48Zm7-2v-8a15 15 0 0 1 30 0v8h-7v-8a8 8 0 0 0-16 0v8Zm12 11v12h6v-12Z');
 icon('pursuit','evadeicon','Exit',48,182,'M48 182h42v7H56v35h-8Zm14 10 29-8v43l-29-8Z');
 housing('tollbooth',630,280);
 word('tollbooth','label','Label',162,103,'TOLLBOOTH',28);
 icon('tollbooth','icon','Gate',69,72,'M69 77h14v43H69Zm14 0 54-14 3 9-57 14ZM66 120h22v6H66Z');
 digits('tollbooth','minutes','Minutes',78,130,2,57,79,10,c=>String(Math.floor(Math.max(0,value(c,'tollbooth'))/60)).padStart(2,'0'));
 digits('tollbooth','seconds','Seconds',240,130,2,57,79,10,c=>String(Math.floor(Math.max(0,value(c,'tollbooth')))%60).padStart(2,'0'));
 digits('tollbooth','tenths','Tenths',422,130,1,57,79,0,c=>String(Math.floor(Math.max(0,value(c,'tollbooth'))*10)%10));
 add('tollbooth','punctuation','Timer punctuation',[215,150,194,59],()=>'<path d="M215 150h7v7h-7Zm0 29h7v7h-7Zm187 23h7v7h-7Z" fill="var(--text)"/>');
 word('tollbooth','remaining','Remaining label',205,245,'REMAINING',23);
 housing('speedtrap',630,280);
 word('speedtrap','label','Label',165,103,'SPEEDTRAP',28);
 icon('speedtrap','icon','Camera',68,75,'M68 75h49v34H68Zm7 7v20h35V82Zm8 2h15v16H83Zm3 27h13v13H86Z');
 digits('speedtrap','value','Total speed',204,129,4,48,91,9,c=>String(Math.round(value(c,'speedtrap')*(c.mph?2.236936:3.6))).padStart(4,' '));
 word('speedtrap','total','Total label',58,207,'TOTAL',25);
 add('speedtrap','unit','Speed unit',[450,216,125,30],()=>'<text data-p="t" x="512" y="240" text-anchor="middle" font-size="24" font-family="Arial" font-weight="700" fill="var(--text)">KM/H</text>',(p,c,v)=>text(v,'t',p.t,c.unitText));
 const presets={original:{},midnight:{base:'#183c4c',text:'#d3ffff'},ice:{base:'#cce9ee',text:'#122d3a'},rose:{base:'#d799bf',text:'#32102b'},sunset:{base:'#e5a84d',text:'#301909'},gold:{base:'#cfb960',text:'#29230b'},mono:{base:'#c5c8c0',text:'#171a16'},candy:{base:'#efa4ff',text:'#361448'}};
 R.addSet({id:ID,name:'LCD Cluster',order:62,credit:{name:'awesomeBunny69',work:'LCD Cluster concept',role:'idea',url:''},palette,parts,palettes:presets,themes:{original:{palette:{}}},layout:[{folder:'folder.readout',children:['speed','unit','gear','nitrous','boost','delta','clock','customtext','lamps']},{folder:'folder.scale',children:['scale','rpmbar','shiftlamp']},{folder:'folder.housing',children:['dial','rim']}]});
})();
