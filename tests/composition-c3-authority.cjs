'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {compose}=require('../composition/engine.cjs');
function extract(filename,extra=false){
 const source=fs.readFileSync(filename,'utf8'), start=source.indexOf('function durationSections(');
 const marker='return {tempo,root,prog,samples,right,rate,style:style.name,sections,bars,ensemble};}',end=source.indexOf(marker);
 assert.ok(start>=0&&end>start,'renderer extraction markers');
 return new Function(source.slice(start,end+marker.length)+';return '+(extra?'{synthBacking,fitHarmonyEvent,expandCompositionHarmony,daemonMelody}':'synthBacking')+';')();
}
const filename=process.argv[2]||path.join(__dirname,'..','index.html');
const {synthBacking:synth,fitHarmonyEvent:fit,expandCompositionHarmony:expand,daemonMelody:melody}=extract(filename,true);
const pc=n=>((Math.round(n)%12)+12)%12;
const c=(bar,bars,symbol,midi)=>({bar,bars,symbol,midi});
const custom={genre:'Custom control',tonic:'C',totalBars:7,sections:[
 {type:'verse',id:'v',startBar:1,bars:4,chords:[c(1,2,'Cmaj7',[48,52,55,59]),c(3,1,'Gsus4',[55,60,62]),c(4,1,'Dbm',[49,52,56])]},
 {type:'chorus',id:'c',startBar:5,bars:3,chords:[c(1,2,'Eb7',[51,55,58,61]),c(3,1,'Gbdim',[54,57,60])]}
]};
const vcv=(genre,seed,hold=false)=>compose({genre,seed,sections:[
 {type:'verse',id:'v',lyrics:'grief winter lonely dark cold',...(hold?{bars:8}:{})},
 {type:'chorus',id:'c',lyrics:'joy love happy bright dance'},
 {type:'verse',id:'v',lyrics:'different words',...(hold?{bars:8}:{})}
]});
const fixtures=[{plan:vcv('Indie melodic',1599),seed:1599,feel:'medium'},{plan:vcv('Slow electronic',42,true),seed:777,feel:'fast'},{plan:custom,seed:42,feel:'slow'}];
// Direct boundary and policy checks: common tone can survive held chord, then a new chord cuts it.
const chordBars=expand(custom),beat=.5,bar=beat*4;
let a=fit(chordBars,beat,1.5,5,52,'pad',null); assert.equal(a.midi,52);assert.equal(a.dur,2.5);
a=fit(chordBars,beat,2*bar+.25,.2,52,'chord',null);assert.ok([7,0,2].includes(pc(a.midi)));
a=fit(chordBars,beat,4*bar,1,48,'bass',null);assert.equal(pc(a.midi),3);
a=fit(chordBars,beat,6*bar,1,48,'bass',null);assert.equal(pc(a.midi),6);
a=fit(chordBars,beat,3*bar+3.5*beat,.44*beat,50,'bass','approach');assert.equal(a.midi,50);
a=fit(chordBars,beat,3*bar+3.5*beat,.44*beat,50,'bass',null);assert.ok([1,4,8].includes(pc(a.midi)));
a=fit(chordBars,beat,.5*beat,.3*beat,49,'lead',null);assert.equal(a.midi,49);
a=fit(chordBars,beat,.5*beat,.3*beat,49,'lead','landing');assert.ok([0,4,7,11].includes(pc(a.midi)));
assert.equal(fit(chordBars,beat,bar*chordBars.length,.1,60,'lead',null),null);
for(const bad of [
 {...custom,totalBars:8},
 {...custom,sections:[{...custom.sections[0],bars:5}]},
 {...custom,sections:[{...custom.sections[0],chords:[c(1,4,'bad',[48,2.5])]}]},
 {...custom,sections:[{...custom.sections[0],chords:[c(1,4,'bad',[48,52])]}]},
 {...custom,sections:[{...custom.sections[0],chords:[c(1,4,'bad',[100,104,107])]}]}
])assert.throws(()=>expand(bad));
const landingEvents=melody(42,48,custom.sections.map(x=>[x.type,x.bars]),chordBars);
let landed=0;for(const [i,events] of landingEvents.entries())for(const e of events)if(e.landing){landed++;assert.ok(chordBars[i].midi.map(pc).includes(pc(e.midi)), 'Melody II landing not in actual C chord');}
assert.ok(landed>0);
// Original full-downbeat-pad policy intentionally replaced by independent arrangement.
const melodicSignatures=new Set();let repeatedMotifs=0,passingResolved=0;
for(let seed=0;seed<100;seed++){
 const form=[['verse',4],['chorus',4],['break',4],['verse',4]],chords=Array.from({length:16},(_,i)=>({midi:[[48,52,55],[53,57,60],[55,59,62],[57,60,64]][i%4]}));
 const plan=melody(seed,48,form,chords),flat=plan.flatMap((b,i)=>b.map(n=>({...n,t:i*4+n.at})));
 assert.deepEqual(plan,melody(seed,48,form,chords),'melodic determinism');
 assert.ok(flat.length>0&&flat.every((e,i)=>e.dur>0&&e.t+e.dur<=60+1e-8&&(!i||flat[i-1].t+flat[i-1].dur<=e.t+1e-8)),'melodic timeline');
 assert.ok(flat.some(e=>e.t>=32&&e.t<48),'break melody');
 melodicSignatures.add(JSON.stringify(flat.map(e=>[Math.round(e.t*8),Math.round(e.dur*8),e.midi-48])));
 const motifs=Array.from(new Set(flat.map(e=>e.phrase))).map(id=>flat.filter(e=>e.phrase===id&&e.motif));
 const signature=m=>m.map(e=>Math.round((e.t-m[0].t)*8)).join(',');
 assert.ok(motifs.length>=2&&motifs.every(m=>m.length===3),'three-note motif survives phrase development');
 assert.ok(motifs.every(m=>signature(m)===signature(motifs[0])),'recognizable rhythm throughout the form');repeatedMotifs+=motifs.length-1;
 for(let i=0;i<flat.length;i++){const e=flat[i],pcs=chords[Math.floor(e.t/4)].midi.map(pc);if(pcs.includes(pc(e.midi)))continue;
  const q=flat[i+1];assert.ok(q&&q.phrase===e.phrase&&Math.abs(q.midi-e.midi)>=1&&Math.abs(q.midi-e.midi)<=2&&chords[Math.floor(q.t/4)].midi.map(pc).includes(pc(q.midi)),'weak note resolves by step');passingResolved++;}

}
assert.ok(melodicSignatures.size>=24,'varied themes without maximizing randomness');assert.ok(repeatedMotifs>=500,'theme returns across the form');
let total=0,fullPadBars=0,barsTested=0,eventsTested=0,passingLead=0,approachBass=0,peak=0,downbeatBars=0,sparseBars=0;
const genres=new Set();
for(const {plan,seed,feel} of fixtures)for(const [style,secondary,blend] of [...Array.from({length:15},(_,i)=>[i,-1,0]),[14,1,30]]){
 const snapshot=JSON.stringify(plan);
 const expected=plan.sections.flatMap(s=>s.chords.flatMap(c=>Array(c.bars).fill(c)));
 const log=[],song=synth(seed,style,1,feel,null,log,null,plan,secondary,blend);
 const label=plan.genre+' → '+song.style+(blend?' / Dub '+blend+'%':'');
 assert.equal(JSON.stringify(plan),snapshot,label+' input mutation');
 assert.equal(song.bars,expected.length,label+' bars');
 assert.deepEqual(song.sections,plan.sections.map(s=>[s.type,s.bars]),label+' sections');
 const width=song.rate*240/song.tempo;
 const states=expected.map(c=>({pcs:new Set(c.midi.map(pc)),root:pc(c.midi[0]),anchor:new Set(),down:false,heard:false}));
 for(const [off,len,inst,pitch,amp,role,intent] of log){
  assert.ok(Number.isInteger(off)&&Number.isInteger(len)&&off>=0&&off<song.samples.length&&len>0&&(role==='kit'||off+len<=song.samples.length),label+' range');
  assert.ok(Number.isFinite(amp)&&amp>0&&Math.abs(pitch-Math.round(pitch))<.001&&pitch>=0&&pitch<=127,label+' valid event');
  if(role==='kit')continue;
  const i=Math.min(states.length-1,Math.floor((off+1.00001)/width)),s=states[i],note=pc(pitch);
  const onset=(off-i*width)*4/width,length=len*4/width,down=Math.abs(onset)<.0599, strong=down||Math.abs(onset-2)<.0599,inChord=s.pcs.has(note);
  if(inChord)s.heard=true;
  if(role==='pad'&&Math.abs(onset)<.001)s.anchor.add(note);
  if(role==='chord'||role==='pad')assert.ok(inChord,label+' chord/pad outside C at '+(i+1));
  if(role==='bass'){
   if(down){assert.equal(note,s.root,label+' downbeat bass');s.down=true;}
   if(!inChord){
    const next=states[i+1];
    assert.ok(intent==='approach'&&next&&onset>=3.249&&length<=.501&&[1,11].includes((note-next.root+12)%12)&&off+len<=(i+1)*width+1,label+' invalid bass approach at '+(i+1));approachBass++;
   }
  }
  if(role==='lead'&&!inChord){
   assert.notEqual(intent,'landing',label+' explicit landing outside C');
   assert.ok(!strong&&length<=.751,label+' strong/long lead outside C at '+(i+1));passingLead++;
  }
  for(let j=i+1;j<states.length&&off+len>j*width+1;j++)assert.ok(states[j].pcs.has(note),label+' incompatible held pitched note across bar '+(j+1));
 }
 for(const [i,s] of states.entries()){
  if([...s.pcs].every(p=>s.anchor.has(p)))fullPadBars++;
  if(s.down)downbeatBars++;else sparseBars++;
 }
 let sectionStart=0;for(const section of plan.sections){assert.ok(states.slice(sectionStart,sectionStart+section.bars).some(s=>s.heard),label+' no harmonic member in section '+section.type);sectionStart+=section.bars;}
 let leftE=0,rightE=0;for(let i=0;i<song.samples.length;i++){const l=song.samples[i],r=song.right[i];assert.ok(Number.isFinite(l)&&Number.isFinite(r),label+' nonfinite audio');peak=Math.max(peak,Math.abs(l),Math.abs(r));leftE+=l*l;rightE+=r*r;}
 assert.ok(leftE>0&&rightE>0,label+' silent channel');
 total++;barsTested+=song.bars;eventsTested+=log.length;genres.add(song.style);
 console.log(JSON.stringify({label,bars:song.bars,events:log.length}));
}
let legacy=0;
if(process.argv[3]){
 const old=extract(process.argv[3]);
 // Engine III deliberately changes Country and Indie even without a C plan.
 for(const style of [0,1,3,4,11]){
  const a=[],b=[],x=old(456,style,.25,'medium',null,a),y=synth(456,style,.25,'medium',null,b);
  assert.deepEqual(a,b,'legacy trace changed '+style);
  assert.deepEqual(x.samples,y.samples,'legacy left changed '+style);
  assert.deepEqual(x.right,y.right,'legacy right changed '+style);legacy++;
 }
}
console.log(JSON.stringify({renders:total,genres:genres.size,bars:barsTested,events:eventsTested,fullPadBars,melodicSignatures:melodicSignatures.size,repeatedMotifs,passingResolved,downbeatBars,sparseBars,shortWeakLeadOrnaments:passingLead,validNextRootBassApproaches:approachBass,indieLandingEvents:landed,legacyBitExactControls:legacy,peak,verdict:'PASS'},null,2));

