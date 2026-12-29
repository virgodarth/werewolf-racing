// WI-20261224-01 direction board: every NEW part, drawn in code on the game's 1280 x 720 grid (1 unit = 1 stage px).
// Mockup code, not application code. Nothing here is traced; the live scene underneath is the real game.
(() => {
const O='#3B1F1A', C={mai:['#FFF0B8','#F9B944','#E8902A','#A83228','#A8611C'],dao:['#FFE0E8','#FFADBD','#F27A9A','#C22F5A','#B8406A'],leaf:'#3E8A46',leafD:'#27592F',leafL:'#6DB45A',str:'#F0E4B8',red:'#C8323A',redD:'#8E1F2A',redL:'#E8564F',gold:'#F4A93A',goldL:'#FFE2A0',wood:'#7A4A2E',woodD:'#4E2C1E',woodL:'#A56A3E',cream:'#FFF2D5'};
const rng=s=>()=>((s=Math.imul(s^(s>>>15),1|s),s=(s+Math.imul(s^(s>>>7),61|s))^s,(s^(s>>>14))>>>0)/4294967296);
const R=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
const disc=(c,x,y,r,f)=>{c.fillStyle=f;x=Math.round(x);y=Math.round(y);for(let j=-Math.floor(r);j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j)+.3);c.fillRect(x-w,y+j,2*w+1,1);}};
const line=(c,x0,y0,x1,y1,w,f)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)R(c,x0+(x1-x0)*i/n-w/2,y0+(y1-y0)*i/n-w/2,w,w,f);};
// draw fn on a layer, add a 1 px dark outline round it, then place it
function outlined(c,fn,x0,y0,w,h,col=O){const S=c.__s||1,k=document.createElement('canvas');k.width=w+2;k.height=h+2;const g=k.getContext('2d');g.translate(1-x0,1-y0);fn(g);
  const t=document.createElement('canvas');t.width=w+2;t.height=h+2;const q=t.getContext('2d');for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])q.drawImage(k,a,b);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,w+2,h+2);q.globalCompositeOperation='source-over';q.drawImage(k,0,0);c.imageSmoothingEnabled=false;c.drawImage(t,x0-1,y0-1);}
function flower(c,x,y,r,kind){const p=C[kind];if(r<2){R(c,x-1,y,3,1,p[1]);R(c,x,y-1,1,3,p[1]);R(c,x,y,1,1,p[3]);R(c,x-1,y-1,1,1,p[0]);return;}
  for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*.4;disc(c,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.5,i===2||i===1?p[2]:p[1]);}
  for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*.4;disc(c,x+Math.cos(a)*r*.62-.3,y+Math.sin(a)*r*.62-.3,r*.28,i===2?p[1]:p[0]);}
  disc(c,x,y,Math.max(1,r*.24),p[3]);R(c,x,y,1,1,C.goldL);}
function canopy(c,blobs,kind,seed,dens=1){const r=rng(seed),p=C[kind],all=[];
  for(const[x,y,q]of blobs){all.push([x,y,q*.8]);for(let i=0;i<9;i++){const a=i*.698+r()*.4,d=q*(.55+r()*.35);all.push([x+Math.cos(a)*d,y+Math.sin(a)*d,q*(.22+r()*.16)]);}}
  for(const[x,y,q]of all)disc(c,x,y,q,p[4]);for(const[x,y,q]of all)disc(c,x,y-1,q-1,p[2]);
  for(const[x,y,q]of blobs){const n=q*q*.34*dens;for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r())*q*1.08,u=x+Math.cos(a)*d,v=y+Math.sin(a)*d,hi=(u-x)*.5+(v-y)<-q*.15,k=r();
    if(k<.07)R(c,u,v,2,1,kind==='mai'?C.leaf:C.leafL);else if(k<.15)R(c,u,v,2,2,p[4]);else if(k<.5)R(c,u,v,2,2,hi?p[0]:p[1]);else if(k<.78)R(c,u,v,3,2,p[1]);else flower(c,u,v,k<.86&&q>9?2.6:1,kind);}}}
