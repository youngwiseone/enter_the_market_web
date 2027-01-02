import { hearts, habit, buds, motif } from './garden_botany.js?v=161';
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
  36:["runner","mint","#9c143a","#f32945","#ff786b"], // Strawberry
  37:["bush","blue","#27245d","#4654b8","#969fff"], // Blueberry
  38:["bush","olive","#c87310","#ffd622","#fffa86"], // Lemon
  39:["bush","mint","#930d3f","#d51a3a","#ff6671"], // Cherry
  40:["climb","violet","#4f1863","#9f39ac","#e498fd"], // Grapes
  41:["runner","lime","#135238","#2ca747","#b4ef4a"], // Watermelon
  42:["reed","mint","#a75010","#ffa424","#ffea66"], // Pineapple
  43:["bush","lime","#d74214","#ff8a19","#ffdf45"], // Mango
  44:["climb","olive","#754120","#b7763d","#f0bb71"], // Kiwifruit
  45:["reed","olive","#65311e","#9f5c33","#e89c56"], // Coconut
  46:["climb","blue","#531c56","#a04582","#fc97ab"], // Passionfruit
  47:["runner","mint","#b81958","#ff3786","#ff88ad"], // Dragon Fruit
  48:["bush","olive","#73600b","#b8ab17","#f5eb78"], // Durian
  49:["root","mint","#205d23","#66b92f","#ccf172"], // Wasabi
  50:["potato","violet","#241735","#503653","#927299"], // Black Truffle
  51:["bulb","violet","#5b248b","#a957e6","#f7a8ff"], // Saffron
  52:["bush","blue","#9e0929","#f23511","#ffaa23"], // Ghost Pepper
  53:["runner","blue","#27276e","#5554d5","#76fffa"], // Moon Melon
  54:["root","lime","#b95805","#ffb019","#ffff83"], // Golden Carrot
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
const soil=['#542028','#813323','#b74f22','#ed8333','#ffbd51'];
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
  const green=greens[palette];
  const [seed,leaf,tilt,offset,bloom]=habit[id] || habit[2];
  const flesh=['#251829',shade,body,shine,'#fff6c9',green[1],green[3],'#ee8821','#ffe878'];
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
    // The left leaf catches direct sun. Its twin sits in the stem's shade.
    const tones=right?[green[0],green[1],green[2],green[2],green[3]]:green;
    stamp(rows,right ? x : x-rows[0].length+1,y-rows.length+1,tones,right);
  }
  const bulb=['root','bulb','potato','fern'].includes(kind) || id===29;
  const tall=['corn','reed','spear','bulb'].includes(kind);
  const trailing=kind==='runner' || kind==='climb';
  const stemX=20+tilt;
  const tip=20-2*s;
  stamp(['...0000000000...','.00333221223200.','0232111001122210','011000....000110'],13,25,soil);
  for(let y=26;y>=tip;y--){
    const x=20+Math.round(tilt*(26-y)/(26-tip));
    px(x-1,y,green[0],3);px(x,y,bloom==='red'?shade:green[2]);
  }
  if(s<2){
    frond(seed,20,22);
    frond(s?leaf:seed,21,tilt>0?21:23,true);
    if(s)frond(leaf,stemX,tip+1,tilt>0);
    if(s===0 || trailing || tall)motif(buds[bloom],stemX,tip-2,flesh,px);
    if(s && trailing){
      px(26,22,green[1],5);px(29,21,green[2],2);
      motif(buds[bloom],30,21,flesh,px);
    }
    stamp(['.00.','0320','0110'],16,24,flesh);
    return;
  }
  const lift=tall?1:3;
  frond(leaf,stemX,tip+lift);
  frond(leaf,stemX+1,tip+lift+2,true);
  if(s>=3){
    frond(tall?'upright':seed,18,21);
    frond(tall?'blade':leaf,23,20,true);
  }
  if(trailing){
    frond('low',16,26);
    frond('low',25,25,true);
    motif(buds.curl,6,22,flesh,px);
  }else{
    frond(tall?'blade':seed,19,26);
    frond(tall?'blade':seed,22,25,true);
  }
  const side=offset>0?-1:1;
  const reach=s>=3?9:5;
  for(let i=1;i<=reach;i++){
    const y=21-s+Math.floor((reach-i)/2);
    px(21+side*i,y,green[0],1,2);
    px(21+side*i,y,green[2]);
  }
  motif(buds[bloom],21+side*reach,20-s,flesh,px);
  if(s>=4)motif(buds[bloom],stemX,tip+1,flesh,px);
  const fruit=hearts[id] || hearts[2];
  const base=bulb?28:kind==='floret'?20:trailing?27:25;
  if(s===2){
    motif(buds[bloom],20,22,flesh,px);
    stamp(['.00.','0320','.11.'],19,24,flesh);
  }else{
    // Roots break the soil gradually. Hanging fruit fills out from the calyx.
    const count=s===5?fruit.length:Math.ceil(fruit.length*(s===3?.55:.8));
    if(!bulb && s===5 && Math.abs(offset)>=3)motif(fruit,20-offset*2,23,flesh,px);
    motif(fruit.slice(0,count),21+offset,base-(bulb?0:fruit.length-count),flesh,px);
    if(s===5 && !offset) {
      frond('baby',17,27);
      frond('baby',24,27,true);
    }
  }
  px(14,27,soil[3],2);px(25,27,soil[2],3);
}
