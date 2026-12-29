// WI-20261224-01, the chosen mix (C with A's round fireworks), hung on the live scene's own tiles: what anchors.json must gain.
(()=>{const A=window.ART,NAVY=[0x0E,0x1A,0x3A],RIM='#DDD9F6',TRACK=.40;
// stage px in the mid tile (2,730.67 wide): x = the stall's centre, y = its feet; and in the near tile
window.SLOTS={skyLine:106,
 stall:[{x:300,y:203,kind:'pair'},{x:640,y:203,kind:'feast'},{x:1090,y:203,kind:'garden'},{x:1660,y:203,kind:'pair'},{x:1980,y:203,kind:'feast'},{x:2430,y:203,kind:'garden'}],
 decor:[{x:52,y:203,kind:'treeMai'},{x:900,y:203,kind:'treeDao'},{x:1285,y:203,kind:'cauDoi'},{x:1768,y:203,kind:'phao'},{x:2250,y:203,kind:'cauDoi'}],
 nearProp:[{x:110,y:654,kind:'tet'},{x:565,y:654,kind:'mai'},{x:1020,y:654,kind:'chung'},{x:1475,y:654,kind:'dao'},{x:1930,y:654,kind:'tet'},{x:2385,y:654,kind:'mai'}]};
const STALL={pair:{w:128,n:2,d(g,x,y){A.table(g,x-64,y,128,14);A.chungStack(g,x-28,y-14,15,3);A.tetStack(g,x+30,y-14,46,10,3);}},
 feast:{w:204,n:3,d(g,x,y){A.table(g,x-102,y,204,14);A.tetStack(g,x-62,y-14,50,11,3);A.qua(g,x+1,y-14,1.25);A.chungStack(g,x+62,y-14,16,4);}},
 garden:{w:138,n:3,d(g,x,y){A.table(g,x-69,y,138,14);A.chungStack(g,x-36,y-14,15,3);A.pot(g,x+14,y-14,'mai',.95,4);A.pot(g,x+48,y-14,'dao',.95,7);}}};
const DEC={treeMai:(g,x,y)=>A.tree(g,x,y,'mai',98,5),treeDao:(g,x,y)=>A.tree(g,x,y,'dao',98,6),
 cauDoi:(g,x,y)=>{A.outlined(g,h=>{for(const e of[-26,26])A.R(h,x+e-2,y-92,4,92,A.C.wood);A.R(h,x-50,y-90,100,3,A.C.woodL);A.R(h,x-50,y-87,100,1,A.C.woodD);},x-51,y-93,102,93);A.doi(g,x-46,y-85,40,72,0,12);A.doi(g,x+6,y-85,40,72,1,12);},
 phao:(g,x,y)=>{A.outlined(g,h=>{A.R(h,x-14,y-94,3,94,'#7FA04A');for(let i=8;i<94;i+=16)A.R(h,x-15,y-i,5,1,'#4E6A2A');A.line(h,x-13,y-92,x+4,y-95,2,'#7FA04A');A.R(h,x-19,y-5,13,5,A.C.wood);},x-20,y-97,32,97);A.phao(g,x+4,y-93,19);}};
const NEAR={tet:(g,x,y)=>A.tetStack(g,x,y,46,8,3),chung:(g,x,y)=>A.chungStack(g,x,y,10,3),mai:(g,x,y)=>A.pot(g,x,y,'mai',.8,4),dao:(g,x,y)=>A.pot(g,x,y,'dao',.8,6)};
const COL=[['#F4A93A','#FFADBD'],['#FFADBD','#F4A93A'],['#F6E3A8','#F27A9A']];
const FIN=[[165,74,24],[60,74,23],[270,73,22],[375,74,24],[700,74,24],[600,73,22],[805,74,23],[1000,74,22]];
const STILL=[[60,74,24],[850,74,24],[990,73,22]];
const hx=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),mix=(h,a)=>hx([1,3,5].map((i,k)=>parseInt(h.slice(i,i+2),16)*(1-a)+NAVY[k]*a));
window.__theme=t=>{const m=window.__m;const a=m?.night?(m.track??TRACK):0;window.__road=a?parseInt(mix(t.colors.road,a).slice(1),16):undefined;window.__rim=m?.night?parseInt(RIM.slice(1),16):undefined;document.documentElement.classList.toggle('nightrim',!!m?.night);if(!a||!t.ornament)return t;const c={...t.colors};for(const k of['road','roadDark','speck','laneLine'])c[k]=mix(c[k],a);return{...t,colors:c,dash:parseInt(mix('#FFFFFF',a).slice(1),16),ornament:{...t.ornament,outline:mix(t.ornament.outline,a)}};};
const st=document.createElement('style');st.textContent=`.nightrim [data-rim] :is(.ar-tag,.ar-marker,.ar-arch-chip,.ar-find-option){outline-color:${RIM}}.bare .ar-stage>:not(canvas){visibility:hidden!important}`;document.head.append(st);
const mk=()=>{const c=document.createElement('canvas');c.width=1280;c.height=720;return c.getContext('2d');};
let last='';const imgs={};let s0=null;
window.__mock=({scene,sprites,tiles,finishX,skyG,ops,view,scroll})=>{const m=window.__m;if(s0===null&&view.center===0)s0=scroll;window.__scroll=[scroll,s0,ops.map(o=>[o.name,Math.round(o.x),o.tileW])];
 const put=(n,g,z)=>{const k='mock-'+n;if(scene.textures.exists(k)){imgs[n].destroy();scene.textures.remove(k);}scene.textures.addCanvas(k,g.canvas);imgs[n]=scene.add.image(0,0,k).setOrigin(0,0).setDepth(z);};
 for(const s of scene.sprites)s.setAlpha(m?.bare?0:1);scene.under.setAlpha(m?.bare?0:1);
 if(!m||m.off){for(const k in imgs)imgs[k].setVisible(false);return;}
 skyG?.dusk.clear();skyG?.bursts.clear();const n=hx(NAVY),dusk='#A02058',far=m.night?.65:(m.dusk??.40);
 const tint=(o,col,a)=>{if(!o.visible||a<=0)return;let k=o.texture.key.split('~')[0];const nk=`${k}~${col}${a}`;if(!scene.textures.exists(nk)){const t=scene.textures.get(k),s=t.getSourceImage(),c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d');if(s instanceof ImageBitmap){g.translate(0,c.height);g.scale(1,-1);}g.drawImage(s,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);const f=t.get(0);if(t.frameTotal>2)scene.textures.addSpriteSheet(nk,c,{frameWidth:f.width,frameHeight:f.height});else scene.textures.addCanvas(nk,c);}const fr=o.frame.name;o.setTexture(nk,fr==='__BASE'?undefined:fr);};
 for(const[slot,t]of tiles){if(!t.visible)continue;const f=slot.includes('far');if(m.night)tint(t,n,f?.65:.30);else if(f)tint(t,dusk,far);}
 for(const[p,list]of sprites)for(const o of list){if(!o.visible)continue;if(p==='sun'){if(m.night)o.setVisible(false);}else if(p==='clouds')tint(o,m.night?n:dusk,m.night?.65:far);else if(p!=='lanterns'&&m.night)tint(o,n,.30);}
 const key=JSON.stringify(m)+finishX.toFixed(0)+scroll.toFixed(0);if(key!==last){last=key;const sky=mk(),ps=mk(),pr=mk(),nr=mk(),pc=mk(),gl=mk();
  const B=m.view==='finale'?FIN:m.view==='still'?STILL:m.bursts??[];B.forEach(([x,y,r],i)=>A.burst(sky,x,y,r,'cuc',COL[i%3],i+1));
  if(m.pass==='dragon')A.dragon(ps,m.px,76);if(m.pass==='flock')A.flock(ps,m.px,74,12,5);if(m.pass==='kites')for(let i=0;i<4;i++)A.kite(ps,m.px+i*98,70+(i%2)*5,i);
  const mid=ops.find(o=>o.name==='mid'),ne=ops.find(o=>o.name==='near');const cnt=[];
  for(let t=mid.x;t<1400;t+=mid.tileW)for(const s of SLOTS.stall){const x=t+s.x,k=STALL[s.kind];if(x+k.w/2<0||x-k.w/2>1280)continue;if(s0!==null){const dx=DR-(scroll-s0)*.6;if(Math.abs(dx-x)<k.w/2+52)continue;}k.d(pr,Math.round(x),s.y);cnt.push(s.kind);}
  if(m.extra!==0)for(let t=mid.x;t<1400;t+=mid.tileW)for(const s of SLOTS.decor){const x=t+s.x;if(x<-52||x>1332)continue;DEC[s.kind](pr,Math.round(x),s.y);cnt.push(s.kind);}
  for(let t=ne.x;t<1400;t+=ne.tileW)for(const s of SLOTS.nearProp){const x=t+s.x;if(x<-30||x>1310)continue;NEAR[s.kind](nr,Math.round(x),s.y);cnt.push(s.kind);}
  if(s0!==null){const dx=DR-(scroll-s0)*.6;if(dx>-60&&dx<1340)A.drum(pr,Math.round(dx),203);}window.__cnt=cnt;
  if(m.night)for(const g of[pr,nr]){g.globalCompositeOperation='source-atop';g.globalAlpha=.30;g.fillStyle=n;g.fillRect(0,0,1280,720);g.globalAlpha=1;g.globalCompositeOperation='source-over';}
  if(m.view==='finale'){const r=A.rng(33),mx=['chung','lixi','tet','mai','chung','dao','lixi','mai','tet','dao','chung','mai','lixi','dao'];for(let i=0;i<96;i++){const t=.35+r()*.75,a=(18+r()*144)*Math.PI/180,v=150+r()*170,x=finishX+Math.cos(a)*v*t*1.5,y=208-Math.sin(a)*v*t+110*t*t;if(y>105)A.piece(pc,x,y,mx[i%mx.length],1);}}
  const ga=m.night?1.7:.9;for(const o of sprites.get('lanterns')??[])if(o.visible)for(const[k,a]of[[26,.10],[18,.13],[12,.18]]){gl.globalAlpha=a*ga;A.disc(gl,o.x,o.y+10,k,'#FFB04A');}
  put('sky',sky,-8.3);put('pass',ps,-7.5);put('props',pr,-6.55);put('glow',gl,-6.95);put('near',nr,12.1);put('pieces',pc,9);}
 for(const k in imgs)imgs[k].setVisible(true);};
const DR=690;
// contrast of the tag plate (92% #241B5E over the pixel) or rim against every pixel of a band, on the bare scene
window.__contrast=(rim)=>{const c=document.querySelector('.ar-stage canvas'),k=document.createElement('canvas');k.width=1280;k.height=720;return new Promise(res=>{requestAnimationFrame(()=>{const im=new Image();im.onload=()=>{const g=k.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,1280,720).data,lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,L=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b),cr=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05),rl=L(...[1,3,5].map(i=>parseInt(rim.slice(i,i+2),16)));const o={};for(const[n,y0,y1]of[['scene y100-216',100,216],['track y216-613',217,613]]){let ok=0,t=0,mn=99;for(let y=y0;y<y1;y++)for(let x=0;x<1280;x++){const i=(y*1280+x)*4,p=[d[i],d[i+1],d[i+2]],l=L(...p),pl=L(...p.map((v,j)=>v*.08+[36,27,94][j]*.92)),m=Math.max(cr(l,pl),cr(l,rl));t++;if(m>=3)ok++;if(m<mn)mn=m;}o[n]=[+(ok/t*100).toFixed(2),+mn.toFixed(2)];}res(o);};im.src=window.__png;});});};
})();