function tree(c,x,y,kind,h=88,seed=3){outlined(c,g=>{const t='#5A3524',l='#7E5034';line(g,x,y,x-1,y-h*.42,6,t);line(g,x-2,y,x-3,y-h*.4,2,l);line(g,x-1,y-h*.35,x-17,y-h*.62,4,t);line(g,x,y-h*.4,x+18,y-h*.66,4,t);line(g,x,y-h*.4,x+1,y-h*.75,3,t);
  canopy(g,[[x-20,y-h*.62,13],[x+20,y-h*.64,13],[x,y-h*.8,16],[x-9,y-h*.6,11],[x+9,y-h*.58,10]],kind,seed);},x-42,y-h-6,84,h+8);}
function pot(c,x,y,kind,s=1,seed=5){const w=9*s,h=9*s;outlined(c,g=>{R(g,x-w,y-h,2*w,h,C.red);R(g,x-w-1,y-h-2,2*w+2,3,C.redL);R(g,x+w-3,y-h+1,3,h-1,C.redD);R(g,x-w,y-h/2-1,2*w,2,C.gold);
  line(g,x,y-h,x,y-h-9*s,2,C.woodD);line(g,x,y-h-4,x-6*s,y-h-12*s,1,C.woodD);line(g,x,y-h-4,x+6*s,y-h-12*s,1,C.woodD);
  canopy(g,[[x-6*s,y-h-12*s,7*s],[x+6*s,y-h-12*s,7*s],[x,y-h-19*s,8*s]],kind,seed,1.3);},x-20*s-2,y-40*s,40*s+4,40*s+1);}
function chung(c,x,y,s,label){outlined(c,g=>{R(g,x,y,s,s,C.leaf);R(g,x,y,s,1,C.leafL);R(g,x,y,1,s,C.leafL);R(g,x,y+s-2,s,2,C.leafD);R(g,x+s-2,y,2,s,C.leafD);const a=Math.round(s*.3),b=Math.round(s*.64),t=s>=22?2:1;for(const k of[a,b]){R(g,x+k,y,t,s,C.str);R(g,x,y+k,s,t,C.str);}
  if(label){const q=Math.round(s*.4),o=Math.round((s-q)/2);R(g,x+o,y+o,q,q,C.red);R(g,x+o+1,y+o+1,q-2,1,C.redL);R(g,x+o+Math.floor(q/2)-1,y+o+Math.floor(q/2)-1,2,2,C.goldL);}},x,y,s,s,'#17301A');}
