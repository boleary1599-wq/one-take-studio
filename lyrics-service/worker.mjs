const ORIGIN="https://boleary1599-wq.github.io";
export default {async fetch(request,env){
const origin=request.headers.get("Origin");
const headers={"Content-Type":"application/json","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Vary":"Origin","Cache-Control":"no-store"};
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers});
if(origin!==ORIGIN)return reply(403,{error:"Origin not allowed"});
if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
if(request.method!=="POST")return reply(405,{error:"POST required"});
if(!env.AI||!env.LYRICS_LIMIT)return reply(503,{error:"Service not configured"});
try{
const limit=await env.LYRICS_LIMIT.limit({key:"studio-global"});if(!limit.success)return reply(429,{error:"Generation limit reached"});
const raw=await request.text();if(raw.length>8192)return reply(413,{error:"Request too large"});
let data;try{data=JSON.parse(raw)}catch{return reply(400,{error:"Invalid JSON"})}
if(typeof data?.idea!=="string"||!data.idea.trim()||data.idea.length>2000)return reply(400,{error:"Song idea required (maximum 2000 characters)"});
const result=await env.AI.run("@cf/meta/llama-3.1-8b-instruct",{messages:[{role:"system",content:"Write original singable song lyrics. Return only lyrics with verse and chorus labels. Do not imitate existing songs or reproduce their lyrics."},{role:"user",content:JSON.stringify({idea:data.idea,tempo:Number.isFinite(data.tempo)?data.tempo:null,duration:Number.isFinite(data.duration)?data.duration:null})}],max_tokens:650});
if(typeof result?.response!=="string"||!result.response.trim())return reply(502,{error:"No lyrics returned"});
return reply(200,{lyrics:result.response.trim()});
}catch{return reply(502,{error:"Generation service unavailable"});}
}};
