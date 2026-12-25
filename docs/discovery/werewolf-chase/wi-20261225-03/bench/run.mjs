import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs';
const { chromium } = createRequire('/Users/devvirgo/Workspace/primetech/werewolf-racing/package.json')('@playwright/test');
const srv=http.createServer((q,r)=>{const f='/private/tmp/claude-502/s/534030854957/scratchpad/bench/'+(new URL(q.url,'http://x').pathname.slice(1)||'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':'image/png'});r.end(fs.readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r)); const port=srv.address().port;
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
for(const cell of [96,128]){const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:'+port+'/?cell='+cell);await p.waitForFunction('window.RESULT',null,{timeout:120000});console.log(JSON.stringify(await p.evaluate('window.RESULT')));if(cell==96)await p.screenshot({path:'/private/tmp/claude-502/s/534030854957/scratchpad/bench/shot.png'});await p.close()}
await b.close();srv.close();