function tet(c,x,y,L,d){outlined(c,g=>{R(g,x+1,y,L-2,d,C.leaf);R(g,x,y+1,L,d-2,C.leaf);R(g,x+1,y,L-2,Math.max(1,d*.25),C.leafL);R(g,x+1,y+d-2,L-2,2,C.leafD);for(let k=4;k<L-2;k+=Math.max(4,d*.5))R(g,x+k,y,1+(d>14),d,C.str);R(g,x,y+d/2-.5,L,1,C.str);},x,y,L,d,'#17301A');}
function slice(c,x,y,r){outlined(c,g=>{disc(g,x,y,r,C.leaf);disc(g,x,y,r-1.4,C.cream);disc(g,x,y,r*.42,'#E9B84E');R(g,x-1,y,Math.max(1,r*.4),1,'#D98A8A');},x-r-1,y-r-1,2*r+3,2*r+3,'#17301A');}
function chungStack(c,x,y,s,rows=3){for(let r=0;r<rows;r++)for(let i=0;i<rows-r;i++)chung(c,x-(rows-r)*(s+1)/2+i*(s+1),y-(r+1)*(s+1)+1,s,(r+i)%2===0);}
function tetStack(c,x,y,L,d,rows=3){for(let r=0;r<rows;r++)for(let i=0;i<1;i++)tet(c,x-L/2+(r%2?3:0),y-(r+1)*(d+1)+1,L,d);const q=d*.62;slice(c,x-L/2-q+1,y-q,q);slice(c,x-L/2+q*1.1,y-q*.9,q);}
function table(c,x,y,w,h=14){outlined(c,g=>{R(g,x,y-h,w,h,C.red);R(g,x,y-h,w,2,C.redL);R(g,x,y-4,w,2,C.gold);for(let k=2;k<w-3;k+=6){R(g,x+k,y-h+3,3,h-8,C.redD);}for(let k=0;k<w;k+=6)R(g,x+k,y-2,3,2,C.gold);},x,y-h,w,h);}
function qua(c,x,y,s=1){outlined(c,g=>{const f=(a,b,r,k,l)=>{disc(g,x+a*s,y+b*s,r*s,k);disc(g,x+a*s-r*s*.3,y+b*s-r*s*.3,r*s*.4,l);};R(g,x-6*s,y-4*s,12*s,4*s,C.wood);R(g,x-16*s,y-8*s,32*s,4*s,C.woodL);R(g,x-16*s,y-5*s,32*s,1,C.woodD);
  for(let i=0;i<5;i++){line(g,x-(13-i*2)*s,y-9*s,x-(17-i*4)*s,y-19*s,3*s,i%2?'#7FB24A':'#9CC95A');}f(-3,-14,6,'#D9C84A','#F2E88A');f(9,-13,5,'#D9487A','#F08AAE');f(3,-23,5,'#EE8A2A','#FFC06A');f(-6,-22,4,'#D8622A','#F59A5A');f(13,-19,2.5,'#EE8A2A','#FFC06A');R(g,x+3*s,y-29*s,3*s,2*s,C.leafL);},x-20*s,y-31*s,40*s,31*s);}
function phao(c,x,y,n){outlined(c,g=>{R(g,x,y,1,n*4+6,C.gold);for(let i=0;i<n;i++){const o=i%2;R(g,x-5+o,y+4+i*4,5,3,o?C.red:C.redL);R(g,x+1-o+o,y+4+i*4,5,3,o?C.redL:C.red);R(g,x-5+o,y+4+i*4,1,3,C.gold);R(g,x+5,y+4+i*4,1,3,C.gold);}R(g,x-2,y+n*4+5,5,3,C.gold);},x-6,y,13,n*4+9);}
function lantern(c,x,y,r,cord=6,glow=0){if(glow){for(const[k,a]of[[3.2,.10],[2.4,.12],[1.7,.16]]){c.save();c.globalAlpha=a*glow;disc(c,x,y+cord+r,r*k,'#FFB04A');c.restore();}}
  R(c,x,y,1,cord,C.woodD);outlined(c,g=>{const cy=y+cord+r;disc(g,x,cy,r,glow?'#F0503C':C.red);c.globalAlpha=1;for(const k of[-.55,0,.55])R(g,x+k*r,cy-r*.8,1,r*1.6,glow?'#FF9A5A':C.redL);R(g,x-r*.5,cy-r-1,r,2,C.gold);R(g,x-r*.5,cy+r-1,r,2,C.gold);R(g,x,cy+r+1,1,r*.8,C.gold);},x-r-1,y+cord-2,2*r+3,3*r+3);}
const DOI=['An khang thịnh vượng','Vạn sự như ý'];
function doi(c,x,y,w,h,which,f,stack){outlined(c,g=>{R(g,x,y,w,h,C.red);R(g,x,y,1,h,C.redL);R(g,x+w-1,y,1,h,C.redD);R(g,x,y,w,2,C.gold);R(g,x,y+h-2,w,2,C.gold);},x,y,w,h);
  if(stack){const ls=[...DOI[which].normalize('NFC')],n=20,u=(h-8)/n;let o=(n-ls.length)/2;c.fillStyle='#FFE2A0';c.font=`700 ${f}px "Barlow Condensed"`;c.textAlign='center';c.textBaseline='alphabetic';ls.forEach((t,i)=>t!==' '&&c.fillText(t,x+w/2,y+4+u*(i+o)+u/2+f*.36));return;}const s=DOI[which].split(' ');c.fillStyle='#FFE2A0';c.font=`700 ${f}px "Barlow Condensed"`;c.textAlign='center';c.textBaseline='alphabetic';const st=(h-6)/4;s.forEach((t,i)=>c.fillText(t,x+w/2,y+3+st*i+st/2+f*.32));}
