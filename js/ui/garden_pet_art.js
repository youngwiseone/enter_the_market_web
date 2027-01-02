// Original 20 × 26 sprites. Coordinates are shared by the grass verge,
// the adoption portraits and the larger frames in the cutscenes.
const palette={
  g:'#9ce34e',m:'#388942',
  k:'#271932',s:'#504265',a:'#867487',w:'#fff6da',c:'#eec891',b:'#ac5832',
  o:'#ef8b32',t:'#ffc158',p:'#f7928a',r:'#dc304c',d:'#8f2440',y:'#ffde46',
  l:'#ffff9b',u:'#583577',v:'#9f60ac',h:'#fffbff'
};
// Each half is eight pixels, outside to centre. Only the coat is asymmetric.
const face=rows=>rows.map(([a,b=a])=>a+[...b].reverse().join(''));
const cat=face([
  ['.kk.....'],['.ktk....','.kak....'],['.kptkkkk','.kpaskkk'],
  ['.kppottt','.kppsasw'],['.kttotow','.kasssww'],
  ['ktwwttww','kassswww'],['kttottww','kssswwww'],
  ['kttwwwww','ksswwwww'],['kwwwwwwp'],['kwppwwkw'],
  ['.kcwwwcc'],['..kkkkkk']
]);
const dog=face([
  ['..kk....'],['.ktok...','.kook...'],['kottok..','kotook..'],
  ['kotpptkk','kobpptkk'],['kobboott'],['kbottotw','kboooatw'],
  ['.ktttwww','.kotowww'],['.kootoww'],['koottwww'],
  ['kootwwkk'],['kttwwwww'],['.kcwwwkr'],['..kkkkkp']
]);
const body=[
  '..kottwwwobk..',
  '.ktoowwwwoobk.',
  '.kttwwwwccobk.',
  'kottwkwwkwcbok',
  'kccwwkcckwwcck',
  '.kkkkkkkkkkkk.'
];
const crown=['....kkk....','kk..kyk..kk','kykkkykkkyk','koyylyylyok','koyyryyyyok','.kkkkkkkkk.'];
const heart=['.kk.kk.','khrkrrk','krrrrrk','.krrrk.','..krk..','...k...'];

// Three-quarter heads keep both eyes visible through the stride.
const profileCat=[
  '.kk........kk.', '.ktk......ksk.', '.kptkkkkkkapk.',
  '.kppottwwsssk.', 'ktwttotwwwsssk', 'kttttwwwwwwssk',
  'kotwwkkwwwkkwk','ktwwwhkwwwhkwk',
  'kwwppkkwwwkkwk','kwccwwwwpwwwck','.kcwwwwwwwwck.',
  '..kkkkkkkkkk..'
];
const profileDog=[
  '..kk......kk..','.ktok....kotk.','kotptkkkkptook',
  'kbppottwwoppbk','kbttotwwwtoobk','.kttooowwtoak.',
  'kottokkwwwkkok','kottwhkwwwhkwk','ktwwwkkwwwkkwk',
  'kwwwwwwkkwwwck','.kcwwwwwwwwck.','..kkkkkkkkkk..'
];
const bowl=['.kkkkkkkkkkkkkk.','krrrrrrrrrrrrrrk','.kddddhhhdddddk.','..kdddchcddddk..','...kkkkkkkkkk...'];
const flower=['..pp..','.phhp.','phyyhp','phyyhp','.phhp.','..pp..'];
const ball=['..kkk..','.kyyyk.','kyhhyyk','kyyyhhk','koyyyyk','.koook.','..kkk..'];
const yarn=['..kkk..','.krppk.','kprrrpk','kprpprk','krpprrk','.kdrdk.','..kkk..'];

export function drawToy(canvas,kind){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,7,7);
  (kind==='cat'?yarn:ball).forEach((row,y)=>[...row].forEach((c,x)=>{
    if(c!=='.'){ctx.fillStyle=palette[c];ctx.fillRect(x,y,1,1);}
  }));
}

