import { el } from './garden_display.js?v=161';

// Comically oversized props shared by the story and the farm.
export function prop(ctx,dog){
  const colors=['#18142b','#314532','#77913d','#c5e279','#fff3a2','#ff5028','#ffb234','#94a0b0'];
  const rows=dog?[
    '.........0000......','.........0770......','0000000000000000000','0322233333332322230',
    '0211122222221211120','0111111111111111110','0000000000000000000','...070..010........','...00...000........'
  ]:['....00000..','...0770070.','...000..00.','..032200...','.03203210..','.00000000..',
    '.03202210..','.00000000..','..020210...','...0000....'];
  rows.forEach((row,y)=>[...row].forEach((v,x)=>{
    if(v!=='.'){ctx.fillStyle=colors[v];ctx.fillRect(x,y,1,1);}
  }));
}
export function launch(kind,target){
  const dog=kind==='dog',field=el('field'),a=el('buddy').getBoundingClientRect(),b=field.getBoundingClientRect();
  const x=a.left+a.width/2-b.left,y=a.top+a.height*.7-b.top;
  const dx=(target?target.x+target.width/2-b.x:b.width/2)-x;
  const dy=(target?target.y+target.height/2-b.y:b.height*.52)-y;
  const canvas=document.createElement('canvas');
  canvas.width=160;canvas.height=132;
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:110%;z-index:9;pointer-events:none;image-rendering:pixelated';
  field.append(canvas);
  const ctx=canvas.getContext('2d'),start=performance.now();
  function frame(now){
    const t=Math.max(0,Math.min(1,(now-start-260)/440));
    ctx.clearRect(0,0,160,132);
    ctx.save();
    ctx.translate(Math.round(160*x/b.width),Math.round(120*y/b.height));
    if(dog){
      ctx.rotate(Math.atan2(dy,dx));
      ctx.translate(-5,-4);
      prop(ctx,true);
      if(t>0){
        ctx.fillStyle='#ff7730';ctx.fillRect(14,3,Math.max(3,t*Math.hypot(dx,dy)*160/b.width-9),3);
        ctx.fillStyle='#fff57c';ctx.fillRect(14,4,Math.max(3,t*Math.hypot(dx,dy)*160/b.width-9),1);
      }
    }else{
      ctx.translate(Math.round(160*dx*t/b.width),Math.round(120*dy*t/b.height-95*t*(1-t)));
      ctx.rotate(t*9);ctx.translate(-5,-5);prop(ctx,false);
    }
    ctx.restore();
    if(t<1)requestAnimationFrame(frame);else canvas.remove();
  }
  requestAnimationFrame(frame);
}
