const palette={k:'#261932',a:'#764136',b:'#bf6037',c:'#ffbc61',s:'#ffe59a',w:'#fff9dc',r:'#e93d55',d:'#982944',l:'#99df3e',g:'#38823b',t:'#254539',v:'#653994',p:'#c684fa'};
const ornaments={
  harbour:['......s......','....sswss....','.....kck.....','....krrrk....','...krrrrdk...','..kkkkkkkkk..','...kswwwsk...','...kswwsck...','..kkkkkkkkk..','...kwwwwsk...','...krrrdkk...','..kwwwwssk...','..krrrrddk...','.kkkkkkkkkk..'],
  heirloom:['...k..k..k...','...kskwksk...','..kcyyyyck...','.kcwwssccbk..','kcswccsccbk..','kcsacccccabk.','kcccccabbbbk.','.kccbbbabbk..','..kkkkkkkk...','.ksswwsscck..','.krrrrrrrdk..','kkkkkkkkkkkk.'],
  toads:['...kkkk......','..krwwrk.....','.krrrrrrk....','krwwrrwwrk...','krrrwwrrdk...','.kddddddk.kk.','..kcswk..krwk','..kswwk.krdrk','..kwwsk..ksk.','.lgwccglglgg.','..ttttttttt..'],
  pot:['...c.c...c.c.','..csasc.cscsc','..caakc.cakac','..csasc.cscsc','...cgc.l.cgc.','.ll.g.lg..g..','..glgl.g.llg.','...gg.ggg....','.kkkkkkkkkkk.','.kcccsscccbk.','..kbrrrrrak..','..kbrssrrak..','...kbaaaak...','....kkkkk....'],
  lamp:['..kk.....kk..','..kckkkkkck..','..krccsccrk..','.krswwwwwsrk.','.krwkkwkkwrk.','.kswssrsswsk.','..kssscsssk..','...kkkkkkk...','....kcbak....','...krrrrrk...','...kcdcdck...','....kkkkk....'],
  mill:['..kwk....kk..','..kswk..kwsk.','...kswkkswk..','....kskask...','.kkkkkrkkkkk.','kswwkrcrkwwsk','.kkkakrkakkk.','...kskaksk...','..kwskakwsk..','.kswkkakkwsk.','..kk.kak.kk..','.....kak.....','....kbbbk....','...kkkkkkk...'],
  shrine:['.....cc......','....cs.......','....cs..s....','.....csc.....','k...........k','kakkkkkkkkkak','.krrrrrrrrrk.','..kkdkkkdkk..','...krkskrk...','.kkkrkkkrkkk.','..krrrsrrrk..','...krk.krk...','...krk.krk...','..kaak.kaak..','..kkk...kkk..']
};
export function decorateField(canvas,g){
  const ctx=canvas.getContext('2d');
  for(const side of ['left','right']){
    const rows=ornaments[g[side]];
    if(!rows)continue;
    const x=side==='left'?2:145,y=side==='left'?71:48;
    rows.forEach((row,j)=>[...row].forEach((key,i)=>{
      if(key==='.')return;
      ctx.fillStyle=palette[key];ctx.fillRect(x+i,y-rows.length+j,1,1);
    }));
  }
}
export function decorationIcon(canvas,id){
  const rows=ornaments[id];
  if(!rows)return;
  const ctx=canvas.getContext('2d');
  rows.forEach((row,j)=>[...row].forEach((key,i)=>{
    if(key!=='.'){ctx.fillStyle=palette[key];ctx.fillRect(3+i,5+j,1,1);}
  }));
}
