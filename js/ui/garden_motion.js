// Short, stepped poses. Gameplay never waits for a frame or an animation end.
const poses = {
  plant:['scale(.35,.08)','scale(1.4,.42)','scale(.79,1.48) rotate(-12deg)','scale(1.12,.89) rotate(7deg)'],
  water:['none','scale(1.18,.65) rotate(-19deg)','scale(.91,1.18) rotate(12deg)','rotate(-6deg)'],
  pick:['none','scale(1.22,.72)','translateY(-17%) scale(.93,1.2) rotate(9deg)','scale(1.08,.92)'],
  grow:['scale(1.2,.65)','translateY(-14%) scale(.82,1.32)','translateY(-9%) scale(1.18) rotate(-9deg)','scale(1.23,.81)'],
  bait:['translateY(-45%) rotate(-28deg)','translateY(10%) scale(1.15,.78)','translateY(-9%) rotate(14deg)','rotate(-6deg)'],
  merge:['scale(0)','scale(1.47,.58)','translateY(-12%) scale(1.18,1.34) rotate(14deg)','scale(1.16,.89) rotate(-8deg)']
};

export function pose(tile,action,delay=0) {
  const sprite=tile?.querySelector('.g-plant');
  if(!sprite?.animate)return;
  const frames=[...poses[action],'none'].map(transform=>({transform}));
  sprite.animate(frames,{duration:action==='pick'?320:440,delay,fill:'backwards',easing:'steps(12)'});
}

function play(node,frames,duration,delay=0){
  node.setAttribute('aria-hidden','true');
  document.body.append(node);
  const anim=node.animate(frames,{duration,delay,fill:'both',easing:'steps(16)'});
  anim.onfinish=anim.oncancel=()=>node.remove();
}

// Keep the spout over the plant, even when the toolbar has changed to Rest.
export function pour(tile){
  if(!tile?.animate)return;
  const box=tile.getBoundingClientRect();
  const w=Math.round(box.width*.55);
  const can=new Image();
  can.src='resources/tools/watering_can.png';
  can.className='g-flight';
  can.style.cssText='width:'+w+'px;left:'+Math.round(box.left+box.width*.52)+'px;top:'+Math.round(box.top-w*.55)+'px';
  play(can,[
    {transform:'translate(30%,15%) rotate(19deg) scale(.55)',opacity:0},
    {transform:'rotate(12deg)',opacity:1,offset:.2},
    {transform:'rotate(-48deg)',offset:.39},
    {transform:'rotate(-37deg)',opacity:1,offset:.77},
    {transform:'translateY(-20%) rotate(10deg) scale(.6)',opacity:0}
  ],490);
  for(let i=0;i<5;i++){
    const drop=document.createElement('i');
    drop.className='g-flight g-stream';
    drop.style.left=Math.round(box.left+box.width*.56)+'px';
    drop.style.top=Math.round(box.top+box.height*.15)+'px';
    play(drop,[{transform:'scale(.6)'},{transform:'translate(-5px,5px) scale(1,1.45)'},
      {transform:'translate('+(-10+i*2)+'px,'+Math.round(box.height*.46)+'px)',opacity:0}],180,155+i*32);
  }
}

// Capture before the board redraws, then launch only on successful settlement.
export function flight(tile){
  const source=tile?.querySelector('canvas.g-plant');
  if(!source?.animate)return;
  const rect=source.getBoundingClientRect();
  if(!rect.width)return;
  const copy=source.cloneNode();
  copy.getContext('2d').drawImage(source,0,0);
  copy.className='g-flight';
  copy.style.cssText='left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px';
  return (target,combine=false)=>{
    const end=target?.getBoundingClientRect();
    if(!end?.width)return;
    const dx=Math.round(end.left-rect.left+(end.width-rect.width)/2);
    const dy=Math.round(end.top-rect.top+(end.height-rect.height)/2);
    const dir=dx<0?-1:1;
    const frame=(x,y,shape,offset)=>({transform:'translate('+x+'px,'+y+'px) '+shape,offset});
    play(copy,[frame(0,0,'scale(1)',0),
      frame(-dir*9,7,'scale(1.18,.71) rotate('+(-dir*15)+'deg)',.22),
      frame(Math.round(dx*.42),Math.round(dy*.45)-30,'rotate('+(dir*23)+'deg) scale(1.17)',.58),
      frame(dx,dy,combine?'scale(.6,1.2)':'scale(.2)',1)],combine?250:380);
  };
}
