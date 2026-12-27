import {boot,setup,toLine,go} from './shot.mjs';import fs from 'fs';
const O='../cap/v/';fs.mkdirSync(O,{recursive:true});
const inj=async p=>{await p.addScriptTag({path:'art.js'});await p.addScriptTag({path:'mock.js'});};
const until=(p,f)=>p.evaluate(src=>new Promise(r=>{const f=eval(src);const t=setInterval(()=>{const s=window.__snap;if(s&&f(s)){window.__fz={};clearInterval(t);r();}},8);}),f);
async function four(p,name,view,night){const dirs=[null,'A','B','C'];
  for(const n of night?[false,true]:[false])for(const d of dirs){if(!d&&n)continue;await p.evaluate(m=>{window.__m=m;},{dir:d,view,night:n});await p.waitForTimeout(500);await p.screenshot({path:`${O}${name}${n?'-night':''}-${d??'today'}.png`});}
  await p.evaluate(()=>{window.__m=null;window.__fz=null;});}
async function race(clock,stops){const{b,p}=await boot();await setup(p,clock);await toLine(p);await inj(p);await p.evaluate(()=>document.fonts.load('700 10px "Barlow Condensed"'));await go(p);
  for(const[f,n,v,nt]of stops){await until(p,f);await four(p,n,v,nt);}await b.close();}
const which=process.argv[2];
if(which==='30')await race(30,[["s=>s.state==='RACING'&&(s.positions[s.top10[0]]>=.6&&document.querySelector('.ar-banner').hidden||s.remainingMs<13100)",'race','race',true]]);
if(which==='fin')await race(30,[["s=>{if(s.finishedCount>0){window.__t??=performance.now();return performance.now()-window.__t>600}return false}",'finale','finale',false]]);
if(which==='180')await race(180,[["s=>s.state==='RACING'&&s.remainingMs<=180000-23000&&document.querySelector('.ar-banner').hidden",'pass-dragon','pass',false],["s=>s.remainingMs<=180000-63000&&document.querySelector('.ar-banner').hidden",'pass-flock','pass',false],["s=>s.remainingMs<=180000-103000&&document.querySelector('.ar-banner').hidden",'pass-kites','pass',false]]);
