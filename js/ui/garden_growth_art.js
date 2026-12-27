// 42 × 36 virtual pixels. The roots meet the soil at (21, 28), exactly as
// they do for harvested sprites. Each cultivar has six stages and its own colours.
const greens = {
  lime:['#183c21','#308327','#78c92b','#bcf246','#e7ff8f'],
  mint:['#0d382e','#137245','#3bbc55','#91ed63','#c3ff98'],
  blue:['#152e2c','#177064','#46ae7e','#91e697','#d8f7ad'],
  olive:['#283720','#486429','#80a22a','#b7cf4c','#faff8b'],
  violet:['#301539','#532d58','#915078','#c784ac','#ffd7cf']
};
// Profiles use the stable produce IDs. Accent colours paint flowers, fruits or stalks.
export const cultivars = {
   1:['runner','olive','#a63412','#fa851c','#ffd24a'], // pumpkin
   2:['bush','mint','#9b182a','#ef3727','#ffae4d'], // tomato
   3:['corn','lime','#99610c','#ffd238','#fff997'],
   4:['fern','lime','#b54617','#ff8922','#ffd353'], // carrot
   5:['potato','olive','#82502e','#d89553','#ffda82'],
   6:['bulb','blue','#90512c','#f2ac57','#ffeca9'],
   7:['head','mint','#328348','#78d869','#e2ff9f'],
   8:['floret','blue','#144431','#308047','#79c255'],
   9:['climb','mint','#164124','#79b42d','#d4ec59'],
  10:['runner','mint','#163622','#3a953d','#a5ce46'],
  11:['bush','violet','#2b123a','#7230a0','#de92ee'],
  12:['bulb','lime','#a48396','#e6cfcd','#fff7da'],
  13:['head','lime','#6f9e29','#b7dd52','#eeff9f'],
  14:['fan','mint','#195d36','#2da348','#63d948'],
  15:['root','lime','#941a35','#f43858','#ffa2ac'],
  16:['bush','olive','#0b4923','#43ad38','#bef155'],
  17:['root','mint','#611437','#a62b55','#f76685'],
  18:['climb','lime','#247037','#a1d52e','#e8f677'],
  19:['reed','mint','#769451','#c6e897','#fffde3'],
  20:['bulb','blue','#68234d','#c95180','#ff9da3'],
  21:['root','olive','#9b4885','#eaa2cd','#fff3db'],
  22:['bush','lime','#ae560e','#ffce18','#fff887'],
  23:['chilli','mint','#a81121','#fb3b23','#ffc244'],
  24:['reed','lime','#558026','#abdc4d','#ecffba'],
  25:['runner','lime','#b76a1b','#ffbd3d','#fff47b'],
  26:['runner','violet','#88242c','#c76453','#ffc18b'],
  27:['head','violet','#4d1c5d','#943b9d','#d67fc0'],
  28:['reed','blue','#588459','#abe09d','#f2ffe2'],
  29:['fan','blue','#59273c','#a65372','#eea888'],
  30:['spear','olive','#3d6729','#84b632','#e0f389'],
  31:['floret','olive','#324e2a','#8aaf49','#cdf5a7']
};

