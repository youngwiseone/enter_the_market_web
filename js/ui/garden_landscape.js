import { drawVariant } from './garden_variants.js';

// One 160 x 120 field. Every bed is 42 x 32 pixels with its root at (21, 24).
// Neighbours share dirt. Only the exterior gets a grassy lip.
const width = 160, height = 120;
const sprites=new Map();

// Keep the original image as the drag source. Draw the on-field sprite at the
// terrain resolution and put its lowest visible row on the same planting line.
export function plantSprite(img,grade) {
  const tile=document.createElement('canvas');
  tile.width=42;
  // Four spare rows for headwear. The root stays on the same baseline.
  tile.height=36;
  tile.setAttribute('aria-hidden','true');
  tile.className='g-plant';
  function draw() {
    if (!img.naturalWidth) return;
    if (!sprites.has(img.src)) {
      const sprite=document.createElement('canvas');
      const size=img.naturalWidth===30 ? 30 : 32;
      sprite.width=sprite.height=size;
      const ctx=sprite.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(img,0,0,size,size);
      const pixels=ctx.getImageData(0,0,size,size).data;
      let bottom=size-1;
      for (;bottom>0;bottom--) {
        let visible=0;
        for (let x=0;x<size;x++) if (pixels[(bottom*size+x)*4+3]>120) visible++;
        if (visible>=2) break;
      }
      sprites.set(img.src,{ sprite, bottom, variants:new Map() });
    }
    const {sprite,bottom,variants}=sprites.get(img.src);
    if (!variants.has(grade)) {
      const result=tile.cloneNode();
      drawVariant(result.getContext('2d'),sprite,bottom,grade);
      variants.set(grade,result);
    }
    tile.getContext('2d').drawImage(variants.get(grade),0,0);
    img.style.visibility='hidden';
  }
  if (img.complete) draw();
  else img.addEventListener('load',draw,{once:true});
  return tile;
}
const dry = ['#673325','#914227','#ac5930','#c8763d','#e49951','#fac472'];
const wet = ['#442a2c','#592e28','#733922','#8e492a','#a5613a','#bb7752'];
const green = ['#285931','#418037','#6da83a','#94c93e','#bbdf56','#e0eb78'];
const wood = ['#4a332b','#81452e','#bf6930','#e49c4d','#ffdb80'];
const hash = (x,y) => {
  let n = Math.imul(x+69,0x27d4eb2d) ^ Math.imul(y+91,0x165667b1);
  n = Math.imul(n ^ n>>>15,0x85ebca6b);
  return (n ^ n>>>16) >>> 0;
};

