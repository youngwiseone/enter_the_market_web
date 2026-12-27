import { skillAt } from '../sim/garden_unlocks.js';

// Night market stage. Each background and prop uses a 160-pixel-wide grid.
const ink='#17142e', gold='#ffc655', light='#fff7b6', red='#ff5945';
const props={
  heart:['..kkk...kkk..','.krrrk.krrrk.','krwwrrkrrrrrk','krwrrrrrrrrrk','krrrrrrrrrrRk','krrrrrrrrrRRk','.krrrrrrrRRk.','..krrrrrRRk..','...krrrRRk...','....krRRk....','.....kRk.....','......k......'],
  crate:['kkkkkkkkkkkkkkkk','kyyyyyyyyyyyyyyk','kooyyooooooyyook','kkkoyykkkoyyokkk','kyyyoyyyoyyoyyyk','koooooyyyyooooRk','kkkkkoyyyyokkkkk','kyyyoyyoyyoyyyyk','koooyyoooyyoooRk','kkoyykkkkoyyokkk','kyyyyyyyyyyyyyyk','koooooooooooooRk','kkkkkkkkkkkkkkkk'],
  passenger:['....kkk....','...kgggk...','..kgwwggk..','..kgggggk..','..kgggggk..','...kkkgk...','......gkkk.','..kkkgggggk','.kgggggggk.','..kkkggkk..','.....kgk...','kkkkkkkkkkk','kwwwwwwwwwk','kryyyyyyyrk','.krrrrrrrk.','.kroooook..','..kkkkkk...'],
  compost:['....gg...gg..','...gwgg.gwg..','....gggggg...','..kkkkgkkkk..','.kwwwwwwwwwk.','..kyyyyyyyk..','..koooooook..','.koyyygyyyok.','.kyyggggyyrk.','koyygwgwwyyrk','koyyyggywyyrk','koyyyggyyyyrk','kroooooooorrk','.kkkkkkkkkkk.'],
  cart:['kk...............','kykk.............','.kyk.kk..kk..kk..','..kykrykkyykkryk.','..kroooooooooook.','...kyyyyyyyyyyyk.','...krrrrrrrrrrrk.','...kyyyyyyyyyyyk.','....kkkkkkkkkkk..','....koook.koook..','....koyok.koyok..','....koook.koook..','.....kkk...kkk...'],
  receipt:['kkkkkkkkkkkk','kwwwwwwwwwwk','kwwRRRwwRRwk','kwwwwwwwwwwk','kwppppppppwk','kwwwwwwwwwwk','kwppppwppwwk','kwwwwwwwwwwk','kwppppppppwk','kwwwwwwwwwwk','kwwwwRRRRwwk','kwwwwwwwwwwk','kwkwkwkwkwkk','k.k.k.k.k.k.'],
  apron:['....kkk....','...kpppk...','..kpk.kpk..','..krkkkrk..','..krwwwrk..','..krrrrrk..','kkkryyyrkkk','krkrrrrrkrk','kkrwwwwwrkk','.krwrrrwrk.','.krwwwwwrk.','krrrrrrrrrk','kwwwwwwwwwk','kkkkkkkkkkk'],
  key:['..kkkkk..','.kwwyyyk.','kwwyyyyrk','kwykkkyrk','kyyk.kyrk','krykkkyyk','kryyyyyyk','.krryyrk.','..kwyyk..','..kwyykkk','..kwyyyyk','..kwyrkkk','..kwyykk.','..kwyyyk.','..krrrkk.','...kkk...'],
  lamp:['....kkk....','...kyyyk...','..kkkkkkk..','.krrrrrrrk.','krryyyyyrrk','kryywwwyyrk','krywwwwwyrk','krywwwwwyrk','kryywwwyyrk','krryyyyyrrk','.krrrrrrrk.','..kkkkkkk..','....kyk....','...kryrk...','...kryrk...'],
  ticket:['.kkkkkkkkkkkkkkk.','kyyyyyyyyyyyyyyyk','kyrwwwwwwwrwywryk','kwrwwrwrwwrwywryk','.kwwrrwrrwwwywkk.','kwrwwrwrwwrwywryk','kyrwwwwwwwrwywryk','kyyyyyyyyyyyyyyyk','.kkkkkkkkkkkkkkk.'],
  soup:['.....k..k.....','....kwk..k....','.....kwkwk....','...k..kwk.....','..kkkkkkkkkk..','.koyygyywyyok.','kowyrwwryggyok','kwwwwwwwwwwwwk','kppwwppwwppwwk','.kppppppppppk.','..kwwwwwwwwk..','...kkkkkkkk...','....kwwwwk....','....kkkkkk....'],
  seed:['....kkk....','..kkgggk...','.kgwwggk...','.kgggggk...','..kkgkk.kk.','....kgkkggk','....kgggwwk','....kgkkgk.','....kgk.k..','..kkkykk...','.kywyyrk...','.kyyyrrk...','..kkkkk....']
};
const paint={R:'#9f3033',k:ink,p:'#837497',w:'#fff5c2',r:red,y:gold,g:'#80ef62',o:'#bf4232'};

