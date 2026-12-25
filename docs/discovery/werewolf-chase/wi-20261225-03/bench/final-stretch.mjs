import fs from 'node:fs';
const m = await import(process.argv[2]);
const roles = JSON.parse(fs.readFileSync('docs/discovery/werewolf-chase/role-roster-195.json','utf8')).roles.map(({id,name_en,name_vi,faction,color,ability_en})=>({id,name_en,name_vi,faction,color,ability_en}));
let worst=200, jump=0;
for (const seed of [1,2,3]) { const g=m.createGame(roles); g.confirmSetup({names:Array.from({length:200},(_,i)=>'N'+i),clockSeconds:60,seed}); g.revealDone(); g.startRace(0);
  let span=.15, f=1, low=200, at90=null, fs90=null;
  for(let t=0;t<70000;){ t+=1000/60; g.advance(t); const s=g.snapshot(); if(s.state!=='RACING') continue; const P=s.positions, lead=Math.min(1,Math.max(...P)); if(lead<.03) continue; if(lead>=1) break;
    const target=lead>=.85?.105:.15; span+=(target-span)*(1-Math.exp(-(1000/60)/200)); const anchor=lead<.85?.66:.66-.16*(lead-.85)/.15;
    const view=(k)=>P.filter((p,l)=>{const a=(((Math.floor(l/5)*7)%16)+.5)/16, x=anchor*1280+(Math.min(1,p)-lead)*1280/span*k-45*((l%5)+a-2.5); return x>-18&&x<1298}).length;
    let k=2; while(k>1&&view(k)<190) k=Math.max(1,k-.02); const nf=k<f?k:Math.min(k,f+.2/60); jump=Math.max(jump,f-nf); f=nf; const n=view(f); low=Math.min(low,n); if(at90===null&&lead>=.9){at90=n;fs90=f} }
  worst=Math.min(worst,low); console.log('seed',seed,'fewest in view over the whole race',low,'| at 90%:',at90,'with factor',fs90?.toFixed(2)); }
console.log('worst',worst,'| largest fall of the factor in one frame',jump.toFixed(3));
