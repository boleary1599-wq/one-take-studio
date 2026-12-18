'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const compose=require('../composition/engine.cjs').compose;
const sourcePath=process.argv.slice(2).find(x=>!x.startsWith('--'))||path.join(__dirname,'..','index.html');
const source=fs.readFileSync(sourcePath,'utf8');
const marker='return {tempo,root,prog,samples,right,rate,style:style.name,sections,bars,ensemble};}';
const start=source.indexOf('function durationSections('), end=source.indexOf(marker);
assert.ok(start>=0&&end>start,'Studio renderer extraction markers not found');
const synth=new Function(source.slice(start,end+marker.length)+';return synthBacking;')();
// Test the emitted note events against independently expanded C chord bars, not renderer metadata.
// A one-sample tolerance accounts for floor() at an exact bar boundary.
const C=compose({genre:'Indie melodic',seed:1599,sections:[{type:'verse',id:'v',lyrics:'grief winter lonely dark cold'},{type:'chorus',id:'c',lyrics:'joy love happy bright dance'},{type:'verse',id:'v',lyrics:'different words'}]});
const H=compose({genre:'Slow electronic',seed:42,sections:[{type:'verse',id:'v',lyrics:'grief winter lonely dark cold',bars:8},{type:'chorus',id:'c',lyrics:'joy love happy bright dance',bars:4},{type:'verse',id:'v',lyrics:'different words',bars:8}]});
const pc=n=>(Math.round(n)%12+12)%12;
const names=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
function check(plan,seed,style,feel) {
  const snapshot=JSON.stringify(plan), expected=plan.sections.flatMap(s=>s.chords.flatMap(c=>Array(c.bars).fill(c)));
  const log=[], song=synth(seed,style,1,feel,null,log,null,plan);
  assert.equal(JSON.stringify(plan),snapshot);
  assert.deepEqual(song.sections,plan.sections.map(s=>[s.type,s.bars]));
  assert.equal(song.bars,expected.length);
  const size=240/song.tempo*song.rate;
  const bars=expected.map((c,i)=>({bar:i+1,expected:c.symbol,pcs:[...new Set(c.midi.map(pc))],root:pc(c.midi[0]),anchor:[],offHarmony:[],bass:[],lead:[],cross:[]}));
  for(const [off,len,inst,pitch,amp,role] of log) {
    if(role==='kit')continue;
    if(off<0||off>=song.samples.length||len<=0) throw Error('Invalid event '+JSON.stringify([off,len,inst,pitch,role]));
    const i=Math.min(bars.length-1,Math.floor((off+1e-4+1)/size));
    const bar=bars[i],on=(off-i*size)/size*4,p=pc(pitch);
    if(['chord','pad'].includes(role)){
      if(Math.abs(on)<.0003 && role==='pad')bar.anchor.push(p);
      if(!bar.pcs.includes(p))bar.offHarmony.push({on:+on.toFixed(3),note:names[p],role,inst});
      if(i<bars.length-1 && off+len>(i+1)*size+1 && !bars[i+1].pcs.includes(p))bar.cross.push({on:+on.toFixed(3),note:names[p],role,inst});
    } else if(role==='bass') bar.bass.push({on:+on.toFixed(3),note:names[p],root:p===bar.root,chord:bar.pcs.includes(p)});
    else if(role==='lead' && !bar.pcs.includes(p))bar.lead.push({on:+on.toFixed(3),note:names[p],length:+(len/size*4).toFixed(3)});
  }
  let peak=0, energy=0;for(let i=0;i<song.samples.length;i++){const l=song.samples[i],r=song.right[i];if(!Number.isFinite(l)||!Number.isFinite(r))throw Error('Nonfinite audio');peak=Math.max(peak,Math.abs(l),Math.abs(r));energy+=l*l+r*r;}
  const anchorMiss=bars.filter(b=>b.pcs.some(p=>!b.anchor.includes(p)));
  const offHarmony=bars.flatMap(b=>b.offHarmony.map(e=>({...e,bar:b.bar,expected:b.expected})));
  const crossHarmony=bars.flatMap(b=>b.cross.map(e=>({...e,bar:b.bar,expected:b.expected})));
  const bassDownMiss=bars.filter(b=>b.bass.some(n=>Math.abs(n.on)<.05&&!n.root));
  const noDown=bars.filter(b=>!b.bass.some(n=>Math.abs(n.on)<.05));
  const bassStrongNonChord=bars.flatMap(b=>b.bass.filter(n=>Math.abs(n.on-2)<.06&&!n.chord).map(e=>({...e,bar:b.bar,expected:b.expected})));
  const leadLongOff=bars.flatMap(b=>b.lead.filter(n=>n.length>=1).map(e=>({...e,bar:b.bar,expected:b.expected})));
  return {genre:song.style,tempo:song.tempo,bars:bars.length,anchorMiss:anchorMiss.map(b=>b.bar),offHarmony,crossHarmony,bassDownMiss:bassDownMiss.map(b=>b.bar),noDown:noDown.map(b=>b.bar),bassStrongNonChord,leadLongOff,peak,energy,events:log.length,detail:bars};
}
const plans=[C,H],out=[];
for(const [pi,plan] of plans.entries()) {
  for(let style=0;style<15;style++){
    const result=check(plan,pi===0?1599:777,style,pi===0?'medium':'fast');
    out.push({plan:pi,...result});
    console.log(JSON.stringify({plan:pi,style:result.genre,bars:result.bars,anchorMiss:result.anchorMiss.length,offHarmony:result.offHarmony.length,cross:result.crossHarmony.length,bassDownMiss:result.bassDownMiss.length,noDown:result.noDown.length,strongBass:result.bassStrongNonChord.length,longLead:result.leadLongOff.length,peak:+result.peak.toFixed(3)}));
  }
}
const count=k=>out.reduce((n,x)=>n+x[k].length,0);
const summary={renders:out.length,bars:out.reduce((n,x)=>n+x.bars,0),events:out.reduce((n,x)=>n+x.events,0),missingChordAnchors:count('anchorMiss'),absentDownbeatBass:count('noDown'),wrongDownbeatRoots:count('bassDownMiss'),offHarmonyChordPadOnsets:count('offHarmony'),crossBoundaryChordPadTails:count('crossHarmony'),strongBeatNonChordBass:count('bassStrongNonChord'),longNonChordLead:count('leadLongOff'),maxSamplePeak:Math.max(...out.map(x=>x.peak))};
console.log(JSON.stringify(summary,null,2));
if(process.argv.includes('--json'))fs.writeFileSync('audit-c3-results.json',JSON.stringify({summary,plans,out},null,2));
if(process.argv.includes('--strict')&&(summary.missingChordAnchors||summary.wrongDownbeatRoots||summary.offHarmonyChordPadOnsets))process.exitCode=1;
// Intentional echo tails, non-chord bass/lead and note duration are separately reported for musical review.