const hats={
  topper:['..kkkkkkkk..','..kaassssk..','..kasssskk..','..kyyyyoak..','kkkkkkkkkkkk','kasssssssskk','.kkkkkkkkkk.'],
  berry:['.....kgk.....k','..kkkmgmkkk...','.kphrgygrrdk..','kprrrlrrlrrdk.','krlrrrlrrrldk.','.krrrrrrrddk..','..kkkkkkkkk...'],
  straw:['....kkkkkkkk....','...klyyyyyyok...','...krrrrrrrdk...','.kkkkkkkkkkkkkk.','klyyyyyyyyyyyook','.kkkkkkkkkkkkkk.'],
  bow:['.kkk......kkk.','kprrkk..kkrrpk','khrprkkkkrprrk','kprrdkppkdrrdk','krrdkkrrkkdrdk','.kkk..kk..kkk.'],
  sailor:['..kkkkkkkk..','.khhhhyhhhk.','khhhyyyhhhhk','.ksssyssssk.','..kyyyyyyk..','...kkkkkk...'],
  mage:['......kkk.....','.....kvvuk....','....kvyvukk...','...kvvvuuuk...','.kkrrrrrrrdkk.','kvvvvuuuuuuuuk']
};
const suits={
  jeans:['kvswwwwwwsvk','ksvyyyyyyvsk','ksvvvvvvvvsk','kssvssssvssk','.kkkkkkkkkk.'],
  frog:['kggghggghggk','kmgkkggkkgmk','kmgggwwgggmk','kmmggggggmmk','.kkkkkkkkkk.'],
  navy:['kshhsssshhsk','ksshhrrhhssk','kwwwwrrwwwwk','ksshrrddhssk','.kkkkkkkkkk.'],
  cloak:['kuvvyvvyyvuk','kvvukyykuvvk','kvuyvkkvvuvk','kuvvuuuuyvuk','.kkkkkkkkkk.']
};
export function drawPet(ctx,kind,stage,tick,{happy=false,ready=false,pose='idle',facingLeft=false,bonded=false,wear={},dash=false}={}) {
  const hat=hats[wear.hat], suit=suits[wear.suit];
  const crownOn=stage>=5 && (!wear.hat || wear.hat==='defaultHat');
  const giftsOn=!wear.suit || wear.suit==='defaultSuit';
  function ink(color,x,y,w=1,h=1){
    ctx.fillStyle=palette[color];ctx.fillRect(pose==='run' && facingLeft?20-x-w:x,y,w,h);
  }
  function stamp(rows,x,y) {
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++) if(row[i]!=='.') ink(row[i],x+i,y+j);
    });
  }
  const pup=kind==='dog',bob=Number(tick%12<3), wag=Math.floor(tick/(pup?1:3))%4;
  if(pose==='run'){
    const stride=tick%6,lift=[0,1,2,2,1,0][stride],y=13-lift;
    const bound=dash && lift===2;
    ink('s',bound?6:4,24,bound?8:12);
    if(dash){
      // Wind streaks trail the ears, never the muzzle. Bunch the paws
      // under the belly on landing and kick both pairs out at full reach.
      ink('h',stride%2,y-5,4);
      ink('c',0,y-3,2+stride%3);
      ink('w',stride%3,y+9,2);
    }
    stamp(pup?['.kkk.','kwwck','ktok.','.kok.','..kk.']:
      ['.kkk.','kwwk.','ksak.','ksak.','ksak.','.kskk','.kssk','..kkk'],0,y-(pup?1:4)-wag%2);
    // Far paws lead the near pair by half a cycle.
    const reach=dash?[-2,1,4,4,1,-2]:[0,2,3,2,0,-1];
    for(const far of [true,false]){
      const d=reach[(stride+(far?3:0))%6];
      for(const x of [4-d,12+d]){
          const out=dash && d===4;
          const paw=far?['kkkk','kbbk','kcck','kkkk']:['kkkk','kttk','kwwk','.kk.'];
          stamp(out?(x===0?['.kkk','kwwt','kctt','.kkk']:['kkk.','twwk','ttck','kkk.']):paw,x,y+(out?5:far?6:7));
      }
      if(far)stamp(['...kkkkkkkkk..','.kkottttootok.','ksootooootttok','ksototttwwwwck',
        'kootttwwwwwwck','kotttwwwwwwwck','kctwwwwccccck.','.kkkcccckkkk..','....kkkk......'],2,y);
    }
    if(suit)stamp(suit,4,y+3);
    if(giftsOn && stage>=2)stamp(['kkk..kkkkkkkkkk.','krrkkrrprrrrrrdk','.kkrrkddddddddk.','...kk.kkkkkkkk..'],2,y+4);
    if(giftsOn && stage>=3)stamp(['.kk.','klyk','koyk','.kk.'],9,y+6);
    const head=y-6+(bound?2:0);
    stamp(pup?profileDog:profileCat,6,head);
    if(dash){
      stamp(['kk....kk','..k..k..'],10,head+4);
      ink('h',12,head+6);ink('h',17,head+6);
    }
    if(crownOn)stamp(crown,7,head-5);
    if(hat)stamp(hat,20-hat[0].length,head-4);
    if(stage>=6)stamp(['.l.','lhl','.l.'],3,y-9);
    return;
  }
  const nap=pose==='nap', eating=pose==='eat', sniff=pose==='sniff';
  const sway=pose==='shake'?[-1,0,1,0][tick%4]:0;
  const jump=['happy','merge','sale','water','morning'].includes(pose) && tick%6<3;
  const dip=nap?4:eating||sniff?1+(tick%6<3?3:0):pose==='pat'?2:0;
  const y=Math.max(stage>=5?5:1,(pup?6:7)-bob+dip-(jump?3:0));
  happy=happy || ['happy','pat','merge','sale','morning','catch'].includes(pose) || (pup && pose==='water');
  ink('k',3,23,14,1);
  if(stage>=4){
    stamp(['..kkkkkkkkkkkkkk..','.kvvvvvvvvvvvvvvk.','kyvuuuuuuuuuuuuvyk','.kyyyyyyyyyyyyyyk.','..kkkkkkkkkkkkkk..'],1,21);
  }
  if(pup){
    stamp(['.kkk.','kwwwk','kkctk','.kotk','.kok.','.kk..'],14+Number(wag<2),16+wag%2);
  } else {
    stamp(['.kk.','kwwk','ksak','kssk','ksk.','kk..'],15+Number(wag===2),18-Number(wag<2));
  }
  stamp(body,3,jump?15:18);
  stamp(pup?dog:cat,2+sway,y);
  for(const x of [5+sway,13+sway]){
    const ey=y+(pup?7:6);
    if(pose==='water' && !pup){
      stamp(['.kk.','khhk','khkk','.kk.'],x-1,ey-1);
    }else if(pose==='sale'){
      stamp(['.kk.','klyk','kyok','.kk.'],x-1,ey-1);
    }else if(happy || nap || eating || pose==='shake' || tick%36===15){
      const centre=x+Number(x>9);
      ink('k',centre-1,ey+1,3);if(happy)ink('k',centre,ey);
    }else{
      ink('k',x,ey,pose==='crow'?3:2,3);ink('h',x,ey);
    }
  }
  if(!pup){
    if(!sway)for(const x of [0,17])ink('k',x,y+8,3);
  }else if(happy || wag===1){ink('p',9+sway,y+11,2,2);}
  const collar=Math.min(y+(pup?12:11),19);
  if(suit && !nap && !eating)stamp(suit,4,collar);
  if(giftsOn && stage>=2 && !nap && !eating){
    stamp(['krrpprrrrrrk','.kddddddddk.','..kkkkkkkk..'],4,collar);
    stamp(['.kkk','krdk','krk.','kk..'],13,collar+1);
  }
  if(giftsOn && stage>=3 && !nap && !eating) stamp(['.kk.','klyk','koyk','.kk.'],8,collar+1);
  if(crownOn) stamp(crown,4+sway,y-5);
  if(hat)stamp(hat,10-hat[0].length/2+sway,Math.max(0,y-3));
  if(jump && (pose==='merge' || pose==='sale')){
    for(const x of [0,15])stamp(['.kkk.','kwwwk','kwpwk','kccck','.kkk.'],x,y+7);
  }
  if(stage>=6) for(let i=0;i<3;i++){
    const x=i===0?1:18,sy=3+i*4;
    ink('l',x,sy);
    if((tick+i*3)%9<4){ink('y',x-1,sy,3);ink('h',x,sy-1,1,3);}
  }
  if(eating){
    stamp(pup?['...kk..kk..','.kkotkkotk.','kototototok']:['...kkkk..kk','.kkhaaskkkw','kwhwaasskwk'],4,18);
    stamp(bowl,2,21);
    if(tick%6<3)ink('p',9,19,2,2);
    stamp(['.y.','yhy','.y.'],tick%4<2?1:16,15+wag);
  }else if(nap){
    if(!pup)stamp(['..........kk..','.kkkkkkkkksak.','kwwsaassasssk.','.kkkkkkkkkkk..'],4,20);
    stamp(['hhhhh','...h.','..h..','.h...','hhhhh'],15,3-bob);
    stamp(['hhh','.h.','hhh'],11,6-bob);
  }else if(pose==='sale')stamp(['.kkk.','klyyk','kylyk','kyoyk','kyyok','.kkk.'],14,bob);
  else if(pose==='morning' && bonded || pose==='catch'){
    stamp(pup?ball:pose==='catch'?yarn:flower,8,y+8);
    stamp(heart,13,bob);
  }
  else if(pose==='crow' || pose==='water' && !pup)stamp(['kyk','kyk','kyk','kkk','...','kyk'],16,bob);
  else if(pose==='water' || pose==='shake'){
    for(const x of [0,16])stamp(['..h.','.hh.','hhah','.aa.'],x,4+wag);
  }else if(pose==='merge')stamp(['..h..','.hyh.','hyyyh','.hyh.','..h..'],15,bob);
  else if(sniff || pose==='plant')stamp(['.kk...kk.','kttk.kyyk','.kkkykkk.','...kkk...','....k....'],8,21);
  else if(happy){
    for(const x of [3,14])ink('p',x+sway,y+(pup?10:9),3);
    stamp(heart,13,Number(wag<2));
  }
  else if(ready && stage<5) stamp(['.r.r.','rprrr','.rrr.','..r..'],12,1+bob);
}

export function paintPetFrame(canvas,kind,stage,tick,options) {
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawPet(ctx,kind,stage,tick,options);
}
