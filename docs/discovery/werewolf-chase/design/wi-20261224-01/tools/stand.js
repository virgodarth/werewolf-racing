// WI-20261224-01: three victory stands for the Podium. Drawn on the 640 x 360 grid (1 unit = 2 stage px). Mockup code.
// Shared geometry, so the DOM text and the sprites never move between options: centre step x 214-426, top y 176;
// side steps x 60-212 and 428-580, top y 206; all end at y 262.
(()=>{const A=window.ART,{R,disc,line,outlined,C}=A;
const Y='#FFD23F',ink='#241B5E';
// text plaques: [x, y, w, h] in stage px. Winner on the signal yellow, places 2 and 3 on a dark plaque
const PL={1:[444,366,392,152],2:[128,422,288,96],3:[864,422,288,96]};
const medal=(g,x,y,r,col,edge)=>{disc(g,x,y,r,edge);disc(g,x,y,r-1.5,col);};
const plaque=(g,k,fill,edge)=>{const[x,y,w,h]=PL[k].map(v=>v/2);R(g,x-1,y-1,w+2,h+2,edge);R(g,x,y,w,h,fill);};
const shadow=(g,x,w)=>{g.globalAlpha=.35;R(g,x,262,w,5,'#0A0610');R(g,x+6,267,w-12,2,'#0A0610');g.globalAlpha=1;};
// 1. Carved lacquer stage: dragon posts, beam, gold sun behind the winner, cloth fringe, lotus plinth
const S1={gold:'#E8A83E',goldL:'#FFE2A0',goldD:'#9A5E1C',red:'#A8242C',redL:'#D8484A',redD:'#6A141E',dark:'#3A0F1C',disc:'#F4C878',fringe:C.gold};
const post=(g,x,p,flip)=>outlined(g,h=>{R(h,x,58,12,118,p.red);R(h,x,58,3,118,p.redL);R(h,x+9,58,3,118,p.redD);R(h,x-3,54,18,5,p.gold);R(h,x-3,170,18,6,p.gold);R(h,x-3,170,18,1,p.goldL);
  if(p.plain){for(let y=70;y<166;y+=24)R(h,x,y,12,2,p.gold);return;}
  for(let y=74;y<168;y++){const u=Math.sin((y-74)*.145)*(flip?-1:1),cx=x+6+u*7,fr=Math.cos((y-74)*.145)*(flip?-1:1)>0;if(fr||Math.abs(u)>.8){R(h,cx-3,y,6,1,p.gold);R(h,cx-3,y,2,1,p.goldL);if(y%4===0)R(h,cx+1,y,2,1,p.goldD);}}
  const s=flip?-1:1,hx=x+6+s*5;disc(h,hx,72,5,p.gold);R(h,s>0?hx+3:hx-10,70,8,4,p.gold);R(h,s>0?hx+4:hx-10,74,6,2,p.redD);R(h,s>0?hx+4:hx-9,76,6,2,p.gold);R(h,hx+s*1-1,69,2,2,'#1A0A10');line(h,hx-s*2,67,hx-s*7,61,1.6,p.goldL);line(h,hx,67,hx-s*3,60,1.6,p.goldL);for(const k of[0,3,6])line(h,hx-s*4,70+k,hx-s*9,71+k*1.4,1.6,p.goldL);},x-6,50,26,128);
function step1(g,k,p){const x=k===1?214:k===2?60:428,w=k===1?212:152,t=k===1?176:206;shadow(g,x-6,w+12);outlined(g,h=>{R(h,x,t,w,86,p.red);R(h,x,t,w,3,p.goldL);R(h,x,t+3,w,3,p.gold);R(h,x,t+6,w,1,p.redD);if(t+86>262)h.clearRect(x,262,w,t+86-262);
   R(h,x-4,256,w+8,6,p.gold);R(h,x-4,256,w+8,1,p.goldL);if(!p.plain)for(let i=0;i<w+6;i+=8){R(h,x-3+i,258,6,4,p.redL);R(h,x-1+i,257,2,2,p.goldL);}
   for(const e of[x+1,x+w-3])for(let y=t+10;y<252;y+=7){R(h,e,y,2,4,p.gold);}},x-5,t-1,w+10,264-t);
  plaque(g,k,k===1?Y:p.dark,p.gold);if(!p.plain){const[a,,c]=PL[k].map(v=>v/2);for(let i=0;i<c-3;i+=8){const yy=t+7;R(g,a+i,yy,7,2,p.fringe);R(g,a+i+2,yy+2,3,1,p.fringe);}}}
function draw1(g,places,p=S1){
  if(places.includes(1)){outlined(g,h=>{R(h,234,60,172,116,p.redD);for(let y=66;y<176;y+=10)for(let x=238+(y%20?5:0);x<404;x+=10)R(h,x,y,2,2,p.dark);
     if(!p.plain)for(let i=0;i<28;i++){const a=i/28*6.283;line(h,320+Math.cos(a)*52,118+Math.sin(a)*52,320+Math.cos(a)*62,118+Math.sin(a)*(i%2?56:62),2,p.gold);}},234,56,172,120);disc(g,320,118,53,p.gold);disc(g,320,118,50,p.disc);disc(g,320,118,44,p.discL??'#FBDDA0');
   post(g,222,p,false);post(g,406,p,true);
   outlined(g,h=>{R(h,212,44,216,12,p.red);R(h,212,44,216,2,p.goldL);R(h,212,53,216,3,p.gold);for(const s of[-1,1])for(let i=0;i<8;i++)R(h,s<0?212-i:427+i,44-i*.9,1,10,p.gold);
     if(!p.plain){for(let x=220;x<420;x+=14){disc(h,x+3,49,2,p.gold);R(h,x+5,49,5,1.4,p.gold);}disc(h,320,42,8,p.gold);disc(h,320,42,5,p.redL);for(let i=0;i<7;i++){const a=Math.PI+i/6*Math.PI;line(h,320+Math.cos(a)*8,42+Math.sin(a)*8,320+Math.cos(a)*12,42+Math.sin(a)*12,2,p.goldL);}}
     else{const st=(a,b,r)=>{for(let j=-r;j<=r;j++)R(h,a-(r-Math.abs(j)),b+j,2*(r-Math.abs(j))+1,1,p.goldL);};st(320,44,7);}},202,28,236,30);}
  for(const k of[2,3])if(places.includes(k)){const x=k===2?52:580;outlined(g,h=>{R(h,x,176,8,30,p.red);R(h,x,176,2,30,p.redL);R(h,x-2,172,12,4,p.gold);if(p.plain)disc(h,x+4,167,5,p.gold);else{for(const[a,b]of[[-4,0],[4,0],[0,-3]])disc(h,x+4+a,168+b,3,'#F27A9A');R(h,x+3,162,2,5,'#FFC4D0');}R(h,x-2,203,12,59,p.red);R(h,x-2,203,12,2,p.gold);R(h,x-2,256,12,6,p.gold);},x-6,158,20,106);}
  for(const k of[2,3,1])if(places.includes(k))step1(g,k,p);}
// 2. Giant bánh chưng: three cakes with a paper label, bánh tét pillars, a fan of lì xì and a ribbon bow
function cake(g,k){const x=k===1?212:k===2?58:426,w=k===1?216:156,t=k===1?176:206;shadow(g,x-4,w+8);outlined(g,h=>{
   for(let j=0;j<10;j++){const i=(9-j);R(h,x+i,t-10+j+1,w-2*i,1,j<2?'#8CCB6E':'#5DA850');}R(h,x+w*.33+3,t-9,3,10,C.str);R(h,x+w*.67-6,t-9,3,10,C.str);R(h,x+5,t-5,w-10,2,C.str);
   R(h,x,t+1,w,262-t,C.leaf);for(let y=t+4;y<262;y+=5)R(h,x,y,w,1,'#357A3D');R(h,x,t+1,w,2,C.leafL);R(h,x,t,3,262-t,C.leafL);R(h,x+w-5,t+2,5,260-t,C.leafD);R(h,x,257,w,5,C.leafD);
   for(const q of[.10,.33,.67,.90])for(const d of[0])R(h,x+w*q-1,t+1,3,261-t,C.str);for(const y of[t+9,t+(262-t)/2,252])R(h,x,y,w,3,C.str);},x-1,t-10,w+2,272-t,'#17301A');
  plaque(g,k,k===1?Y:'#5A1220',k===1?C.redD:C.gold);const[a,b,c,d]=PL[k].map(v=>v/2);for(const[u,v]of[[a+1,b+1],[a+c-4,b+1],[a+1,b+d-4],[a+c-4,b+d-4]])R(g,u,v,3,3,k===1?C.red:C.gold);}
function draw2(g,places){if(places.includes(1)){
   outlined(g,h=>{for(let i=0;i<9;i++){const a=Math.PI*(1.06+i/8*.88),cx=320+Math.cos(a)*62,cy=142+Math.sin(a)*70;for(let y=-20;y<20;y++)for(let x=-11;x<11;x++){const u=a+Math.PI/2,px=cx+x*Math.cos(u)-y*Math.sin(u),py=cy+x*Math.sin(u)+y*Math.cos(u);R(h,px,py,1.6,1.6,Math.abs(x)>9||Math.abs(y)>18?C.redD:y>-9&&y<-6?C.gold:Math.hypot(x,y-3)<5?C.gold:i%2?C.red:C.redL);}}},220,34,200,142);
   disc(g,320,122,52,C.gold);disc(g,320,122,49,'#F4C878');disc(g,320,122,43,'#FBDDA0');R(g,262,160,116,16,'#F4C878');
   for(const x of[214,408])outlined(g,h=>{R(h,x+2,72,14,104,C.leaf);R(h,x,75,18,98,C.leaf);R(h,x,75,4,98,C.leafL);R(h,x+14,75,4,98,C.leafD);R(h,x+2,72,14,3,C.leafL);for(let y=80;y<172;y+=11)R(h,x,y,18,2,C.str);R(h,x+8,72,2,104,C.str);
     R(h,x-3,112,24,9,C.red);R(h,x-3,112,24,2,C.redL);R(h,x+6,109,6,15,C.gold);R(h,x-5,121,6,12,C.red);R(h,x+17,121,6,12,C.red);},x-6,70,30,107,'#17301A');}
  for(const k of[2,3])if(places.includes(k)){const x=k===2?66:558;outlined(g,h=>{R(h,x,164,14,32,C.leaf);R(h,x,164,3,32,C.leafL);R(h,x+11,164,3,32,C.leafD);for(let y=168;y<194;y+=8)R(h,x,y,14,2,C.str);R(h,x-2,178,18,6,C.red);R(h,x+5,176,4,10,C.gold);},x-3,162,20,36,'#17301A');}
  for(const k of[2,3,1])if(places.includes(k))cake(g,k);}
// 3. Village đình: a tiled roof with raised corners over the winner, câu đối pillars, drums, a brick terrace
function terrace(g,k){const x=k===1?214:k===2?60:428,w=k===1?212:152,t=k===1?176:206;shadow(g,x-6,w+12);outlined(g,h=>{R(h,x,t,w,262-t,'#8A4632');for(let y=t+8,r=0;y<262;y+=6,r++){R(h,x,y,w,1,'#5E2C22');for(let i=(r%2)*7;i<w;i+=14)R(h,x+i,y,1,6,'#5E2C22');}R(h,x-3,t,w+6,4,'#B9A48C');R(h,x-3,t,w+6,1,'#E0CFB4');R(h,x-3,t+4,w+6,2,'#7A6654');R(h,x-4,256,w+8,6,'#9A8670');R(h,x-4,256,w+8,1,'#CDBB9E');},x-5,t-1,w+10,264-t);plaque(g,k,k===1?Y:'#3A1420',C.gold);}
function draw3(g,places){if(places.includes(1)){
   outlined(g,h=>{R(h,236,74,168,102,'#5A2418');for(let x=236;x<404;x+=21){R(h,x,74,2,102,'#3E1610');R(h,x+5,84,11,26,'#8A4A22');R(h,x+5,84,11,1,'#C98A3E');R(h,x+10,84,1,26,'#3E1610');R(h,x+5,96,11,1,'#3E1610');}R(h,236,160,168,16,'#4A1C14');},235,73,170,104);disc(g,320,122,53,C.gold);disc(g,320,122,50,'#F4C878');disc(g,320,122,44,'#FBDDA0');
   for(const[x,i]of[[214,0],[404,1]]){outlined(g,h=>{R(h,x+4,72,14,104,C.red);R(h,x+4,72,3,104,C.redL);R(h,x+15,72,3,104,C.redD);R(h,x+1,170,20,6,'#B9A48C');},x,70,22,107);}
   outlined(g,h=>{ // roof: rows of tile, corners swept up
     for(let j=0;j<26;j++){const u=j/25,hw=74+u*46;R(h,320-hw,40+j,2*hw,1,j%5===4?'#6A2A22':'#A8463A');for(let x=-hw;x<hw;x+=6)if(j%5<4)R(h,320+x+(Math.floor(j/5)%2)*3,40+j,1,1,'#7A3228');}
     for(const s of[-1,1])for(let i=0;i<26;i++){const e=(i/25)**2*17;R(h,s>0?424+i*.9:215-i*.9,62-e,2,6,'#A8463A');R(h,s>0?424+i*.9:215-i*.9,61-e,2,2,C.gold);}
     R(h,206,66,228,5,C.redD);R(h,206,66,228,1,C.gold);for(let x=210;x<430;x+=9)R(h,x,69,5,3,C.gold);
     R(h,240,34,160,6,'#7A3228');R(h,240,34,160,2,C.gold);disc(h,320,29,6,C.gold);disc(h,320,29,3.4,C.redL);for(const s of[-1,1]){for(let i=0;i<34;i++){const x=320+s*(12+i),y=31-Math.sin(i*.42)*3;R(h,x,y,1,4,C.gold);}R(h,320+s*13-2,25,5,4,C.goldL);for(let i=0;i<10;i++)R(h,320+s*(78+i*.8),34-i,3,2,C.gold);}},190,20,262,54);
   A.lantern(g,246,72,5,3,.6);A.lantern(g,394,72,5,3,.6);}
  for(const[k,x]of[[2,30],[3,610]])if(places.includes(k)){const c=document.createElement('canvas');c.width=100;c.height=70;A.drum(c.getContext('2d'),50,66);g.imageSmoothingEnabled=false;g.drawImage(c,x-32,262-43,65,45);}
  for(const k of[2,3,1])if(places.includes(k))terrace(g,k);}
// Christmas, in the shipped décor's own style: flat shapes on its 4 px grid (2 units), its night, snow, tree, brass and red
const X={night:'#140E38',wood:'#4A3222',woodL:'#6B4A30',woodD:'#33210F',snow:'#F4F8FF',snowD:'#C9D6EC',tree:'#1E5A36',treeL:'#2B7548',red:'#B3262B',redL:'#D93A3A',redD:'#7E1A22',brass:'#C9A24A',star:'#FFF6D6',win:'#F2A54A',plaque:'#1C1548',lights:['#FF4A4A','#4AD06A','#4AA8FF','#FFFFFF']};
const q=v=>Math.round(v/2)*2,B=(g,x,y,w,h,f)=>R(g,q(x),q(y),q(w),q(h),f);
const snowcap=(g,x,y,w,seed)=>{B(g,x-2,y-4,w+4,4,X.snow);B(g,x,y-6,w,2,X.snow);const n=A.rng(seed);for(let i=0;i<w;i+=6){const h=2+q(n()*6);B(g,x+i,y,4,h,X.snow);}B(g,x-2,y-2,w+4,2,X.snowD);};
const xstar=(g,x,y,s)=>{B(g,x-s/4,y-s,s/2,2*s,X.star);B(g,x-s,y-s/4,2*s,s/2,X.star);B(g,x-s/2,y-s/2,s,s,X.star);};
const garland=(g,x0,x1,y,sag,ph)=>{const n=Math.round((x1-x0)/4);for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,yy=y+sag*4*t*(1-t);B(g,x-2,yy,6,4,i%2?X.tree:X.treeL);if(i%3===1)B(g,x,yy+4,2,2,X.lights[(i+ph)%4]);}};
const fir=(g,x,base,n,w)=>{for(let i=n-1;i>=0;i--){const hw=w*(n-i)/n,top=base-(i+1)*20;for(let j=0;j<26;j+=2){const v=hw*(.42+.58*j/24);B(g,x-v,top+j-4,2*v,2,j<6?X.treeL:X.tree);}for(const s of[-1,1]){B(g,x+s*(hw-6)-4,top+20,8,2,X.snow);B(g,x+s*(hw*.7)-3,top+12,6,2,X.snow);}}};
const xplaque=(g,k,edge)=>{const[x,y,w,h]=PL[k].map(v=>v/2);B(g,x-2,y-2,w+4,h+4,edge);R(g,x,y,w,h,k===1?Y:X.plaque);};
function log(g,k){const x=k===1?214:k===2?60:428,w=k===1?212:152,t=k===1?176:206;B(g,x,t,w,262-t,X.wood);for(let y=t+8;y<262;y+=8){B(g,x,y,w,2,X.woodD);B(g,x,y+2,w,2,X.woodL);}for(const e of[x-4,x+w-4])for(let y=t;y<260;y+=8){B(g,e,y,8,6,X.woodL);B(g,e+2,y+2,4,2,X.woodD);}xplaque(g,k,X.brass);snowcap(g,x-4,t+2,w+8,k*7);B(g,x-6,260,w+12,4,X.snowD);}
const drawX1=(g,p)=>{if(p.includes(1)){ // a snow-capped log porch with a wreath behind the winner
   B(g,236,66,168,112,X.night);for(let x=240;x<404;x+=12)B(g,x,66,2,112,'#1D1650');
   for(let i=0;i<44;i++){const a=i/44*6.283,cx=320+Math.cos(a)*52,cy=120+Math.sin(a)*52;for(let k=0;k<3;k++)B(g,cx-6+k*3,cy-6+(i*k)%5,8,8,(i+k)%2?X.tree:X.treeL);if(i%4===0)B(g,cx-2,cy-2,4,4,X.lights[(i/4)%4]);}disc(g,320,120,44,'#F2C98A');disc(g,320,120,38,'#FBE3B4');
   for(const s of[-1,1]){B(g,320+s*10-8,164,16,10,X.redL);B(g,320+s*8-4,174,6,4,X.red);}B(g,316,164,8,10,X.redD);
   for(const x of[222,406])for(let y=58;y<176;y+=2)B(g,x,y,12,2,((y>>1)+(x===222?0:3))%8<4?X.redL:X.snow);
   for(let j=0;j<26;j+=2){const hw=66+j*2;B(g,320-hw,32+j,2*hw,2,j%6===4?X.woodD:X.wood);}for(let i=0;i<54;i+=2)for(const s of[-1,1])B(g,320+s*(60+i)-3,30+i/2,8,4,X.snow);B(g,256,28,128,4,X.snow);garland(g,216,320,58,4,0);garland(g,320,424,58,4,2);xstar(g,320,24,8);}
  for(const[k,x]of[[2,52],[3,580]])if(p.includes(k)){for(let y=176;y<262;y+=2)B(g,x,y,8,2,((y>>1)%8)<4?X.redL:X.snow);B(g,x-2,170,12,6,X.brass);xstar(g,x+4,166,4);garland(g,k===2?60:426,k===2?214:580,k===2?192:192,0,k);if(0)fir(g,0,0,0,0);}
  for(const k of[2,3,1])if(p.includes(k))log(g,k);for(const k of[2,3])if(p.includes(k)){}};
function gift(g,k){const x=k===1?208:k===2?54:426,w=k===1?224:160,t=k===1?176:206,[c,cl,cd,rb,rd]=k===1?[Y,'#FFE68A','#D9A92A',X.redL,X.redD]:k===2?[X.tree,X.treeL,'#164529',X.redL,X.redD]:['#263F74','#3A5BA0','#1A2C54',X.brass,'#8A6A24'];
  B(g,x+4,t+10,w-8,252-t,c);B(g,x+4,t+10,2,252-t,cl);B(g,x+w-6,t+10,2,252-t,cd);R(g,...PL[k].map(v=>v/2),c);
  const rx=k===1?[x+6,x+w-14]:[k===2?x+4:x+w-12];for(const e of rx){B(g,e,t+10,8,252-t,rb);B(g,e+6,t+10,2,252-t,rd);}B(g,x,t,w,12,cl);B(g,x,t+10,w,2,cd);for(const e of rx)B(g,e,t,8,12,rb);
  for(const e of k===1?[x+10,x+w-10]:[k===2?x+8:x+w-8]){for(const s of[-1,1]){B(g,e+s*9-7,t-16,14,10,rb);B(g,e+s*9-3,t-13,6,4,rd);}B(g,e-4,t-14,8,12,rb);}
  B(g,x-2,260,w+4,4,X.snowD);const n=A.rng(k*5);for(let i=0;i<w;i+=8)if(n()<.55)B(g,x+i,t-2,10,4,X.snow);}
const drawX2=(g,p)=>{if(p.includes(1)){B(g,312,166,16,12,X.woodD);fir(g,320,174,7,98);xstar(g,320,28,12);const n=A.rng(4);for(let i=0;i<46;i++){const y=56+n()*112,hw=(y-36)/140*78;B(g,320+(n()*2-1)*hw,y,4,4,i%3?X.lights[i%4]:X.brass);}disc(g,320,122,50,X.brass);disc(g,320,122,47,'#F2C98A');disc(g,320,122,40,'#FBE3B4');B(g,270,170,100,8,'#F2C98A');}
    for(const k of[2,3,1])if(p.includes(k))gift(g,k);};
const PLAIN={gold:'#C9C3EE',goldL:'#FFFFFF',goldD:'#8A82C0',red:'#4A3E94',redL:'#6A5EB8',redD:'#2E2468',dark:'#1A1346',disc:'#5E52AC',discL:'#7468C4',fringe:'#C9C3EE',plain:true};
// a soft pale halo behind second and third, the same in every theme, so a dark outfit never sinks into a dark scene
const HALO='#C9C3EE',halo=(g,places)=>{for(const[k,x]of[[2,136],[3,504]])if(places.includes(k)){const c=document.createElement('canvas');c.width=130;c.height=130;const h=c.getContext('2d');for(const[r,a]of[[58,.16],[54,.30],[50,.46]]){h.globalCompositeOperation='destination-out';h.globalAlpha=1;disc(h,65,65,r,'#000');h.globalCompositeOperation='source-over';h.globalAlpha=a;disc(h,65,65,r,HALO);}g.drawImage(c,x-65,150-65);}};
const DRAW={1:draw1,2:draw2,3:draw3,plain:(g,p)=>draw1(g,p,PLAIN),x1:drawX1,x2:drawX2};
// bursts that suit each stand: option 3's roof takes the middle of the sky
const st=document.createElement('style');st.textContent=`.stand .podium-steps{visibility:hidden}.sp{position:absolute;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;font:500 15px/1.22 "Be Vietnam Pro";padding:0 6px}.sp b{font:800 25px/1.06 "Barlow Condensed";display:block;overflow-wrap:anywhere}.sp.w{color:${ink};font-weight:600;font-size:16px;padding:0 10px}.sp.w b{font-size:35px;line-height:1.02}.sp.s{flex-direction:row;justify-content:flex-start;gap:10px;padding:0 8px 0 6px}.sp.s>div:last-child{flex:1}.sp.lg b{font-size:20px}.sp.w.lg b{font-size:29px;line-height:1}.sp.w.lg .n{width:42px;height:42px;font-size:32px}.sp.w.lg{line-height:1.12}.sp .n{flex:none;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font:800 40px/1 "Barlow Condensed";background:#E6E9F5;color:${ink};border:3px solid #9AA0BC}.sp .n.b{background:#E8A070;border-color:#A8603A}.sp .top{display:flex;align-items:center;gap:10px;font:800 24px/1 "Barlow Condensed"}.sp .n.g{width:50px;height:50px;background:${ink};color:${Y};border-color:#C8323A}`;document.head.append(st);
window.__stand=async(n,o={})=>{const root=document.querySelector('[data-screen=podium]'),stage=root.querySelector('.app-stage');for(const e of root.querySelectorAll('.stnd'))e.remove();root.classList.toggle('stand',!!n);clearInterval(window.__sti);if(!n)return null;
 const li=[...root.querySelectorAll('.podium-step')].map(e=>({p:+e.dataset.place,name:o.names?.[+e.dataset.place]??e.querySelector('.podium-name').textContent,role:e.querySelector('.podium-role').textContent,t:e.querySelector('.podium-detail').textContent})).filter(e=>!o.only||o.only.includes(e.p));const places=li.map(e=>e.p),snap=window.__snap;
 const c=document.createElement('canvas');c.className='stnd';c.width=1920;c.height=1080;c.style.cssText='position:absolute;inset:0;width:1280px;height:720px;image-rendering:pixelated;pointer-events:none';const s=document.createElement('canvas');s.width=640;s.height=360;const sg=s.getContext('2d');sg.imageSmoothingEnabled=false;await document.fonts.load('700 9px "Barlow Condensed"','Vạn sự như ý');if(!o.nohalo)halo(sg,places);DRAW[n](sg,places);const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(s,0,0,1920,1080);if(n==='3'&&places.includes(1)){g.save();g.scale(3,3);A.doi(g,213,82,24,84,0,9.5);A.doi(g,403,82,24,84,1,9.5);g.restore();}stage.append(c);
 const en=o.en??document.querySelector('[data-screen=podium] h1').textContent.includes('Tết podium');
 for(const e of li){const id=o.roles?.[e.p]??snap.participants[snap.places.find(q=>q.place===e.p||q.rank===e.p)?.lane??snap.top10[e.p-1]].roleId,z=e.p===1?1024/3:256,cx={1:640,2:272,3:1008}[e.p],fy=e.p===1?352:412;const k=document.createElement('canvas');k.className='stnd';k.width=k.height=128;k.style.cssText=`position:absolute;left:${cx-z/2}px;top:${fy-z*.94}px;width:${z}px;height:${z}px;image-rendering:pixelated;pointer-events:none`;stage.append(k);
  const im=new Image();const f=o.clips??['celebrate','victory'];for(const a of f){im.src=`${o.folder??'art/themes/newyear'}/${id}/${a}.webp`;try{await im.decode();break;}catch{}}const kg=k.getContext('2d'),dr=i=>{kg.clearRect(0,0,128,128);kg.drawImage(im,i*128,0,128,128,0,0,128,128);};dr((o.frames??[0,3,5])[e.p-1]);
  const[x,y,w,h]=PL[e.p],d=document.createElement('div');d.className='stnd sp '+(e.p===1?'w':'s')+([...e.name].length>22?' lg':'');d.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;const el=(t,cl,tx)=>{const q=document.createElement(t);q.className=cl;q.textContent=tx;return q;};
  const role=document.createElement('div');role.textContent=o.rolenames?.[e.p]??e.role;const tm=document.createElement('div');tm.textContent=e.t;
  if(e.p===1){const top=el('div','top','');top.append(el('span','n g','1'),el('span','',en?'Winner':'Người thắng'));d.append(top,el('b','',e.name),role,tm);}else{const box=document.createElement('div');box.append(el('b','',e.name),role,tm);d.append(el('span','n'+(e.p===3?' b':''),String(e.p)),box);}
  stage.append(d);}
 for(const e of stage.querySelectorAll('.podium-title,.greeting-line,.podium-actions,.mst'))e.style.zIndex=3;
 // fit: text inside its plaque
 return{over:[...root.querySelectorAll('.sp')].filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1).map(e=>e.textContent),png:s.toDataURL()};};
})();
