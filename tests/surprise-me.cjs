'use strict';
// Five functional checks for Surprise Me, using the real page and SoundFont engine.
// CI uses the repository bank; DAEMON_BANK_LABEL can mark a local compatible test bank.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'index.html'),'utf8');
const plan={tonic:'C',totalBars:8,sections:[{type:'verse',bars:4,startBar:1,chords:[{symbol:'C',midi:[48,52,55],bars:4,bar:1}]},{type:'chorus',bars:4,startBar:5,chords:[{symbol:'F',midi:[53,57,60],bars:4,bar:1}]}]};
const words='Original test lyric\nKeep this exact line.';
const start=source.indexOf('function durationSections('),end=source.indexOf('function studioSample(',start);
assert(start>=0&&end>start);
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),file=path.resolve(root,u.pathname==='/'?'index.html':'.'+u.pathname);
 if(u.pathname==='/test-harness.html'){res.writeHead(200,{'Content-Type':'text/html'});return res.end('<!doctype html><body></body>');}
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html':/\.(js|cjs)$/.test(file)?'text/javascript':file.endsWith('.json')?'application/json':'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
function presets(buffer){
 const i=buffer.indexOf('phdr'),n=buffer.readUInt32LE(i+4),set=new Set();assert(i>0&&n%38===0);
 for(let p=i+8;p<i+8+n-38;p+=38)set.add(buffer.readUInt16LE(p+22)+':'+buffer.readUInt16LE(p+20));
 return set;
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'chrome'}),args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(url)||r.request().url().startsWith('blob:')?r.continue():r.abort());
 const harness=await browser.newPage();try{
  // 1. Physical placement, no destructive side effects, pending choices and actual hybrid selector synchronization.
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.evaluate(({plan,words})=>{window.OTSApprovedComposition=plan;document.getElementById('lyricDraft').value=words;document.getElementById('chordPlan').textContent='C → F';document.getElementById('hybridBlend').value='100';},{plan,words});
  assert(await page.locator('#surpriseMe').isVisible());assert(await page.locator('#generateSource').isVisible());
  assert(await page.evaluate(()=>document.getElementById('surpriseMe').nextElementSibling.id==='generateSource'));
  await page.locator('#surpriseMe').click();
  const read=()=>page.evaluate(()=>({style:document.getElementById('backingStyle').value,hybrid:document.getElementById('hybridPrimary').value,feel:document.getElementById('tempoFeel').value,blend:document.getElementById('hybridBlend').value,summary:document.getElementById('surpriseStatus').textContent,lyrics:document.getElementById('lyricDraft').value,plan:window.OTSApprovedComposition,chords:document.getElementById('chordPlan').textContent,src:document.getElementById('backing').getAttribute('src'),bpm:document.getElementById('sourceBpm').value}));
  let one=await read();assert.notEqual(one.style,'14');assert.notEqual(one.feel,'medium');assert.equal(one.style,one.hybrid);assert.equal(one.blend,'0');assert.equal(one.lyrics,words);assert.deepEqual(one.plan,plan);assert.equal(one.chords,'C → F');assert.equal(one.src,null);assert.equal(one.bpm,'110');
  assert(['Bongo','Jaco','Stephen','Elton','Rob'].every(k=>one.summary.includes(k+':')));
  console.log('PASS 1 UI placement and protected composition');
  // 2. Repeated button clicks select a concrete, different genre and tempo and every player's voice.
  const variety=await page.evaluate(()=>{const s=document.getElementById('surpriseStatus'),g=document.getElementById('backingStyle'),t=document.getElementById('tempoFeel'),sets={genre:new Set(),tempo:new Set(),Bongo:new Set(),Jaco:new Set(),Stephen:new Set(),Elton:new Set(),Rob:new Set()};let old=null;for(let i=0;i<150;i++){document.getElementById('surpriseMe').click();const voices=Object.fromEntries(Object.keys(sets).slice(2).map(k=>[k,s.textContent.match(new RegExp(k+': ([^·.]+)'))?.[1].trim()]));const now={genre:g.value,tempo:t.value,...voices};for(const k in now){if(!now[k]||old&&old[k]===now[k])throw Error('Unchanged or invalid '+k);sets[k].add(now[k]);}old=now;}return Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,v.size]));});
  assert.equal(variety.genre,15);assert.equal(variety.tempo,3);for(const k of ['Bongo','Jaco','Stephen','Elton','Rob'])assert.equal(variety[k],5);console.log('PASS 2 variety',JSON.stringify(variety));
  // 3. Validate all 25 choices against real bank presets, then sample-render the same fixture with defaults and overrides.
  await harness.goto(url+'/test-harness.html');await harness.addScriptTag({content:source.slice(start,end)});
  const palette=await harness.evaluate(()=>surprisePalette),bank=presets(fs.readFileSync(path.join(root,'soundfont/bank.sf2')));
  for(const [owner,choices] of Object.entries(palette))for(const [p] of choices)assert(bank.has((owner==='Bongo'?128:0)+':'+p),'Missing bank preset '+owner+' '+p);
  const result=await harness.evaluate(async plan=>{
   const spec={seed:1599,styleIndex:3,minutes:1,feel:'medium',composition:plan,secondaryStyle:-1,blendPercent:0};
   const voices={Bongo:24,Jaco:38,Stephen:24,Elton:11,Rob:98},a=await studioSoundFont(spec),b=await studioSoundFont({...spec,surpriseVoices:voices});
   const stats=x=>{let peak=0,energy=0;for(const c of [x.samples,x.right])for(const v of c){if(!Number.isFinite(v))throw Error('Nonfinite PCM');peak=Math.max(peak,Math.abs(v));energy+=v*v;}return {peak,rms:Math.sqrt(energy/(2*x.samples.length)),frames:x.samples.length};};
   let diff=0;for(let i=0;i<a.samples.length;i++)diff+=Math.abs(a.samples[i]-b.samples[i])+Math.abs(a.right[i]-b.right[i]);
   if(Object.keys(voices).some(owner=>!b.surprisePlayers.includes(owner))||Object.entries(b.surprisePrograms).some(([name,p])=>voices[studioVoiceOwner(name)]!==p))throw Error('Actual patch routing '+JSON.stringify(b.surprisePrograms));
   if(a.bars!==b.bars||a.tempo!==b.tempo||JSON.stringify(a.prog)!==JSON.stringify(b.prog)||a.samples.length!==b.samples.length)throw Error('Composition changed by instrument override');
   let A=stats(a),B=stats(b);if(A.peak<=.001||B.peak<=.001||A.peak>=1||B.peak>=1||diff<=1)throw Error('Invalid or unchanged PCM');
   const genres=[];for(let styleIndex=0;styleIndex<15;styleIndex++){
    const trace=[],pro=synthBacking(1599,styleIndex,1,'medium',null,trace,null,plan),song=await studioSoundFont({...spec,styleIndex,surpriseVoices:voices});
    const measured=stats(song);if(song.bars!==8||song.tempo!==pro.tempo||measured.peak<=.001||measured.peak>=1)throw Error('Bad sampled genre '+styleIndex);
    for(const e of trace){const key=studioPatchName(e[2],e[5],voices);if(song.surprisePrograms[key]!==voices[studioVoiceOwner(key)]||e[5]==='bass'&&studioVoiceOwner(key)!=='Jaco')throw Error('Wrong voice for '+e[2]+' '+e[5]);}
    genres.push({style:song.style,programs:song.surprisePrograms,peak:measured.peak});
   }
   return {A,B,difference:diff,programs:b.surprisePrograms,players:b.surprisePlayers,bars:b.bars,tempo:b.tempo,genres};
  },plan);
  console.log('PASS 3 actual sampled routing',process.env.DAEMON_BANK_LABEL||'repository bank',JSON.stringify(result));
  // 4. Generate from the real button, decode ready audio, then reroll while retaining current backing and C.
  await page.evaluate(()=>{document.getElementById('songMinutes').value='1';document.getElementById('backingStyle').value='3';document.getElementById('backingStyle').dispatchEvent(new Event('change'));});
  const selected=await read();await page.locator('#generateSource').click();
  await page.waitForFunction(()=>document.getElementById('backing').readyState>=2||document.getElementById('backingStatus').textContent.startsWith('Generation failed'),{},{timeout:120000});
  const generated=await page.evaluate(()=>({ready:document.getElementById('backing').readyState,duration:document.getElementById('backing').duration,help:document.getElementById('sourceHelp').textContent,status:document.getElementById('backingStatus').textContent,src:document.getElementById('backing').src,bpm:Number(document.getElementById('sourceBpm').value)}));
  assert(generated.ready>=2&&generated.duration>0&&generated.help.includes('Surprise instruments')&&generated.help.includes('8 bars'),JSON.stringify(generated));
  assert(Math.abs(generated.duration-8*240/generated.bpm)<.01);assert(generated.src.startsWith('blob:'));
  await page.evaluate(()=>{window.OTSApprovedComposition=null;});await page.locator('#generateSource').click();assert.equal((await read()).src,generated.src);assert.equal(await page.locator('#backingStatus').textContent(),'Generate chords in C first');await page.evaluate(p=>{window.OTSApprovedComposition=p;},plan);
  await page.locator('#surpriseMe').click();const next=await read();assert.equal(next.src,generated.src);assert.equal(next.bpm,String(generated.bpm));assert.equal(next.lyrics,words);assert.deepEqual(next.plan,plan);assert.notEqual(next.summary,selected.summary);
  console.log('PASS 4 actual Generate Backing and non-destructive reroll',JSON.stringify({seconds:generated.duration,bpm:generated.bpm}));
  // 5. Sleep on It roundtrip retains pending choices, composition and existing backing; reset is reversible.
  page.on('dialog',d=>d.accept());await page.locator('#sleepOnIt').click();
  await page.waitForFunction(()=>document.getElementById('sleepStatus').textContent==='Song saved in this browser.',{},{timeout:30000});
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#sleepRestore').click();
  await page.waitForFunction(()=>document.getElementById('sleepStatus').textContent.startsWith('Saved song restored')||document.getElementById('sleepStatus').textContent.startsWith('Song not restored'),{},{timeout:30000});
  const restored=await read();assert.equal(restored.summary,next.summary);assert.equal(restored.style,next.style);assert.equal(restored.feel,next.feel);assert.equal(restored.lyrics,words);assert.deepEqual(restored.plan,plan);assert(restored.src?.startsWith('blob:'));
  await page.locator('#surpriseReset').click();assert(await page.locator('#surpriseStatus').isHidden());assert.equal((await read()).src,restored.src);assert.equal((await read()).lyrics,words);
  assert.deepEqual(errors,[]);console.log('PASS 5 Sleep on It and reset, no page errors');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