// ---- fireworks: every pixel stays inside radius r (12 to 20) ----
function burst(c,x,y,r,style,cols,seed=1){const q=rng(seed*97+5);const dot=(a,d,s,f,dy=0)=>{let px=Math.cos(a)*d,py=Math.sin(a)*d+dy;const m=Math.hypot(px,py),L=r-s;if(m>L){px*=L/m;py*=L/m;}R(c,x+px-s/2,y+py-s/2,s,s,f);};
  const[a,b,w]=cols;if(style==='cuc'&&r>=24){const n=Math.round(r*.8),z=r>=30?3:2;for(let i=0;i<n;i++){const t=i/n*6.283;for(let k=.24;k<.86;k+=2.2/r)dot(t,r*k,k<.5?1:2,k<.42?'#FFF6DC':a);dot(t,r*.94,z,a);dot(t+3.14/n,r*.68,z,b);}for(let i=0;i<n/2;i++)dot(i/(n/2)*6.283+.2,r*.34,2,b);R(c,x-2,y-2,4,4,'#FFFFFF');}
  else if(style==='cuc'){for(let i=0;i<18;i++){const t=i/18*6.283;for(let k=.3;k<.85;k+=.06)dot(t,r*k,1,k<.5?'#FFF6DC':a);dot(t,r*.92,2,a);dot(t+.17,r*.6,2,b);}for(let i=0;i<9;i++)dot(i/9*6.283+.2,r*.3,2,b);R(c,x-1,y-1,3,3,'#FFFFFF');}
  else if(style==='lieu'){for(let i=0;i<12;i++){const t=i/12*6.283;for(let k=.12;k<=1;k+=.055){dot(t,r*k*.8,k>.8?2:1,k<.35?'#FFF6DC':k<.75?a:b,-r*.3+k*k*r*.55);}}R(c,x-1,y-r*.3-1,3,3,'#FFFFFF');}
  else if(style==='co'){for(let i=0;i<8;i++){const t=i/8*6.283+.2;for(let k=.15;k<=1;k+=.07)dot(t,r*k,k>.75?3:k>.4?2:1,k<.35?'#FFFFFF':k<.75?a:b,k*k*r*.12);}for(let i=0;i<10;i++)dot(q()*6.283,r*(.4+q()*.5),1,w||'#FFFFFF');}
  else if(style==='than'){for(let i=0;i<16;i++){const t=i/16*6.283+.1;for(let k=.2;k<=1;k+=.1){dot(t+(q()-.5)*.12,r*k,k>.7?2:1,k<.4?'#FFF6DC':k<.75?a:b,k*k*r*.2);}}for(let i=0;i<16;i++)dot(q()*6.283,r*q(),1,a);R(c,x-1,y-1,2,2,'#FFFFFF');}}
