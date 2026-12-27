// Preview only. Positions in 64-unit space sampled from each role's eight run frames.
// Head center X, crown Y, eye X/Y, chin Y, then near-hand positions.
const poses = {
  I131:[30,6,34,14,19,[[20,32],[25,34],[34,33],[41,30],[43,29],[41,30],[34,33],[25,34]]],
  V001:[34,8,38,17,23,[[26,35],[29,35],[37,35],[43,33],[45,32],[43,33],[37,35],[29,35]]],
  W081:[35,8,39,14,21,[[29,36],[31,36],[36,36],[41,34],[43,33],[41,34],[36,36],[31,36]]],
  N171:[30,8,34,17,23,[[22,33],[24,35],[30,36],[35,34],[38,32],[35,34],[30,36],[24,35]]]
};
const wrap=(transform,art)=>`<g transform="${transform}">${art}</g>`;
const turn=(angle,x,y,art)=>wrap(`rotate(${angle} ${x} ${y})`,art);
const wave=[0,1,2,1,0,1,2,1];
const stride=[1,.7,0,-.7,-1,-.7,0,.7];

// Connect two pivot points with a jointed limb. Positive bend brings the knee forward.
function joint([x,y],[u,v],length,bend) {
  const dx=u-x,dy=v-y,dist=Math.hypot(dx,dy)||1;
  const offset=bend*Math.sqrt(Math.max(0,length*length-dist*dist/4))/dist;
  return [Math.round((x+u)/2+dy*offset),Math.round((y+v)/2-dx*offset)];
}
function segment([x,y],[u,v],width,color) {
  const line=(w,c)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  return line(width+2,ink)+line(width,color);
}
function leg(i,x,y,id,d,c,e,near) {
  // Ground contact moves backwards for half a cycle, recovery clears the ground.
  const foot=[x+[5,2,-1,-4,-6,-3,1,5][i],[58,58,58,58,55,51,52,55][i]];
  const hip=[x,y], knee=joint(hip,foot,12,1);
  const wide=id==='wide-leg', armor=id.startsWith('lion');
  const fill=wide||id==='ao-the'?(near?light:'#c29f87'):(near?c:d);
  const boot=box(-2,-2,5,5,ink)+box(1,0,6,3,ink)+box(-1,-1,3,2,d)+box(2,1,4,1,e);
  return segment(hip,knee,wide?7:4,fill)+segment(knee,foot,wide?7:4,armor?d:fill)+
    move(...foot,turn([0,0,0,0,27,35,8,-12][i],0,0,boot))+
    (armor?move(...knee,box(-2,-1,5,3,e)+box(-1,0,3,1,c)):'');
}
function arm(shoulder,hand,id,d,c,e,near) {
  const elbow=joint(shoulder,hand,8,-1);
  const wide=['nhat-binh','ao-tac'].includes(id);
  const cuff=[0,1].map(j=>Math.round(hand[j]*.7+elbow[j]*.3));
  return segment(shoulder,elbow,wide?7:4,near?c:d)+
    segment(elbow,cuff,wide?7:4,near?c:d)+segment(cuff,hand,3,'#dfac83')+
    move(...cuff,box(-2,-1,4,2,e))+
    (near&&id.startsWith('lion')?move(...shoulder,box(-4,-2,8,5,d)+box(-3,-2,6,2,e)):'');
}
function runningPet(id,i) {
  const art=artwork(id), phase=(i+1)%8;
  const flying=['lantern','dragon','long','carp'].includes(id);
  const low=['snake','toad'].includes(id);
  const jump=flying?7+2*stride[i]:low?wave[i]:[0,1,3,1,0,1,3,1][phase];
  const feet=flying||low?'':[-2,2].map((x,j)=>{
    const dx=Math.round(stride[phase]*(j?2:-2));
    return segment([x,-3],[x+dx,-1],1,ink);
  }).join('');
  return move(-3+stride[i],60-jump,turn(flying?stride[i]*9:stride[phase]*5,0,-4,art)+feet);
}
function runFrame(role,set,i) {
  const [x,top,eyeX,eyeY,chin,hands]=poses[role];
  const bob=wave[i], tilt=stride[i], hand=hands[i];
  const layer=(s,u,v,a=0)=>set[s]?move(u,v,turn(a,0,0,artwork(set[s]))):'';
  const strip=h=>`<svg width="64" height="${h}" viewBox="${128*i} 0 128 ${2*h}" overflow="hidden"><image href="../../../../../public/art/sprites/${role}/run.png" width="1024" height="128"/></svg>`;
  const neck=chin-bob, hipY=37-bob, hipX=x-2;
  const head=layer('head',x,top-bob)+layer('face',eyeX,eyeY-bob);
  const back=layer('back',x-5,neck+5,tilt*7+8);
  const belt=layer('waist',hipX,hipY-2,12+tilt*9);
  const collar=layer('neck',x,neck,4);
  // Angle the blossom tips away from the face as the hand passes the chest.
  const branch=set.hand==='mai'||set.hand==='hd-daobranch';
  const angle=branch?(hand[0]<x-4?-48:54):tilt*14;
  const gear=layer('wrist',hand[0]-1,hand[1]-2,tilt*15)+layer('hand',...hand,angle);
  const pet=set.pet?runningPet(set.pet,i):'';
  if(!set.outfit) return back+strip(64)+belt+collar+head+gear+pet;
  const id=set.outfit, style=selected(id);
  const [,dark,cloth,edge]=cuts[id];
  const [d,c,e]=style==='jade'?[blue,jade,mint]:style==='blossom'?['#702146','#d14276','#ffbcac']:[dark,cloth,edge];
  const shoulder=[x-1,neck+3];
  const far=arm(shoulder,hands[(i+4)%8],id,d,c,e,false);
  const legs=leg((i+4)%8,hipX-1,hipY,id,d,c,e,false)+leg(i,hipX+1,hipY,id,d,c,e,true);
  const clothArt=costume(id,style,true);
  // Split at the belt so the trailing fabric swings independently of the chest.
  const slice=(y,h)=>`<svg x="-22" y="${y}" width="44" height="${h}" viewBox="-22 ${y} 44 ${h}" overflow="hidden">${clothArt}</svg>`;
  const body=move(x,neck-1,turn(7,0,0,slice(0,15)+turn(8+tilt*7,0,14,slice(14,23))));
  const prop=role==='V001'?move(...hand,box(-1,0,2,3,gold)+box(-3,2,6,6,ink)+box(-2,3,4,4,'#95e8ff')+box(-2,7,4,1,gold)):'';
  return back+far+legs+body+belt+strip(neck)+head+collar+
    arm(shoulder,hand,id,d,c,e,true)+gear+prop+pet;
}
