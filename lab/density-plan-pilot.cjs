// Isolated density planner; not connected to production renderer.
function densityPlan(seed, sections, roles) {
  const modes=['silent','occasional','sparse','regular','dominant'];
  let state=seed>>>0;
  const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  return sections.map(({type,bars})=>{
    if(!Number.isInteger(bars)||bars<1)throw Error('Invalid section length');
    const parts={};
    for(const role of roles){
      const anchor=role==='bass'||role==='kit'||role==='chord';
      const mode=anchor?'regular':modes[Math.floor(next()*modes.length)];
      const period=mode==='occasional'?4:mode==='sparse'?2:1;
      const phase=Math.floor(next()*period);
      parts[role]={mode,bars:Array.from({length:bars},(_,i)=>anchor||mode!=='silent'&&i%period===phase)};
    }
    return {type,bars,parts};
  });
}
if(typeof module!=='undefined')module.exports={densityPlan};