function piece(c,x,y,k,t){if(k==='mai'||k==='dao'){if(t)outlined(c,g=>flower(g,x,y,4,k),Math.round(x)-7,Math.round(y)-7,15,15,C[k][3]);else flower(c,x,y,2.6,k);}else if(k==='lixi'){outlined(c,g=>{R(g,x-3,y-5,7,10,C.red);R(g,x-3,y-5,7,1,C.redL);R(g,x-3,y-2,7,1,C.gold);R(g,x-1,y,3,3,C.gold);},x-3,y-5,7,10);}else if(k==='chung')chung(c,x-6,y-6,12,false);else tet(c,x-9,y-4,18,8);}
// ---- a blossoming bough for the screens: main stroke through points, twigs, flowers ----
function bough(c,pts,kind,seed,o={}){const r=rng(seed),w=o.w??4,tw=[];outlined(c,g=>{for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],th=Math.max(2,w*(1-i/pts.length));line(g,a[0],a[1],b[0],b[1],th,'#5A3524');line(g,a[0],a[1]-th*.3,b[0],b[1]-th*.3,1,'#8A5A3C');
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/(o.gap??13)));for(let k=0;k<n;k++){const t=(k+r())/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,ang=(r()<(o.down??.55)?1:-1)*(.5+r()*.9),base=Math.atan2(b[1]-a[1],b[0]-a[0]),l=(o.twig??13)*(.5+r()*.8);const ex=x+Math.cos(base+ang)*l,ey=y+Math.sin(base+ang)*l;line(g,x,y,ex,ey,1,'#5A3524');tw.push([x,y],[(x+ex)/2,(y+ey)/2],[ex,ey]);}}
   for(const[x,y]of tw){const u=r();if(u<.18)R(g,x,y,3,2,C.leafL);else flower(g,x,y,u<.45?1:u<.8?(o.f??4):(o.f??4)+1.5,kind);}},0,0,c.__w,c.__h);}
function petals(c,n,seed,x0,y0,w,h,ok){const r=rng(seed);for(let i=0;i<n;i++){const x=x0+r()*w,y=y0+r()*h;if(ok&&!ok(x,y))continue;const p=C[i%2?'mai':'dao'];R(c,x,y,2,2,p[1]);R(c,x,y,1,1,p[0]);}}
// ---- sky passes ----
function dragon(c,x,y){const N=230,pt=t=>[x+t*N,y+Math.sin(t*15.5)*(9*(1-t*.35))+2];outlined(c,g=>{ // tail left, head right
   for(let i=0;i<=N;i++){const t=i/N,[a,b]=pt(t),q=1.5+6*Math.min(1,t*2.4)*(1-.15*t);if(i%5===0)line(g,a,b-q,a-3,b-q-4,2,C.gold);}
   for(let i=0;i<=N;i++){const t=i/N,[a,b]=pt(t),q=1.5+6*Math.min(1,t*2.4)*(1-.15*t);disc(g,a,b,q,'#C8323A');}
   for(let i=0;i<=N;i++){const t=i/N,[a,b]=pt(t),q=1.5+6*Math.min(1,t*2.4)*(1-.15*t);R(g,a,b+q*.35,1,q*.55,'#F6C98A');if(i%6<2)R(g,a,b-q*.6,1,q*.9,'#E8564F');if(i%6===3)R(g,a,b-q*.1,1,2,C.gold);}
   for(const t of[.3,.52,.74]){const[a,b]=pt(t);line(g,a,b+4,a-5,b+13,3,'#C8323A');line(g,a-5,b+13,a+1,b+15,2,'#C8323A');for(const k of[0,3,6])R(g,a-2+k,b+15,2,3,C.goldL);}
   const[tx,ty]=pt(0);for(const[a,b]of[[-14,-7],[-16,0],[-13,7]])line(g,tx,ty,tx+a,ty+b,2,C.gold);
   const[hx,hy]=[x+N+6,pt(1)[1]-3];for(const[a,b]of[[-20,-13],[-24,-5],[-22,4],[-16,11]])line(g,hx-4,hy,hx+a,hy+b,4,C.gold);
   disc(g,hx,hy,9,'#C8323A');R(g,hx+4,hy-4,15,7,'#C8323A');R(g,hx+15,hy-6,5,4,'#E8564F');R(g,hx+5,hy+4,11,3,'#8E1F2A');R(g,hx+6,hy+7,11,3,'#C8323A');for(const k of[7,11,15])R(g,hx+k,hy+3,2,2,'#FFFFFF');
   line(g,hx-2,hy-8,hx-12,hy-17,2,C.goldL);line(g,hx+3,hy-8,hx-4,hy-18,2,C.goldL);R(g,hx+3,hy-6,5,4,'#FFFFFF');R(g,hx+6,hy-5,2,3,'#1A1020');R(g,hx+2,hy-8,7,2,C.gold);
   line(g,hx+18,hy-1,hx+27,hy-7,1,C.goldL);line(g,hx+18,hy+1,hx+27,hy+7,1,C.goldL);line(g,hx+8,hy+10,hx+4,hy+16,2,C.gold);},x-20,y-24,N+60,50);}
