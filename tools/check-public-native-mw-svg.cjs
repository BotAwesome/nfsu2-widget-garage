const {chromium}=require('C:/Games/NFSU 2/nfsu2-xyz/radar-ocr/node_modules/playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));const base='https://botaweso.me/mw-hud-ref/';
  await page.goto(base);await page.waitForFunction(()=>window.nativeReference);
  await page.getByRole('link',{name:'SVG resources & download'}).click();await page.waitForFunction(()=>document.querySelectorAll('article').length===60);
  await page.locator('select').selectOption('glyph');await page.locator('input').fill('tac_numbers');assert.equal(await page.locator('article').count(),13);
  assert.ok(await page.locator('article img').evaluateAll(async imgs=>{imgs.forEach(x=>x.loading='eager');await Promise.all(imgs.map(x=>x.decode()));return imgs.every(x=>x.naturalWidth>0)}));
  const fonts=await page.locator('a').evaluateAll(anchors=>anchors.filter(a=>a.href.endsWith('/complete-charset.svg')).map(a=>a.href));assert.equal(fonts.length,6);
  for(const href of fonts)assert.equal((await page.request.head(href)).status(),200);
  for(const name of ['catalog.html','documentation.html']){await page.goto(base+name);assert.equal(await page.getByRole('link',{name:'SVG resources & download'}).count(),1)}
  const llms=await page.request.get(base+'llms.txt');assert.ok((await llms.text()).includes('SVG comparison gallery'));
  const zip=await page.request.get(base+'svg/MW-SVG-Reference.zip',{headers:{Range:'bytes=0-3'}});assert.equal(zip.status(),206);assert.equal((await zip.body()).subarray(0,2).toString(),'PK');
  assert.deepEqual(errors,[]);console.log('PASS public SVG navigation, all TAC glyph comparisons, six character sheets, catalog/docs links, AI index and ZIP range download');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
