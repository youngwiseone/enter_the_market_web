// Original 32px produce sprites. Regenerate with node js/dev/orchard_art.mjs.
import { writeFileSync,readFileSync } from 'node:fs';
import { deflateSync,crc32 } from 'node:zlib';
import { cultivars } from '../ui/garden_growth_art.js';
const word=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;};
function chunk(name,data=Buffer.alloc(0)){
  const body=Buffer.concat([Buffer.from(name),data]);
  return Buffer.concat([word(data.length),body,word(crc32(body))]);
}
function png(rows){
  const lines=rows.map(row=>Buffer.concat([Buffer.of(0),Buffer.from(row.flatMap(c=>c?
    [...Buffer.from(c.slice(1),'hex'),255]:[0,0,0,0]))]));
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([word(rows[0].length),word(rows.length),Buffer.of(8,6,0,0,0)])),
    chunk('IDAT',deflateSync(Buffer.concat(lines))),chunk('IEND')]);
}
const ink='#29152e',shine='#fff8cf',lime='#b5e740',leaf='#389d38',pine='#13572f',
  bark='#703324',gold='#ffca35',toast='#c36521',milk='#f6dfae',sky='#9ffbf6',mint='#20b38a';
function sprite(id){
  const p=Array.from({length:32},()=>Array(32).fill(null));
  const dot=(x,y,c)=>{p[Math.round(y)][Math.round(x)]=c;};
  function line(x,y,a,b,c){
    const n=Math.max(1,Math.abs(x-a),Math.abs(y-b));
    for(let i=0;i<=n;i++)dot(x+(a-x)*i/n,y+(b-y)*i/n,c);
  }
  function mark(x,y,pattern,colors){
    pattern.split('/').forEach((row,j)=>[...row].forEach((key,i)=>{
      if(key!=='.')dot(x+i,y+j,colors[key]);
    }));
  }
  function sprig(x,y,dir=1){
    for(let i=0;i<8;i++){
      const h=[1,2,3,3,3,2,2,1][i],v=y-Math.floor(i*.55);
      line(x+i*dir,v-h+1,x+i*dir,v,pine);
      if(i && i<7)dot(x+i*dir,v-h+1,i<3?leaf:lime);
      if(h===3)dot(x+i*dir,v-1,leaf);
    }
  }
  function stem(x,y,tx,ty){
    line(x,y,tx,ty,bark);line(x+1,y,tx+1,ty,pine);
  }
  const [,,dark,body,light]=cultivars[id];
  function fruit(x,y,rx,ry,tones=[dark,body,light],tilt=0){
    for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){
      const u=i/(rx+.35),v=j/(ry+.35),d=u*u+v*v;
      if(d>1)continue;
      const l=u*.7+v*.95+d*.43;
      dot(x+i+tilt*j,y+j,tones[l>.83?0:l<-.44?2:1]);
    }
  }
  function glint(x,y,c=shine){line(x,y+1,x+1,y,c);dot(x+2,y,c);}
  function berry(x,y,r){
    fruit(x,y,r+1,r+1,[ink,ink,ink]);fruit(x,y,r,r);glint(x-2,y-2);
  }
  switch(id){
    case 36: // layered calyx, individual seeds
      fruit(15,15,10,7);
      for(let j=0;j<10;j++){
        line(7+j,17+j,23-j,17+j,dark);
        if(j<7)line(8+j,17+j,20-j,17+j,body);
      }
      glint(8,13);
      for(const [x,y] of [[13,14],[18,13],[22,15],[9,17],[15,17],[19,18],[13,21],[17,22]]){
        dot(x,y+1,dark);dot(x,y,gold);
      }
      stem(15,10,16,5);sprig(15,11,-1);sprig(15,11);
      mark(10,10,'..121211.../.12111211../22..12..22./....2......',[pine,leaf,pine]);break;
    case 37:
      sprig(18,10);sprig(16,11,-1);
      for(const [x,y] of [[16,12],[10,19],[21,19]]){
        berry(x,y,6);mark(x-2,y-4,'1.1.1/.000./10001/.0.0.',[ink,light]);
        dot(x+3,y+1,light);
      }break;
    case 38:
      stem(22,10,24,7);sprig(23,10,-1);
      fruit(16,17,9,8,undefined,-.54);
      fruit(6,23,2,2);fruit(25,11,2,2);glint(12,12);
      for(const [x,y] of [[13,20],[20,19],[16,22],[22,17]])dot(x,y,toast);
      break;
    case 39:
      stem(9,18,17,6);stem(21,15,17,6);sprig(18,8);
      berry(21,17,6);berry(10,20,6);
      line(9,16,11,16,dark);line(13,22,14,20,light);glint(6,18);break;
    case 40:
      stem(16,11,17,5);sprig(16,11,-1);sprig(16,11);
      for(const [x,y] of [[16,24],[12,19],[20,19],[9,13],[23,13],[16,12],[16,17]])berry(x,y,4);
      break;
    case 41:
      fruit(14,16,11,10);
      for(let j=-9;j<=8;j++){
        const bend=Math.round(j*j*.05);
        for(const x of [6+bend,11+Math.floor(bend*.5),17-bend,22-bend]){
          if(p[16+j][x])dot(x,16+j,j%5===0?leaf:pine);
        }
      }
      glint(8,10);stem(14,6,16,4);
      mark(13,16,'0000000000000000/1233333333333321/.12303303303321./..123333333321../...1233033321.../....12333321..../.....112211...../.......11.......',[ink,leaf,shine,'#f44151']);
      break;
    case 42:
      for(let i=-2;i<=2;i++){
        line(15,15,15+i*4,3+Math.abs(i)*2,pine);
        line(16,14,16+i*4,4+Math.abs(i)*2,leaf);
        line(15,14,15+i*3,7+Math.abs(i),lime);
      }
      fruit(16,20,8,8);
      for(let j=13;j<27;j+=4)for(let x=10+((j-13)%8?2:0);x<=22;x+=4){
        if(p[j][x]){line(x-1,j,x,j+1,toast);dot(x+1,j,dark);dot(x,j-1,shine);}
      }break;
    case 43:
      sprig(12,8);stem(12,10,10,6);
      fruit(15,16,9,10,undefined,.2);fruit(21,22,5,4);
      for(let y=9;y<16;y++)line(14,y,17+(y-9),y,y<11?leaf:y<14?lime:gold);
      glint(9,11);line(8,13,8,15,shine);break;
    case 44:
      fruit(12,14,8,10,undefined,.3);glint(7,9,milk);
      for(let y=11;y<=21;y+=3)dot(9,y,bark);
      fruit(20,19,9,8,[bark,body,toast]);fruit(20,19,8,7,[pine,leaf,lime]);
      fruit(20,19,6,5,[leaf,lime,lime]);fruit(20,19,3,2,[milk,shine,shine]);
      for(let i=0;i<12;i++)dot(20+5*Math.cos(i*.524),19+4*Math.sin(i*.524),ink);
      break;
    case 45:
      fruit(14,15,10,10);
      for(let i=0;i<3;i++)fruit(8+i*3,11-(i%2)*3,1,1,[ink,ink,bark]);
      fruit(20,21,9,6,[bark,body,light]);fruit(20,19,9,5,[milk,shine,shine]);
      fruit(20,19,6,3,['#6b3950','#b28c89',milk]);break;
    case 46:
      sprig(15,10);fruit(12,15,9,9);glint(7,10);
      fruit(20,20,9,8);fruit(20,20,8,7,[milk,shine,shine]);fruit(20,20,7,6,[toast,gold,light]);
      for(let i=0;i<14;i++){
        const a=2.4*i,r=1.5+Math.sqrt(i)*1.25,x=20+r*Math.cos(a),y=20+r*.8*Math.sin(a);
        dot(x,y,ink);dot(x,y-1,gold);
      }break;
    case 47:
      fruit(16,17,9,10);glint(12,12);
      for(const [x,y,dx,dy] of [[16,9,-1,-5],[19,10,4,-5],[12,11,-5,-4],[10,16,-6,-3],[16,17,-2,-5],[21,17,5,-6],[11,22,-6,-3],[17,24,-2,-4],[22,23,5,-4]]){
        line(x-1,y,x+dx,y+dy,dark);line(x,y,x+dx,y+dy,leaf);line(x+1,y-2,x+dx,y+dy,lime);
      }break;
    case 48:
      stem(16,10,19,4);sprig(18,8,-1);
      fruit(16,17,10,9);
      for(let y=9;y<28;y+=4)for(let x=4+((y-9)%8?2:0);x<=27;x+=4){
        if(p[y][x])mark(x-2,y-3,'..3../.32../.321./32111/.110.',[dark,dark,body,light]);
      }break;
    case 49:
      sprig(18,11,-1);sprig(19,10);sprig(12,12,-1);
      stem(17,15,18,5);
      for(let i=0;i<6;i++){
        fruit(19-i*2,14+i*2,6-Math.floor(i*.65),3);
        line(15-i,14+i*2,20-i,15+i*2,i===0?lime:light);
      }
      line(7,26,4,27,milk);break;
    case 50:
      fruit(15,17,11,9);
      for(let j=10;j<25;j+=4)for(let x=5+(j%8?1:0);x<26;x+=5){
        if(p[j][x])mark(x-2,j-1,'.231./32111/21100/.110.',[ink,dark,body,j<16?light:body]);
      }
      mark(11,11,'..3../.321./32111/.110.',[ink,dark,light,milk]);break;
    case 51:
      for(let x=8;x<=24;x+=4)line(16,27,x,16-Math.abs(x-16),pine);
      for(const [x,y,s] of [[9,14,2],[23,13,-2],[12,11,1],[20,11,-1],[16,9,0]]){
        fruit(x,y,3,7,undefined,s*.25);line(x,y-3,16,20,light);
      }
      for(let i=-1;i<=1;i++){line(16,17,16+i*3,10+Math.abs(i)*2,'#e22b23');dot(16+i*3,10+Math.abs(i)*2,gold);}
      line(16,18,16,26,leaf);sprig(16,25,-1);sprig(16,25);break;
    case 52:
      fruit(13,14,8,7);fruit(19,13,5,6);fruit(14,19,6,6);
      line(15,24,20,27,dark);line(20,27,23,25,body);
      line(14,23,20,26,body);glint(8,12);
      mark(10,6,'.....1..../...21112../..2121212./.21..2..12',[pine,leaf,pine]);
      stem(15,7,18,4);
      mark(23,4,'...2./..1../.11../..11./...1./..1..',[dark,milk,shine]);break;
    case 53:
      fruit(16,17,11,10);sprig(16,8);stem(15,8,13,4);
      for(let i=-9;i<10;i++)for(const x of [9,15,22]){
        const a=x+Math.round(Math.sin(i*.48+x)*1.4);
        if(p[i+17][a])dot(a,i+17,light);
      }
      fruit(17,16,6,6,[light,sky,shine]);fruit(19,14,5,5,[dark,body,body]);
      mark(18,11,'..1../.121./12121/.121./..1..',[light,sky,shine]);dot(11,20,shine);break;
    case 54:
      for(let i=0;i<3;i++){sprig(18+i*2,10-i*2);sprig(19+i*2,11-i*2,-1);}
      for(let j=0;j<18;j++){
        const x=19-Math.round(.7*j),r=Math.round((17-j)*.37);
        line(x-r,10+j,x+r,10+j,dark);
        line(x-r,10+j,x+Math.floor(r*.5),10+j,body);
        if(r>0)dot(x-r+1,10+j,light);
        if(r>1 && j%4===0)line(x,10+j,x+2,10+j,toast);
      }
      mark(5,6,'..0../.010./01010/.010./..0..',[gold,shine]);
      mark(13,12,'..1../.121./12121/.121./..1..',[light,light,shine]);break;
  }
  return p.map((row,y)=>row.map((v,x)=>v||([p[y+1]?.[x],p[y-1]?.[x],row[x-1],row[x+1]].some(Boolean)?ink:null)));
}
const items=JSON.parse(readFileSync(new URL('../../data/items.json',import.meta.url))).items;
for(const item of items.filter(i=>i.id>=36 && i.id<=54)){
  writeFileSync(new URL('../../resources/'+item.harvestImage,import.meta.url),png(sprite(item.id)));
}
