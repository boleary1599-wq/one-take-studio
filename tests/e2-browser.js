import {SpessaSynthProcessor, SoundBankLoader} from 'spessasynth_core';
const rate=44100, frames=rate*10;
const tracks=[['drums',9,0],['bass',0,33],['guitar',1,27],['keys',2,4]];
const events=[];
for(let bar=0;bar<4;bar++){
  const root=[40,43,38,45][bar], t=bar*2;
  function add(id,start,key,vel,duration){
    for(const [time,v] of [[start,vel],[start+duration,0]])
      events.push([Math.round((t+time)*rate),id,key,v]);
  }
  for(let i=0;i<8;i++) add(0,i/4,42,i%2?47:71,.09);
  for(let i=0;i<4;i++) add(0,i/2,i%2?38:36,98-i,.16);
  add(1,0,root,88,.68); add(1,.76,root+7,66,.18); add(1,1,root,82,.81);
  [0,7,12,7].forEach((n,i)=>add(2,.12+i*.48,root+12+n,78-i*6,.57));
  for(const n of [0,bar===0||bar===3?3:4,7]) add(3,.25,root+24+n,57,1.48);
}
events.sort((a,b)=>a[0]-b[0]||a[3]-b[3]);
async function run(){
  const data=await (await fetch('bank.sf2')).arrayBuffer();
  let rejected=false;
  try{SoundBankLoader.fromArrayBuffer(data.slice(0,8))}catch{rejected=true}
  if(!rejected)throw Error('invalid bank accepted');
  const bank=SoundBankLoader.fromArrayBuffer(data);
  const stereo=()=>[new Float32Array(frames),new Float32Array(frames)];
  const mix=stereo(), metrics={};
  function check(name,pcm){
    let peak=0,sum=0;
    for(const side of pcm)for(const x of side){peak=Math.max(peak,Math.abs(x));sum+=x*x}
    if(!(peak>.001&&peak<1))throw Error(name+' peak '+peak);
    metrics[name]={peak,rms:Math.sqrt(sum/(2*frames))};
  }
  for(const [id,[name,ch,patch]] of tracks.entries()){
    const s=new SpessaSynthProcessor(rate,{eventsEnabled:false});
    s.soundBankManager.addSoundBank(bank,'main'); await s.ready;
    s.programChange(ch,patch);
    const pcm=stereo();let pos=0;
    function advance(end){
      while(pos<end){const count=Math.min(128,end-pos);s.process(...pcm,pos,count);pos+=count}
    }
    for(const [time,part,key,v] of events)if(part===id){
      advance(time); if(v)s.noteOn(ch,key,v);else s.noteOff(ch,key);
    }
    advance(frames);check(name,pcm);
    for(let c=0;c<2;c++)for(let i=0;i<frames;i++)mix[c][i]+=pcm[c][i]*.5;
    await save(name,pcm);
  }
  check('mix',mix);await save('mix',mix);
  return {metrics,rejected,events:events.length,frames,rate,heap:performance.memory?.usedJSHeapSize};
}
async function save(name,pcm){
  const bytes=new Uint8Array(frames*4),view=new DataView(bytes.buffer);
  for(let i=0;i<frames;i++)for(let c=0;c<2;c++)view.setInt16(i*4+c*2,Math.round(pcm[c][i]*32767),true);
  for(let i=0;i<bytes.length;i+=32768)await window.chunk(name,btoa(String.fromCharCode(...bytes.subarray(i,i+32768))));
}
window.run=run;