import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';

const hash=(file,algorithm='sha256',encoding='hex')=>crypto.createHash(algorithm).update(fs.readFileSync(file)).digest(encoding);
const root=process.cwd();
const base=path.join(root,'vendor/e1');
const sample=process.argv[2];
if(!sample) throw Error('Sample checkout required');
const commit=execFileSync('git',['-C',sample,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(commit!=='bad4a9b22b7747dbc1658196ab35c9816ae37921') throw Error('Sample commit mismatch');
const manifest=JSON.parse(fs.readFileSync(path.join(sample,'manifest.json'),'utf8'));
let bytes=0, flac=0;
for(const item of manifest.files){
  const f=path.resolve(sample,item.path);
  if(!f.startsWith(path.resolve(sample)+path.sep)) throw Error('Unsafe path');
  if(fs.statSync(f).size!==item.bytes||hash(f)!==item.sha256) throw Error('Sample integrity mismatch: '+item.path);
  bytes+=item.bytes; if(item.path.endsWith('.flac')) flac++;
}
if(bytes!==6185652||manifest.files.length!==33||flac!==26) throw Error('Unexpected sample inventory');
const app=fs.readFileSync(path.join(root,'index.html'),'utf8');
if(!app.includes('one-take-sample-bank/bad4a9b22b7747dbc1658196ab35c9816ae37921/')||app.includes('one-take-sample-bank/main/')) throw Error('Sample URL not immutable');
fs.mkdirSync(path.join(base,'notices/samples'),{recursive:true});
for(const entry of manifest.files.filter(x=>/(LICENSE|README)\.txt$/i.test(x.path))){
  const kind=entry.path.split('/')[1];
  const dest=path.join(base,'notices/samples',kind+'-'+path.basename(entry.path));
  fs.copyFileSync(path.join(sample,entry.path),dest);
}
fs.copyFileSync(path.join(sample,'manifest.json'),path.join(base,'sample-manifest.json'));
const lock=JSON.parse(fs.readFileSync(path.join(base,'package-lock.json'),'utf8'));
if(lock.packages['node_modules/tone']?.version!=='15.1.22') throw Error('Wrong Tone version');
const info=[];
for(const [location,entry] of Object.entries(lock.packages)){
  if(!location) continue;
  if(!entry.resolved?.startsWith('https://registry.npmjs.org/')||!entry.integrity?.startsWith('sha512-')) throw Error('Unpinned package '+location);
  const installed=path.join(base,location);
  const metadata=JSON.parse(fs.readFileSync(path.join(installed,'package.json'),'utf8'));
  if(metadata.version!==entry.version) throw Error('Installed version mismatch '+location);
  const allowed=new Set(['MIT','Apache-2.0','BSD-2-Clause','BSD-3-Clause','ISC','0BSD','Unlicense','CC0-1.0']);
  if(!allowed.has(metadata.license)) throw Error('Licence review required: '+metadata.name+' '+metadata.license);
  const key=location.replaceAll('/','__');
  const dest=path.join(base,'notices/npm',key);
  fs.mkdirSync(dest,{recursive:true});
  const notices=fs.readdirSync(installed).filter(x=>/^(license|licence|copying|notice|copyright)([._-]|$)/i.test(x)&&fs.statSync(path.join(installed,x)).isFile());
  if(!notices.length) throw Error('Missing original notice: '+metadata.name);
  for(const n of notices) fs.copyFileSync(path.join(installed,n),path.join(dest,n));
  fs.copyFileSync(path.join(installed,'package.json'),path.join(dest,'package.json'));
  const archives=path.join(base,'archives');fs.mkdirSync(archives,{recursive:true});
  const pack=JSON.parse(execFileSync('npm',['pack','--ignore-scripts','--json','--pack-destination',archives,entry.resolved],{cwd:base,encoding:'utf8'}))[0];
  const archive=path.join(archives,pack.filename);
  if('sha512-'+hash(archive,'sha512','base64')!==entry.integrity) throw Error('Archive integrity mismatch '+metadata.name);
  info.push({name:metadata.name,version:metadata.version,license:metadata.license,location,resolved:entry.resolved,integrity:entry.integrity,archive:pack.filename,sha256:hash(archive),notices});
}
const tone=path.join(base,'node_modules/tone/build');
const browser=path.join(base,'browser');
fs.mkdirSync(browser,{recursive:true});
const bundle=path.join(tone,'Tone.js');
if(!fs.existsSync(bundle)) throw Error('Missing upstream browser bundle');
for(const file of fs.readdirSync(tone).filter(n=>/^Tone\.js($|\.)/.test(n)&&fs.statSync(path.join(tone,n)).isFile())){
  fs.copyFileSync(path.join(tone,file),path.join(browser,file));
}
const report={toneVersion:'15.1.22',sampleBank:{commit,files:manifest.files.length,flac,bytes,sha256Verified:true},lockSha256:hash(path.join(base,'package-lock.json')),browserBundleSha256:hash(path.join(browser,'Tone.js')),packages:info,browserTest:'pending',scope:'Original npm archives and notices; upstream prebuilt bundle provenance must be reviewed separately from the resolved ESM runtime dependency graph.'};
fs.writeFileSync(path.join(base,'VERIFY.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
