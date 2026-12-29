// WI-20261224-01: three Tết backgrounds for the plain dark blue screens (Rules, Stopped, Podium, Results).
// Drawn on a 640 x 360 grid, 1 unit = 2 stage px, the screen décor's pixel size. Mockup code. Ground line at y 212 (stage 424).
(() => {const A=window.ART,R=A.R,GY=210;
let X0=0,XW=640;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// banded gradient with ordered dither between the bands, as the shipped far-sky does
function grad(g,x0,y0,w,h,cols){const n=cols.length-1;for(let y=0;y<h;y++){const t=y/h*n,i=Math.min(n-1,Math.floor(t)),f=t-i;R(g,x0,y0+y,w,1,cols[i]);for(let x=0;x<w;x++)if((B4[(y&3)*4+(x&3)]+.5)/16<f)R(g,x0+x,y0+y,1,1,cols[i+1]);}}
const glow=(g,x,y,r,a,c='#FFB04A')=>{for(const[k,q]of[[1,.10],[.72,.12],[.45,.16]]){g.globalAlpha=q*a;A.disc(g,x,y,r*k,c);}g.globalAlpha=1;};
function lanterns(g,list,r=5){if(window.__nomove){window.__lan.push(...list.map(([x,y,q])=>[x,y,q??r]));return;}for(const[x,y,q]of list){glow(g,x,y+(q??r)+3,(q??r)*4.2,1);A.lantern(g,x,y,q??r,3,.4);}}
const rope=(g,x0,y0,x1,y1,sag,n,r)=>{let p=[x0,y0];const L=[];for(let i=1;i<=40;i++){const t=i/40,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t+sag*4*t*(1-t);A.line(g,p[0],p[1],x,y,1,'#2A1626');p=[x,y];}for(let i=1;i<=n;i++){const t=(i-.5)/n;L.push([x0+(x1-x0)*t,y0+(y1-y0)*t+sag*4*t*(1-t),r]);}lanterns(g,L);};
// calm ground in perspective: seams run to one vanishing point; every colour at or below luminance 0.05
function paving(g,cols,step,seed,H=360){R(g,X0,GY,XW,H-GY,cols[0]);const ys=[];for(let y=GY,h=5;y<H;y+=h,h*=1.34)ys.push(Math.round(y));ys.push(H+12);const X=(i,y)=>320+i*step*(1+(y-GY)/148*2.2);
  for(let r=0;r<ys.length-1;r++)for(let i=-22;i<22;i++){const k=((Math.imul(r+seed*31,2654435761)^Math.imul(i+99,40503)^Math.imul(r*17+i*131,1597334677))>>>0)%1000/1000,o=r%2?.5:0;if(k>.42)continue;for(let y=ys[r]+1;y<ys[r+1];y++){const x=X(i+o,y);R(g,x+1,y,X(i+1+o,y)-x-1,1,k<.1?cols[2]:cols[1]);}}
  for(let r=0;r<ys.length-1;r++){R(g,X0,ys[r],XW,1,cols[4]);for(let i=-22;i<=22;i++)for(let y=ys[r];y<Math.min(H,ys[r+1]);y++)R(g,X(i+(r%2?.5:0),y),y,1,1,cols[4]);}
  R(g,X0,GY,XW,1,cols[3]);R(g,X0,GY+1,XW,1,cols[2]);}
function LOT(g,x,y,s,c,q=()=>0){glow(g,x,y-2*s,9*s,1.2,'#FFB868');for(let k=0;k<5;k++)R(g,x-(3-k*.5)*s+q(),y+4*s+k*3*s,(6-k)*s,1,k%2?'#C9803E':'#8A5A3A');A.outlined(g,h=>{const P=c?'#F27A9A':'#F4A93A',L=c?'#FFC4D0':'#FFD9A0';for(let i=-2;i<=2;i++){const u=i*2.6*s;for(let j=0;j<5*s;j++){const w=(1-j/(5*s))*1.6*s+.5;R(h,x+u-w-Math.sign(i)*j*-.25,y-j+2*s-Math.abs(i)*.0,w*2,1,i%2?P:L);}}R(h,x-7*s,y+2*s,14*s,2,'#3E7D3A');R(h,x-1*s,y-6*s,2*s,4*s,'#FFF6DC');},Math.floor(x-10*s),Math.floor(y-8*s),Math.ceil(20*s),Math.ceil(14*s),'#3A1A2A');};
const load=s=>new Promise((o,x)=>{const i=new Image();i.onload=()=>o(i);i.onerror=x;i.src=s;});
const S1='art/themes/newyear/bg/s1/',AN='art/themes/newyear/anim/';
const BG={
 // 1. Market street: the shipped S1 sky, far roofs and house fronts at 2 stage px a pixel, dusk tint, plus new paving and lantern ropes
 async '1'(g){const[sky,roofs,mid,la]=await Promise.all([load(S1+'far-sky.webp'),load(S1+'far-roofs.webp'),load(S1+'mid.webp'),load(AN+'lantern.webp')]);
  const lay=(im,sx,y,a,col)=>{const c=document.createElement('canvas');c.width=XW;c.height=im.height;const k=c.getContext('2d');k.drawImage(im,-sx-X0,0);k.globalCompositeOperation='source-atop';k.globalAlpha=a;k.fillStyle=col;k.fillRect(0,0,XW,im.height);g.drawImage(c,X0,y);};
  R(g,X0,0,XW,360,'#1A1446');lay(sky,900,0,.62,'#2B1650');grad2(g);lay(roofs,520,-34,.60,'#2B1650');return[lay,mid];},
 // 2. Family porch: looking out from under the eaves at the yard
 async '2'(g){grad(g,X0,0,XW,GY,['#141238','#1D1846','#33205A','#5A2E66','#8A4668']);const q=A.rng(5);for(let i=0;i<46;i++)R(g,X0+q()*XW,34+q()*70,1,1,q()<.3?'#FFE2A0':'#B9A9D9');
  // neighbours' roofs and areca palms
  const roof=(x,w,y,h)=>{for(let j=0;j<h;j++)R(g,x-j*1.2,y+j,w+j*2.4,1,j%4===3?'#3A1B34':'#4C2440');R(g,x-3,y-2,w+6,2,'#6A3550');R(g,x+2,y+h,w-4,90,'#2B1838');};
  if(XW>640){roof(-70,54,114,14);roof(652,54,112,14);}roof(60,72,108,16);roof(486,84,112,16);roof(232,40,120,12);for(const[x,y]of[[76,132],[96,132],[116,132],[502,136],[526,136],[550,136]]){glow(g,x+3,y+4,12,.8);R(g,x,y,7,9,'#F2A54A');R(g,x+3,y,1,9,'#8A4A2A');R(g,x,y+4,7,1,'#8A4A2A');}
  const cau=(x,y0)=>{for(let y=y0;y<GY;y++)R(g,x,y,3,1,y%7===0?'#1B1230':'#2C1C40');for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI;for(let k=0;k<22;k++){const px=x+1+Math.cos(a)*k,py=y0+Math.sin(a)*k*.55+k*k*.035;R(g,px,py,2,1,'#23402F');if(k%2)R(g,px,py+1,1,3,'#1B3226');}}};
  cau(38,62);cau(204,74);cau(440,70);cau(604,60);
  // garden wall with a tiled cap and the gate
  R(g,X0,172,XW,40,'#4A2A44');for(let x=X0;x<X0+XW;x+=10){R(g,x,176,8,3,'#5C3650');}R(g,X0,166,XW,6,'#7A3B3A');for(let x=X0;x<X0+XW;x+=5)R(g,x,168,3,4,'#96504A');R(g,X0,165,XW,1,'#B0685A');for(let x=6-26*4;x<720;x+=26){R(g,x,186,14,14,'#33203A');R(g,x+6,186,2,14,'#4A2A44');R(g,x,192,14,2,'#4A2A44');}
  // trees in the yard, in big pots, rising above the second and third blocks
  for(const[x,k,sd]of[[150,'dao',4],[500,'mai',5]]){for(const[u,v,w]of[[x,112,6],[x-30,116,3],[x+32,114,3]])A.line(g,x,GY,u,v,w,'#4A2C24');A.canopy(g,[[x-44,108,16],[x-22,98,18],[x+2,92,20],[x+26,98,18],[x+46,110,15],[x-6,114,16],[x+18,116,14]],k,sd);}
  paving(g,['#3A1A26','#41202B','#48252F','#5E3438','#2F141F'],26,3);
  // the porch: beam, carved fringe, four posts
  const wood='#2E1720',wl='#472634',wd='#1D0E18';R(g,X0,0,XW,33,wood);for(let x=X0;x<X0+XW;x+=46){R(g,x,0,6,31,wd);R(g,x+6,0,1,31,wl);}R(g,X0,31,XW,3,wl);R(g,X0,34,XW,1,wd);
  for(let x=X0;x<X0+XW;x+=16){R(g,x+1,35,14,2,wood);R(g,x+3,37,10,2,wood);R(g,x+6,39,4,2,wood);R(g,x+7,36,2,2,'#B07A34');}
  for(const[x,w]of XW>640?[[-76,12],[0,14],[218,12],[410,12],[626,14],[704,12]]:[[0,14],[218,12],[410,12],[626,14]]){R(g,x,33,w,GY-29,wood);R(g,x+2,33,2,GY-29,wl);R(g,x+w-2,33,2,GY-29,wd);R(g,x-2,GY-2,w+4,8,'#5A4650');R(g,x-2,GY-2,w+4,2,'#7A6470');}
  lanterns(g,[[27,41,7],[104,41,6],[206,41,7],[434,41,7],[536,41,6],[613,41,7]]);},
 // 3. River: far bank, pier, water with floating lanterns
 async '3'(g){grad(g,X0,0,XW,178,['#0B1030','#10163E','#17204F','#24305F','#3B4470']);const q=A.rng(8);for(let i=0;i<90;i++){const x=X0+q()*XW,y=q()*120,c=q()<.25?'#FFE2A0':'#9FB0DC';if(y<32&&(x<172||x>476))continue;R(g,x,y,1,1,c);}
  // crescent-free old-year sky: no moon on New Year's Eve; far hills
  for(let x=X0;x<X0+XW;x++){const h=16+9*Math.sin(x*.013+1)+6*Math.sin(x*.031);R(g,x,150-h,1,60,'#1B2550');const k=9+6*Math.sin(x*.021+4)+3*Math.sin(x*.05);R(g,x,158-k,1,60,'#162046');}
  // far bank: low houses, a communal house with curved eaves, lit windows
  const ho=(x,w,h,c='#0F1636')=>{const b=172;R(g,x,b-h,w,h,c);for(let j=0;j<7;j++)R(g,x-3+j,b-h-j,w+6-2*j,1,'#141C40');for(let k=4;k<w-5;k+=9){glow(g,x+k+2,b-h+7,6,.8);R(g,x+k,b-h+5,4,5,'#F2A54A');}};
  for(const[x,w,h]of[[8,30,16],[46,24,13],[92,34,18],[134,26,14],[196,30,15],[262,40,16],[356,30,15],[398,26,13],[470,26,14],[504,36,18],[556,24,13],[596,34,16],...(XW>640?[[-74,28,15],[-38,32,17],[646,28,14],[682,32,17]]:[])])ho(x,w,h);
  for(let j=0;j<12;j++)R(g,300-16+j*1.6,156-j,58-j*3.2,1,'#141C40');R(g,278,155,6,2,'#141C40');R(g,342,155,6,2,'#141C40');R(g,290,157,46,15,'#0F1636');for(let k=0;k<4;k++){glow(g,297+k*11,165,7,.8);R(g,295+k*11,161,4,8,'#F2A54A');}
  for(const x of[78,176,246,440,548,630]){for(let y=126;y<172;y++)R(g,x+Math.sin(y*.05)*2,y,2,1,'#0E1534');for(let i=0;i<8;i++){const a=Math.PI+i/7*Math.PI;for(let k=0;k<13;k++)R(g,x+Math.cos(a)*k,126+Math.sin(a)*k*.5+k*k*.05,2,1,'#12243A');}}
  // water
  R(g,X0,172,XW,188,'#0C1536');grad(g,X0,172,XW,70,['#26305E','#17204A','#0F183C']);grad(g,X0,242,XW,118,['#0F183C','#0B1230','#0A102A']);
  for(let i=0;i<420;i++){const y=174+q()*184,w=3+q()*(4+(y-172)*.09),t=q();R(g,X0+q()*XW,y,w,1,t<.5?'#1A2450':t<.8?'#22305E':'#0A1028');}
  for(const x of[99,206,300,311,322,333,510,524,602,20])for(let y=176;y<206;y+=3)if(q()<.7){R(g,x+q()*3-1,y,2+q()*3,1,'#8A5A3A');}
  // the pier the podium stands on
  const p='#33202A';R(g,X0,208,XW,9,p);R(g,X0,208,XW,1,'#6A4648');for(let x=X0;x<X0+XW;x+=22){R(g,x,209,1,8,'#1F121C');}R(g,X0,216,XW,2,'#1A0F1A');for(let x=18-88;x<720;x+=88){R(g,x,217,5,12,'#241620');R(g,x-1,229,7,1,'#22305E');}
  // flower boats and lotus lanterns on the water, kept off the button row (y 316 to 348, x 16 to 372) and the text rows
  const lot=(x,y,s,c)=>LOT(g,x,y,s,c);
  if(!window.__nomove)for(const[x,y,s,c]of LOTS)lot(x,y,s,c);
  lanterns(g,[[18,30,7],[622,30,7]].map(a=>a).slice(0,0));}
};
function grad2(){}
function street(out){const f=document.createElement('canvas');f.width=XW;f.height=360;const h=f.getContext('2d');h.imageSmoothingEnabled=false;h.translate(-X0,0);h.__w=640;h.__h=360;const[lay,mid]=out;const t=document.createElement('canvas');t.width=XW;t.height=mid.height;const m=t.getContext('2d');m.drawImage(mid,-1010-X0,0);m.globalCompositeOperation='source-atop';m.globalAlpha=.42;m.fillStyle='#2B1650';m.fillRect(0,0,XW,mid.height);h.drawImage(t,X0,72);
   A.canopy(h,[[172,92,17],[208,90,17],[190,78,20],[180,104,12],[202,104,12]],'dao',4);h.globalCompositeOperation='source-atop';h.globalAlpha=.18;h.fillStyle='#2B1650';h.fillRect(150,50,80,70);h.globalAlpha=1;h.globalCompositeOperation='source-over';paving(h,['#2F172C','#361B32','#3D2138','#5C3444','#251024'],40,4);
   rope(h,-8,36,128,38,8,3,6);rope(h,512,38,648,36,8,3,6);
 return f;}
function boat(g,x,y,k){for(let i=0;i<10;i++)R(g,x-34+q2(i)*4,y+4+i*2,60-i*5,1,i%2?'#22305E':'#0A1028');A.pot(g,x-16,y-5,'mai',1,3);A.pot(g,x+4,y-5,'dao',1,7);A.pot(g,x+22,y-5,'mai',.8,9);A.outlined(g,h=>{for(let j=0;j<8;j++)R(h,x-40+j*2.2+(j>5?3:0),y-6+j,80-j*4.4,1,j<2?'#8A5638':j%3?'#5E3826':'#4A2A1E');R(h,x-46,y-9,9,3,'#8A5638');R(h,x+37,y-9,9,3,'#8A5638');},x-48,y-12,96,18);}
const q2=i=>(i*7%5)/5;
// per-screen dressing: fireworks (radius to 40 on the podium, 28 on results), stalls, lanterns
const RES=[[440,34,28],[640,34,28],[840,34,28]],P0=[[150,112,38],[330,100,34],[545,62,40],[735,62,40],[948,104,34],[1130,112,38]];
const FWS=window.__FWS={0:{podium:P0,results:RES},1:{podium:[[338,104,34],[420,46,34],[545,62,40],[735,62,40],[860,46,34],[942,104,34]],results:RES},2:{podium:[[150,112,38],[330,106,34],[545,104,24],[735,104,24],[948,106,34],[1130,112,38]],results:[]},3:{podium:P0,results:RES}};let FW={};
const COL=[['#F4A93A','#FFADBD'],['#FFADBD','#F4A93A'],['#F6E3A8','#F27A9A']];
// the tall picture for a portrait phone: the same scene with more sky (or roof) above and more ground (or water) below
window.__tall=(n,scr)=>{const root=document.querySelector(`[data-screen=${scr}]`),H=window.__H??Math.round(640*innerHeight/innerWidth),T=Math.round((H-360)/2),c=document.createElement('canvas');c.className='mockbg';c.width=640;c.height=H;c.style.cssText='position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated';const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.__w=640;g.__h=H;const q=A.rng(21);const stars=(m,h)=>{for(let i=0;i<m;i++)R(g,q()*640,q()*h,2,2,q()<.3?'#FFE2A0':'#9FB0DC');};
 if(n==='1'){grad(g,0,0,640,T,['#1E1440','#2C1A54','#3D2062','#4C2768']);stars(70,T*.6);for(const[y,s]of[[T-70,26],[T-170,30],[T-270,26],[T-370,30]])rope(g,-10,y,650,y+6,s,7,10);g.save();g.translate(0,T);paving(g,['#2F172C','#361B32','#3D2138','#5C3444','#251024'],40,4,360+T);g.restore();}
 if(n==='2'){grad(g,0,0,640,T-150,['#0E0D2C','#141238','#1D1846']);stars(110,T-160);for(let y=T-150;y<T;y+=10){const o=(T-y)*.18;for(let x=-10;x<650;x+=16){R(g,x,y,14,9,'#5A2A2C');R(g,x,y,14,2,'#7A3B3A');R(g,x+13,y,3,10,'#3A1A20');}}R(g,0,T-158,640,10,'#7A4A48');R(g,0,T-158,640,2,'#A06A60');R(g,0,T-4,640,4,'#2A1218');g.save();g.translate(0,T);paving(g,['#3A1A26','#41202B','#48252F','#5E3438','#2F141F'],26,3,360+T);g.restore();}
 if(n==='3'){grad(g,0,0,640,T,['#070A20','#090D28','#0B1030']);stars(220,T);grad(g,0,T+360,640,T,['#0A102A','#080D24','#060A1C']);for(let i=0;i<260;i++)R(g,q()*640,T+362+q()*T,8+q()*26,2,q()<.6?'#141E46':'#1C2A58');for(let i=0;i<13;i++)LOT(g,60+(i*233)%540,T+400+i*36,2.2+i*.06,i%2);}
 root.prepend(c);return c.toDataURL();};
const PR=g=>{SPRIG(g);A.table(g,406,354,228,14);A.chungStack(g,448,340,14,4);A.tetStack(g,516,340,54,13,4);A.piece(g,551,334,'lixi');A.chungStack(g,578,340,11,3);A.pot(g,608,340,'mai',1.05,4);};
const clip=(g,x,y,w,h,f)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();f();g.restore();};
const SPRIG=g=>{clip(g,0,34,38,76,()=>A.bough(g,[[-3,44],[12,62],[24,88]],'dao',4,{w:3,f:4,twig:9,gap:8}));clip(g,602,34,38,76,()=>A.bough(g,[[643,44],[628,62],[616,88]],'mai',8,{w:3,f:4,twig:9,gap:8}));};
const DRESS={
 setup(g){window.__SETUP.C(g);},
 podium(g){SPRIG(g);A.lantern(g,18,104,7,8,.5);A.lantern(g,621,104,7,8,.5);A.table(g,8,311,220,10);A.pot(g,26,301,'dao',.8,4);A.tetStack(g,78,301,44,9,3);A.chungStack(g,132,301,9,3);A.piece(g,158,296,'lixi');A.piece(g,168,296,'lixi');A.pot(g,206,301,'mai',.8,4);
  A.table(g,406,354,228,14);A.chungStack(g,448,340,14,4);A.tetStack(g,516,340,54,13,4);A.piece(g,551,334,'lixi');A.chungStack(g,578,340,11,3);A.pot(g,615,340,'mai',1.05,4);},
 results(g){clip(g,160,0,34,32,()=>A.bough(g,[[196,-3],[180,8],[166,18]],'dao',4,{w:3,f:3.5,twig:7,gap:7}));clip(g,446,0,30,32,()=>A.bough(g,[[444,-3],[458,8],[470,16]],'mai',9,{w:3,f:3.5,twig:7,gap:7}));A.lantern(g,270,0,6,4,.5);A.lantern(g,370,0,6,4,.5);A.table(g,300,358,334,9);A.pot(g,316,349,'dao',.78,4);A.chungStack(g,354,349,10,3);A.tetStack(g,408,349,46,9,3);A.qua(g,460,349,.95);A.chungStack(g,508,349,10,3);A.tetStack(g,562,349,46,9,3);A.piece(g,594,343,'lixi');A.pot(g,617,349,'mai',.78,4);},
 cancelled(g){A.table(g,6,330,132,14);A.pot(g,24,316,'dao',.9,4);A.tetStack(g,72,316,40,10,3);A.chungStack(g,116,316,11,3);A.table(g,502,330,132,14);A.chungStack(g,530,316,12,4);A.qua(g,577,316,1);A.pot(g,614,316,'mai',.9,4);},
 rules(g){A.table(g,8,330,156,14);A.pot(g,24,316,'dao',1,4);A.tetStack(g,76,316,46,11,3);A.chungStack(g,130,316,13,3);
  A.table(g,476,330,156,14);A.chungStack(g,508,316,14,4);A.qua(g,560,316,1.2);A.pot(g,606,316,'mai',1.1,4);}};
