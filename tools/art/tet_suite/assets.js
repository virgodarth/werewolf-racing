// What each file of the Tết suite holds: size in px and how it is drawn. Coordinates are units (2 stage px) unless said.
(()=>{const A=window.ART,S=window.STANDS,{wide,tall,stalls,DECOR,canvas}=window.SCENES;
const NY='public/art/themes/newyear/';
// a scene: wide 800 x 360, tall 640 x 1,386; the street holds two pictures, sky above street
const scene=(name,n)=>[['wide',wide,800,360],['tall',tall,640,1386]].map(([shape,fn,w,h])=>({file:`${NY}bg/screens/${name}-${shape}.webp`,w,h:n===1?2*h:h,async draw(g){g.drawImage(await fn(n),0,0);}}));
// strips of the 640-unit stage, one under the other: [y0, y1, draw]
const strips=(file,rows)=>({file,w:640,h:rows.reduce((s,[a,b])=>s+b-a,0),draw(g){let y=0;for(const[a,b,d]of rows){const c=canvas(640,360);d(c);g.drawImage(c.canvas,0,a,640,b-a,0,y,640,b-a);y+=b-a;}}});
// a stand: three 640 x 270 unit pictures one under the other, drawn in this order: left step, right step, centre with its back
const stand=(dir,name)=>strips(`${dir}/${name}.webp`,[2,3,1].map(p=>[0,270,g=>S[name](g,[p])]));
// a unit picture at 3 px a unit (1080p), for the ones that carry lettering: blocks stay blocks, the letters are drawn at 1080p
const lettered=(p,letters)=>({...p,w:3*p.w,h:3*p.h,draw(g){const c=canvas(p.w,p.h);p.draw(c);g.drawImage(c.canvas,0,0,3*p.w,3*p.h);A.scale=3;letters(g);A.scale=1;}});
// race pictures at 1080p, 1.5 px a stage px: equal cells side by side. at = the anchor inside a cell, stage px
const cells=(file,w,h,at,draws)=>({file,w:1.5*w*draws.length,h:1.5*h,draw(g){A.scale=1.5;draws.forEach((d,i)=>{const c=canvas(1.5*w,1.5*h);d(c,...at);g.drawImage(c.canvas,1.5*w*i,0);});A.scale=1;}});
const feet=(w,h)=>[w/2,h-2];
const STALL={pair(g,x,y){A.table(g,x-64,y,128,14);A.chungStack(g,x-28,y-14,15,3);A.tetStack(g,x+30,y-14,46,10,3);},
 feast(g,x,y){A.table(g,x-102,y,204,14);A.tetStack(g,x-62,y-14,50,11,3);A.qua(g,x+1,y-14,1.25);A.chungStack(g,x+62,y-14,16,4);},
 garden(g,x,y){A.table(g,x-69,y,138,14);A.chungStack(g,x-36,y-14,15,3);A.pot(g,x+14,y-14,'mai',.95,4);A.pot(g,x+48,y-14,'dao',.95,7);}};
const LOT=[[1,0],[1,1],[1.1,0],[1.1,1],[1.3,0],[1.4,0]]; // size, 0 mai or 1 đào
const parts={file:NY+'bg/screens/parts.webp',w:480,h:60,draw(g){const cell=(i,d)=>{const c=canvas(60,60);d(c);g.drawImage(c.canvas,60*i,0);};
 [6,7].forEach((r,i)=>cell(i,c=>A.lantern(c,30,4,r,3,.01)));LOT.forEach(([s,k],i)=>cell(i+2,c=>window.SCENES.LOT(c,30,24,s,k)));}};
window.ASSETS={
 props:[cells(NY+'props/stalls.webp',208,88,feet(208,88),[STALL.pair,STALL.feast,STALL.garden]),
  cells(NY+'props/near.webp',72,36,feet(72,36),[(g,x,y)=>A.tetStack(g,x,y,46,8,3),(g,x,y)=>A.chungStack(g,x,y,10,3),(g,x,y)=>A.pot(g,x,y,'mai',.8,4),(g,x,y)=>A.pot(g,x,y,'dao',.8,6)]),
  cells(NY+'props/decor.webp',108,108,feet(108,108),[A.treeMai,A.treeDao,A.cauDoi,A.phaoPole]),
  cells(NY+'props/drum.webp',96,68,feet(96,68),[A.drum])],
 anim:[cells(NY+'anim/dragon.webp',290,50,[20,24],[0,1,2,3,4,5,6,7].map(f=>(g,x,y)=>A.dragon(g,x,y,f))),
  cells(NY+'anim/sky-lantern.webp',36,36,[18,13],[1,1.3].map(s=>(g,x,y)=>A.skyLantern(g,x,y,s))),
  cells(NY+'anim/kite.webp',64,60,[32,16],[0,1,2,3].map(k=>(g,x,y)=>A.kite(g,x,y,k)))],
 ui:[lettered(strips(NY+'ui/setup.webp',[[0,360,DECOR.setup]]),DECOR.doi),strips(NY+'ui/screens.webp',[DECOR.branches,DECOR.lanterns,DECOR.results].map(d=>[0,150,d]))],
 scenes:[...scene('street',1),...scene('porch',2),...scene('river',3),parts,
  strips(NY+'bg/screens/stalls.webp',[false,true].flatMap(b=>['rules','cancelled','podium','results'].map(n=>[210,360,g=>stalls(g,n,b)])))],
 stands:[stand(NY+'stands','lacquer'),stand(NY+'stands','banhchung'),
  lettered(stand(NY+'stands','dinh'),g=>{g.save();g.translate(0,3*540);A.doi(g,213,82,24,84,0,9.5);A.doi(g,403,82,24,84,1,9.5);g.restore();}),
  stand('public/art/themes/christmas/stands','porch'),stand('public/art/sprites/stands','plain')],
};
window.render=async(group,i)=>{const a=ASSETS[group][i],g=canvas(a.w,a.h);await a.draw(g);return g.canvas.toDataURL();};
})();
