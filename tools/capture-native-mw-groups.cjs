// Source-renderer comparison snapshots of all structural groups, in the 4:3 viewport.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('C:/Games/NFSU 2/nfsu2-xyz/radar-ocr/node_modules/playwright-core');
const root=path.resolve(__dirname,'..'),out=path.join(root,'reports/native-mw/group-snapshots');
const slug=s=>s.toLowerCase().replace(/[^a-z0-9._-]+/g,'-');
(async()=>{
 fs.mkdirSync(out,{recursive:true});const data=JSON.parse(fs.readFileSync(path.join(root,'reports/native-mw/reference/assets.json'),'utf8'));
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const manifest={method:'Original-asset reference renderer, 640x480, INIT at tick 0, reveal inspection; not retail-controller parity; map/skin bindings follow the documented reference renderer',groups:[]};
 try{
  const page=await browser.newPage({viewport:{width:640,height:480},deviceScaleFactor:1});await page.setContent('<style>html,body{margin:0}canvas{width:640px;height:480px;display:block}</style><canvas></canvas>');
  await page.addScriptTag({path:path.join(root,'tools/native-mw-engine.js')});await page.evaluate(async data=>{window.data=data;window.engine=new NativeMWEngine(document.querySelector('canvas'),data);await engine.load()},data);
  for(const name of Object.keys(data.packages)){
   const results=await page.evaluate(name=>{
    const output=[],pack=data.packages[name];
    for(const o of pack.objects.filter(o=>o.kind===5)){
     const report=engine.render(name,{target:o.guid,focus:true,fit:false,reveal:true,wide:false,featureFilter:false,time:0});
     const canvas=engine.canvas,W=canvas.width,H=canvas.height,pixels=engine.ctx.getImageData(0,0,W,H).data;let left=W,top=H,right=0,bottom=0;
     for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(pixels[(y*W+x)*4+3]){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1)}
     const crop=document.createElement('canvas'),blank=right<=left||bottom<=top;crop.width=blank?1:right-left;crop.height=blank?1:bottom-top;
     if(!blank)crop.getContext('2d').drawImage(canvas,left,top,right-left,bottom-top,0,0,right-left,bottom-top);
     output.push({package:name,guid:o.guid,name:o.name,kind:o.kind,parent:o.parent,hash:o.hash,blank,nativeViewport:[640,480],viewportCrop:blank?null:[left,top,right,bottom],touchesViewportBoundary:!blank&&(left===0||top===0||right===W||bottom===H),selectedWorldMatrix:report.selectedWorldMatrix,missing:report.missing,movies:report.movies,drawn:report.drawn,inspection:'INIT with reveal; no fit or WIDE; not a gameplay-state claim',pngData:crop.toDataURL('image/png')});
    }
    return output;
   },name);
   fs.mkdirSync(path.join(out,slug(name)),{recursive:true});
   for(const g of results){const png=slug(name)+'/'+g.guid+'.png';fs.writeFileSync(path.join(out,png),Buffer.from(g.pngData.split(',')[1],'base64'));delete g.pngData;manifest.groups.push({...g,png})}
   console.log(name,results.length,'group inspections');
  }
  fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest));console.log('Captured',manifest.groups.length,'group inspections');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
