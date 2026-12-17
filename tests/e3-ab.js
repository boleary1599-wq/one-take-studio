import {SpessaSynthProcessor,SoundBankLoader} from 'spessasynth_core';
const rate=22050;
let frames;
async function run(source,genre=14,seed=1599,minutes=1){
  if(![1,3,14].includes(genre))throw Error('unsupported genre');
  const tail='return {tempo,root,prog,samples,right,rate,style:style.name,sections,bars,ensemble};}';
  const body=source.slice(source.indexOf('function durationSections('),source.indexOf(tail)+tail.length);
  const render=(code,log=[],swap=null)=>new Function('log','swap',code+`;return synthBacking(${seed},${genre},${minutes},"medium")`)(log,swap);
  const traced=body.replace('const sampleKind=','log.push([off,len,instrument,69+12*Math.log2(f/440),amp*velocity*arrangementGain,role]);const sampleKind=')
    .replace('let prev=0;for(let i=0;i<Math.min(n-off,rate*(drum','log.push([off,2205,"kit",[36,38,42][drum],velocity*[.095,.08,.058][drum],"kit"]);let prev=0;for(let i=0;i<Math.min(n-off,rate*(drum')
    .replace('genreDrive(samples,style.name);','if(swap){samples.set(swap[0]);right.set(swap[1])}genreDrive(samples,style.name);');
  const log=[],pro=render(traced,log),ref=render(body);
  frames=pro.samples.length;
  if(pro.rate!==rate||!pro.samples.every((v,i)=>v===ref.samples[i]&&pro.right[i]===ref.right[i]))throw Error('trace mismatch');
  const data=await (await fetch('bank.sf2')).arrayBuffer();
  const s=new SpessaSynthProcessor(rate,{eventsEnabled:false});
  s.soundBankManager.addSoundBank(SoundBankLoader.fromArrayBuffer(data),'main');
  await s.ready;
  const map=await (await fetch('e3-patches.json')).json();
  const programs={...map.defaults,...map.genres[pro.style]};
  const patches={kit:[9,0]};
  const names=[...new Set(log.map(e=>e[2]==='guitar'&&e[5]==='chord'?'rhythm':e[2]))].filter(x=>x!=='kit');
  const channels=Array.from({length:16},(_,i)=>i).filter(i=>i!==9);
  for(const name of names){if(!Number.isInteger(programs[name])||!channels.length)throw Error('unmapped voice '+name);patches[name]=[channels.shift(),programs[name]];}
  for(const [ch,p] of Object.values(patches))s.programChange(ch,p);
  const queue=[],counts={};
  for(const [off,len,inst,pitch,amp,role] of log){
    const name=inst==='guitar'&&role==='chord'?'rhythm':inst;
    if(!patches[name])throw Error('unknown '+name);
    const ch=patches[name][0],note=Math.round(pitch),vel=Math.min(123,Math.max(1,Math.round(310*Math.sqrt(amp))));
    if(!Number.isFinite(vel)||off<0||off>=frames||len<=0||Math.abs(note-pitch)>.01)throw Error('event '+[off,len,inst,pitch]);
    counts[name]=(counts[name]||0)+1;
    queue.push([off,ch,note,vel],[Math.min(frames,off+len),ch,note,0]);
  }
  if(!Object.keys(patches).every(k=>counts[k]))throw Error(JSON.stringify(counts));
  const pcm=[new Float32Array(frames),new Float32Array(frames)];
  let pos=0;
  function advance(t){while(pos<t){const n=Math.min(128,t-pos);s.process(...pcm,pos,n);pos+=n}}
  for(const [t,ch,key,v] of queue.sort((a,b)=>a[0]-b[0]||a[3]-b[3])){
    advance(t);if(v)s.noteOn(ch,key,v);else s.noteOff(ch,key);
  }
  advance(frames);
  const again=[],sf=render(traced,again,pcm);
  if(JSON.stringify(log)!==JSON.stringify(again))throw Error('events changed');
  for(const [name,b] of [['A',pro],['B',sf]]){
    const buf=new Float32Array(frames*2);
    for(let i=0;i<frames;i++){buf[2*i]=b.samples[i];buf[2*i+1]=b.right[i]}
    const bytes=new Uint8Array(buf.buffer);
    for(let i=0;i<bytes.length;i+=65536)await window.chunk(name,btoa(String.fromCharCode(...bytes.subarray(i,i+65536))));
  }
  return {counts,frames,rate,tempo:pro.tempo,style:pro.style,seed,events:log.length,heap:performance.memory?.usedJSHeapSize};
}
window.run=run;