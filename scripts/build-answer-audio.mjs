// Add only the answer-first phrases when reusing the verified Pages baseline.
// Full and Docker builds collect the same phrases in eligibilitySpeech().
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { directAnswerSpeech } from '../public/exam-answers.js';
const base = (process.argv[2] || '.pages')+'/speech/';
const manifest = JSON.parse(readFileSync(base+'index.json','utf8'));
const byLang = {};
for (const {locale,text} of directAnswerSpeech()) {
  const map=manifest[locale];
  if (!map || map[text]) continue;
  const used = new Set(Object.values(map));
  let index = 880;
  while(used.has('./speech/'+locale+'-'+index+'.wav')) index++;
  const name = locale+'-'+index+'.wav';
  if(index>999) throw new Error('No free direct answer audio names');
  map[text] = './speech/'+name;
  (byLang[locale] ??= []).push([text,base+name]);
}
function synthesize(lang,items) {
  return new Promise((resolve,reject)=>{
    const p=spawn(process.env.VOICE_PYTHON||'python3',['scripts/synthesize.py',lang],{
      stdio:['pipe','inherit','inherit'],timeout:12*60*1000,
      env:{...process.env,HF_HUB_DISABLE_XET:'1',HF_HUB_DISABLE_PROGRESS_BARS:'1',OMP_NUM_THREADS:'1',OPENBLAS_NUM_THREADS:'1'}
    });
    p.stdin.on('error',reject);
    p.on('error',reject);
    p.on('exit',code=>code===0?resolve():reject(new Error('Could not make '+lang+' answer audio: '+code)));
    p.stdin.end(JSON.stringify(items));
  });
}
await Promise.all(Object.entries(byLang).flatMap(([lang,items])=>{
  if(lang!=='hi' || items.length<10) return [synthesize(lang,items)];
  const parts=[[],[]];
  [...items].sort((a,b)=>b[0].length-a[0].length).forEach((item,i)=>parts[i%2].push(item));
  return parts.map(chunk=>synthesize(lang,chunk));
}));
writeFileSync(base+'index.json',JSON.stringify(manifest));