// H1: compare actual PCM and event traces, not merely metadata.
const renderHybrid=(primary,secondary,blend)=>{const trace=[];const song=synth(1599,primary,1,'medium',null,trace,null,fixtures[0].plan,secondary,blend);return {song,trace};};
const equalRender=(a,b,label)=>{assert.deepEqual(a.trace,b.trace,label+' trace');assert.deepEqual(a.song.samples,b.song.samples,label+' left');assert.deepEqual(a.song.right,b.song.right,label+' right');assert.equal(a.song.tempo,b.song.tempo,label+' tempo');};
const primary=renderHybrid(14,-1,0),secondary=renderHybrid(1,-1,0),hybrid=renderHybrid(14,1,30);
equalRender(primary,renderHybrid(14,1,0),'zero blend');equalRender(secondary,renderHybrid(14,1,100),'full blend');equalRender(hybrid,renderHybrid(14,1,30),'determinism');
assert.notDeepEqual(hybrid.trace,primary.trace,'hybrid must change events');assert.notDeepEqual(hybrid.trace,secondary.trace,'hybrid must differ from pure Dub');assert.equal(hybrid.song.tempo,primary.song.tempo);assert.deepEqual(hybrid.song.sections,primary.song.sections);
console.log('H1 hybrid determinism, C harmony and endpoint controls PASS');

