// Isolate each native drawable using the existing source renderer. No game files change.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('C:/Games/NFSU 2/nfsu2-xyz/radar-ocr/node_modules/playwright-core');
const root=path.resolve(__dirname,'..'),out=path.join(root,'reports/native-mw/element-snapshots');
const slug=s=>s.toLowerCase().replace(/[^a-z0-9._-]+/g,'-');
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const data=JSON.parse(fs.readFileSync(path.join(root,'reports/native-mw/reference/assets.json'),'utf8'));
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const requested=process.argv[2];
 const manifest=requested&&fs.existsSync(path.join(out,'manifest.json'))?JSON.parse(fs.readFileSync(path.join(out,'manifest.json'),'utf8')):{method:'INIT resource specimens, source RGB multiplication, forced inspection opacity; native masks and UVs; not a retail gameplay state',elements:[],structural:[],unresolved:[]};
 if(requested)for(const key of ['elements','structural','unresolved'])manifest[key]=manifest[key].filter(e=>e.package!==requested);
 try{
  const page=await browser.newPage();
  await page.setContent('<canvas></canvas>');
  await page.addScriptTag({path:path.join(root,'tools/native-mw-engine.js')});
  await page.evaluate(async data=>{window.data=data;window.engine=new NativeMWEngine(document.querySelector('canvas'),data);await engine.load()},data);
  for(const name of Object.keys(data.packages).filter(n=>!requested||n===requested)){
   const result=await page.evaluate(name=>{
    const E=NativeMWEngine,D=data,pack=D.packages[name],nodes=new Map(pack.objects.map(o=>[o.guid,o])),states=new Map(pack.objects.map(o=>[o.guid,engine.state(o,0)])),world=new Map(),elements=[],structural=[],unresolved=[];
    const get=o=>{if(world.has(o.guid))return world.get(o.guid);const parent=nodes.get(o.parent),p=parent?get(parent):{m:E.identity(),c:[255,255,255,255]},v=states.get(o.guid);const w={m:E.multiply(p.m,engine.local(v)),c:v.slice(0,4).map((x,i)=>Math.max(0,Math.min(255,x))*p.c[i]/255)};world.set(o.guid,w);return w};
    const aliases={'TAC_FILL_00.TGA':'TACH_FILL_00.tga','RPM_NEEDLE.TGA':'TACH_NEEDLE_00.tga','TURBO_NEEDLE.TGA':'TURBO_NEEDLE_00.tga','TURBO_LINES.TGA':'TURBO_LINES_00.tga','3RDPERSON_8000LINES.TGA':'8000_LINES_00.tga'};
    for(const o of pack.objects){
     const w=get(o),v=states.get(o.guid),base={package:name,guid:o.guid,name:o.name,hash:o.hash,kind:o.kind,parent:o.parent,resource:o.resource,flags:o.flags,worldMatrix:w.m,worldRGBA_BGRA:w.c,position:o.position,pivot:o.pivot,size:o.size,scripts:o.scripts.map(s=>({id:s.id,name:s.name,length:s.length})),visibility:'isolated specimen; alpha forced visible; source opacity retained in worldRGBA_BGRA'};
     if(o.kind===5){structural.push(base);continue}
     if(![1,2,9,11,12].includes(o.kind)){unresolved.push({...base,reason:'unsupported native surface type'});continue}
     const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
     let W,H,origin=[0,0],pixelToObjectMatrix,ok;
     o.previewText=undefined;o.previewMask=undefined;o.previewTile=null;o.previewResource=aliases[o.resource.toUpperCase()];
     const resource=o.previewResource||o.resource;
     if(o.kind===2){
      const key=engine.hash(o.resource.replace(/\.[^.]*$/,'')),font=D.fonts[key]||D.fonts[D.fontAliases?.[key]];
      if(!font||!engine.images.has(font.textureHash)){unresolved.push({...base,reason:'original font or font atlas unavailable'});continue}
      const text=(!(o.flags&2)&&o.label?D.localization[o.label]:null)??o.text??'',missing=[...new Set([...text.replace(/[\r\n^]/g,'')].filter(c=>!font.glyphs[c.codePointAt(0)]))];
      if(missing.length){unresolved.push({...base,reason:'original font lacks characters',characters:missing});continue}
      const lines=text.replace(/\^/g,'\n').split(/\r?\n/),width=Math.max(1,...lines.map(s=>[...s].reduce((n,c)=>n+(font.glyphs[c.codePointAt(0)]?.[9]||0),0))),lh=font.ascent+font.descent+(o.leading||0);
      const wrappedLines=(o.justify&16)&&o.maxWidth>0?lines.reduce((n,s)=>n+Math.max(1,Math.ceil([...s].reduce((n,c)=>n+(font.glyphs[c.codePointAt(0)]?.[9]||0),0)/o.maxWidth)+1),0):lines.length;
      W=Math.ceil(Math.max(128,width*2+128));H=Math.ceil(Math.max(128,wrappedLines*lh*3+128));
      if(W>16384||H>16384){unresolved.push({...base,reason:'specimen size exceeds safe canvas limit'});continue}
      canvas.width=W;canvas.height=H;origin=[Math.ceil(W/2),Math.ceil(H/2)];ctx.translate(...origin);base.text=text;base.font=font.name;
      pixelToObjectMatrix=[1,0,0,1,-origin[0],-origin[1]];
     }else{
      const key=engine.hash(resource.replace(/\.[^.]*$/,'')),texture=resource.toUpperCase()==='TRACK_MAP.TGA'?engine.city:engine.images.get(key);
      if(!texture){unresolved.push({...base,reason:'original texture unavailable',resolvedResource:resource});continue}
      W=texture.width;H=texture.height;canvas.width=W;canvas.height=H;ctx.translate(W/2,H/2);ctx.scale(W,H);pixelToObjectMatrix=[1/W,0,0,1/H,-.5,-.5];
     }
     const previous=engine.ctx;engine.ctx=ctx;
     try{ok=o.kind===2?engine.text(o,w.c):engine.image(o,v,w.c)}finally{engine.ctx=previous}
     if(!ok){unresolved.push({...base,reason:'native renderer could not resolve original resource'});continue}
     if(o.kind===2){
      const pixels=ctx.getImageData(0,0,W,H).data;let left=W,top=H,right=0,bottom=0;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(pixels[(y*W+x)*4+3]){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1)}
      if(right>left&&bottom>top){
       if(left===0||top===0||right===W||bottom===H){unresolved.push({...base,reason:'text specimen touches capture boundary'});continue}
       const crop=document.createElement('canvas');crop.width=right-left;crop.height=bottom-top;crop.getContext('2d').drawImage(canvas,left,top,right-left,bottom-top,0,0,right-left,bottom-top);
       pixelToObjectMatrix[4]+=left;pixelToObjectMatrix[5]+=top;
       elements.push({...base,width:crop.width,height:crop.height,pixelToObjectMatrix,pngData:crop.toDataURL('image/png')});continue
      }
      // Intentionally blank native label: retain its metrics/origin, not fabricated content.
      const blank=document.createElement('canvas');blank.width=blank.height=1;
      elements.push({...base,width:1,height:1,pixelToObjectMatrix,blank:true,pngData:blank.toDataURL('image/png')});continue
     }
     elements.push({...base,width:W,height:H,pixelToObjectMatrix,resolvedResource:resource,pngData:canvas.toDataURL('image/png')});
    }
    return {elements,structural,unresolved};
   },name);
   const folder=path.join(out,slug(name));fs.mkdirSync(folder,{recursive:true});
   for(const e of result.elements){const png=slug(name)+'/'+e.guid+'.png';fs.writeFileSync(path.join(out,png),Buffer.from(e.pngData.split(',')[1],'base64'));delete e.pngData;manifest.elements.push({...e,png})}
   manifest.structural.push(...result.structural);manifest.unresolved.push(...result.unresolved);
   console.log(name,result.elements.length,'drawables,',result.structural.length,'groups,',result.unresolved.length,'unresolved');
  }
  fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest));
  console.log('Captured',manifest.elements.length,'individual elements;',manifest.unresolved.length,'explicitly unresolved');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