// Pixel clusters anchored at the stem. The curved silhouettes, reflected
// light and offset pairs make the plants read at the field's native scale.
const leaves = {
  round:[
    '..000000...', '.034443300.', '03443333220','04333222220',
    '03324322210','03222332110','.0122223100','..00111120.','....000000.'
  ],
  pointed:[
    '00000.......','03443000....','0334433300..','.0322333320.',
    '.0122322220.','..0122322210','...011232110','....00011210','.......00000'
  ],
  lobed:[
    '....000....','000033400..','0343444300.','0433323230.',
    '03222332200','.0012233220','03222223210','01211012210','.0000.01110','.......0000'
  ],
  upright:[
    '.00....','0340...','04330..','03230..','032230.',
    '.03230.','.032210','..03210','..02210','...0110','....000'
  ],
  curled:[
    '...00000..','.00344430.','0344333330','0433222230','0322011220',
    '0120.00220','.00...0320','......0210','.......010'
  ],
  tuft:[
    '..000.00...','.03440330..','.04332330..','002332220..',
    '0333233300.','01222322430','.0022233220','03321123210','01210012210','.00...01110','.......0000'
  ],
  spear:[
    '..00...', '.0430..', '.0320..', '043230.', '032220.', '.03210.',
    '.04330.', '..03210','..03210','..02210','...0110','....000'
  ],
  baby:['.0000..','0344300','0433320','0322320','.012230','..00110','....000'],
  curl:['..0000.','.034430','0433320','0322120','010.020','.0..010','.....00'],
  heart:['.00.00.','0340330','0433320','0322320','.012320','..00110','....000'],
  blade:['00...','030..','0430.','0320.','.0320','.0320','..010','...00'],
  low:['....00000...','..003444300.','.03343333220','032332222110','03222211100.','021110000...','01000.......'],
  bud:['..00..','.0430.','043320','032210','012210','.0110.','..00..']
};
const shapes={
  1:'round',2:'pointed',3:'upright',4:'tuft',5:'lobed',6:'curled',
  7:'round',8:'lobed',9:'curled',10:'round',11:'pointed',12:'upright',
  13:'lobed',14:'round',15:'round',16:'pointed',17:'lobed',18:'curled',
  19:'upright',20:'curled',21:'round',22:'pointed',23:'curled',24:'tuft',
  25:'curled',26:'round',27:'lobed',28:'upright',29:'round',30:'spear',31:'tuft'
};
const soil=['#542028','#813323','#b74f22','#ed8333','#ffbd51'];
const fruitArt={
  berry:['..00000..','.0333330.','034433220','043322220','032222210','022222110','.0111110.','..00000..'],
  bulb:['......0......','.....030.....','...0033300...','..033343330..','.03443323220.','0344322322210','0433222322210','0322222222110','.01111111110.'],
  tuber:['...000000.','..03333220','.034322220','0322212210','0221222110','.01111100.','..00000...'],
  pod:['..000.','.03220','.04320','.03210','.04320','.03210','.03210','032210','02210.','0110..','000...'],
  ear:['...00...','..0330..','.032330.','03233220','04322320','03233220','04322320','03233220','02222210','.011110.'],
  squash:['....000000....','..0033233300..','.033323322230.','03442322223220','04322322223220','03222322223210','02222222212110','.011211111110.','..0000000000..'],
  root:['...0000000...','.00333333200.','0344433322220','0433322222210','0322222111210','.02222222210.','.01222222110.','..011111110..'],
  small:['..0000..','.033330.','04332220','03222210','.011110.','..0000..'],
  blossom:['..00..','.0440.','044440','041140','.0440.','..00..']
};

const growthTiles=new Map();
export function growthSprite(id,stage) {
  const key=id+'-'+stage;
  if (!growthTiles.has(key)) {
    const tile=document.createElement('canvas');
    tile.width=42;
    tile.height=36;
    tile.className='g-plant';
    tile.setAttribute('aria-hidden','true');
    drawGrowingCrop(tile.getContext('2d'),id,stage);
    growthTiles.set(key,tile);
  }
  const tile=growthTiles.get(key);
  const copy=tile.cloneNode();
  copy.getContext('2d').drawImage(tile,0,0);
  return copy;
}

