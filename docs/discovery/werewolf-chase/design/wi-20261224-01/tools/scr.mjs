import {boot,setup,toLine,go} from './shot.mjs';const O='../cap/v/';
const{b,p}=await boot();await setup(p,30);await p.evaluate(()=>document.activeElement.blur());for(const f of['art','decor'])await p.addScriptTag({path:f+'.js'});
await p.waitForTimeout(600);await p.screenshot({path:O+'setup-today.png'});
if(process.argv[2]!=='pod')for(const d of'ABC'){console.log('setup',d,JSON.stringify(await p.evaluate(d=>window.__decor('setup',d),d)));await p.waitForTimeout(150);await p.screenshot({path:`${O}setup-${d}.png`});}
if(process.argv[2]!=='set'){await p.evaluate(()=>{document.querySelector('#mockdecor')?.remove();});await p.getByRole('button',{name:/^Chia vai/}).click();await p.getByRole('button',{name:/^Ra vạch xuất phát$/}).click({timeout:30000});await p.waitForSelector('#app[data-flow=Ready]');await p.waitForSelector('[data-held=false]',{timeout:90000});await go(p);
await p.waitForSelector('#app[data-flow=Podium]',{timeout:90000});await p.waitForTimeout(1200);await p.screenshot({path:O+'podium-today.png'});
for(const d of'ABC'){console.log('podium',d,JSON.stringify(await p.evaluate(d=>window.__decor('podium',d),d)));await p.waitForTimeout(150);await p.screenshot({path:`${O}podium-${d}.png`});}}
await b.close();
