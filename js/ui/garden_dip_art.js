// Original tiny merchant sprites. The bird faces left, with its feet at (0,0).
export const wardrobe=['Green visor','Gold chain','Shades','Top hat','Royal cape','Limo','Yacht','Private island'];
const inks={
  k:'#171229',b:'#302744',v:'#504268',l:'#80749a',w:'#fffbd4',s:'#b3dfff',
  y:'#ffdb4c',o:'#ef902c',r:'#ee3942',p:'#ff9190',d:'#92243d',g:'#188d60',
  m:'#72ef9c',t:'#fcba62',f:'#ffe3a0',h:'#aa5328',c:'#d97b3b'
};
function stamp(c,x,y,grid){
  grid.forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      const ink=inks[row[i]];
      if(ink){ c.fillStyle=ink; c.fillRect(x+i,y+j,1,1); }
    }
  });
}

const bird=[
  '........kk..kk',
  '......kkvlkkvk',
  '.....klvlvvvvkk',
  '....klvvvbbbbbbk',
  '....kvwwkbbbbbbk',
  '...kkwwkkbbbbbbk',
  '..kyokkkkbbvvbbk',
  '.kyyyokbbbvllvvbk',
  'koooookbbvvvvvbbk',
  '.kkkkkvbbbvvvbbbk',
  '.....kvvbbbbbbbbbkk',
  '.....klvvbbbbbbkkvvk',
  '.....kvvvvbbbbbbkkbbk',
  '......kvvbbbbbbkk.kkk',
  '.......kkbbbbkk',
  '........kkkkkk',
  '........ko..ko',
  '.......kkk.kkk'
];
const wings=[
  ['....kk..kk','...klvkkvk','..klvvvvk','..kvvvvbbk','.kvvvbbkk','kvvbbbk','kvbbkk','.kkk'],
  ['..kkkkkkk','.klvvvvvvkk','kvvvvbbkkk','kvvbbbbbbk','.kbbbbkkk','..kkkk'],
  ['.kkk','kvvvkk','kvvvvvk','kvvvbbbk','.kvbbbvvk','..kbbkkbk','...kk..kk']
];
export function merchant(c,x,y,rank=0,flap=-1){
  c.save();
  c.translate(Math.round(x)-10,Math.round(y)-18);
  stamp(c,0,0,bird);
  if(rank>=4)stamp(c,13,7,[
    '.kkk','kywrkk','kyrprrkk','.kdrprrrkk','.kdrdrrdddkk',
    '.kdrdddrdddrk','kprddrrrddrdyk','kyrdrdddrdyokk','koyyyyyyyokk','.kkkkkkkkk'
  ]);
  if(rank===5)stamp(c,-1,12,[
    '...kkkkkkkkkkkkkkk','..kwsskkkskswsskskk','kkwwskkkkskswskkskk',
    'kylllllllllllllllllk','kwbkkkbbbbbbbbbkkkbk','.kkykykkkkkkkkkykyk','...kkk.........kkk'
  ]);
  if(rank===6)stamp(c,0,12,[
    '.....kkkkkkkkkkkk','....kwsbwsbwsbwwwk','kkkkwwwwwwwwwwwwwk',
    '.kwwbwwbwwbwwbwwk','..krrrrrrrrrrrrk','...kkkkkkkkkkkk','..sswssswssswsss'
  ]);
  if(rank>=7)stamp(c,-1,9,[
    '................gmmgg','...............gmgggg','................hgg.g',
    '...............ch','..............ch','..............ch',
    '..mmggmggmggmmgggmm','..yyyyyyyyyyyyyyyyy','sswsssswssssswssssws'
  ]);
  if(flap>=0){
    const frame=[0,1,2,1][flap%4];
    stamp(c,12,[0,6,8][frame],wings[frame]);
  }
  if(rank>=1)stamp(c,5,9,['y.......o','.wy...yo','...ywo','...oko','...wyk','...kk']);
  if(rank>=2)stamp(c,2,4,['kkkkkkkkkkkkkk','kwsbkkwbsbk..k','.kskk.ksbkk','..kk...kkk']);
  if(rank>=3){
    stamp(c,3,-7,[
      '...kkkkkkkkkk','...klvvbbbbbk','...kvbbbbbbbk','...kvbbbbbbbk','...kwyyyyyyok',
      '...kooooooook','.kkkkkkkkkkkkkk','klvvvvvvvvvvvbbk','.kkkkkkkkkkkkkk'
    ]);
  }else stamp(c,1,-1,[
    '......kkkkkk','....kkmmggggkk','...kmgggggggggk','.kkkkkkkkkkkkkk','kmgggggkk','.kkkkkk'
  ]);
  c.restore();
}

const parcel=[
  '..kkkkkkkkkkkkkkk',
  '.kfffttttttttttcck',
  '.ktttttttytttttchk',
  '.khcchhhhohhhhhhhk',
  '..kffttttytttttck',
  '..kfytttkykttttck',
  '.kfttttkprrktttcck',
  '.kftttkrrrrdkttchk',
  '.kfttkrrwwwrdktchk',
  'kftttkrwrrrwrdktchk',
  'kftttkrrrrwrrdktchk',
  'kftttkrrrwrrrdktchk',
  'kftttkrrrrrrrdktchk',
  'kftttkrrrwrrrdktchk',
  'kfttttkrrrrrdktcchk',
  'kftttttkddddktccchk',
  'kftcttttkkkttttcchk',
  'kfttctttttttttcchhk',
  'kctttttttttttccchhk',
  'khcccccccccccccchhk',
  '.kkkkkkkkkkkkkkkkk'
];
export function bag(c,x,y,scale=1,squash=1,tilt=0){
  c.save();
  c.translate(Math.round(x),Math.round(y));
  c.rotate(tilt);
  c.scale(scale/squash,scale*squash);
  stamp(c,-9,-21,parcel);
  c.restore();
}
export function traderIcon(rank,offer=false){
  const tile=document.createElement('canvas');
  tile.width=offer?40:28;
  tile.height=27;
  const c=tile.getContext('2d');
  merchant(c,offer?25:12,26,rank);
  if(offer)bag(c,9,26);
  return tile;
}

export function raidIcon(rank){
  const tile=traderIcon(rank);
  const img=document.createElement('img');
  img.alt='';
  img.src=tile.toDataURL();
  return img;
}