export function drawGrowingCrop(ctx,id,stage) {
  const [kind,palette,shade,body,shine]=cultivars[id] || cultivars[2];
  const green=greens[palette], leaf=shapes[id] || 'round';
  const flesh=['#3b1b2b',shade,body,shine,'#fffbba'];
  const s=Math.max(0,Math.min(5,stage));
  const px=(x,y,c,w=1,h=1)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  function stamp(rows,x,y,colors,mirror=false) {
    rows.forEach((row,j)=>{
      for(let k=0;k<row.length;k++) {
        if(row[k]!=='.') px(x+(mirror ? row.length-k-1 : k),y+j,colors[row[k]]);
      }
    });
  }
  // Endpoint is the bottom inside corner, except for downward-facing fronds.
  function frond(shape,x,y,right=false) {
    const rows=leaves[shape];
    stamp(rows,right ? x : x-rows[0].length+1,y-rows.length+1,green,right);
  }
  function fruit(shape,x,y,colors=flesh){
    const rows=fruitArt[shape];
    stamp(rows,x-Math.floor(rows[0].length/2),y-rows.length+1,colors);
  }
  function flower(x,y){
    fruit('blossom',x,y,['#5a292d','#ed831c',body,shine,id===5?'#edc0ff':kind==='climb'?'#fffbe9':'#ffeb61']);
  }
  const stem=(x,y,end)=>{
    px(x-2,y,green[0],4,end-y+1);
    px(x-1,y,green[2],2,end-y);
    px(x-1,y,green[3],1,end-y-1);
  };
  stamp(['......00000000......','...00023332221000...','.002334333212232100.','02332211100112222210','00110000....00011100'],11,24,soil);
  const tall=kind==='bulb'||kind==='reed'||kind==='spear'||kind==='corn';
  const vine=['bush','climb','chilli'].includes(kind);
  const spread=kind==='runner'||kind==='potato';
  const lean=id%3-1;
  const rightHigh=id%2===0;
  if(s<2) {
    const y=s ? 20 : 22;
    stem(21,y-2,26);
    if(s || tall || leaf==='tuft') frond(tall?'blade':'bud',23+lean,y-1);
    const small=tall?'blade':leaf==='lobed'||leaf==='tuft'?'heart':leaf==='curled'?'curl':'baby';
    frond(!s && rightHigh ? small : leaf,20,y+(rightHigh?1:-1));
    frond(!s && !rightHigh ? small : leaf,21,y+(rightHigh?-1:1),true);
    if(s) {
      frond(small,20,24);
      if (spread || vine) frond('baby',22,24,true);
    }
    // A seed husk resting at the base, in the cultivar's own hue.
    px(17,25,shade,3,2);px(17,25,body,2);px(18,24,shine,2);
    return;
  }

  const y=21-2*s;
  stem(21,y-1,26);
  if(tall) {
    frond(kind==='spear'?'spear':'upright',24,y+4);
    frond(leaf,20,y+8);
    frond(leaf,21,y+7,true);
    if(s>=3){
      frond('upright',18,25);
      frond('upright',23,24,true);
    }
    if(kind==='corn') {
      if(s>=3) fruit('ear',23,23);
      frond('pointed',20,26);
      frond('pointed',21,26,true);
    } else if(kind==='bulb') {
      fruit(s>=4?'bulb':'small',21,28);
    } else {
      for(const x of [17,20,23]) {
        px(x,21,green[0],3,6);px(x+1,21,shine,1,6);
      }
      if(id===24) for(const x of [16,21,26]) fruit('small',x,y+5,green);
    }
  } else if(vine) {
    frond(leaf,20,y+1);
    frond(leaf,21,y,true);
    frond('low',19,24);
    frond('low',22,23,true);
    if(s>=3) {
      frond('lobed',16,21);
      frond('lobed',24,20,true);
    }
    if(s===2) flower(24,20);
    else {
      const shape=kind==='chilli'||kind==='climb'?'pod':id===11?'ear':'berry';
      fruit(shape,15,25);
      if(s===3) flower(26,19);
      else fruit(shape,27,22);
      if(s===5) fruit('small',22,27);
    }
  } else if(spread) {
    frond('round',20,y+3);
    frond('round',21,y+4,true);
    frond(leaf,17,23);
    frond(leaf,24,22,true);
    frond('low',18,26);
    frond('low',23,26,true);
    if(s>=3) flower(12,19);
    if(s>=4) flower(29,17);
    if(kind==='potato') {
      fruit('tuber',18,28);
      if(s>=4) fruit('small',25,27);
    } else if(s>=3) fruit(id===1?'squash':id===10?'pod':'tuber',21,27);
    else flower(24,22);
  } else {
    frond(leaf,20,y+3);
    frond(leaf,21,y+1,true);
    if(s>=3) frond(leaf==='tuft'?'tuft':'upright',24,y);
    frond('low',20,24);
    frond('low',21,23,true);
    if(kind==='fern'||kind==='root'||id===29) {
      fruit(s===2?'small':'root',21,28);
      if(s>=4) {
        px(20,20,green[1],4,2);px(20,20,green[3],2);
      }
    } else if(kind==='floret') {
      fruit('berry',16,y+6);
      fruit('berry',26,y+6);
      fruit('berry',21,y+3);
      frond('baby',20,26);frond('baby',21,26,true);
    } else {
      if(kind==='head') fruit('bulb',21,y+8);
      frond('round',21,27);
      frond('round',22,26,true);
      frond('baby',22,27);
    }
  }
  // Two chips of soil lap over the stem instead of a floating black ellipse.
  px(13,27,soil[1],4);px(14,26,soil[3],2);
  px(23,28,soil[1],5);px(25,27,soil[3],2);
}
