// Execute from a full Git checkout: node tests/sound-engine-r4.cjs
// Local deterministic comparisons against the last banked R3 app.
const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto'),{execFileSync}=require('child_process'),path=require('path');
const repo=path.resolve(__dirname,'..');
function engine(source){const a=source.indexOf('function durationSections('),tail='return {tempo,root,prog,samples,right,rate,style:style.name,sections,bars,ensemble};}',b=source.indexOf(tail,a);assert(a>=0&&b>a);return new Function(source.slice(a,b+tail.length)+';return {synthBacking,indieLeadPlan:typeof indieLeadPlan==="function"?indieLeadPlan:null};')();}
const before=engine(execFileSync('git',['show','4fbdbc0459eafd61153c4a4eebddb6b407a6211f:index.html'],{cwd:repo,encoding:'utf8',maxBuffer:10*1024*1024})),after=engine(fs.readFileSync(path.join(repo,'index.html'),'utf8'));
function audioStats(x){
 let peak=0,energy=0,minInterior=Infinity;
 for(let start=0;start<x.samples.length;start+=x.rate){let w=0,end=Math.min(start+x.rate,x.samples.length);
 for(let i=start;i<end;i++){for(const v of [x.samples[i],x.right[i]]){assert(Number.isFinite(v));peak=Math.max(peak,Math.abs(v));w+=v*v;}}
 energy+=w;if(start>0&&end<x.samples.length)minInterior=Math.min(minInterior,Math.sqrt(w/(2*(end-start))));
 }
 assert(peak<1&&peak>.01);assert(minInterior>.0001);assert(Math.abs(x.samples.length/x.rate-x.bars*240/x.tempo)<.001);
 return {seconds:x.samples.length/x.rate,peak,minInterior,rms:Math.sqrt(energy/(2*x.samples.length))};
}
const hash=x=>crypto.createHash('sha256').update(Buffer.from(x.samples.buffer)).update(Buffer.from(x.right.buffer)).digest('hex');
const hashes=new Set();
for(const seed of [1599,1600,1601,1602,1603]){
 const a=before.synthBacking(seed,14,2), b=after.synthBacking(seed,14,2);
 const old=audioStats(a),next=audioStats(b);
 assert.equal(a.style,b.style);assert.equal(a.tempo,b.tempo);assert.equal(a.root,b.root);assert.equal(a.samples.length,b.samples.length);
 assert.equal(JSON.stringify(a.sections),JSON.stringify(b.sections));
 let delta=0;for(let i=0;i<a.samples.length;i++)delta+=(a.samples[i]-b.samples[i])**2;
 const diff=Math.sqrt(delta/a.samples.length);assert(diff>.001);hashes.add(hash(b));
 const plan=after.indieLeadPlan(seed,b.root,b.sections);
 assert.equal(JSON.stringify(plan),JSON.stringify(after.indieLeadPlan(seed,b.root,b.sections)));
 const flat=plan.flatMap((events,bar)=>events.map(e=>({...e,beat:bar*4+e.at,bar})));
 let maxLeap=0,offbeats=0,activeBars=0,multi=0;
 const pc=m=>((m%12)+12)%12,prog=[[0,5,9,7,0,4,5,7],[0,2,5,0,9,8,5,7],[0,7,5,4,9,5,2,7]][seed%3];
 assert.equal(plan.length,b.bars);assert.equal(plan.at(-1).length,0);
 let cursor=0;for(const [section,count] of b.sections){for(let bar=cursor;bar<Math.min(cursor+count,b.bars-1);bar++){
   if(section==='intro'||section==='break')assert.equal(plan[bar].length,0);
   else{activeBars++;if(plan[bar].length>=2)multi++;}
 }cursor+=count;}
 for(let i=0;i<flat.length;i++){
   const e=flat[i];assert(e.midi>=55&&e.midi<=85&&e.dur>0&&e.at>=0&&e.at<4);
   assert(e.beat+e.dur<=(b.bars-1)*4+1e-9);
   if(e.landing){const d=prog[e.bar%8],third=[2,4,9].includes(d)?3:4;assert([d,d+third,d+7].map(pc).includes(pc(e.midi-b.root)));}
   if(i){assert(e.beat>=flat[i-1].beat+flat[i-1].dur-1e-9);maxLeap=Math.max(maxLeap,Math.abs(e.midi-flat[i-1].midi));}
   if(Math.abs(e.beat-Math.round(e.beat))>.01)offbeats++;
 }
 assert(maxLeap<=7);assert(multi/activeBars>=.9);assert(offbeats/flat.length>=.8);assert(new Set(flat.map(x=>x.midi)).size>=4);
 console.log(JSON.stringify({seed,seconds:next.seconds,baselinePeak:old.peak,peak:next.peak,minInterior:next.minInterior,differenceRms:diff,leadNotes:flat.length,activeBars,multiNoteBars:multi,offbeatRatio:offbeats/flat.length,maxLeap,distinctPitches:new Set(flat.map(x=>x.midi)).size}));
}
assert.equal(hashes.size,5);
// Guard unaffected styles using exact stereo waveform hashes (same seed/length).
for(let i=0;i<14;i++){const a=before.synthBacking(1599,i,1),b=after.synthBacking(1599,i,1);assert.equal(hash(a),hash(b));console.log('unchanged '+b.style);}
for(const feel of ['slow','medium','fast']){const b=after.synthBacking(1600,14,1,feel);audioStats(b);console.log('tempo '+feel+' '+b.tempo);}
// Synthetic PCM fixture: exercises sample routing and validates finite waveform, not authentic sample quality.
const region=(key,lo,hi)=>{const rate=22050,data=Float32Array.from({length:rate*3},(_,i)=>.5*Math.sin(2*Math.PI*440*2**((key-69)/12)*i/rate)*Math.exp(-i/rate));return {key,lo,hi,rate,data}};
const bank={guitar:[region(64,35,86)],bass:[region(36,26,46)]};
const test=after.synthBacking(1599,14,1,'medium',bank),procedural=after.synthBacking(1599,14,1);
audioStats(test);assert.equal(JSON.stringify(test.sections),JSON.stringify(procedural.sections));assert.equal(test.tempo,procedural.tempo);assert.notEqual(hash(test),hash(procedural));
console.log('PASS: 5 paired 2-minute renders, event constraints, 14 exact unchanged styles, 3 tempo settings, synthetic PCM sample route');
