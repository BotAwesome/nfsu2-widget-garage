const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium}=require('C:/Games/NFSU 2/nfsu2-xyz/radar-ocr/node_modules/playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1700,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://localhost:8788/native-mw-reference/catalog.html');
  await page.waitForFunction(()=>window.nativeCatalog?.report);
  const buttons=page.locator('[data-preset]'),count=await buttons.count(),states=[];
  for(let i=0;i<count;i++){
   const button=buttons.nth(i),name=await button.innerText();
   await button.click();
   await page.locator('#play').click();
   await page.locator('#timeline').fill('240');
   await page.locator('#timeline').dispatchEvent('input');
   await page.waitForTimeout(70);
   const state=await page.evaluate(()=>({report:nativeCatalog.report,details:JSON.parse(document.getElementById('details').textContent)}));
   assert.ok(state.report.drawn>0,`${name}: no visible objects`);
   if(['Perfect shift','Good shift','Early shift','Over rev','3','2','1','GO'].includes(name))assert.ok(state.details.script,`${name}: native script not selected`);
   if(['Evaded message','Blown engine','Winner message','Knocked out'].includes(name))assert.ok(state.details.previewLabelText,`${name}: native label not resolved`);
   states.push({name,package:state.report.package,drawn:state.report.drawn,missing:state.report.missing});
   if(['Perfect shift','Busted overlay','Race finish','Minimap / heat'].includes(name))await page.screenshot({path:`reports/native-mw/state-${i}.png`});
  }
  await page.goto('http://localhost:8788/native-mw-reference/');
  await page.waitForFunction(()=>window.nativeReference);
  await page.locator('#mode').selectOption('minimap');
  for(const [heat,angles] of [[6,[175,175]],[6.25,[87.5,175]],[6.75,[0,87.5]]]){
   await page.locator('#heat').fill(String(heat));
   await page.locator('#heat').dispatchEvent('input');
   await page.waitForTimeout(70);
   assert.deepEqual(await page.evaluate(()=>nativeReference.heatAngles),angles);
  }
  const summary=JSON.parse(fs.readFileSync('reports/native-mw/reference/reference-summary.json','utf8'));
  assert.ok(summary.standaloneBytes<8*1024*1024,'widget exceeds host limit');
  const response=await page.goto('http://localhost:8788/native-mw-reference/documentation.html');
  assert.equal(response.status(),200);
  assert.ok((await page.locator('body').innerText()).includes('Host additions needed'));
  assert.deepEqual(errors,[]);
  for(const folder of ['reports/native-mw','reports/native-mw/reference','dist/native-mw-reference'])fs.writeFileSync(`${folder}/state-validation.json`,JSON.stringify({states,heatMaskChecks:3,standaloneBytes:summary.standaloneBytes,browserErrors:errors},null,2));
  console.log(`PASS ${count} native presets, fractional heat masks, documentation and export size`);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
