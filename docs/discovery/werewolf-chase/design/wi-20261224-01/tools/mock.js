// Puts the drawn parts into the REAL scene at the accepted draw order (FR-318), so runners, tags and panels stay on top.
// window.__m = { dir:'A'|'B'|'C'|null, view:'race'|'finale'|'pass', night:bool }
(() => {
const A=window.ART,NAVY='#0E1A3A',DUSK='#A02058';
const mk=(w=1280,h=720)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.__w=w;g.__h=h;return g;};
const STY={A:[['cuc',['#F4A93A','#FFADBD']],['cuc',['#FFADBD','#F4A93A']],['cuc',['#F6E3A8','#F27A9A']]],B:[['co',['#EBA94A','#4FCB95']],['lieu',['#E6E9F5','#EBA94A']],['co',['#E6E9F5','#F0605A']],['lieu',['#8FF0C4','#4FCB95']]],C:[['than',['#FFC46A','#F07A3A']],['than',['#FFD98A','#EBA94A']]]};
// NFR-174: 2 starts a second in any 341 px window and a 1.8 s burst give at most 4 open together in one window.
// bursts: [x,y,r]; race at most 3, finale at most 8; centre and radius stay in y 50 to 98 (8 px clear of the roofs)
const BUR={race:{A:[[350,71,18],[640,72,20],[968,70,18]],B:[[566,72,20],[612,70,20],[658,73,20]],C:[[345,80,14],[560,78,16],[740,80,14]]},
 finale:{A:[[60,70,18],[150,72,20],[245,69,18],[340,72,20],[640,72,20],[740,69,18],[835,72,20],[1000,70,18]],B:[[96,72,20],[140,70,20],[184,73,20],[228,70,18],[640,72,20],[686,70,20],[732,73,20],[778,70,18]],C:[[70,80,14],[160,77,16],[262,80,14],[362,78,16],[624,78,16],[722,80,14],[822,77,16],[1000,79,14]]},
 pass:{A:[[180,70,18]],B:[[190,71,20],[232,73,16]],C:[[225,79,14]]}};
function bursts(g,d,v){BUR[v][d].forEach(([x,y,r],i)=>{const[s,c]=STY[d][i%STY[d].length];A.burst(g,x,y,r,s,c,i+1);});}
function props(g,n,d){const y=203,ny=654;
 if(d==='A'){ // 14: three thick beds, flowers first
  A.tree(g,58,y,'dao',96,4);A.pot(g,96,y,'mai',1.15,2);A.pot(g,126,y,'dao',1,7);A.pot(g,152,y,'mai',1.15,9);
  A.pot(g,620,y,'dao',1.15,11);A.chungStack(g,660,y,14,3);A.pot(g,700,y,'dao',1.15,13);A.tree(g,780,y,'mai',98,5);
  A.tree(g,950,y,'dao',96,6);A.pot(g,990,y,'mai',1.15,3);A.pot(g,1022,y,'dao',1.15,8);
  A.pot(n,150,ny,'mai',.8,4);A.tetStack(n,690,ny,42,8,3);A.pot(n,960,ny,'dao',.8,6);}
 if(d==='B'){ // 6, the minimum: single upright things with air between
  A.tree(g,92,y,'dao',92,4);A.doi(g,758,y-88,40,86,0,13);A.doi(g,813,y-88,40,86,1,13);A.phao(g,805,y-88,18);A.tree(g,996,y,'mai',94,5);
  A.chungStack(n,330,ny,10,3);A.tetStack(n,800,ny,42,8,3);}
 if(d==='C'){ // 10: three laden stalls, cakes first
  const stall=(x,w)=>A.table(g,x,y,w,14);
  stall(38,128);A.chungStack(g,78,y-14,15,3);A.tetStack(g,134,y-14,46,10,3);
  stall(608,204);A.tetStack(g,646,y-14,50,11,3);A.qua(g,709,y-14,1.25);A.chungStack(g,772,y-14,16,4);
  stall(868,138);A.chungStack(g,908,y-14,15,3);A.pot(g,952,y-14,'mai',.95,4);A.pot(g,986,y-14,'dao',.95,7);
  A.chungStack(n,150,ny,10,3);A.tetStack(n,470,ny,46,8,3);}
}
function pieces(g,d,X){const r=A.rng({A:11,B:22,C:33}[d]);const mix={A:['mai','dao','mai','dao','dao','mai','lixi','mai','dao','chung','dao','tet'],B:['mai','lixi','dao','lixi','mai','chung','dao','tet'],C:['chung','lixi','tet','mai','chung','dao','tet','lixi']}[d];const N={A:120,B:70,C:96}[d];
 for(let i=0;i<N;i++){const t=.35+r()*.75,a=(d==='B'?55+r()*70:18+r()*144)*Math.PI/180,v=(d==='B'?170:150)+r()*170;const x=X+Math.cos(a)*v*t*1.5,y=208-Math.sin(a)*v*t+110*t*t;if(y<112||y>420)continue;A.piece(g,x,y,mix[i%mix.length],r()<.6);}}
const PASS={A:g=>{A.kite(g,700,72,0);A.kite(g,800,66,1);A.kite(g,900,74,2);A.kite(g,995,66,3);},B:g=>A.dragon(g,640,76),C:g=>A.flock(g,660,74,12,5)};
let last='';const imgs={};
window.__mock=({scene,sprites,tiles,finishX,skyG})=>{const m=window.__m,on=m&&m.dir;
 const put=(name,g,depth)=>{const k='mock-'+name;if(scene.textures.exists(k)){imgs[name].destroy();scene.textures.remove(k);}scene.textures.addCanvas(k,g.canvas);imgs[name]=scene.add.image(0,0,k).setOrigin(0,0).setDepth(depth);};
 if(!on){for(const k in imgs)imgs[k].setVisible(false);return;}
 skyG?.dusk.clear();skyG?.bursts.clear();
 const tint=(o,col,a)=>{if(!o.visible||a<=0)return;let k=o.texture.key;if(k.includes('~'))k=k.split('~')[0];const nk=`${k}~${col}${a}`;if(!scene.textures.exists(nk)){const t=scene.textures.get(k),s=t.getSourceImage(),c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d');if(s instanceof ImageBitmap){g.translate(0,c.height);g.scale(1,-1);}g.drawImage(s,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);const f=t.get(0);if(t.frameTotal>2)scene.textures.addSpriteSheet(nk,c,{frameWidth:f.width,frameHeight:f.height});else scene.textures.addCanvas(nk,c);}
  const fr=o.frame.name;o.setTexture(nk,fr==='__BASE'?undefined:fr);};
 for(const[slot,t]of tiles){if(!t.visible)continue;const far=slot.includes('far');if(m.night)tint(t,NAVY,far?.65:.30);else if(far)tint(t,DUSK,.40);}
 for(const[p,list]of sprites)for(const o of list){if(!o.visible)continue;if(p==='sun'){if(m.night)o.setVisible(false);}else if(p==='clouds')tint(o,m.night?NAVY:DUSK,m.night?.65:.40);else if(p!=='lanterns'&&m.night)tint(o,NAVY,.30);}
 const key=JSON.stringify(m)+finishX.toFixed(0);if(key!==last){last=key;
  const sky=mk(),pass=mk(),pr=mk(),nr=mk(),pc=mk(),gl=mk();bursts(sky,m.dir,m.view);if(m.view==='pass')PASS[m.dir](pass);
  props(pr,nr,m.dir);if(m.night)for(const g of[pr,nr]){g.globalCompositeOperation='source-atop';g.globalAlpha=.30;g.fillStyle=NAVY;g.fillRect(0,0,1280,720);g.globalAlpha=1;g.globalCompositeOperation='source-over';}
  if(m.view==='finale')pieces(pc,m.dir,finishX);
  const ga=m.dir==='C'?(m.night?1.7:.9):m.night?.6:0;if(ga)for(const o of sprites.get('lanterns')??[])if(o.visible)for(const[k,a]of[[26,.10],[18,.13],[12,.18]]){gl.globalAlpha=a*ga;A.disc(gl,o.x,o.y+10,k,'#FFB04A');}
  put('sky',sky,-8.3);put('pass',pass,-7.5);put('props',pr,-6.55);put('glow',gl,-6.95);put('near',nr,12.1);put('pieces',pc,9);}
 for(const k in imgs)imgs[k].setVisible(true);};
})();