// I3: actual Indie trace — bass sustain, staggered accompaniment and a true reply window.
const phraseFixture={genre:'Indie melodic',tonic:'C',totalBars:16,sections:['verse','chorus','break','verse'].map((type,j)=>({type,id:type+j,startBar:j*4+1,bars:4,chords:[[48,52,55],[53,57,60],[55,59,62],[57,60,64]].map((m,i)=>c(i+1,1,['C','F','G','Am'][i],m))}))};
for(const seed of [1599,1600,1601]){
 const trace=[],song=synth(seed,14,1,'medium',null,trace,null,phraseFixture),beat=song.rate*60/song.tempo;
 const pitched=trace.filter(e=>e[5]!=='kit'),lead=pitched.filter(e=>e[5]==='lead'&&e[6]==='phrase'),comp=pitched.filter(e=>e[5]==='chord'||e[5]==='pad'),bass=pitched.filter(e=>e[5]==='bass');
 const overlap=(a,b)=>a[0]+a[1]>b[0]+2&&b[0]+b[1]>a[0]+2;
 assert.ok(lead.length>=30&&comp.length>=4,'audible lead and accompaniment both exist');
 assert.ok(lead.every(a=>comp.every(b=>!overlap(a,b))),'counterline enters a real lead gap');
 assert.ok(lead.every((a,i)=>lead.slice(i+1).every(b=>!overlap(a,b))),'lead is monophonic');
 assert.ok(pitched.every((a,i)=>pitched.slice(i+1).every(b=>Math.abs(a[0]-b[0])>=beat*.065||a[5]!==b[5])),'no near-simultaneous same-role stack in Indie');
 assert.ok(bass.filter(e=>e[1]>=beat*1.5).length>=13,'bass lets notes ring');
 assert.ok(bass.filter(e=>Math.abs(e[0]/beat/4-Math.round(e[0]/beat/4))<.02).length<13,'not every bar starts with bass attack');
}
console.log('I3: three actual Indie arrangements — bass sustain, theme space and staggered pitched attacks PASS');

// Direct renderer fallback (production UI still requires approved C harmony): all four melodic genres.
for(const style of [7,8,9,14]){
 const log=[],song=synth(456,style,.25,'medium',null,log);
 assert.ok(log.some(e=>e[5]==='lead'),'fallback melodic lead '+style);
 assert.ok(song.samples.some(x=>x!==0)&&song.samples.every(Number.isFinite),'fallback PCM '+style);
}
