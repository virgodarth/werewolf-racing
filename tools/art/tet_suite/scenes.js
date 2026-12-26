// The three scenes of Rules, Podium, Results and Cancelled, their stalls and boats, and the screens' décor (WI-20261224-01),
// from the designer's bg.js and decor.js. 1 unit = 2 stage px. The ground starts at y 210; the stage is 640 x 360 units.
// Hanging lanterns, floating lanterns, clouds, petals, ripples and fireworks move, so code draws them: they are not here.
(()=>{const A=window.ART,R=A.R,GY=210;
let X0=0,XW=640; // the strip being drawn: -80 and 800 in the wide pictures
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// banded gradient with ordered dither between the bands, as the shipped far-sky does
function grad(g,x0,y0,w,h,cols){const n=cols.length-1;for(let y=0;y<h;y++){const t=y/h*n,i=Math.min(n-1,Math.floor(t)),f=t-i;R(g,x0,y0+y,w,1,cols[i]);for(let x=0;x<w;x++)if((B4[(y&3)*4+(x&3)]+.5)/16<f)R(g,x0+x,y0+y,1,1,cols[i+1]);}}
const glow=(g,x,y,r,a,c='#FFB04A')=>{for(const[k,q]of[[1,.10],[.72,.12],[.45,.16]]){g.globalAlpha=q*a;A.disc(g,x,y,r*k,c);}g.globalAlpha=1;};
let moving=true; // the stage's own lanterns move, the tall picture's extra ones do not
function lanterns(g,list,r=5){if(moving)return;for(const[x,y,q]of list){glow(g,x,y+(q??r)+3,(q??r)*4.2,1);A.lantern(g,x,y,q??r,3,.4);}}
const rope=(g,x0,y0,x1,y1,sag,n,r)=>{let p=[x0,y0];const L=[];for(let i=1;i<=40;i++){const t=i/40,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t+sag*4*t*(1-t);A.line(g,p[0],p[1],x,y,1,'#2A1626');p=[x,y];}for(let i=1;i<=n;i++){const t=(i-.5)/n;L.push([x0+(x1-x0)*t,y0+(y1-y0)*t+sag*4*t*(1-t),r]);}lanterns(g,L);};
// calm ground in perspective: seams run to one vanishing point; every colour at or below luminance 0.05
function paving(g,cols,step,seed,H=360){R(g,X0,GY,XW,H-GY,cols[0]);const ys=[];for(let y=GY,h=5;y<H;y+=h,h*=1.34)ys.push(Math.round(y));ys.push(H+12);const X=(i,y)=>320+i*step*(1+(y-GY)/148*2.2);
  for(let r=0;r<ys.length-1;r++)for(let i=-22;i<22;i++){const k=((Math.imul(r+seed*31,2654435761)^Math.imul(i+99,40503)^Math.imul(r*17+i*131,1597334677))>>>0)%1000/1000,o=r%2?.5:0;if(k>.42)continue;for(let y=ys[r]+1;y<ys[r+1];y++){const x=X(i+o,y);R(g,x+1,y,X(i+1+o,y)-x-1,1,k<.1?cols[2]:cols[1]);}}
  for(let r=0;r<ys.length-1;r++){R(g,X0,ys[r],XW,1,cols[4]);for(let i=-22;i<=22;i++)for(let y=ys[r];y<Math.min(H,ys[r+1]);y++)R(g,X(i+(r%2?.5:0),y),y,1,1,cols[4]);}
  R(g,X0,GY,XW,1,cols[3]);R(g,X0,GY+1,XW,1,cols[2]);}
function LOT(g,x,y,s,c,q=()=>0){glow(g,x,y-2*s,9*s,1.2,'#FFB868');for(let k=0;k<5;k++)R(g,x-(3-k*.5)*s+q(),y+4*s+k*3*s,(6-k)*s,1,k%2?'#C9803E':'#8A5A3A');A.outlined(g,h=>{const P=c?'#F27A9A':'#F4A93A',L=c?'#FFC4D0':'#FFD9A0';for(let i=-2;i<=2;i++){const u=i*2.6*s;for(let j=0;j<5*s;j++){const w=(1-j/(5*s))*1.6*s+.5;R(h,x+u-w-Math.sign(i)*j*-.25,y-j+2*s-Math.abs(i)*.0,w*2,1,i%2?P:L);}}R(h,x-7*s,y+2*s,14*s,2,'#3E7D3A');R(h,x-1*s,y-6*s,2*s,4*s,'#FFF6DC');},Math.floor(x-10*s),Math.floor(y-8*s),Math.ceil(20*s),Math.ceil(14*s),'#3A1A2A');};
const load=s=>new Promise((o,x)=>{const i=new Image();i.onload=()=>o(i);i.onerror=x;i.src=s;});
const BG={
 // 1. Market street: the shipped S1 sky, far roofs and house fronts at 2 stage px a pixel, dusk tint, plus new paving and lantern ropes
 async 1(g){const[sky,roofs,mid]=await Promise.all(['far-sky','far-roofs','mid'].map(n=>load(window.SHIPPED[n])));
  const lay=(im,sx,y,a,col)=>{const c=document.createElement('canvas');c.width=XW;c.height=im.height;const k=c.getContext('2d');k.drawImage(im,-sx-X0,0);k.globalCompositeOperation='source-atop';k.globalAlpha=a;k.fillStyle=col;k.fillRect(0,0,XW,im.height);g.drawImage(c,X0,y);};
  R(g,X0,0,XW,360,'#1A1446');lay(sky,900,0,.62,'#2B1650');lay(roofs,520,-34,.60,'#2B1650');return[lay,mid];},
 // 2. Family porch: looking out from under the eaves at the yard
 async 2(g){grad(g,X0,0,XW,GY,['#141238','#1D1846','#33205A','#5A2E66','#8A4668']);const q=A.rng(5);for(let i=0;i<46;i++)R(g,X0+q()*XW,34+q()*70,1,1,q()<.3?'#FFE2A0':'#B9A9D9');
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
 async 3(g){grad(g,X0,0,XW,178,['#0B1030','#10163E','#17204F','#24305F','#3B4470']);const q=A.rng(8);for(let i=0;i<90;i++){const x=X0+q()*XW,y=q()*120,c=q()<.25?'#FFE2A0':'#9FB0DC';if(y<32&&(x<172||x>476))continue;R(g,x,y,1,1,c);}
  // no moon on New Year's Eve; far hills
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
  }
};
function street(out){const f=document.createElement('canvas');f.width=XW;f.height=360;const h=f.getContext('2d');h.imageSmoothingEnabled=false;h.translate(-X0,0);h.__w=640;h.__h=360;const[lay,mid]=out;const t=document.createElement('canvas');t.width=XW;t.height=mid.height;const m=t.getContext('2d');m.drawImage(mid,-1010-X0,0);m.globalCompositeOperation='source-atop';m.globalAlpha=.42;m.fillStyle='#2B1650';m.fillRect(0,0,XW,mid.height);h.drawImage(t,X0,72);
   A.canopy(h,[[172,92,17],[208,90,17],[190,78,20],[180,104,12],[202,104,12]],'dao',4);h.globalCompositeOperation='source-atop';h.globalAlpha=.18;h.fillStyle='#2B1650';h.fillRect(150,50,80,70);h.globalAlpha=1;h.globalCompositeOperation='source-over';paving(h,['#2F172C','#361B32','#3D2138','#5C3444','#251024'],40,4);
   rope(h,-8,36,128,38,8,3,6);rope(h,512,38,648,36,8,3,6);
 return f;}
function boat(g,x,y,k){for(let i=0;i<10;i++)R(g,x-34+q2(i)*4,y+4+i*2,60-i*5,1,i%2?'#22305E':'#0A1028');A.pot(g,x-16,y-5,'mai',1,3);A.pot(g,x+4,y-5,'dao',1,7);A.pot(g,x+22,y-5,'mai',.8,9);A.outlined(g,h=>{for(let j=0;j<8;j++)R(h,x-40+j*2.2+(j>5?3:0),y-6+j,80-j*4.4,1,j<2?'#8A5638':j%3?'#5E3826':'#4A2A1E');R(h,x-46,y-9,9,3,'#8A5638');R(h,x+37,y-9,9,3,'#8A5638');},x-48,y-12,96,18);}
const q2=i=>(i*7%5)/5;
const clip=(g,x,y,w,h,f)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();f();g.restore();};
const hull=(g,x,y,w,h)=>A.outlined(g,k=>{for(let j=0;j<h;j++){const i=Math.max(0,j-1)*1.6;R(k,x+i,y-h+j,w-2*i,1,j<2?'#9A6440':j%3?'#6A402A':'#54301F');}R(k,x,y-h-3,5,4,'#9A6440');R(k,x+w-5,y-h-3,5,4,'#9A6440');},x-1,y-h-4,w+2,h+4);
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.__w=w;g.__h=h;return g;};
// one scene at the strip's width, back to front: [picture] or, for the street, [sky, street]
const layers=async n=>{const g=canvas(XW,360);g.translate(-X0,0);const out=await BG[n](g);return n===1?[g.canvas,street(out)]:[g.canvas];};
const UP=513; // units above and below the stage in the tall pictures, 640 x 1,386
const stars=(g,q,m,h)=>{for(let i=0;i<m;i++)R(g,q()*640,q()*h,2,2,q()<.3?'#FFE2A0':'#9FB0DC');};
const above={
 1:[(g,q)=>{grad(g,0,0,640,UP,['#1E1440','#2C1A54','#3D2062','#4C2768']);stars(g,q,70,UP*.6);},
    g=>{for(const[y,s]of[[UP-70,26],[UP-170,30],[UP-270,26],[UP-370,30]])rope(g,-10,y,650,y+6,s,7,10);g.save();g.translate(0,UP);paving(g,['#2F172C','#361B32','#3D2138','#5C3444','#251024'],40,4,360+UP);g.restore();}],
 2:[(g,q)=>{grad(g,0,0,640,UP-150,['#0E0D2C','#141238','#1D1846']);stars(g,q,110,UP-160);R(g,0,UP-150,640,150,'#2E1720');for(let y=UP-150;y<UP;y+=10)for(let x=-10;x<650;x+=16){R(g,x,y,14,9,'#5A2A2C');R(g,x,y,14,2,'#7A3B3A');R(g,x+13,y,3,10,'#3A1A20');}
    R(g,0,UP-158,640,10,'#7A4A48');R(g,0,UP-158,640,2,'#A06A60');R(g,0,UP-4,640,4,'#2A1218');g.save();g.translate(0,UP);paving(g,['#3A1A26','#41202B','#48252F','#5E3438','#2F141F'],26,3,360+UP);g.restore();}],
 3:[(g,q)=>{grad(g,0,0,640,UP,['#070A20','#090D28','#0B1030']);stars(g,q,220,UP);grad(g,0,UP+360,640,UP,['#0A102A','#080D24','#060A1C']);for(let i=0;i<260;i++)R(g,q()*640,UP+362+q()*UP,8+q()*26,2,q()<.6?'#141E46':'#1C2A58');
    for(let i=0;i<13;i++)LOT(g,60+(i*233)%540,UP+400+i*36,2.2+i*.06,i%2);}]};
const stack=l=>{const g=canvas(l[0].width,l[0].height*l.length);l.forEach((c,i)=>g.drawImage(c,0,i*c.height));return g.canvas;};
const wide=async n=>{X0=-80;XW=800;const l=await layers(n);X0=0;XW=640;return stack(l);};
const tall=async n=>{const l=await layers(n),q=A.rng(21);moving=false;const out=l.map((c,i)=>{const g=canvas(640,360+2*UP);above[n][i](g,q);g.drawImage(c,0,UP);return g.canvas;});moving=true;return stack(out);};
// ---- stalls of the four screens, on scenes 1 and 2; on scene 3 the same cakes stand on boats ----
const STALLS={
 rules(g){A.table(g,8,330,156,14);A.pot(g,24,316,'dao',1,4);A.tetStack(g,76,316,46,11,3);A.chungStack(g,130,316,13,3);
  A.table(g,476,330,156,14);A.chungStack(g,508,316,14,4);A.qua(g,560,316,1.2);A.pot(g,606,316,'mai',1.1,4);},
 cancelled(g){A.table(g,6,330,132,14);A.pot(g,24,316,'dao',.9,4);A.tetStack(g,72,316,40,10,3);A.chungStack(g,116,316,11,3);A.table(g,502,330,132,14);A.chungStack(g,530,316,12,4);A.qua(g,577,316,1);A.pot(g,614,316,'mai',.9,4);},
 podium(g,boats){if(!boats){A.table(g,8,311,220,10);A.pot(g,26,301,'dao',.8,4);A.tetStack(g,78,301,44,9,3);A.chungStack(g,132,301,9,3);A.piece(g,158,296,'lixi');A.piece(g,168,296,'lixi');A.pot(g,206,301,'mai',.8,4);}
  A.table(g,406,354,228,14);A.chungStack(g,448,340,14,4);A.tetStack(g,516,340,54,13,4);A.piece(g,551,334,'lixi');A.chungStack(g,578,340,11,3);A.pot(g,boats?608:615,340,'mai',1.05,4);},
 results(g){A.table(g,300,358,334,9);A.pot(g,316,349,'dao',.78,4);A.chungStack(g,354,349,10,3);A.tetStack(g,408,349,46,9,3);A.qua(g,460,349,.95);A.chungStack(g,508,349,10,3);A.tetStack(g,562,349,46,9,3);A.piece(g,594,343,'lixi');A.pot(g,617,349,'mai',.78,4);}};
const FLOWER_BOAT={podium:[118,306],rules:[92,258],cancelled:[74,250]};
const stalls=(g,screen,boats)=>{const table=A.table;if(boats){if(FLOWER_BOAT[screen])boat(g,...FLOWER_BOAT[screen]);A.table=hull;}STALLS[screen](g,boats);A.table=table;};
// ---- décor ----
const DECOR={
 branches(g){clip(g,0,34,38,76,()=>A.bough(g,[[-3,44],[12,62],[24,88]],'dao',4,{w:3,f:4,twig:9,gap:8}));clip(g,602,34,38,76,()=>A.bough(g,[[643,44],[628,62],[616,88]],'mai',8,{w:3,f:4,twig:9,gap:8}));},
 lanterns(g){A.lantern(g,18,104,7,8,.5);A.lantern(g,621,104,7,8,.5);},
 results(g){clip(g,160,0,34,32,()=>A.bough(g,[[196,-3],[180,8],[166,18]],'dao',4,{w:3,f:3.5,twig:7,gap:7}));clip(g,446,0,30,32,()=>A.bough(g,[[444,-3],[458,8],[470,16]],'mai',9,{w:3,f:3.5,twig:7,gap:7}));A.lantern(g,270,0,6,4,.5);A.lantern(g,370,0,6,4,.5);},
 setup(g){for(let i=0;i<5;i++)A.lantern(g,300+i*40,0,5.5,3+(i%2)*5,.5);clip(g,224,0,60,32,()=>A.bough(g,[[284,-3],[262,9],[238,17]],'dao',4,{w:3,f:3.5,twig:8,gap:7}));clip(g,474,0,58,32,()=>A.bough(g,[[474,-3],[496,9],[518,17]],'mai',9,{w:3,f:3.5,twig:8,gap:7}));
  A.table(g,152,334,191,8);A.pot(g,166,326,'dao',.7,4);A.chungStack(g,196,326,9,3);A.tetStack(g,244,326,46,9,3);A.chungStack(g,290,326,9,3);A.piece(g,312,320,'lixi');A.pot(g,328,326,'mai',.7,3);
  A.table(g,384,360,250,8);for(let i=0;i<5;i++)A.chung(g,392+i*13,341,11,i%2===0);A.tet(g,462,342,38,10);A.slice(g,508,346,5);for(let i=0;i<4;i++)A.piece(g,524+i*10,346,'lixi');A.tet(g,566,342,38,10);A.chung(g,609,341,11,true);A.chung(g,621,341,11,false);},
 doi(g){A.doi(g,268,83,24,56,0,8.5);A.doi(g,308,83,24,56,1,8.5);}};
window.SCENES={LOT,wide,tall,stalls,DECOR,canvas};
})();
