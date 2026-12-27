import { chromium } from '@playwright/test';import {setup,toLine,go} from './shot.mjs';import fs from 'fs';const O='../cap/stand/';fs.mkdirSync(O,{recursive:true});
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu']});const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
await p.addInitScript(at=>{const R=Date,o=at-R.now();class P extends R{constructor(...a){a.length?super(...a):super(R.now()+o)}static now(){return R.now()+o}}globalThis.Date=P;},new Date('2026-12-27T19:00:00').getTime());
await p.goto('http://localhost:4311/?seed=7');await p.waitForSelector('#app[data-roster=ok]',{timeout:60000});for(const f of['art','decor','bg','stand'])await p.addScriptTag({path:f+'.js'});
await p.getByRole('button',{name:/^Tiếp tục$/}).click();await setup(p,30);await toLine(p);await go(p);await p.waitForSelector('#app[data-flow=Podium]',{timeout:90000});await p.waitForTimeout(5000);await p.screenshot({path:O+'today.png'});
const S0=async()=>{const r=await p.evaluate(()=>window.__stand('plain',{}));await p.waitForTimeout(200);await p.screenshot({path:O+'plain.png'});console.log('plain',r.over);await p.evaluate(()=>window.__stand(null));};await S0();
await p.evaluate(()=>{window.__btn='rgb(36 27 94 / 60%)';window.__words('podium');});
const L='Nguyễn Thị Phương Thảo Hoàng Minh Khuê Ý';
const S=async(name,st,bg,o={})=>{await p.evaluate(b=>{window.__bursts=b;},o.bursts??null);await p.evaluate(b=>window.__bg('podium',b),bg);const r=await p.evaluate(([s,o])=>window.__stand(s,o),[st,o]);await p.waitForTimeout(200);await p.screenshot({path:O+name+'.png'});console.log(name,'overflow',JSON.stringify(r.over));if(/^opt/.test(name))fs.writeFileSync(O+'layer-'+name+'.png',Buffer.from(r.png.split(',')[1],'base64'));};
const roof={1:[[362,62,30],[918,62,30]]};
const long={names:{1:L,2:L,3:L},rolenames:{1:'Người Huấn Luyện Chim Ưng',2:'Người Thu Thập Linh Hồn',3:'Người Huấn Luyện Chim Ưng'}},ride={roles:{1:'W079',2:'V002',3:'I167'}};
for(const n of['1','2','3']){const x=n==='3'?{bursts:roof}:{};await S('opt'+n,n,'1',x);await S('opt'+n+'-ride',n,'1',{...x,...ride});await S('opt'+n+'-long',n,'1',{...x,...long,only:undefined});}
if(process.argv[2])for(const s of['2','3'])await S('rec-scene'+s,process.argv[2],s);await S('one','1','1',{only:[1]});await b.close();
