import {chromium} from 'playwright-core';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage();
 page.on('pageerror',e=>console.log('PAGE',e.message));
 const base='http://127.0.0.1:8177/';
 await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
 const html=fs.readFileSync('../index.html','utf8').replace("async function newBacking(", "Object.assign(window,{synthBacking,studioSample,newBacking});Object.defineProperties(window,{lastBackingSpec:{get:()=>lastBackingSpec},lastEngine:{get:()=>lastEngine},loadingSamples:{get:()=>loadingSamples}});async function newBacking(");
 await page.route(base,r=>r.fulfill({contentType:'text/html',body:html}));
 await page.goto(base,{waitUntil:'domcontentloaded'});
 const stats=await page.evaluate(async()=>{
   const sel=document.getElementById('backingStyle'),engine=document.getElementById('soundEngine');
   const rows=[];
   for(let id=0;id<15;id++){
     sel.value=String(id);document.getElementById('engineSamp').click();
     sel.dispatchEvent(new Event('change'));
     if(+sel.value!==id||engine.value!=='sampled')throw Error('selection '+id);
     const seed=1599,pro=synthBacking(seed,id,1,'medium');
     const sf=await studioSample({seed,styleIndex:id,minutes:1,feel:'medium'});
     const {samples:l,right:r}=sf;
     let peak=0,sum=0,diff=0;
     for(let i=0;i<l.length;i++){
       peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
       sum+=l[i]**2+r[i]**2;diff+=(l[i]-pro.samples[i])**2;
     }
     if(!(peak>.01&&peak<1&&sum>1&&diff>1&&sf.events>0&&sf.style===pro.style&&sf.tempo===pro.tempo&&l.length===pro.samples.length&&JSON.stringify(sf.sections)===JSON.stringify(pro.sections)))throw Error('audio '+id+' '+peak);
     rows.push([sf.style,peak,sf.events]);
   }
   return rows;
 });
 console.log('STYLES',JSON.stringify(stats));
 assert.equal(new Set(stats.map(x=>x[0])).size,15);
 await page.evaluate(async()=>{
   document.getElementById('backingStyle').value='3';
   await newBacking();
   if(lastEngine!=='sampled'||lastBackingSpec.styleIndex!==3)throw Error('generate');
   window.original=JSON.stringify(lastBackingSpec);
   document.getElementById('compareSample').click();
 });
 await page.waitForFunction(()=>!loadingSamples&&lastEngine==='procedural');
 assert(await page.evaluate(()=>JSON.stringify(lastBackingSpec)===window.original));
 await page.reload({waitUntil:'domcontentloaded'});
 await page.route('**/*.sf2',r=>r.abort());
 await page.evaluate(async()=>{
   document.getElementById('engineSamp').click();await newBacking();
   if(lastBackingSpec||loadingSamples)throw Error('load failure');
   document.getElementById('enginePro').click();await newBacking();
   if(!lastBackingSpec||lastEngine!=='procedural')throw Error('recovery');
 });
 console.log('COMPARE AND RECOVERY PASS');
}finally{await browser.close()}