function flock(c,x,y,n,seed){const r=rng(seed);for(let i=0;i<n;i++){const a=x+i*26+r()*12,b=y+((i*17)%34)-2+r()*5,s=r()<.4?1:1.3;c.save();c.globalAlpha=.22;disc(c,a,b+5,13*s,'#FFC46A');c.globalAlpha=1;outlined(c,g=>{const w=6*s;R(g,a-w,b-7*s,2*w,12*s,'#F29A3A');R(g,a-w+1,b-9*s,2*w-2,2,'#F6B45A');R(g,a-w+2,b-5*s,2*w-5,9*s,'#FFD79A');R(g,a-w+1,b+5*s,2*w-2,2,'#E8902A');R(g,a-1,b+3*s,3,4,'#FFF6DC');},a-9,b-14,19,24,'#8A3A1E');c.restore();}}
function kite(c,x,y,k){const cols=[[C.red,C.gold],['#2E9E7A','#FFE2A0'],['#E86A8A','#FFF2D5'],['#3E74C8','#FFE2A0']][k%4];
  // diều sáo: the northern Vietnamese crescent kite with its flutes on top
  outlined(c,g=>{for(let i=-30;i<=30;i++){const h=(1-(i/31)**2)*9;R(g,x+i,y-h*.55+ (i/30)**2*-5,1,h+1,Math.abs(i)<9?cols[1]:cols[0]);}R(g,x-1,y-8,2,15,C.woodD);R(g,x-7,y-11,14,3,C.goldL);R(g,x-4,y-14,8,2,C.goldL);R(g,x-7,y-11,2,3,C.redD);R(g,x+5,y-11,2,3,C.redD);},x-32,y-16,64,30);
  for(const s of[-1,1])for(let i=0;i<16;i++)R(c,x+s*(9+Math.sin(i*.6)*2)-i*.7,y+7+i,2,1,cols[i%4<2?0:1]);line(c,x,y+7,x-46,y+60,1,'rgba(255,242,213,.75)');}
function drum(c,x,y){outlined(c,g=>{R(g,x-44,y-14,88,14,C.wood);R(g,x-44,y-14,88,2,C.woodL);for(let i=-38;i<44;i+=11)R(g,x+i,y-11,1,11,C.woodD);R(g,x-44,y-9,88,5,C.red);R(g,x-44,y-5,88,1,C.gold);
  line(g,x-24,y-14,x-16,y-34,3,C.woodL);line(g,x+24,y-14,x+16,y-34,3,C.woodL);
  for(let j=0;j<40;j++){const w=19+Math.round(6*Math.sin(j/39*Math.PI));R(g,x-w,y-56+j,2*w,1,'#B02E30');R(g,x-w,y-56+j,5,1,C.redL);R(g,x+w-7,y-56+j,7,1,C.redD);}
  R(g,x-19,y-60,38,5,'#EBD3A0');R(g,x-19,y-60,38,1,'#FFF2D5');for(let i=-17;i<19;i+=5){R(g,x+i,y-54,2,2,C.gold);R(g,x+i,y-20,2,2,C.gold);}R(g,x-19,y-17,38,2,'#EBD3A0');R(g,x-3,y-40,6,8,C.gold);
  line(g,x-30,y-14,x-38,y-44,2,C.woodL);disc(g,x-38,y-45,2.4,C.red);},x-46,y-64,92,64);}
window.ART={drum,canopy,C,O,R,disc,line,flower,tree,pot,chung,tet,slice,chungStack,tetStack,table,qua,phao,lantern,doi,burst,piece,bough,petals,dragon,flock,kite,rng,outlined};
})();
