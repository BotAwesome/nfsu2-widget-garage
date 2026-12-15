// CRT Green — original all-vector interpretation of the green television-style concept.
// DE: Grüner Röhrenbildschirm mit Segmenttempo, Drehzahlbogen und ruhigen Kontrolllampen.
// EN: Green CRT display with segmented speed, an RPM arc and steady status lamps.
(function () {
  'use strict';
  const R = globalThis.WidgetGarageRuntime;
  const { clamp, f1, pt, arc, attr, text, seg7, setSeg7 } = R.h;
  const ID='crtgreen', ORIGIN=[1492,786];
  const part=(p)=>({k:1,at:[ORIGIN[0]+p.box[0],ORIGIN[1]+p.box[1]],...p});
  const palette={"base": "#12221a", "dark": "#090e0b", "line": "#96f956", "light": "#a2b3a5", "text": "#a3ff6a", "accent": "#86ee38", "warn": "#ef4234", "glow": "#b9ff6c", "nitro": "#e4b144"};
  const colors={face:['base',palette.base],ink:['dark',palette.dark],line:['line',palette.line],fill:['light',palette.light],
    digits:['text',palette.text],needle:['accent',palette.accent],red:['warn',palette.warn],glow:['glow',palette.glow],on:['nitro',palette.nitro]};
  const FONT='font-family="Consolas, Courier New, monospace" font-weight="700"';
  const A0=211, SWEEP=118, CX=205, CY=170;
  const angleOf=(c,rpm)=>A0+SWEEP*clamp(rpm/Math.max(1000,c.dialMax),0,1);
  const DEFS=`<linearGradient id="crtgreen-metal" x2="0" y2="1"><stop stop-color="#ffffff" stop-opacity=".25"/>
    <stop offset=".5" stop-color="#000000" stop-opacity=".1"/><stop offset="1" stop-color="#ffffff" stop-opacity=".1"/></linearGradient>
    <pattern id="crtgreen-lines" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0 H4" stroke="#000000" stroke-opacity=".16"/></pattern>`;
  const parts={
    housing:part({kind:'deco',box:[0,0,410,262],colors,
      svg:()=>`<rect x="2" y="2" width="406" height="258" rx="41" fill="var(--ink)" stroke="var(--fill)" stroke-width="2"/>
        <rect x="5" y="5" width="400" height="252" rx="38" fill="url(#crtgreen-metal)"/>
        <rect x="32" y="19" width="346" height="187" rx="34" fill="var(--face)" stroke="var(--ink)" stroke-width="5"/>
        <rect x="38" y="25" width="334" height="175" rx="28" fill="var(--ink)" stroke="var(--line)" stroke-width=".8"/>
        <rect x="38" y="25" width="334" height="175" rx="28" fill="url(#crtgreen-lines)"/>
        <path d="M54 38 Q202 13 354 38" fill="none" stroke="var(--glow)" stroke-opacity=".15" stroke-width="5"/>
        ${[18,392].flatMap(x=>[40,119,196].map(y=>`<circle cx="${x}" cy="${y}" r="7" fill="var(--ink)" stroke="var(--fill)" stroke-width=".8"/><path d="M${x-3} ${y}H${x+3}" stroke="var(--fill)" stroke-width="1"/>`)).join('')}`,
    }),
    scale:part({kind:'rpm',box:[55,22,300,105],minText:10,colors,
      svg:()=>'<g data-p="scale"></g><path data-p="fill" fill="none" stroke="var(--line)" stroke-width="8"/>',
      update(p,c,v){
        const key=`${c.dialMax}|${c.redline}`;
        if(v.cache.scaleKey!==key){
          v.cache.scaleKey=key; let s='';
          for(let rpm=0;rpm<=c.dialMax;rpm+=500){
            const a=angleOf(c,rpm),major=rpm%1000===0,[x,y]=pt(CX,CY,129,a),[u,w]=pt(CX,CY,major?117:123,a);
            s+=`<path d="M${f1(x)} ${f1(y)}L${f1(u)} ${f1(w)}" stroke="${rpm>=c.redline?'var(--red)':'var(--line)'}" stroke-width="${major?2.3:1.2}"/>`;
            if(major){const [tx,ty]=pt(CX,CY,141,a);s+=`<text x="${f1(tx)}" y="${f1(ty+4)}" text-anchor="middle" fill="var(--line)" font-size="11" ${FONT}>${rpm/1000}</text>`;}
          }
          s+='<text x="205" y="88" text-anchor="middle" fill="var(--line)" font-size="10" '+FONT+'>RPM ×1000</text>';
          p.scale.innerHTML=s;
        }
        const a=angleOf(c,c.rpm);
        attr(v,'fill',p.fill,'d',a<=A0?'':arc(CX,CY,111,A0,a));
      },
    }),
    needle:part({kind:'rpm',box:[54,25,302,107],colors,
      svg:()=>'<g data-p="n"><path d="M127 -4 L139 -4 L133 6 Z" fill="var(--needle)"/></g>',
      update(p,c,v){attr(v,'n',p.n,'transform',`translate(${CX} ${CY}) rotate(${f1(angleOf(c,c.rpm))})`);},
    }),
    speed:part({kind:'speed',box:[97,110,184,60],colors,
      svg:()=>`<g fill="var(--digits)">${seg7('s',3,104,115,47,49,12,0)}</g>`,
      update(p,c,v){setSeg7(v,'s',3,String(Math.round(clamp(c.speed,0,999))));},
    }),
    unit:part({kind:'speed',box:[280,144,76,21],minText:14,colors,
      svg:()=>`<text data-p="t" x="285" y="160" fill="var(--line)" font-size="14" ${FONT}>KM/H</text>`,
      update(p,c,v){text(v,'t',p.t,c.unitText);},
    }),
    gear:part({kind:'gear',box:[290,102,58,33],minText:24,colors,
      svg:()=>`<rect x="292" y="104" width="52" height="29" rx="5" fill="var(--face)" stroke="var(--line)" stroke-width="1"/>
        <text data-p="t" x="318" y="128" text-anchor="middle" fill="var(--line)" font-size="24" ${FONT}>N</text>`,
      update(p,c,v){text(v,'t',p.t,c.gearText);},
    }),
    boost:part({kind:'boost',box:[42,215,145,35],minText:10,colors,
      svg:()=>`<text x="44" y="227" fill="var(--on)" font-size="10" ${FONT}>BOOST</text>
        <rect x="84" y="218" width="98" height="12" rx="2" fill="var(--ink)" stroke="var(--on)" stroke-width="1"/>
        <rect data-p="fill" x="85" y="219" width="0" height="10" fill="var(--on)"/>
        <path d="M133 217 V232" stroke="var(--fill)" stroke-width="1"/>
        <text x="85" y="244" fill="var(--fill)" font-size="10" ${FONT}>−</text><text x="179" y="244" fill="var(--fill)" font-size="10" ${FONT}>+</text>`,
      when:c=>c.turbo,
      update(p,c,v){attr(v,'fill',p.fill,'width',f1(96*clamp(c.boost,0,1)));},
    }),
    nitrous:part({kind:'nitrous',box:[214,215,151,35],minText:10,colors,
      svg:()=>`<text x="214" y="227" fill="var(--on)" font-size="10" ${FONT}>N₂O</text>
        <rect x="244" y="218" width="116" height="12" rx="2" fill="var(--ink)" stroke="var(--on)" stroke-width="1"/>
        <rect data-p="fill" x="245" y="219" width="0" height="10" fill="var(--on)"/>
        <text data-p="t" x="360" y="244" text-anchor="end" fill="var(--on)" font-size="10" ${FONT}>0%</text>`,
      when:c=>c.hasNos,
      update(p,c,v){const n=clamp(c.nos,0,1);attr(v,'fill',p.fill,'width',f1(114*n));text(v,'t',p.t,`${Math.round(n*100)}%`);},
    }),
    shiftlamp:part({kind:'shift',box:[376,56,30,44],minText:10,colors,
      svg:()=>`<circle cx="390" cy="70" r="11" fill="var(--ink)" stroke="var(--fill)" stroke-width="1.5"/>
        <circle data-p="l" cx="390" cy="70" r="8" fill="var(--red)" opacity="0"/>
        <text x="390" y="94" text-anchor="middle" fill="var(--fill)" font-size="10" font-family="Arial,sans-serif">SHIFT</text>`,
      update(p,c,v){attr(v,'l',p.l,'opacity',c.shift?'1':'0');},
    }),
    lamps:part({kind:'lamps',box:[116,173,179,21],colors,
      svg:()=>`<rect x="117" y="174" width="178" height="19" rx="5" fill="var(--face)"/>
        <path data-p="l" d="M128 183 L140 177 V189 Z"/>
        <path data-p="r" d="M283 183 L271 177 V189 Z"/>
        <path data-p="b" d="M193 177 Q205 177 205 183 Q205 189 193 189 Z M210 178 H219 M210 183 H219 M210 188 H219" stroke-width="1.6"/>`,
      update(p,c,v){for(const [k,on] of [['l',c.sigL],['r',c.sigR],['b',c.beam>=2]]){attr(v,k,p[k],'fill','var(--on)');attr(v,k,p[k],'stroke','var(--on)');attr(v,k,p[k],'opacity',on?'1':'0.12');}},
    }),
  };
  R.addSet({id:ID,name:'CRT Green',order:59,defs:DEFS,palette,
    themes:{original:{palette:{}},amber:{palette:{line:'#ffc255',text:'#ffd57b',accent:'#f8ad39',glow:'#ffe2a1',nitro:'#f3b84b'}},
      blue:{palette:{line:'#65c9f3',text:'#b0e8ff',accent:'#54c5ee',glow:'#a7e4ff',nitro:'#6ad1f3'}}},
    palettes:{original:{},green:{base:'#12221a',line:'#96f956',text:'#a3ff6a',accent:'#86ee38'},
      amber:{base:'#251b0e',line:'#ffcb68',text:'#ffe09a',accent:'#ffbd40',nitro:'#efb856'}},
    layout:[{folder:'folder.readout',children:['unit','gear','speed','lamps','shiftlamp']},
      {folder:'folder.scale',children:['needle','scale']},{folder:'folder.gauges',children:['boost','nitrous']},
      {folder:'folder.housing',children:['housing']}],parts});
})();
