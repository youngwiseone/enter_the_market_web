// Painted at the same resolution as the crop grid. Keep the left gangway
// clear for the pet and the full 3 × 3 net area clear for pointer input.
const ink='#201831', timber='#733941', amber='#e99a51', flame='#ffa144', light='#ffedab';
export function paintDeck(box,stamp,height=120) {
  box('#145489',0,0,160,height);
  for(let y=0;y<height;y+=3){
    box('#359aca',0,y,7); box('#359aca',153,y+1,7);
    box('#97f4ef',y%4,y,2);box('#97f4ef',156-y%3,y,2);
  }
  for(let y=0;y<height;y++){
    const gap=height>120?1:4+Math.floor(Math.pow(2*y/height-1,6)*15);
    box('#b1ffff',gap-2,y,164-2*gap);
    box(ink,gap,y,160-2*gap);
    box(y%8===0?timber:y%8===1?amber:'#b9613d',gap+3,y,154-2*gap);
    if(y%8===2) for(let x=11+(y%16===2?0:10);x<150;x+=20){
      box(timber,x,y,2);
      box('#d67c41',x+3,y,6);
      box('#914536',x+4,y+3,8);
    }
    if(y%5!==0) for(const x of [gap+1,157-gap])box('#ffce79',x,y,2);
  }
  for(const y of [8,height-11]){
    box(ink,12,y,136,4);box(amber,13,y+1,134);
    for(let x=14;x<148;x+=22){
      box(ink,x,y-4,5,7);box(amber,x+1,y-3,3,5);box(light,x+1,y-3,3);
    }
  }
  const belt=['...00000...','..0222220..','.021111120.','02110001120','0210...0120',
              '0210...0120','0210...0120','02110001120','.021111120.','..0222220..','...00000...'];
  for(const [x,y] of [[5,40],[144,70],[114,height-11]]){
    stamp(x,y,[ink,'#e9483e',light],belt);
    box(light,x+1,y+5,2,2);box(light,x+8,y+5,2,2);
    box('#f14539',x+4,y+1,3,2);box('#f14539',x+4,y+8,3,2);
  }
  for(const x of [8,146]) for(const y of [21,57,88]){
    if(x===8 && y===88)continue;
    box(ink,x,y,6,8);box(flame,x+1,y+2,4,4);box(light,x+2,y+2,2,4);
  }
  // A small cushion by the port rail.
  if(height===120){
    box(ink,1,108,15,5);box('#be3343',2,108,13,4);box('#ffba6e',3,108,11);
  }
  // A moon pool with a recessed lip. The ropes meet exactly on tile seams.
  box(ink,15,10,130,100);
  box('#e99a51',16,11,128,98);
  for(let row=0;row<3;row++)for(let col=0;col<3;col++){
    const x=17+42*col,y=12+32*row;
    box('#0d315a',x,y,42,32);
    box('#125383',x+1,y+2,40,29);
    box('#146d95',x+2,y+4,38,24);
    for(let v=3;v<31;v++)for(let u=2;u<41;u++){
      const depth=Math.min(v-3,30-v,u-2,40-u);
      if((u+v)%8===0 || (u-v)%8===0)
        box(depth<3?'#4dacc1':'#2586aa',x+u,y+v);
    }
    for(let i=0;i<5;i++){
      const u=x+4+(i*13+row*9+col*5)%29,v=y+4+(i*7+col*9+row*3)%24;
      box('#57c9d6',u,v,3+i%3);box('#a1fafa',u+3,v-1,2);
    }
    box('#cea560',x,y,42);box('#cea560',x,y,1,32);
    for(let i=2;i<42;i+=4)box('#fff2ab',x+i,y,2);
    for(let i=2;i<32;i+=4)box('#fff2ab',x,y+i,1,2);
  }
  for(let y=12;y<=108;y+=32)for(let x=17;x<=143;x+=42){
    stamp(x-2,y-2,[ink,'#e34731','#fffcd2'],['.000.','02110','02220','01110','.000.']);
  }
}

export function paintBay(canvas) {
  const w=canvas.width=400,h=canvas.height=230;
  const ctx=canvas.getContext('2d');
  const box=(color,x,y,a=1,b=1)=>{
    ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),a,b);
  };
  const noise=i=>Math.abs(Math.sin(i*339.93)*8720)%1;
  const sky=['#141432','#1e1c48','#2c2259','#3c296a','#583374','#86427b','#b15577','#dc6b73','#ff925f','#ffbb66'];
  sky.forEach((color,i)=>box(color,0,i*13,w,13));
  for(let i=0;i<145;i++){
    const x=noise(i)*w,y=noise(i+1000)*82;
    box(i%3?light:'#e399c4',x,y);
    if(!(i%13)){box('#eed4bf',x-1,y,3);box(light,x,y-1,1,3);}
  }
  for(let y=-22;y<=22;y++){
    const r=Math.floor(Math.sqrt(484-y*y));
    box(y>8?'#ffb55a':'#ffde83',71-r,85+y,2*r+1);
  }
  for(let i=0;i<36;i++){
    const x=noise(i+7)*w,y=noise(i+8)*76+22;
    const band=Math.floor(y/13);
    box(sky[band-1],x,y,38,2);box(sky[band-1],x+8,y-2,21,3);
    box(sky[band+1],x-4,y+2,30);
  }
  for(let x=0;x<w;x++){
    const ridge=113+8*Math.sin(x*.09)+4*Math.cos(x*.31)+noise(x)*3;
    box('#623966',x,ridge,1,27);
    const shore=122+3*Math.cos(x*.15)-noise(x)*4;
    box('#2b2250',x,shore,1,16);
    if(noise(x)>.62)box(flame,x,shore+3,2);
  }
  // The harbour beacon above two rows of lit windows.
  for(let i=0;i<27;i++)box(i%10<5?'#d88170':'#662951',321-Math.floor(i/7),91+i,7+Math.floor(i/7)*2);
  box(ink,318,83,13,10);box(flame,320,84,9,6);box(light,322,84,4,6);
  for(let i=0;i<8;i++)box(ink,324-i,75+i,i*2+1);
  box(light,312,87,24);
  const sea=['#a95c76','#724379','#453579','#363474','#2c3068','#26255c','#201c46'];
  sea.forEach((color,i)=>box(color,0,127+i*15,w,15));
  for(let i=0;i<1600;i++){
    const x=noise(i+32)*w,y=127+noise(i+600)*104;
    const beam=Math.abs(x-71)<noise(i)*32+1 || Math.abs(x-324)<noise(i)*10;
    box(beam?(i%3?flame:light):i%3?'#8464a4':'#2d2558',x,y,1+Math.floor(noise(i+4)*10));
  }
}
