// Evidence for RR-WI-20261210-01-r1 CH-03 and CH-04 (strategist, 2026-12-10). Run: node pacing-spread-check.mjs
// Re-implements src/engine/race.ts movement (A-36: 0.75-1.25 x base, targets redrawn every 30 steps, 0.02 x base change per step)
// with a splitmix32 draw instead of the engine's sfc32 streams, so numbers are indicative, not the engine's own.
// Prints first finish / base and the top-10 spread at 80% of the track, for base 20 s (today), 54 s and 270 s (about the 60 s and 300 s presets).
function rng(seed){let a=seed|0;return()=>{a=(a+0x9e3779b9)|0;let t=a^(a>>>16);t=Math.imul(t,0x21f0aaad);t^=t>>>15;t=Math.imul(t,0x735a2d97);return ((t^(t>>>15))>>>0)/4294967296;};}
function race(n, base, seed, stopAtFirst, sampleAtFrac){
  const b=1/(base*60), pos=new Float64Array(n), sp=new Float64Array(n), tg=new Float64Array(n); const r=rng(seed);
  let s=0, first=null; const maxc=0.02*b; let spreadAt=null;
  while(true){ s++;
    if(s===1){for(let i=0;i<n;i++){const v=(0.75+0.5*r())*b;sp[i]=v;tg[i]=v;}}
    else if((s-1)%30===0){for(let i=0;i<n;i++)tg[i]=(0.75+0.5*r())*b;}
    for(let i=0;i<n;i++){let d=tg[i]-sp[i]; if(d>maxc)d=maxc; else if(d<-maxc)d=-maxc; sp[i]+=d; const bf=pos[i]; pos[i]+=sp[i]; if(first===null&&bf<1&&pos[i]>=1) first=(s-1+(1-bf)/sp[i])/60;}
    if(spreadAt===null){let mx=0;for(let i=0;i<n;i++)if(pos[i]>mx)mx=pos[i]; if(mx>=sampleAtFrac){const a=Array.from(pos).sort((x,y)=>y-x); spreadAt=a[0]-a[9];}}
    if(first!==null && stopAtFirst) return {first, spreadAt};
  }
}
for (const base of [20, 54, 270]) {
  let firsts=[], spreads=[]; const t0=performance.now(); const R= base===270?200:500;
  for(let k=0;k<R;k++){const o=race(200, base, k+1, true, 0.8); firsts.push(o.first/base); spreads.push(o.spreadAt);}
  const ms=(performance.now()-t0)/R;
  firsts.sort((a,b)=>a-b); spreads.sort((a,b)=>a-b);
  console.log(`N=200 base=${base}s firstFinish/base median=${firsts[R>>1].toFixed(4)} p5=${firsts[Math.floor(R*0.05)].toFixed(4)} p95=${firsts[Math.floor(R*0.95)].toFixed(4)} top10 spread@80% median=${(spreads[R>>1]*100).toFixed(2)}% ; ${ms.toFixed(1)} ms/race`);
}
for (const n of [1,7,8]) for (const base of [20, 54, 270]) {
  let f=[]; const R=2000; for(let k=0;k<R;k++) f.push(race(n,base,k+7,true,2).first/base); f.sort((a,b)=>a-b);
  console.log(`N=${n} base=${base} first/base median=${f[R>>1].toFixed(4)} p5=${f[Math.floor(R*.05)].toFixed(4)} p95=${f[Math.floor(R*.95)].toFixed(4)}`);
}
