// Local coordinates in 64-unit rig space. (0,0) is the attachment point.
// Draw order is defined by slots. Each component can be exported independently.
const slots = {
  back: 'torso', outfit: 'torso', waist: 'hips', neck: 'torso', head: 'head',
  face: 'head', wrist: 'fore_f', hand: 'fore_f', pet: 'root'
};
const ink = '#29172c', red = '#d63839', wine = '#87203a', gold = '#ffbf42',
  light = '#fff0bd', jade = '#168576', green = '#235849', pink = '#ff7795';
const path = (fill,d) => `<path fill="${fill}" d="${d}"/>`;
const box = (x,y,w,h,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const move = (x,y,art) => `<g transform="translate(${x} ${y})">${art}</g>`;
const flower = c => path(c,'M-1 -3h2v2h2v2h-2v2h-2v-2h-2v-2h2z') + box(-1,-1,2,2,light);
const branch = c => path(ink,'M0 2h-1v-6h2v-4h-3v-2h4v-3h2v5h3v2h-4v3h-2v5z') +
  move(3,-13,flower(c)) + move(-2,-9,flower(c)) + move(7,-7,flower(c));
const collar = (base,trim) => path(ink,'M-6 -1h10v2h2v5h-4v-2h-5v-1h-3z') +
  path(base,'M-5 0h8v2h2v3h-2v-2h-5v-1h-3z') + box(-4,0,6,1,trim) + box(2,1,1,2,trim);
const sash = (base,trim) => path(ink,'M-6 -2h10v4h-7v5h-2v4h-5v-4h2v-4h2z') +
  path(base,'M-5 -1h8v2h-7v5h-2v4h-3v-2h2v-4h2z') + box(-4,-1,3,2,trim) + box(-8,8,2,1,trim);
const lion = path(ink,'M-7 0v-6h2v-3h3v2h4v-2h3v3h2v6z') +
  box(-6,-5,12,5,red) + box(-4,-7,8,3,gold) + box(-5,-5,4,4,light) +
  box(1,-5,4,4,light) + box(-3,-4,2,2,ink) + box(3,-4,2,2,ink) + box(-1,-2,2,2,jade);
const parts = {};
function part(id,slot,label,art,scope='study',excludes=[]) {
  parts[id] = {id,slot,label,art,scope,excludes};
}
part('fan','back','Pleated fan',path(ink,'M0 2h-5v-3h-5v-4h-4v-9h4v-3h6v4h3z') +
  path(red,'M-1 0h-3v-2h-5v-4h-4v-7h4v-3h4v4h3z') +
  path(gold,'M-2 -2h-2v-4h-3v-4h-2v-3h2v3h2v4h3zM-12 -11h2v3h-2z'));
part('silk','back','Flying silk',path(wine,'M0 0h-6v3h-6v-2h-6v4h5v2h8v-3h5z')+
  path(red,'M0 0h-6v3h-6v-2h-6v2h5v2h8v-3h5z'));
part('court','waist','Wave brocade',sash(wine,gold)+box(-2,-1,5,1,gold));
part('split','waist','Short split tails',sash(jade,light));
part('folk','waist','Four-panel ties',sash(red,gold)+box(-3,2,2,7,jade));
part('knot','waist','Endless knot',sash(wine,gold)+box(-6,-2,5,5,gold)+box(-5,-1,3,3,red)+box(-4,0,1,1,gold));
part('square','neck','Nhật Bình edging',collar(wine,gold)+box(0,2,1,4,gold)+box(0,6,5,1,gold));
part('fur','neck','Faux-fur trim',collar(light,pink)+box(-4,2,2,2,light));
part('jade','neck','Jade pendant',collar(green,gold)+box(3,4,2,3,jade));
part('guard','neck','Lân pauldrons',collar(red,gold)+box(-6,2,6,3,wine)+box(-5,2,5,1,gold));
part('scarlet','neck','Red áo dài collar',collar(red,gold),'kit');
part('man','head','Jade mấn',path(ink,'M-7 0v-5h3v-2h8v2h3v5z')+box(-6,-4,12,4,red)+box(-3,-6,6,4,gold)+box(1,-5,3,4,jade)+box(-6,-1,12,1,gold));
part('turban','head','Khăn xếp',box(-6,-4,12,5,ink)+box(-4,-6,8,3,ink)+box(-4,-4,8,1,'#555175')+box(-5,-2,10,1,'#555175'));
part('hat','head','Nón quai thao',box(-11,-2,22,3,ink)+box(-10,-2,20,2,gold)+box(-6,-4,11,2,light)+box(-9,1,1,10,red)+box(-10,10,2,4,pink));
part('hood','head','Mini lân hood',lion,'study',['face']);
part('pin','head','Peach hairpin',box(-6,-1,5,1,gold)+move(-5,0,flower(pink)),'kit');
part('shades','face','Round glasses',box(-5,0,8,1,ink)+box(-1,-2,4,4,ink)+box(0,-1,1,1,light));
part('beads','wrist','Agarwood beads',[-2,0,2].map(x=>box(x,-1,2,2,ink)+box(x,-1,1,1,gold)).join(''));
part('mai','hand','Hoa mai',branch(gold),'kit');
part('hd-daobranch','hand','Hoa đào',branch(pink),'kit');
part('chung','hand','Bánh chưng',box(-3,-3,9,9,ink)+box(-2,-2,7,7,green)+box(-1,-2,1,7,light)+box(3,-2,1,7,light)+box(-2,-1,7,1,light)+box(-2,3,7,1,light),'kit');
part('hd-banhtet','hand','Bánh tét',box(-2,-6,6,12,ink)+box(-1,-5,4,10,jade)+[-4,-1,2].map(y=>box(-1,y,4,1,light)).join('')+box(0,-6,2,1,gold),'kit');
part('lixi','hand','Lì xì',box(-1,-5,7,10,wine)+box(0,-4,5,8,red)+box(1,-2,3,3,gold)+box(2,-1,1,1,red),'kit');
part('lantern','pet','Lantern spirit',box(-2,-12,4,12,gold)+box(-4,-10,8,8,wine)+box(-3,-9,6,6,red)+box(-1,-9,2,6,gold),'kit');
part('lan','pet','Little lân',box(-6,-6,12,5,wine)+box(-5,-2,3,2,gold)+box(2,-2,3,2,gold)+move(1,-5,lion),'kit');
const presets = {
  'Imperial Spring': ['fan','court','square','man','beads','lixi'],
  'Neo-Áo Dài': ['split','fur','pin','shades','hd-daobranch'],
  'Folk Festive': ['folk','jade','hat','chung','lantern'],
  'Lion Dance Warrior': ['silk','knot','guard','hood','lan']
};

const styles = {classic:'Classic', blossom:'Blossom', jade:'Jade'};
const rose = '#b73361', mint = '#80e3bf', blue = '#193858';
const bloom = (x,y) => move(x,y,flower(pink));
const gem = (x,y) => move(x,y,path(gold,'M-1 -3h2v2h2v2h-2v2h-2v-2h-2v-2h2z')+box(-1,-1,2,2,mint));
const tassel = (x,y,c) => box(x,y,1,4,gold)+box(x-1,y+3,3,3,c);
const leaf = (x,y) => move(x,y,path(mint,'M0 0v-2h2v-2h3v2h-2v2z'));
const trim = (x,y) => move(x,y,path(mint,'M0 0h2v2h2v-2h2v2h-1v1h-4v-1h-1z'));
const dots = (x,y,c) => [0,3,6].map(i=>box(x+i,y,1,1,c)).join('');
// Preserve the original drawing and IDs. Each alternate adds its own silhouette or construction.
function variants(id,floral,carved) {
  const p=parts[id];
  const recolor=(a,b,c)=>p.art.replaceAll(red,a).replaceAll(wine,b).replaceAll(gold,c);
  p.designs={
    classic:p.art,
    blossom:recolor(rose,'#742044',id==='mai'?gold:light)+floral,
    jade:recolor(jade,blue,gold)+carved
  };
}
variants('fan',bloom(-12,-12)+bloom(-5,-14)+tassel(-12,-6,pink),
  box(-16,-12,3,6,blue)+box(-11,-18,6,2,jade)+trim(-10,-15)+gem(-6,-7));
variants('silk',path(pink,'M-1 2h-4v5h-5v2h-6v2h8v-2h5v-5h2z')+bloom(-14,3),
  box(-19,0,3,6,blue)+dots(-17,3,gold)+tassel(-17,5,mint));
variants('court',box(-8,2,5,6,rose)+bloom(-6,5)+tassel(-6,8,pink),
  box(-8,3,6,7,blue)+trim(-8,5)+box(-8,9,6,1,gold));
variants('split',path(pink,'M-4 0h-4v3h-3v5h2v-3h3v-2h2z')+bloom(-4,0),
  box(-4,1,3,7,blue)+box(-3,2,1,5,mint)+gem(-6,1));
variants('folk',box(-11,5,3,7,pink)+box(-3,3,2,8,rose)+bloom(-5,1),
  box(-10,6,3,6,blue)+box(-6,3,2,9,mint)+box(-3,2,2,7,blue)+trim(-9,7));
variants('knot',bloom(-4,0)+tassel(-3,3,pink),
  gem(-4,0)+tassel(-3,3,jade)+tassel(-6,5,mint));
variants('square',box(0,4,5,2,rose)+bloom(-3,1),
  box(-1,3,6,5,blue)+trim(-1,4)+box(-1,7,6,1,gold));
variants('fur',box(-6,2,3,3,pink)+box(-2,3,3,2,light)+bloom(2,3),
  box(-5,2,5,3,blue)+trim(-5,2)+box(3,3,2,4,mint));
variants('jade',bloom(3,5)+tassel(3,7,rose),
  box(0,3,5,6,blue)+gem(2,6)+box(1,9,3,1,gold));
variants('guard',box(-7,3,6,3,rose)+box(-6,6,4,2,pink)+bloom(-4,2),
  path(blue,'M-9 0h5v2h4v5h-5v-2h-2v-2h-2z')+trim(-7,2)+box(-5,5,5,1,gold));
variants('scarlet',box(-4,2,7,2,pink)+bloom(-4,1),
  box(-6,2,7,3,blue)+trim(-6,2)+box(2,3,2,3,gold));
variants('man',bloom(-5,-4)+bloom(0,-5)+tassel(-7,-2,rose),
  box(-5,-7,10,3,blue)+box(-2,-9,4,2,jade)+gem(0,-6)+dots(-4,-2,mint));
variants('turban',box(-6,-3,12,2,rose)+bloom(-5,-4),
  box(-4,-7,9,2,jade)+box(-6,-3,12,1,mint)+gem(-3,-4));
variants('hat',box(-12,-2,24,2,rose)+bloom(-7,-3)+tassel(-11,2,pink),
  box(-8,-5,16,2,jade)+box(-11,-1,22,1,mint)+trim(-4,-5)+tassel(-10,8,jade));
variants('hood',bloom(-6,-6)+bloom(6,-6)+box(-2,-9,4,2,pink),
  box(-8,-8,2,5,mint)+box(6,-8,2,5,mint)+gem(0,-7));
variants('pin',box(-8,-3,7,1,rose)+bloom(-2,-3)+tassel(-8,0,pink),
  box(-9,-3,10,1,gold)+leaf(-6,-2)+gem(-6,0)+tassel(-8,2,jade));
variants('shades',path(rose,'M-3 -3h7v3h-1v2h-4v-3h-2z')+box(0,-2,3,2,pink)+box(-5,-1,2,2,light),
  box(-2,-2,6,5,gold)+box(-1,-1,4,3,blue)+box(1,-1,2,1,mint));
variants('beads',bloom(-1,0)+box(2,-1,2,2,rose),
  box(-3,-2,6,4,blue)+box(-2,-2,1,4,gold)+box(1,-2,1,4,gold)+box(-1,-1,2,2,mint));
// Keep the species colors and the parcel shapes readable in every family.
variants('mai',move(0,-4,flower(gold))+box(-2,-1,5,2,rose)+tassel(-2,1,pink),
  leaf(4,-11)+leaf(-4,-5)+box(-1,-3,2,5,jade)+box(-1,-1,2,1,gold));
variants('hd-daobranch',bloom(0,-5)+bloom(8,-11)+tassel(5,-5,rose),
  leaf(4,-12)+leaf(-5,-4)+box(-2,-2,4,3,blue)+box(-1,-1,2,1,mint));
variants('chung',box(-2,0,7,2,rose)+bloom(1,1),
  box(-2,-2,7,7,jade)+box(0,-2,2,7,gold)+box(-2,0,7,2,gold)+gem(1,1));
variants('hd-banhtet',box(-1,-2,4,4,rose)+bloom(1,0)+box(-2,-7,6,2,pink),
  box(-2,-6,6,2,blue)+box(-2,4,6,2,blue)+box(-1,-3,4,1,gold)+trim(-2,-1));
variants('lixi',box(-2,-4,8,2,rose)+bloom(2,0)+box(0,3,5,1,pink),
  box(-2,-6,8,3,blue)+gem(2,-1)+tassel(2,4,jade));
variants('lantern',box(-6,-8,12,5,rose)+bloom(0,-6)+tassel(-4,-4,pink)+tassel(4,-4,pink),
  box(-6,-12,12,2,blue)+box(-3,-14,6,2,jade)+trim(-3,-9)+box(-5,-4,10,2,gold));
variants('lan',bloom(-5,-11)+box(-10,-7,5,3,pink)+box(-11,-10,3,4,rose)+dots(-3,-4,light),
  gem(1,-12)+leaf(-10,-6)+box(-8,-6,4,3,blue)+trim(-5,-6));
function filename(id,style) {
  return id+(style==='classic'?'':'-'+style)+'.svg';
}
globalThis.tetEquipment = {slots,parts,presets,styles,filename};

// Full costume plates for the idle study. Origin is the center of the neckline.
const suites = [
  ['Imperial Spring','Ngự Xuân Cung Đình','nhat-binh','ao-tac'],
  ['Neo-Áo Dài','Du Xuân Tân Thời','wide-leg','pleats'],
  ['Folk Festive','Dân Gian Hội Làng','tu-than','ao-the'],
  ['Lion Dance Warrior','Lân Sư Thần Tướng','lion-mail','lion-scout']
];
const cuts = {
  'nhat-binh':['Áo Nhật Bình',wine,red,gold],
  'ao-tac':['Áo Tấc','#262451','#504085',gold],
  'wide-leg':['Wide-leg áo dài','#ac284a','#fa5360',light],
  pleats:['Pleated áo dài','#6c3060','#e35189',light],
  'tu-than':['Áo tứ thân',green,jade,gold],
  'ao-the':['Áo the','#1c2941','#35425e','#e2ad52'],
  'lion-mail':['Lion plate','#861c31','#e93929',gold],
  'lion-scout':['Lion scout','#94332d','#f68a28',light]
};
function costume(id,style,running=false) {
  const [,dark,cloth,edge]=cuts[id];
  const [d,c,e]=style==='classic'?[dark,cloth,edge]:
    style==='jade'?[blue,jade,mint]:['#702146','#d14276','#ffbcac'];
  const motif=(x,y)=>style==='blossom'?bloom(x,y):style==='jade'?gem(x,y):
    move(x,y,box(-2,0,5,1,e)+box(-1,-1,3,1,e)+box(0,-2,1,1,e));
  const line=(x,y,w)=>box(x,y,w,1,e);
  const hem=(x,y,w)=>line(x,y,w)+line(x,y+2,w);
  const boot=x=>running?"":box(x,31,6,9,ink)+box(x+4,36,5,4,ink)+box(x+1,32,4,5,d)+line(x+1,34,4)+box(x+5,37,3,1,e);
  const pants=(a,b)=>running?"":box(-7,15,13,20,ink)+box(-6,16,5,18,a)+box(0,16,5,18,b);
  const sleeve=(w,h)=>running?"":box(-6,3,w,h,ink)+box(-5,4,w-2,h-2,d)+box(-4,4,w-3,h-5,c)+hem(-5,h-1,w-2);
  const body=path(ink,'M-4 0h8v2h2v14H-7V3h3z')+box(-5,2,10,13,c)+box(-5,3,3,12,d);
  const belt=box(-7,12,13,3,ink)+line(-6,13,11)+box(2,12,3,3,e);
  const robe=path(ink,'M-7 13H6v10h2v8h2v4h-22v-7h2v-8h3z')+
    path(d,'M-6 14H5v10h2v8h2v2h-20v-5h2v-8h3z')+
    path(c,'M-2 15h6v10h2v6H-5v-7h3z')+hem(-10,31,18);
  let art=boot(-7)+boot(0)+pants(d,c)+body;
  switch(id) {
    case 'nhat-binh':
      art+=robe+box(1,1,4,30,wine)+box(1,2,1,29,e)+box(4,2,1,29,e)+
        box(-5,2,7,2,e)+line(-3,9,8)+sleeve(9,17)+motif(-2,10)+motif(-5,27)+motif(4,23);
      for(let x=-9;x<7;x+=5) art+=line(x,30,3)+line(x+1,29,1);
      break;
    case 'ao-tac':
      art+=box(-8,13,15,18,ink)+box(-7,14,13,16,d)+box(-2,14,7,15,c)+
        box(4,3,1,27,e)+hem(-7,27,13)+sleeve(8,15)+motif(-2,8)+motif(0,22);
      for(let y=5;y<16;y+=3) art+=box(3,y,1,1,light);
      break;
    case 'wide-leg':
    case 'pleats':
      if(id==='wide-leg') { if(!running) art+=box(-9,17,17,19,ink)+box(-8,18,7,17,'#debba2')+box(0,18,7,17,light)+box(1,20,2,15,'#f1ce9f'); }
      else {
        art+=path(ink,'M-7 13H6v6h2v5h2v4h-22v-4h2v-5h3z')+box(-10,23,19,4,light)+box(-8,18,15,6,light);
        for(let x=-9;x<9;x+=3) art+=box(x,21,1,6,'#c7869d');
      }
      art+=path(d,'M-6 12h8v5h-5v5h-5v3h-6v-3h3v-4h3v-4h2z')+
        path(c,'M-2 12h8v6h1v5H2v-3h-4z')+line(2,22,5)+motif(3,17)+sleeve(5,11)+
        box(-6,1,11,3,light)+box(-7,2,3,3,light)+box(3,3,3,2,light);
      break;
    case 'tu-than':
      art+=robe+box(-10,25,18,6,ink)+box(-8,21,15,8,'#34304a')+box(-2,3,7,10,red)+
        box(2,3,3,8,gold)+sleeve(6,12)+belt;
      for(const [x,color,h] of [[-8,d,17],[-5,c,15],[0,red,16],[4,gold,13]])
        art+=box(x,14,3,h,color)+line(x,13+h,3);
      art+=motif(-1,13);
      break;
    case 'ao-the':
      art+=pants('#debba2',light)+box(-8,13,15,15,ink)+box(-7,14,13,13,d)+box(-2,14,7,13,c)+
        box(4,3,1,23,e)+line(-7,26,13)+sleeve(6,13)+box(-6,13,12,2,red)+motif(2,14);
      break;
    default: {
      const heavy=id==='lion-mail';
      art+=pants(ink,d)+belt;
      if(!running) art+=box(-7,26,5,8,c)+box(0,26,5,8,c)+hem(-7,30,5)+hem(0,30,5);
      for(let y=15;y<(heavy?25:21);y+=3) art+=box(-8,y,15,3,d)+box(-7,y,13,2,c)+line(-6,y+2,11);
      art+=sleeve(5,11)+move(-2,10,lion)+motif(2,14);
      if(heavy) art+=box(-11,5,4,10,d)+hem(-11,10,4)+box(-9,14,2,4,gold)+box(-6,21,2,5,e);
      else art+=path(c,'M-5 11h-6v4h-5v4h-4v3h6v-3h5v-3h4z')+line(-18,20,3);
    }
  }
  if(running) return art;
  return art+box(0,11,5,5,ink)+box(1,12,3,3,'#e2a56d')+line(0,11,4);
}
for(const [id,[label]] of Object.entries(cuts)) {
  part(id,'outfit',label,costume(id,'classic'));
  parts[id].designs=Object.fromEntries(Object.keys(styles).map(s=>[s,costume(id,s)]));
}
for(const [name,,id] of suites) presets[name].unshift(id);
const viewFor = slot => slot==='outfit'?'-22 0 44 40':'-20 -18 36 36';
Object.assign(globalThis.tetEquipment,{suites,viewFor});

const guardians = {
  'Zodiac Guardians': [
    ['rat','Rat','Tý'],['buffalo','Water buffalo','Sửu'],['tiger','Tiger','Dần'],['cat','Cat','Mão'],
    ['dragon','Dragon','Thìn'],['snake','Snake','Tỵ'],['horse','Horse','Ngọ'],['goat','Fire Goat · 2027','Mùi'],
    ['monkey','Monkey','Thân'],['rooster','Rooster','Dậu'],['dog','Dog','Tuất'],['pig','Pig','Hợi']
  ],
  'Auspicious beasts': [['long','Eastern dragon','Long'],['qilin','Qilin','Kỳ Lân'],['carp','Golden carp','Cá chép'],['toad','Money toad','Thiềm thừ']],
  'Folk companions': [['dawn','Dawn rooster','Gà trống'],['fortune','Fortune cat','Mèo thần tài'],['prosperity','Prosperity pig','Lợn Đông Hồ']],
  'Forest spirits': [['saola','Saola','Sao la'],['muntjac','Muntjac','Mang rừng']]
};
// Each row is a pixel line, facing right. Feet share the pet baseline.
const beasts = {
rat:[
'     ###','    #pp#',' ###ppp##','#aaa#aaak#',' #aaaaaaaap','p#aaaaa##','p #pp#pp','pp'],
buffalo:[
'     g    g','     gg  gg','      gggg',' ######aa##','#aaaa#aaaaa#','#aaaa#aaaka#','#aaaaa#dddd#',' #dd##dd###',' #aa  #aa',' #dd  #dd'],
tiger:[
'    d#  #d','    doooood','do  dododod',' dodooodoko',' oododoowww',' dodoooddd','  ow  ow','  dd  dd'],
cat:[
'     d   d','     do od',' d   doood',' do  dowkw','  ddoowww','  doooo#','  dowoo#','  dd dd'],
dragon:[
'   g   g','   gg gg','  dcccccd','   dcgckcc',' d  dccwwg',' dg  dcg','  dcddcc','   dccc','   gg gg'],
snake:[
'     dddd','    dccgcd','    dccckd','     dggdrr','      dcd','  ddddcd',' dccggccd','  dddddd'],
horse:[
'     d d','    drbbd','   drrbkbd','   drbbbbb','   drbb dd',' ddbbbd','rdbbbbd','r db bd','  db bd','  dd dd'],
goat:[
'     r  g','    rg gg','   rgggggg','   ggrrggg','   grggwww',' w  grwwkw','wwwwwwwbww','wwwwwwrgw',' wwwwwr g','  bb bb','  dd dd'],
monkey:[
'     bbbb','    bwwwwb','   bpwwkwb','bb  bwwwww',' b  bbbbb',' bbbbwbb','  bbwbb','   bb bb'],
rooster:[
'      r r','     rrrr','  c   wkwg',' ccc  wwr','  ccbrww','   cbbb','    bb','    g g','   gg gg'],
dog:[
'    bbbb','   bddbbb','   bddbkbb',' b bdbbwww',' bbbbbr',' bbbbbg','  bw bw','  dd dd'],
pig:[
'    rr  p','    rpppp',' ppppppkpp','pppppppprr','ppppppppp',' ppppppp','  rr rr'],
long:[
'       g g','   g  gggg','  gcg ccccg',' gc gcgckcc','gc   gcwwwgg','c  gg cgr','c cgcccg',' cc  cg',' g   g'],
qilin:[
'       g','      gg','   r ggwg','  rggrgckg','  grccgwww','rggcccrgg','gccggcg',' cg  cg',' gg  gg'],
carp:[
'    rr','r  rooo','orroggoog',' roooggkgg','orroggoog','r  rooo','    rr'],
toad:[
'    cc  cc','   cgkc cgk','  ccccccccc',' cccgccwwgg','ccgcccccggg',' cccccc  g','cc cc cc'],
dawn:[
'  ggggggrg',' gg   rrrgg','gg c  gwkwgg','g ccc  wwr g','g  ccgrww  g',' g  cggr  g','  gggggggg','     g g','    gg gg'],
fortune:[
'    r   r','    rwgwr',' w  wwwww',' w  gwkwk','  w wwwpw','  wwrrrrr','   wwgwww','   wwggww','   ww  ww'],
prosperity:[
'     rr  p',' pppprpppp','ppgggpppkpp','pgccggppprr','pgcgccgppp','ppggggppp','  rr  rr'],
saola:[
'   b   b','   b   b','   b   b','   b   b','   b   b','   bbwwbb','    bwbkw',' bbbbwwwbb','bbbbbb ww',' bbbbb',' bw bw',' dd dd'],
muntjac:[
'     b b','     g g','   bbobbo','     obko',' oooobboow','oowowoow',' ooooo',' ob ob',' dd dd']
};
function spirit(id,style) {
  const palette={'#':ink,d:ink,k:'#120e20',w:'#fff1ce',b:'#9f5331',a:'#95899c',o:'#f78a2a',p:'#ff9b97',
    c:jade,r:red,g:gold};
  if(style==='jade') Object.assign(palette,{c:mint,r:jade,b:'#386569',o:'#64b9a9',p:'#a5debd',a:'#619595'});
  if(style==='blossom') Object.assign(palette,{c:rose,r:pink,b:'#af5473',o:'#f5806c',p:'#ffc6bc',a:'#b88595'});
  const rows=beasts[id], cells=[];
  rows.forEach((row,y)=>[...row].forEach((key,x)=>{
    if(key!==' ') cells.push([x-5,y-rows.length,palette[key]]);
  }));
  const outline=cells.map(([x,y])=>box(x-1,y-1,3,3,ink)).join('');
  const body=cells.map(([x,y,color])=>box(x,y,1,1,color)).join('');
  const mark=style==='classic'?'':style==='jade'?gem(-6,-rows.length):bloom(-6,-rows.length);
  return move(0,-1,outline+body+mark);
}
for(const family of Object.values(guardians)) for(const [id,label] of family) {
  part(id,'pet',label,spirit(id,'classic'));
  parts[id].designs=Object.fromEntries(Object.keys(styles).map(s=>[s,spirit(id,s)]));
}
globalThis.tetEquipment.guardians=guardians;
