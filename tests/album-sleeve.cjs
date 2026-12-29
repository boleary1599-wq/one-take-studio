'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),file=path.resolve(root,u.pathname==='/'?'index.html':'.'+u.pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html':/\.(js|cjs)$/.test(file)?'text/javascript':file.endsWith('.json')?'application/json':'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'chrome'}),args:['--no-sandbox']});
 const page=await browser.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));
 try {
  await page.route('**/*',r=>r.request().url().startsWith(url)||r.request().url().startsWith('blob:')?r.continue():r.abort());
  await page.goto(url,{waitUntil:'domcontentloaded'});
  assert(await page.locator('section.edit-bay #albumSleeve').isVisible());
  const album=page.locator('#activeAlbum'),file=page.locator('#albumCoverFile'),preview=page.locator('#albumCoverPreview'),remove=page.locator('#albumCoverRemove');
  assert(await file.isDisabled());assert(await preview.isHidden());
  const colors=['#a0283c','#0f6e7d'];
  const images=await page.evaluate(colors=>colors.map(color=>{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,8,8);return c.toDataURL('image/png').split(',')[1];}),colors);
  const settled=()=>page.waitForFunction(()=>!document.querySelector('#activeAlbum').disabled);
  const select=async value=>{await album.selectOption(value);await settled();};
  const pixel=async()=>{await page.waitForFunction(()=>{const i=document.querySelector('#albumCoverPreview');return i.complete&&i.naturalWidth>0&&!i.hidden;});return preview.evaluate(img=>{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(img,0,0,1,1);return Array.from(x.getImageData(0,0,1,1).data).slice(0,3);});};
  const upload=async i=>{await file.setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from(images[i],'base64')});await page.waitForFunction(()=>document.querySelector('#albumCoverStatus').textContent==='Cover saved on this device.');await settled();};
  const lyric='Original cover-test lyric — preserve me';await page.locator('#lyricDraft').fill(lyric);
  await select('4');await upload(0);assert.deepEqual(await pixel(),[160,40,60]);
  await select('5');assert(await preview.isHidden());await upload(1);assert.deepEqual(await pixel(),[15,110,125]);assert.equal(await page.locator('#lyricDraft').inputValue(),lyric);
  await page.reload({waitUntil:'domcontentloaded'});await settled();assert.equal(await album.inputValue(),'5');assert.deepEqual(await pixel(),[15,110,125]);
  await select('4');assert.deepEqual(await pixel(),[160,40,60]);
  await file.setInputFiles({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('not an image')});await settled();assert.notEqual(await page.locator('#albumCoverStatus').textContent(),'Cover saved on this device.');assert.deepEqual(await pixel(),[160,40,60]);
  await remove.click();await settled();assert(await preview.isHidden());assert.equal(await page.locator('#albumCoverStatus').textContent(),'Cover removed from this album.');
  await select('5');assert.deepEqual(await pixel(),[15,110,125]);await select('6');assert(await preview.isHidden());
  assert.deepEqual(errors,[]);console.log('PASS: E placement, album selection, separate covers, decoded image colors, reload persistence, invalid image rejected without replacement, cover removal isolation, untouched composition, no uncaught errors');
 } finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
