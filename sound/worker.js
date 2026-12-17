import {SpessaSynthProcessor,SoundBankLoader} from 'spessasynth_core';
// Zero-based GM lead, chord, pad, bass and percussion kit.
const profiles=[
 [81,27,89,34,0], [65,16,4,33,0], [80,4,94,38,25],
 [29,30,18,34,16], [71,6,48,42,0], [66,4,17,33,0],
 [11,80,88,38,24], [26,25,49,32,0], [73,24,42,32,0],
 [59,4,11,32,32], [27,18,95,33,0], [98,10,96,39,25],
 [62,28,4,36,0], [42,0,48,43,48], [27,27,16,33,0]
];
let bank;
async function render({seed,styleIndex:id,minutes,feel}){
 if(!bank){
   const res=await fetch('generaluser-203.sf2');
   if(!res.ok)throw Error('Sample download failed');
   const data=await res.arrayBuffer();
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
   if(hash!=='9575028c7a1f589f5770fccc8cff2734566af40cd26ed836944e9a5152688cfe')throw Error('Sample integrity check failed');
   bank=SoundBankLoader.fromArrayBuffer(data);
 }
 const s=new SpessaSynthProcessor(22050,{eventsEnabled:false});
 s.soundBankManager.addSoundBank(bank,'main');await s.ready;
 const channels=[0,1,2,3,9,5];
 [...profiles[id],11].forEach((patch,i)=>s.programChange(channels[i],patch));
 const events=[];
 function hit(at,len,part,key,amp){
   const ch=channels[part],v=Math.max(1,Math.min(123,Math.round(310*Math.sqrt(amp))));
   if(!Number.isFinite(v+at+len+key)||key<0||key>127)throw Error('Invalid note');
   if(len<=0)return;
   events.push([Math.max(0,at),ch,key,v],[Math.max(1,at+len),ch,key,0]);
 }
 function replaceMix(l,r){
   l.fill(0);r.fill(0);
   let pos=0;
   function advance(end){
     end=Math.min(l.length,end);
     while(pos<end){const n=Math.min(128,end-pos);s.process(l,r,pos,n);pos+=n}
   }
   for(const [at,ch,k,v] of events.sort((a,b)=>a[0]-b[0]||a[3]-b[3])){
     advance(at);if(v)s.noteOn(ch,k,v);else s.noteOff(ch,k);
   }
   advance(l.length);
 }
 // STUDIO_ENGINE
 const result=synthBacking(seed,id,minutes,feel);
 const {samples:l,right:r}=result;
 let peak=0,sum=0;
 for(let i=0;i<l.length;i++){peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));sum+=l[i]*l[i]+r[i]*r[i]}
 if(!(peak>.001&&Number.isFinite(sum)))throw Error('Invalid sampled audio');
 const gain=Math.min(.78/peak,.065/Math.sqrt(sum/(2*l.length)),5);
 for(let i=0;i<l.length;i++){l[i]*=gain;r[i]*=gain}
 return {...result,events:events.length/2,patches:profiles[id]};
}
self.onmessage=async e=>{
 try{const song=await render(e.data);self.postMessage(song,[song.samples.buffer,song.right.buffer])}
 catch(err){self.postMessage({error:String(err)})}
};