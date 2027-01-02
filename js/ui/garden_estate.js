// Fourteen-pixel plots, viewed from the opposite bank.
const ink='#211734';
const palette={k:ink,b:'#553755',v:'#775480',p:'#bea0d7',a:'#975034',o:'#e98335',
  y:'#ffcd4b',w:'#fff2be',h:'#fffef0',r:'#ef3950',d:'#9b2540',l:'#9ada35',g:'#389743',
  f:'#1e5341',s:'#256596',t:'#4cbed0',i:'#bafaf2'};
const blocks=[
  ['..kkkkkkkkkk..','.khrhwrhwrhwk.','khrhwwrhwrhhwk','kdrdwwrdwwrdwk','.kkkbbkkbbkkk.','..kb...yy..k..','..kb.llrrg.k..','.kyyyyyyyyyyk.','.koaaaaoaaook.','.kakkkkkkakak.'],
  ['....kkk.......','...kllgk..kk..','..klrylgkkllk.','.klgyglgrglgk.','kglggrggglrgfk','kffrgffgrggffk','.kffffkkfffkk.','..kkbak.bak...','....kbk.kak...','...kllggggfk..'],
  ['.....kkk......','....kwitk.....','...kwiiitk....','..kwiitiiik...','.kwiitiiitik..','kwiiiiitiittk.','kstststsiststk','ksisgislsisisk','kstlslgfgldtsk','kffgggfggfffgk'],
  ['......kk......','....kkddkk....','..kkrrrdddkk..','kkrrrrrrddddkk','kbbbbbbbbbbbbk','.kwooyyoooobk.','.koakkkkkkokk.','.koakbaaaakbk.','.koakababakbk.','.kookbbbbbkbk.'],
  ['......y.......','.....kyk......','....kywyk.....','..kkhwwwwkk...','.kyyyyyyyyok..','khhhhhhhhhhhwk','.khbkwhbkhbkk.','.khbkwhbkhbkk.','.khbkwhbkhbkk.','kyyyyyyyyyyyok'],
  ['..yy..kk...yy.','.kyykkprrkyyk.','kwwkrrprrdkwwk','kprrrrprrrrdpk','khyhyhyhyhyhyk','..kkkyyykkk...','..kbkwrwkbk...','..kykyrykyk...','..kakdddkak...','.kyyyooyyyyk..'],
  ['......ky......','...kkkyykkk...','..kbvyhyyyvk..','..kpwwtwwtpk..','.kpyyyyhyyypk.','.kbwtswtswtbk.','.kbvssvssvvbk.','.kbwtswtswtbk.','.kbvvkyykvvbk.','kyyyyyyyyyyyok']
];
function stamp(c,grid,x,y){
  grid.forEach((line,j)=>[...line].forEach((key,i)=>{
    if(palette[key]){c.fillStyle=palette[key];c.fillRect(x+i,y+j,1,1);}
  }));
}
export function ownership(c,count,height){
  for(let i=0;i<count;i++)stamp(c,blocks[i],13+i*20,height-11);
}
export function panorama(canvas,count){
  canvas.width=160;canvas.height=90;
  const c=canvas.getContext('2d');
  const box=(color,...args)=>{c.fillStyle=color;c.fillRect(...args);};
  for(const [i,col] of ['#1b1740','#392765','#573779','#99508b','#e47d77','#ffd488'].entries())box(col,0,i*10,160,10);
  for(let j=-9;j<=9;j++){
    const a=Math.round(Math.sqrt(81-j*j));
    box('#ffe999',120-a,33+j,a*2,1);
  }
  for(let i=0;i<26;i++){
    box(i%3?'#fff6b7':'#f3a6ae',i*29%159,i*17%31,1,1);
    const h=i*7%18;
    box('#422d61',i*7,51-h,7,h);
    box('#ffbf74',i*7+2,53-h,2,1);
  }
  box('#1d265b',0,51,160,39);
  for(let i=0;i<70;i++)box(i%5?'#394785':'#f6ad70',i*47%160,53+i*11%34,2+i%7,1);
  box('#ed9158',6,51,148,2);box(ink,6,53,148,3);
  for(let i=0;i<7;i++){
    const x=10+i*20;
    box('#422047',x,55,2,6);
    if(i<count){
      stamp(c,blocks[i],x,41);
      for(let j=0;j<8;j++)box(j%2?'#b75a68':'#f9b358',x+3+j*5%8,57+j*2,7-j%5,1);
    }else{box(ink,x+6,42,1,9);box('#a64252',x+7,42,5,3);}
  }
}
export function landlordSet(c,prop,tick,merchant,reveal=2){
  const bob=Math.round(Math.sin(tick*.45));
  c.save();
  c.translate(prop==='limo'?102+Math.max(0,27-tick*4):108,prop==='desk'?61:56+bob);
  c.scale(2,2);
  if(reveal){
    c.save();
    if(prop==='desk'){
      // Keep even the cape behind the counter during the hat-only beat.
      c.beginPath();
      c.rect(-20,-30,40,25);
      c.clip();
    }
    merchant(c,0,reveal===1?14:0,4);
    c.restore();
  }
  if(prop==='desk'){
    stamp(c,['kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
      'kyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyk',
      'kboooooooooooooooooooooooooooooooooooobk',
      'kkkbaaaaaaaaaakkkkkkkkkkkkaaaaaaaaaabkkk',
      '..kbaaaababaaakywwyyyyyyokaaaaaaaaabk',
      '..kbabaaaaabaakydyydydyyokaaaabaaaabk',
      '..kbaaaaaaaaaakydddddddyokaaaaaaaaabk',
      '..kbaaaaaaaaaakkkkkkkkkkkkaaaaaaaaabk',
      '..kbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbk'], -20,-5);
  }else if(prop==='limo'){
    stamp(c,['.....kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
      '....khiittkkbbbbbvvbkbtiiitkikiiitttkbk',
      '...khiittkkbbbbbbvvbktiittkkiktiittkkbk',
      'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
      'kypppppppppppppppppppppppppppppppppppppk',
      'kwbbbbbbbbyyybbbbbbbbbbbbbyyybbbbbbbbbdrk',
      'khvvkkkkkvvvvvvvvvvvvvvvvvvvvvkkkkkvvvddk',
      'kkkkykkkykkkkkkkkkkkkkkkkkkkkkykkkykkkkkk',
      '....kyyyk.....................kyyyk',
      '.....kkk.......................kkk'], -20,-6);
  }else if(prop==='yacht'){
    stamp(c,['..............kkhkkhhhhhhhhhhhk',
      '.............kitktihstshtsthihk',
      '.....kkkkkkkkkkkkkkkkkkkkkkkkkkk',
      'kkkkkhhhhhhhhhhhhhhhhhhhhhhhhhhhkk',
      '.kwwwwwwswwswwswwswwswwswwswwwwwk',
      '..kssssssssssssssssssssssssssssk',
      '...krrrrrrrrrrrrrrrrrrrrrrrrrrk',
      '....kkkkkkkkkkkkkkkkkkkkkkkkkk',
      '..itiiiitttiitttittittiiittitii'], -17,-4);
  }else if(prop==='island'){
    stamp(c,['...gggg..llgg','..glggggllgggf','.ggfflggffgfff','..ffggffbb.fff','..gff..baa','......baa','.....baa','....baa','...baa','...bab','..baa','..bab','..baa','..baa','..baa'],9,-17);
    stamp(c,['....lglggglllllglllgggglllg...',
      '...gyyyyyyyyyyyyyyyyyyyyyyggggg',
      '.yyyywwwwwwwwwwwwwwwwwwwwwwwwyyyo',
      'ttiyyyyyyyyyyyyyyyyyyyyyyyyyyyyttt','..iitttiiiiiiiiitttttiiiittitt..'],-15,-2);
  }
  c.restore();
}
