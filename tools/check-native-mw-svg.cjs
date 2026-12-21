const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const crypto=require('node:crypto');
const {chromium}=require('C:/Games/NFSU 2/nfsu2-xyz/radar-ocr/node_modules/playwright-core');
const root=path.resolve(__dirname,'..'),out=path.join(root,'reports/native-mw/svg');
(async()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(out,'manifest.json'),'utf8'));
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const report={method:'Native-source-size raster comparison; Chromium for browser-sized SVGs and separately verified exact-color-normalized resvg for oversized photographic sources when present; every alpha/premultiplied pixel plus black/white composites',tolerance:1.01,entries:[],failures:[]};
 try{
  let page=await browser.newPage();await page.setContent('<title>Native SVG pixel checks</title>');
  const entries=process.env.NATIVE_SVG_ONLY?manifest.entries.filter(e=>e.svg.includes(process.env.NATIVE_SVG_ONLY)):manifest.entries;
  const fallbackFile=path.join(out,'large-svg-render-validation.json'),fallbacks=fs.existsSync(fallbackFile)?JSON.parse(fs.readFileSync(fallbackFile,'utf8')).checks:[];
  report.scope=process.env.NATIVE_SVG_ONLY?'diagnostic subset':'complete manifest';
  for(const e of entries){
   // Large HD source SVGs can retain decoded image/display-list caches. A fresh
   // isolated context bounds memory without changing the comparison or tolerance.
   if(report.entries.length>0&&report.entries.length%16===0){await page.close();page=await browser.newPage();await page.setContent('<title>Native SVG pixel checks</title>')}
   const xml=fs.readFileSync(path.join(out,e.svg),'utf8');
   const large=xml.length>8000000;
   if(large){const structural=JSON.parse(fs.readFileSync(path.join(out,'large-svg-structure-validation.json'),'utf8')).checks.find(c=>c.svg===e.svg);assert.equal(structural?.sha256,crypto.createHash('sha256').update(xml).digest('hex'),'Large SVG requires matching streaming structure validation')}
   const capture=(e.kind==='texture'&&['TACH_FILL_00','8000_LINES_00','TACH_NEEDLE_00','N20_ICON','OUTRUN_BACKING','RADAR_BACKING','HEAT_ICON','DRAG_RPM_10000_LINES'].includes(e.name))||(e.kind==='glyph'&&e.font==='tac_numbers'&&[48,56].includes(e.codepoint));
   let r;const fallback=large?fallbacks.find(f=>f.svg===e.svg&&f.sha256===crypto.createHash('sha256').update(xml).digest('hex')):null;
   if(fallback)r={...fallback.metrics};else r=await page.evaluate(async ({svg,original,width,height,xml,capture})=>{
    if(xml){const doc=new DOMParser().parseFromString(xml,'image/svg+xml');
    if(doc.querySelector('parsererror'))throw Error('Malformed SVG');
    if(doc.querySelector('image,text,filter,mask,use,foreignObject'))throw Error('Raster/text/filter/mask/reference node in vector artwork');
    const ids=[...doc.querySelectorAll('[id]')].map(x=>x.id);if(new Set(ids).size!==ids.length)throw Error('Duplicate SVG id');
    if([...doc.querySelectorAll('path,line,rect,circle,ellipse')].some(x=>!x.getAttribute('class')))throw Error('Shape missing named color class');}
    const load=async src=>{const im=new Image();im.src=src;await im.decode();return im};
    const [a,b]=await Promise.all([load(original),load(svg)]);
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(a,0,0,width,height);const A=c.getImageData(0,0,width,height).data;c.clearRect(0,0,width,height);c.drawImage(b,0,0,width,height);const B=c.getImageData(0,0,width,height).data;
    let maxAlpha=0,maxPremultiplied=0,maxComposite=0,changedPixels=0,sum=0;
    for(let i=0;i<A.length;i+=4){let changed=false;maxAlpha=Math.max(maxAlpha,Math.abs(A[i+3]-B[i+3]));
     for(let k=0;k<3;k++){const a=A[i+k]*A[i+3]/255,b=B[i+k]*B[i+3]/255,d=Math.abs(a-b);maxPremultiplied=Math.max(maxPremultiplied,d);sum+=d;const black=Math.abs(Math.round(a)-Math.round(b)),white=Math.abs(Math.round(a+255-A[i+3])-Math.round(b+255-B[i+3]));maxComposite=Math.max(maxComposite,black,white);if(d>1.01)changed=true}
     if(Math.abs(A[i+3]-B[i+3])>1.01)changed=true;if(changed)changedPixels++;
    }
    return {pixels:width*height,maxAlpha,maxPremultiplied,maxComposite,meanPremultiplied:sum/(width*height*3),changedPixels,...(capture?{rendered:canvas.toDataURL('image/png')}:{})};
   },{svg:'data:image/svg+xml;base64,'+Buffer.from(xml).toString('base64'),original:'data:image/png;base64,'+fs.readFileSync(path.join(out,e.original)).toString('base64'),width:e.width,height:e.height,xml:large?'':xml,capture});
   if(r.rendered){const target=path.join(out,e.svg.replace(/\.svg$/,'.svg-render.png'));fs.writeFileSync(target,Buffer.from(r.rendered.split(',')[1],'base64'));delete r.rendered}
   const entry={svg:e.svg,renderer:r.renderer||('Chromium '+browser.version()),...r};report.entries.push(entry);
   if(r.maxAlpha>1.01||r.maxPremultiplied>1.01||r.maxComposite>1)report.failures.push(entry);
   if(report.entries.length%100===0){console.log('Compared',report.entries.length,'/',manifest.entries.length);fs.writeFileSync(path.join(out,'validation-progress.json'),JSON.stringify({checked:report.entries.length,total:manifest.entries.length,failures:report.failures}))}
  }
  report.count=report.entries.length;report.pixels=report.entries.reduce((n,e)=>n+e.pixels,0);report.maxAlpha=Math.max(...report.entries.map(e=>e.maxAlpha));report.maxPremultiplied=Math.max(...report.entries.map(e=>e.maxPremultiplied));report.maxComposite=Math.max(...report.entries.map(e=>e.maxComposite));
  const source=JSON.parse(fs.readFileSync(path.join(root,'reports/native-mw/reference/assets.json'),'utf8')),objects=JSON.parse(fs.readFileSync(path.join(out,'element-index.json'),'utf8'));
  const nativeObjects=Object.values(source.packages).reduce((n,p)=>n+p.objects.length,0);
  assert.equal(objects.elements.length+objects.structural.length+objects.unresolved.length,nativeObjects,'native object coverage');
  assert.equal(manifest.entries.filter(e=>e.kind==='group').length,objects.structural.length,'structural group coverage');
  report.objectCoverage={total:nativeObjects,individual:objects.elements.length,structural:objects.structural.length,unresolved:objects.unresolved.length};
  report.fontCoverage=[];
  for(const [key,f] of Object.entries(source.fonts)){
   const folder=f.name.toLowerCase().replace(/[^a-z0-9._-]+/g,'-'),m=JSON.parse(fs.readFileSync(path.join(out,'fonts',folder,'metrics.json'),'utf8'));
   assert.equal(m.glyphCount,Object.keys(f.glyphs).length);
   for(const g of m.glyphs){assert.deepEqual(g.metrics,f.glyphs[g.codepoint],'original advance/offset/atlas metrics');if(g.status!=='missing-original-atlas')assert.ok(fs.existsSync(path.join(out,g.svg)))}
   report.fontCoverage.push({font:f.name,glyphs:m.glyphCount,atlasAvailable:m.textureAvailable,exported:m.glyphs.filter(g=>g.status!=='missing-original-atlas').length,unresolved:m.glyphs.filter(g=>g.status==='missing-original-atlas').length});
  }
  fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify(report,null,2));
  assert.equal(report.failures.length,0,JSON.stringify(report.failures.slice(0,10)));
  console.log('PASS',report.count,'SVGs;',report.pixels,'pixels; maximum alpha',report.maxAlpha,'premultiplied',report.maxPremultiplied,'composite',report.maxComposite);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