export function drawLandscape(canvas,cells,level=1) {
  const pattern = cells.map(p=>!p ? '.' : p.growth && !p.quote && !p.dry ? 'w' : 'd').join('');
  const key=pattern+'-'+level;
  if (canvas.dataset.field===key) return;
  canvas.dataset.field=key;
  canvas.width=width;
  canvas.height=height;
  const ctx = canvas.getContext('2d');
  const box = (color,x,y,w=1,h=1) => { ctx.fillStyle=color;ctx.fillRect(x,y,w,h); };
  const stamp = (x,y,palette,rows) => rows.forEach((row,j)=>[...row].forEach((c,i)=>{
    if (c!=='.') box(palette[c],x+i,y+j);
  }));
  const plot = (x,y) => x<17 || y<12 || x>=143 || y>=108 ? '.' :
    pattern[Math.floor((y-12)/32)*3+Math.floor((x-17)/42)] || '.';
  const grass = (x,y) => {
    const r = hash(x,y);
    if (r%3===0) stamp(x,y,green,['..4..','3.2.4','2312.','.22..']);
    else stamp(x,y,green,['.4.','343','22.']);
  };

  box(green[3],0,0,width,height);
  // Small patches of clover, grasses and sunlit flecks.
  for (let k=0;k<370;k++) {
    const x=hash(k,1)%width, y=hash(k,2)%height;
    if (k%3===0) grass(x,y);
    else box(green[k%2?4:2],x,y,k%3+1);
  }
  for (let x=0;x<width;x++) {
    const edge = Math.min(x,width-1-x);
    for(let y=0;y<height;y++) {
      const r=hash(x,y);
      if (Math.min(edge,y,height-y)<3+r%5) box(green[1+(r%3)],x,y);
    }
  }
  // Low split-rail fence and the hedge behind it.
  for (let x=-6;x<width;x+=8) {
    stamp(x,-2,green,['..222222..','.24543432.','2343323431','1332223321','0121222110','.00111000.']);
  }
  box(wood[0],0,4,width,5);
  box(wood[3],0,5,width,2);
  box(wood[1],0,7,width);
  for (let x=3;x<width;x+=15) {
    stamp(x,0,wood,['.0000.','044430','043320','043320','033120','031120','033120','032120','032120','012110','.0000.']);
    grass(x+2,8);
  }
  function flowers(x,y,n) {
    stamp(x-2,y+2,green,['..1..','321.4','.2121','..11.']);
    stamp(x-2,y-2,['#9b5127','#ffe176',['#fffbe7','#fdaf41','#ff9fa9'][n]],
      ['..2..','.222.','22122','.202.','..2..']);
  }
  for(let i=0;i<26;i++){
    const x=i%2 ? 3+hash(i,5)%10 : 146+hash(i,5)%10;
    const y=7+Math.floor(i/2)*8+hash(i,4)%4;
    if(i%4===0) stamp(x-3,y,['#365133','#697064','#969688','#d3cd9d'],['..000..','.03320.','0322210','0122110','.00000.']);
    else if(i%3===1) flowers(x,y,i%2);
    else grass(x,y);
  }
  for(let x=1;x<160;x+=5){
    stamp(x,113+hash(x,0)%3,green,['..33...','.34432.','2323312','1211221','1101101','0000000','0000000']);
    if(hash(x,2)%2===0) flowers(x+1,112+hash(x,3)%5,hash(x,5)%3);
  }
  for (let y=11;y<=109;y++) for (let x=16;x<=144;x++) {
    const r=hash(x,y);
    const kind=plot(x,y);
    const u=(x-17+42)%42, v=(y-12+32)%32;
    if (kind==='.') {
      if (plot(x,y-1)!=='.' && r%4) box(green[1],x,y);
      continue;
    }
    const palette=kind==='w'?wet:dry;
    const left=plot(x-u-1,y)==='.' ? u : 99, right=plot(x+42-u,y)==='.' ? 41-u : 99;
    const top=plot(x,y-v-1)==='.' ? v : 99, bottom=plot(x,y+32-v)==='.' ? 31-v : 99;
    const dx=Math.min(left,right),dy=Math.min(top,bottom);
    const d=Math.min(dx,dy,dx+dy-4);
    const border=d-(hash(Math.floor(x/3),Math.floor(y/3))%2);
    if(border<0) continue;
    // Shallow horizontal furrows, interrupted by earth clods.
    const row=(v+Number(hash(Math.floor(x/6),y>>3)%5===0))%8;
    let shade=[1,2,3,3,3,2,2,2][row];
    if(r%9===0) shade+=r%2 ? 1 : -1;
    if(r%37===0) shade=4;
    if(u===0 || v===0) shade=1;
    if(border<3) shade=border===0 ? 0 : top<3 ? 1 : 3;
    if(border===0 && r%4===1) box(green[1],x,y);
    else box(palette[shade],x,y);
    if (top===1 && r%4===0) box(green[2],x,y,1,2);
    if (bottom===0 && r%4===1) grass(x-1,y-1);
  }

  // The stall key, a scrap of apron and the restored night-market lights.
  // Keep these on the fence line, clear of every planting target.
  if (level>=3) stamp(5,6,['#562534','#de8224','#ffda57','#ffffbf'],[
    '..000..','.03220.','.02010.','.02120.','..020..','..020..','..0220.','..020..','..0220.','...00..'
  ]);
  if (level>=4) {
    for (const x of [22,39,118,135]) {
      stamp(x,4,['#541e2c','#ae3045','#ff5855','#fff6c4'],[
        '0000000','0333220','0322210','.02210.','.02110.','..010..','...0...'
      ]);
    }
  }
  if (level>=6) {
    const lamps=[80,54,106,28,132,7,153];
    for(let x=6;x<=153;x++) box('#4a2433',x,1+Math.floor(2*Math.abs(Math.sin(x*Math.PI/26))));
    lamps.forEach((x,i)=>{
      const lit=level>=7 || !i;
      stamp(x-4,2,lit ? ['#5d2632','#c03931','#ff8629','#ffdc59','#fffad3'] :
        ['#3f2b37','#72515b','#956960','#c69675','#dcc79b'],[
        '...000...','..01110..','.0123210.','012343210','012343210','012343210','.0123210.','..01110..','...000...','....1....'
      ]);
    });
  }
  if(level>=8) for(let x=10;x<154;x+=12){
    const ink=['#ffc852','#fff8ae','#ff8288'][(x+Math.floor(x/12))%3];
    stamp(x,112,['#58312c',ink,'#fffedf'],['00100','.121.','.010.']);
  }
}