export function paintStage(c,chapter,level,shot,tick) {
  const prize=shot===chapter.shots.length;
  const place=chapter.place;
  const prop=prize ? skillAt(level).prop : chapter.prop;
  const farm=place==='farm', dock=place==='dock', market=place==='market', stall=place==='stall';
  const bob=Math.round(Math.sin(tick*.6));
  const r=(color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
  const disc=(color,x,y,b)=>{
    for(let i=-b;i<=b;i++) {
      const a=Math.floor(Math.sqrt(b*b-i*i));
      r(color,x-a,y+i,2*a+1);
    }
  };
  const signal=level===7 || level===27 || level===31;
  const pulse=signal && (tick%18<3 || (tick%18>=5 && tick%18<8));
  const sky=level<6||level>=28
    ? ['#323069','#674882','#bf5b85','#ff8878','#ffc784']
    : ['#111636','#232558','#393777','#745299','#e68199'];
  sky.forEach((color,i)=>r(color,0,10*i,160,10));
  for(let i=1;i<45;i++) {
    const x=(i*53)%160, y=i*i%37;
    r(i%3?'#e4bfe7':light,x,y);
    if((i+tick)%23===0){r(light,x-1,y,3);r(light,x,y-1,1,3);}
  }
  disc('#ffa763',85,24,12);disc('#ffe58c',85,23,11);disc(light,84,22,10);
  for(let i=0;i<15;i++) {
    const x=(i*49+Math.floor(tick/5))%190-30,y=11+i*13%26;
    r(sky[3],x,y,17);r(sky[2],x+4,y-1,10);r(sky[2],x+7,y-2,4);
  }
  for(let x=0;x<160;x++) {
    const y=Math.floor(37+7*Math.sin(x*.087)+2*Math.sin(x*.31));
    r('#413466',x,y,1,51-y);
    const z=Math.floor(43+4*Math.sin(x*.12)+Math.sin(x*2));
    r('#19234e',x,z,1,51-z);
    if(x%7===0) r((level>=7 && (tick%18<4 || shot===2))?light:gold,x,z+2,2);
  }
  r('#3767a9',0,51,160,35);r('#234581',0,58,160,28);r('#202a5c',0,70,160,16);
  for(let i=0;i<155;i++) {
    const x=(i*87+i*i*2+Math.floor(tick/2))%162, y=51+i*19%35;
    r(Math.abs(x-83)<(y-47)*.39 ? (i%3?gold:light):i%2?'#589cc6':'#272e64',x,y,1+i%7);
  }
  function bulb(x,y,lit=true) {
    r(ink,x-2,y-1,5,8);r(lit?'#b62d48':'#46254a',x-3,y,7,6);
    r(lit?red:'#634362',x-2,y,5,5);
    if(lit){r(gold,x-1,y,3,5);r(light,x-1,y+1,2,3);}
    r(ink,x,y+7,1,3);
  }
  if(farm) {
    for(let x=0;x<160;x+=5)disc('#17464c',x,57+Math.sin(x*.3)*2,8);
    r('#3d865a',0,63,160,25);
    for(let x=0;x<160;x+=12) {
      r(ink,x,56,6,14);r('#cd744c',x+1,56,4,12);r(gold,x+1,56,4);
      r(ink,x,60,12,5);r('#9d5045',x,61,12,3);r('#ffc767',x,61,12);
      r('#acc74a',x,70+x%8,3);r('#f9ad74',x+6,73+x%9,2,2);
    }
  }
  if(dock || place==='sea' || market) {
    const x=market?59:97+shot*4, y=58+bob;
    r(ink,x-32,y-1,64,4);r(gold,x-31,y,62);
    for(let j=0;j<11;j++) {
      r(ink,x-31+j,y+j+2,62-2*j);
      if(j<9)r(j%3?'#bc5842':'#873345',x-29+j,y+j+2,58-2*j);
    }
    r(ink,x+12,y-26,3,25);r('#bc6545',x+13,y-26,1,25);
    for(let j=0;j<12;j++)r(j<3?light:red,x+15,y-26+j,17-j);
    bulb(x+12,y-13);
    if(prop==='bean') for(let i=-22;i<0;i+=4){
      r('#349053',x+i,y-8,2,7);disc('#7ec243',x+i,y-9+i%4,3);r('#eaff66',x+i,y-10+i%4,2);
    }
  }
  if(stall||market||dock||place==='shore') {
    const y=stall||market?68:74;
    r(ink,0,y,160,18);
    for(let i=0;i<160;i+=11){
      r('#884052',i,y+1,10,15);r('#d57957',i,y+1,10,2);r('#662c43',i+2,y+4,2,8);
      if(i%3===0){r(ink,i,y-7,6,18);r('#ad584a',i+1,y-6,4,16);r(gold,i+1,y-6,4);}
    }
  }

  if(stall||market) {
    const x=market?66:52;
    r(ink,x,24,97,46);r('#783646',x+4,26,89,38);
    r('#311d39',x+7,30,83,28);
    for(let i=0;i<10;i++) {
      const a=x+i*10-2;
      for(let j=0;j<10;j++) r(i%2?red:light,a+4-Math.floor(j*.4),16+j,10);
      r(i%2?'#b82640':'#efa658',a,26,10,5);
      r(i%2?'#982241':'#d36740',a+1,31,8,2);
      r(i%2?'#652d40':'#924142',a,57,10,10);
    }
    r(ink,x-2,54,101,4);r(gold,x-1,54,99,2);
    for(let i=0;i<9;i++) {
      const a=x+9+i*9;
      disc([red,gold,'#8ecc42'][i%3],a,50,4);r(light,a-2,48,2,2);
      r('#52944b',a,45,4,2);
    }
    bulb(x+6,35);bulb(x+89,35);
    if(level===4 && !shot)for(let j=0;j<20;j++)r(j%2?'#694059':'#472949',x+2,31+j,92);
  }
  if(place!=='sea' && (level>=6||dock)) {
    for(let i=0;i<160;i++) r(ink,i,3+8*Math.sin(i*Math.PI/160));
    for(let i=5;i<160;i+=16) bulb(i,5+8*Math.sin(i*Math.PI/160),level!==6||i===85);
  }
  if (level===19 && shot<2) {
    for(let i=0;i<12;i++) {
      const x=(i*73+tick)%215-52;
      r(i%2?'#9392bc':'#676f9f',x,25+i*5,52,2);
      r('#969bc4',x+11,24+i*5,26,1);
    }
  }
  if (signal && shot>=1) {
    const lamps=level===7 ? [126] : [78,95,112,129,146];
    for(const x of lamps) {
      const bright=pulse || shot>=2;
      if(bright) {
        disc('#ff8142',x,44,5);
        disc(light,x,44,3);
        r(light,x-8,44,17);r(light,x,36,1,17);
      } else disc(gold,x,44,1);
    }
  }
  if(prop==='clock' && shot===1) {
    const x=113,y=43;
    disc(ink,x,y,26);disc(gold,x,y,24);disc(ink,x,y,21);disc(light,x,y,19);
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/6;
      r(ink,x+16*Math.sin(a)-1,y-16*Math.cos(a)-1,3,3);
    }
    r(ink,x-1,y-11,3,12);
    const angle=(12+Math.floor(tick/8))*Math.PI/30;
    for(let d=0;d<=14;d++) r(red,x+Math.sin(angle)*d-1,y-Math.cos(angle)*d-1,3,3);
    disc(ink,x,y,2);
  }
  if(level===24 && shot===2) {
    // Cut to the waterline as the railing gives way.
    for(let x=0;x<160;x++) {
      const y=58+Math.round(3*Math.sin((x+tick*2)/6));
      r('#244498',x,y,1,86-y);r('#539de4',x,y,1,9);r('#afffff',x,y,1,3);
    }
    for(let i=0;i<46;i++) {
      const t=((tick+i*7)%17)/17;
      const x=113+(i%2?1:-1)*(i%7+44*t);
      const y=69-(144+i%6*13)*t*(1-t);
      disc('#85eeff',x,y,1+i%4);r('#f4ffff',x-1,y-1,2,2);
    }
  }
  if (prize) {
    // Two-tone sunburst behind the move reveal.
    for(let y=0;y<86;y++) {
      // Draw continuous runs along each ray in a single call.
      let start=0,bright;
      for(let x=0;x<=160;x++) {
        const next=Math.sin(21*Math.atan2(y-43,x-113)+tick*.3)>0;
        if(x && (x===160 || next!==bright)) {
          r(bright?'#1e7138':'#0d432a',start,y,x-start);
          start=x;
        }
        bright=next;
      }
    }
    disc(gold,113,43,33);disc(ink,113,43,31);
  }
  if (level===23 && shot===2) {
    // The answer to the rent question.
    drawProp(props.heart,2);
  } else if (prop==='open' && shot===2) {
    r(ink,85,26,60,26);r(gold,86,27,58,24);r('#a3283e',87,28,56,22);
    const glyphs=['11111001100110011111','11101001111010001000','11111000111010001111','10011101111110111001'];
    glyphs.forEach((g,n)=>[...g].forEach((bit,i)=>{
      if(bit==='1')r(light,87+n*15+i%4*3,32+Math.floor(i/4)*3,3,3);
    }));
  } else if(props[prop] && (prize || (chapter.shots[shot][0]!=='Crow' && !(signal && shot>=1) && (shot || prop==='lamp')))) {
    drawProp(props[prop],shot>=2?3:2);
  }
  function drawProp(grid,scale) {
    const left=113-Math.floor(grid[0].length*scale/2),top=43-Math.floor(grid.length*scale/2)+bob;
    grid.forEach((row,y)=>[...row].forEach((k,x)=>{
      if(paint[k])r(paint[k],left+x*scale,top+y*scale,scale,scale);
    }));
    for(let i=0;i<4;i++){
      const x=113+(i%2?1:-1)*(22+((i*11)%8)),y=26+i*11;
      const m=(tick+i)%4;
      r(light,x-m,y,1+m*2);r(light,x,y-m,1,1+m*2);
    }
  }
  if(level===1 && !shot)r('#060815',0,0,160,86);
}