const LOTS=[[20,266,1.1,0],[190,274,1.1,1],[224,288,1.4,0],[258,272,1,1],[292,288,1.3,0],[326,274,1.1,1],[360,288,1.4,0],[392,272,1,1],[424,264,1,0],[590,264,1,1],[622,266,1.1,0]];
const hull=(g,x,y,w,h)=>A.outlined(g,k=>{for(let j=0;j<h;j++){const i=Math.max(0,j-1)*1.6;R(k,x+i,y-h+j,w-2*i,1,j<2?'#9A6440':j%3?'#6A402A':'#54301F');}R(k,x,y-h-3,5,4,'#9A6440');R(k,x+w-5,y-h-3,5,4,'#9A6440');},x-1,y-h-4,w+2,h+4);
window.__wide=async n=>{X0=-80;XW=800;window.__nomove=1;window.__lan=[];const c=document.createElement('canvas');c.width=800;c.height=360;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.translate(80,0);g.__w=640;g.__h=360;const out=await BG[n](g);if(n==='1')g.drawImage(street(out),-80,0);X0=0;XW=640;window.__nomove=0;return c.toDataURL();};
window.__parts=async n=>{window.__nomove=1;window.__lan=[];const root=document.querySelector('[data-screen=rules]');root.hidden=false;window.__bursts=null;const mk=()=>{const c=document.createElement('canvas');c.width=640;c.height=360;return c;};const b=mk(),g=b.getContext('2d');g.imageSmoothingEnabled=false;g.__w=640;g.__h=360;await BG[n](g);let front=null;if(n==='1'){await window.__bg('rules','1');front=window.__new.toDataURL();window.__lan=window.__lan.slice(-6);}window.__nomove=0;return{back:b.toDataURL(),front,lan:window.__lan,lots:LOTS};};
window.__bg=async(scr,n)=>{window.__scr=scr;const fw=(scr==='podium'&&window.__bursts?.[n])||(FWS[n]?.[scr]??[]);FW={[scr]:fw};const tb=ART.table;const root=document.querySelector(`[data-screen=${scr}]`),stage=root.querySelector('.app-stage');for(const e of root.querySelectorAll('.mockbg'))e.remove();document.querySelector('#mockdecor')?.remove();
 if(!n)return{};const mk=()=>{const c=document.createElement('canvas');c.className='mockbg';c.width=3840/2;c.height=1080;c.style.cssText='position:absolute;inset:0;width:1280px;height:720px;z-index:-1;pointer-events:none;image-rendering:pixelated';return c;};
 const b=document.createElement('canvas');b.width=640;b.height=360;const g=b.getContext('2d');g.imageSmoothingEnabled=false;g.__w=640;g.__h=360;const out=n==='0'?null:await BG[n](g);
 
 const BU=(...a)=>{const t=document.createElement('canvas');t.width=1280;t.height=720;A.burst(t.getContext('2d'),...a);k.drawImage(t,0,0,1280,720);};
 const c=mk(),k=c.getContext('2d');k.scale(1.5,1.5);k.imageSmoothingEnabled=false;root.style.background={1:'linear-gradient(#4A2566 50%,#2F172C 50%)',2:'linear-gradient(#2E1720 50%,#3A1A26 50%)',3:'linear-gradient(#0B1030 50%,#0A102A 50%)'}[n];
 if(n==='0'){FW[scr]?.forEach(([x,y,r],i)=>BU(x,y,r,'cuc',COL[i%3],i+1));window.__new=b;}else if(n==='1'){k.drawImage(b,0,0,1280,720);FW[scr].forEach(([x,y,r],i)=>BU(x,y,r,'cuc',COL[i%3],i+1));
   const f=street(out);
   k.drawImage(f,0,0,1280,720);window.__new=f;}
 else if(n==='2'){k.drawImage(b,0,0,1280,720);fw.forEach(([x,y,r],i)=>BU(x,y,r,'cuc',COL[i%3],i+1));window.__new=b;}
 else{k.drawImage(b,0,0,1280,720);fw.forEach(([x,y,r],i)=>BU(x,y,r,'cuc',COL[i%3],i+1));window.__new=b;}
 const v=document.createElement('div');v.className='mockbg';v.style.cssText='position:absolute;z-index:-1;'+(scr==='results'?'left:16px;top:66px;width:1248px;height:558px;border-radius:12px;background:rgba(36,27,94,.88)':'display:none');
 const d=mk(),dg=d.getContext('2d');dg.imageSmoothingEnabled=false;dg.scale(3,3);dg.__w=640;dg.__h=360;if(n==='3'){const q={podium:[118,306],rules:[92,258],cancelled:[74,250]}[scr];if(q)boat(dg,q[0],q[1],0);}if(n==='3')ART.table=(g,x,y,w,h)=>{if(!(scr==='podium'&&x<100))hull(g,x,y,w,h);};if(n==='3'&&scr==='podium'){PR(dg);}else DRESS[scr]?.(dg);ART.table=tb;if(scr==='setup')d.style.zIndex=1;
 stage.prepend(c,v,d);
 for(const e of root.querySelectorAll('.btn-outline'))e.style.background=n==='0'?'':(window.__btn??'#241b5e');
 const m=document.createElement('canvas');m.width=1280;m.height=720;const mg=m.getContext('2d',{willReadFrequently:true});mg.drawImage(c,0,0,1280,720);if(scr==='results'){mg.fillStyle='rgba(36,27,94,.88)';mg.fillRect(16,66,1248,558);}mg.drawImage(d,0,0,1280,720);const px=mg.getImageData(0,0,1280,720).data;
 const L=(r,g,b)=>[r,g,b].map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);const rows=[],sr=stage.getBoundingClientRect(),z=sr.width/1280;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(w.nextNode()){const t=w.currentNode,e=t.parentElement;if(!t.textContent.trim()||!e.checkVisibility()||e.closest('button,.rules-card,.standings,.cancel-notice,.podium-block,.brand,.mst,.results-top'))continue;const rg=document.createRange();rg.selectNodeContents(t);const b=rg.getBoundingClientRect(),x0=(b.left-sr.left)/z,x1=(b.right-sr.left)/z,y0=(b.top-sr.top)/z,y1=(b.bottom-sr.top)/z;if(y1>(scr==='results'&&!e.closest('h1,.greeting-line')?620:720))continue;const cl=getComputedStyle(e).color.match(/[\d.]+/g).map(Number),lt=L(...cl);let mn=99;for(let y=Math.floor(y0);y<y1;y++)for(let x=Math.floor(x0);x<x1;x++){const i=(y*1280+x)*4,lb=L(px[i],px[i+1],px[i+2]);mn=Math.min(mn,(Math.max(lt,lb)+.05)/(Math.min(lt,lb)+.05));}rows.push([+mn.toFixed(2),t.textContent.trim().slice(0,26)]);}
 const ctl=[];for(const e of root.querySelectorAll('button,.mst')){if(!e.checkVisibility()||e.closest('.rules-card,.standings,.cancel-notice'))continue;const b=e.getBoundingClientRect(),X0=(b.left-sr.left)/z,X1=(b.right-sr.left)/z,Y0=(b.top-sr.top)/z,Y1=(b.bottom-sr.top)/z,cs=getComputedStyle(e),bc=parseFloat(cs.borderTopWidth)?cs.borderTopColor:cs.backgroundColor;const band=(col,i0,i1)=>{const lt=L(...col.match(/[\d.]+/g).map(Number));let mn=99;for(let y=Math.floor(Y0-i1);y<Y1+i1;y++)for(let x=Math.floor(X0-i1);x<X1+i1;x++){if(x>=X0-i0&&x<X1+i0&&y>=Y0-i0&&y<Y1+i0||x<0||y<0||x>1279||y>719)continue;const i=(y*1280+x)*4,lb=L(px[i],px[i+1],px[i+2]);mn=Math.min(mn,(Math.max(lt,lb)+.05)/(Math.min(lt,lb)+.05));}return+mn.toFixed(2);};ctl.push([e.textContent.trim().slice(0,22),'border',band(bc,0,2),'ring',band(window.__ring??'rgb(255,210,63)',2,7)]);}
 const dc=document.createElement('canvas');dc.width=1280;dc.height=720;dc.getContext('2d').drawImage(d,0,0,1280,720);const da=dc.getContext('2d').getImageData(0,0,1280,720).data,hits=[];
 const hit=(b,nm)=>{let q=0;for(let y=Math.max(0,Math.floor((b.top-sr.top)/z));y<Math.min(scr==='setup'&&/card|slot|start/.test(nm)?670:720,(b.bottom-sr.top)/z);y++)for(let x=Math.max(0,Math.floor((b.left-sr.left)/z));x<Math.min(1280,(b.right-sr.left)/z);x++)if(da[(y*1280+x)*4+3]>40)q++;if(q)hits.push(nm+':'+q+'@'+Math.round((b.left-sr.left)/z)+','+Math.round((b.top-sr.top)/z));};
 const w2=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(w2.nextNode()){const t=w2.currentNode;if(!t.textContent.trim()||!t.parentElement.checkVisibility())continue;const rg=document.createRange();rg.selectNodeContents(t);const b=rg.getBoundingClientRect();if((b.top-sr.top)/z>(scr==='setup'&&(b.left-sr.left)/z>690?668:scr==='results'&&!t.parentElement.closest('button')?620:720))continue;hit(b,t.textContent.trim().slice(0,20));}
 for(const e of root.querySelectorAll('button,select,input,textarea,.podium-block,.mst'))if(e.checkVisibility())hit(e.getBoundingClientRect(),e.tagName);
 rows.sort((a,b)=>a[0]-b[0]);const low=rows.slice(0,3);const s6=document.createElement('canvas');s6.width=640;s6.height=360;const sg=s6.getContext('2d');sg.imageSmoothingEnabled=false;sg.drawImage(d,0,0,640,360);
 const fl=document.createElement('canvas');fl.width=640;fl.height=360;const fx=fl.getContext('2d');fx.imageSmoothingEnabled=false;fx.drawImage(c,0,0,640,360);return{flat:fl.toDataURL(),png:window.__new.toDataURL(),dec:s6.toDataURL(),low,hits,ctl,n:rows.length};};
})();
