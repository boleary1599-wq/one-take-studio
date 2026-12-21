"use strict";
// OTS C1: isolated composition plan, no audio or network.
function makeCompositionEngine(){
const profiles={
"Motorik":[["0m 0m 3M 0m","0m 5m 10M 0m"],["0M 0M 10M 0M","0M 5M 10M 0M"],["0M 5M 0M 10M","0M 10M 5M 0M"]],
"Dub":[["0m7 0m7 5m7 0m7","3M 10M 0m7 0m7"],["0m7 5m7 0m7 10M","5m7 10M 0m7 0m7"],["0M 5M 0M 7M","5M 7M 0M 0M"]],
"Slow electronic":[["0madd9 8Mmaj7 3M 10M","5m7 8Mmaj7 0madd9 10M"],["0sus2 5Mmaj7 10M 0sus2","3Mmaj7 10M 5Mmaj7 0sus2"],["0Madd9 7M 9m7 5Mmaj7","5Mmaj7 10M 0Madd9 0Madd9"]],
"Garage":[["0m 10M 5M 0m","8M 10M 0m 0m"],["0M 3M 5M 0M","10M 5M 0M 7M"],["0M 5M 10M 5M","0M 7M 5M 0M"]],
"Chamber pop":[["0m 8Mmaj7 5m7 7dom7","3Mmaj7 10M 8Mmaj7 7dom7"],["0Mmaj7 4m7 5Mmaj7 7dom7","9m7 2m7 7dom7 0Mmaj7"],["0Madd9 9m7 5Mmaj7 7dom7","5Mmaj7 4m7 2m7 0Mmaj7"]],
"Half-time soul":[["0m7 5m7 8Mmaj7 7dom7","3Mmaj7 2dim 7dom7 0m7"],["0m7 5dom7 0m7 10Mmaj7","3Mmaj7 5dom7 0m7 0m7"],["0Mmaj7 9m7 2m7 7dom7","5Mmaj7 4m7 2m7 0Mmaj7"]],
"Minimal pulse":[["0m 0m 0m 1M","0m 0m 5m 0m"],["0sus2 0sus2 5sus2 0sus2","0sus2 10M 0sus2 0sus2"],["0M 0M 5M 5M","0M 10M 5M 0M"]],
"Country":[["0m 8M 3M 10M","3M 8M 10M 3M"],["0M 5M 0M 7dom7","5M 0M 7dom7 0M"],["0M 7M 9m 5M","5M 7M 0M 0M"]],
"Folk":[["0m 10M 8M 0m","3M 8M 10M 0m"],["0sus2 10M 5M 0sus2","5M 10M 0M 0M"],["0M 5M 9m 7M","5M 0M 7M 0M"]],
"Jazz lounge":[["0m7 5m7 2dim 7dom7","3Mmaj7 8Mmaj7 7dom7 0m7"],["0Mmaj7 9dom7 2m7 7dom7","4m7 9dom7 2m7 7dom7"],["0Mmaj7 2m7 7dom7 0Mmaj7","5Mmaj7 6dim 0Mmaj7 9dom7"]],
"Psychedelic":[["0madd9 1M 8Mmaj7 0madd9","3M 10M 5m7 0madd9"],["0M 10M 3M 5M","8Mmaj7 10M 0M 0M"],["0Madd9 2M 5Mmaj7 0M","5Mmaj7 7sus4 10M 0M"]],
"Experimental":[["0madd9 1M 6dim 0madd9","6dim 3Mmaj7 1M 0madd9"],["0sus2 6sus2 1Mmaj7 0sus2","4Mmaj7 6dim 0sus2 0sus2"],["0Madd9 2Mmaj7 6sus2 0Madd9","5Mmaj7 1Mmaj7 7sus4 0Madd9"]],
"Funk":[["0m7 0m7 5dom7 0m7","3Mmaj7 5dom7 0m7 0m7"],["0dom7 0dom7 5dom7 0dom7","10dom7 5dom7 0dom7 0dom7"],["0dom7 5dom7 0dom7 7dom7","5dom7 7dom7 0dom7 0dom7"]],
"Cinematic":[["0madd9 8Mmaj7 3M 10M","8Mmaj7 5m7 7sus4 0madd9"],["0sus2 5Mmaj7 9m7 10M","3Mmaj7 5Mmaj7 10M 0sus2"],["0Madd9 7M 9m7 5Mmaj7","5Mmaj7 7sus4 7M 0Madd9"]],
"Indie melodic":[["0m 8M 3M 10M","3M 10M 8M 0m"],["0Madd9 4m 5M 10M","5M 9m 7M 0Madd9"],["0M 7M 9m 5M","5M 9m 7M 0M"]]
};
const intervals={M:[0,4,7],m:[0,3,7],m7:[0,3,7,10],Mmaj7:[0,4,7,11],dom7:[0,4,7,10],Madd9:[0,4,7,14],madd9:[0,3,7,14],sus2:[0,2,7],sus4:[0,5,7],dim:[0,3,6]};
const suffix={M:"",m:"m",m7:"m7",Mmaj7:"maj7",dom7:"7",Madd9:"add9",madd9:"madd9",sus2:"sus2",sus4:"sus4",dim:"dim"};
const notes=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"];
const positive=new Set("joy joyful love loved happy hope bright shine light sunlight dance dancing laugh laughing free freedom sweet alive delight delighting glad bloom laughing smile smiling warm".split(" "));
const negative=new Set("grief lonely alone sadness sad sorrow death dead lost loss fear afraid dark cold tears cry crying hurt pain broken hopeless mourn winter empty gloom shame".split(" "));
const agitation=new Set("rage angry anger run running fire break breaking scream screaming fight thunder crash explode rush burning wild frantic".split(" "));
function analyze(lyrics){let words=(lyrics.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[]),p=0,n=0,a=0;for(let i=0;i<words.length;i++){let w=words[i];const neg=words.slice(Math.max(0,i-2),i).some(x=>["not","never","no","without"].includes(x));if(positive.has(w)){if(neg)n++;else p++}if(negative.has(w)){if(neg)p++;else n++}if(agitation.has(w))a++}return {words:words.length,positive:p,negative:n,agitation:a,mood:p-n>=2?"bright":n-p>=2?"dark":"ambiguous",evidence:p+n+a?"lexical-cues":"no-cues"}}
function compose({genre,sections,seed=1599,relationship="congruence",fourPhraseGrid=false}){
if(!profiles[genre])throw Error("Unknown genre");
if(!Array.isArray(sections)||!sections.length||sections.length>32)throw Error("Invalid sections");
if(!["congruence","contrast","ambiguity"].includes(relationship))throw Error("Invalid relationship");
const tonic=((Math.imul(seed>>>0,1664525)+1013904223)>>>0)%12,base=48+tonic;
const overview=analyze(sections.map(s=>s.lyrics||"").join("\n")),seen=new Map();let offset=0;
const result=sections.map((s,i)=>{
const type=String(s.type).toLowerCase(),id=s.id||type,bars=s.bars??4,lyrics=String(s.lyrics||"");if(!["verse","chorus","bridge","intro","outro","break"].includes(type)||!Number.isInteger(bars)||bars<1||bars>64)throw Error("Invalid section "+i);
const cues=analyze(lyrics);let mood=cues.evidence==="no-cues"?overview.mood:cues.mood;if(relationship==="contrast")mood=mood==="bright"?"dark":mood==="dark"?"bright":"ambiguous";if(relationship==="ambiguity")mood="ambiguous";
const bucket={dark:0,ambiguous:1,bright:2}[mood],pair=profiles[genre][bucket];
let pattern;
if(seen.has(id)){const earlier=seen.get(id);if(earlier.type!==type)throw Error("Section ID reused for incompatible types");pattern=earlier.pattern;mood=earlier.mood;}
else{pattern=(type==="chorus"?pair[1]:type==="bridge"?pair[1].split(" ").slice(1).concat(pair[1].split(" ")[0]).join(" "):pair[0]).split(" ");seen.set(id,{type,pattern,mood});}
const hold=["Motorik","Minimal pulse","Cinematic","Slow electronic"].includes(genre)&&bars>=8?2:1;
const other=(type==="chorus"?pair[0]:pair[1]).split(" "), phrases=fourPhraseGrid&&bars===16?[pattern,[pattern[0],pattern[1],other[2],pattern[3]],other,[pattern[0],pattern[1],pattern[2],pattern[0]]]:null;
const chords=[];for(let b=0;b<bars;b+=hold){const token=phrases?phrases[Math.floor(b/4)][Math.floor((b%4)/hold)]:pattern[Math.floor(b/hold)%pattern.length],m=token.match(/^(\d+)(.+)$/),root=base+Number(m[1]),qual=m[2];chords.push({bar:b+1,bars:Math.min(hold,bars-b),symbol:notes[root%12]+suffix[qual],midi:intervals[qual].map(n=>root+n)});}
const part={id,type,startBar:offset+1,bars,mood,cues,chords,...(phrases?{phrases:[0,1,2,3].map((_,j)=>({bar:j*4+1,bars:4,role:["establish","develop","contrast","resolve"][j]}))}:{})};offset+=bars;return part;});
return {version:"C1",genre,tonic:notes[tonic],relationship,totalBars:offset,sections:result,method:"genre-conditioned lexical heuristic; not semantic analysis"};
}
function composeIndependent({lyrics="",seed=1599,structureIndex}={}){const forms=[["verse","chorus","bridge","chorus"],["verse","verse","bridge","verse"],["verse","chorus","verse","chorus"],["intro","verse","chorus","outro"],["verse","bridge","chorus"]];const form=forms[structureIndex??((seed>>>0)%forms.length)];if(!form)throw Error("Unknown structure");const lines=lyrics.split(/\n+/).filter(x=>x.trim()),n=Math.max(1,Math.ceil(lines.length/3)),v=lines.slice(0,n).join("\n"),ch=lines.slice(n,2*n).join("\n")||v,br=lines.slice(2*n).join("\n")||v;const harmonicBanks=["Indie melodic","Chamber pop","Folk","Psychedelic","Half-time soul"];const bank=harmonicBanks[Math.floor((seed>>>0)/forms.length)%harmonicBanks.length];const plan=compose({genre:bank,seed,fourPhraseGrid:true,sections:form.map(type=>({type,id:type,bars:16,lyrics:type==="chorus"?ch:type==="bridge"?br:type==="verse"?v:""}))});return {...plan,genre:"Independent",harmonicBank:bank,structure:form.join("-"),fixedSectionBars:16};}
return {compose,composeIndependent,analyze,genres:Object.keys(profiles)};
}
const api=makeCompositionEngine();
if(typeof module!=="undefined")module.exports=api;
else if(typeof window!=="undefined")window.OTSComposition=api;
