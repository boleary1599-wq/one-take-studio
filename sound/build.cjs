const fs=require('fs');
let html=fs.readFileSync('index.html','utf8');
function patch(s,a,b){
 if(s.split(a).length!==2)throw Error('Unexpected source '+a);
 return s.replace(a,()=>b);
}
const tail='return {tempo,root,prog,samples,right,rate,style:style.name,sections,bars,ensemble};}';
let engine=html.slice(html.indexOf('function durationSections('),html.indexOf(tail)+tail.length);
engine=patch(engine,'const sampleKind=',"hit(off,len,instrument==='vibes'?5:role==='bass'?3:role==='chord'?1:role==='pad'?2:0,Math.round(69+12*Math.log2(f/440)),amp*velocity*arrangementGain);const sampleKind=");
engine=patch(engine,'let prev=0;for(let i=0;i<Math.min(n-off,rate*(drum','hit(off,2205,4,[36,38,42][drum],velocity*[.095,.08,.058][drum]);let prev=0;for(let i=0;i<Math.min(n-off,rate*(drum');
engine=patch(engine,'for(let i=0;i<Math.min(n-off,rate*.09)','hit(off,1800,4,45+j*2,.045+j*.012);for(let i=0;i<Math.min(n-off,rate*.09)');
engine=patch(engine,'for(let i=0;i<Math.min(n-off,rate*.45)','hit(off,8000,4,49,.035);for(let i=0;i<Math.min(n-off,rate*.45)');
engine=patch(engine,'genreDrive(samples,style.name);','replaceMix(samples,right);genreDrive(samples,style.name);');
fs.writeFileSync('e2/entry.js',patch(fs.readFileSync('sound/worker.js','utf8'),'// STUDIO_ENGINE',engine));
if(html.includes('function studioSample('))process.exit(0);
function edit(a,b){html=patch(html,a,b)}
edit("     newBacking();","     await newBacking();");
edit("if(active||requesting||countTimer||mixBusy)return;\n if(!backing.src)", "if(loadingSamples){recStatus.textContent='Wait for the backing to finish loading.';return;}\n if(active||requesting||countTimer||mixBusy)return;\n if(!backing.src)");
edit("Sampled (Indie)","Sampled (all genres)");
edit("g.value='14';sync();};g.addEventListener('change',()=>{if(g.value!=='14'){s.value='procedural';sync();}});","sync();};");
edit("styleIndex:sampled?14:selected","styleIndex:selected");
edit("if(sampled&&spec.styleIndex!==14)throw Error('Generate an Indie melodic backing first');","");
edit("const bank=sampled?await loadSampleBank():null;","if(sampled)el('backingStatus').textContent='Loading instruments and rendering SAMP…';");
edit("const song=synthBacking(seed,styleIndex,spec.minutes,spec.feel,bank);","const song=sampled?await studioSample(spec):synthBacking(seed,styleIndex,spec.minutes,spec.feel);if(active||countTimer||sourceMode!=='generated')throw Error('Generation cancelled');lastEngine=sampled?'sampled':'procedural';");
edit("!lastBackingSpec||lastBackingSpec.styleIndex!==14","!lastBackingSpec");
edit("el('soundEngine').value=el('soundEngine').value==='sampled'?'procedural':'sampled';newBacking(true);","if(loadingSamples)return;el('soundEngine').value=lastEngine==='sampled'?'procedural':'sampled';el('soundEngine').dispatchEvent(new Event('change'));newBacking(true);");
edit("song.style+' · '+seed.toString(16)","song.style+(sampled?' · SAMP · ':' · PRO · ')+seed.toString(16)");
edit("async function newBacking(",`let lastEngine='procedural',studioWorker=null,studioIdle;
function studioSample(spec){
 clearTimeout(studioIdle);
 return new Promise((resolve,reject)=>{
   const w=studioWorker ||= new Worker('./sound/studio-1.js');
   const timer=setTimeout(()=>fail('Sample load timed out'),120000);
   function release(){w.terminate();studioWorker=null}
   function fail(reason){clearTimeout(timer);release();reject(Error(reason+'. Retry or choose PRO'))}
   w.onerror=()=>fail('Sound engine unavailable');
   w.onmessage=({data})=>{
     if(data.error)return fail(data.error);
     clearTimeout(timer);studioIdle=setTimeout(release,60000);resolve(data);
   };
   w.postMessage(spec);
 });
}
async function newBacking(`);
edit('Compare same backing</button>', 'Compare same backing</button><p>SAMP downloads GeneralUser GS once per cache cycle. <a href="sound/credits.txt">Instrument credits and licences</a></p>');
fs.writeFileSync('index.html',html);