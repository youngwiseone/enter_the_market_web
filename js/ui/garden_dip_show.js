import { bag,merchant,wardrobe } from './garden_dip_art.js?v=161';
import { crowRank } from '../sim/garden_dip.js?v=161';
import { tiers } from '../sim/garden_board.js?v=161';
import { el,icon } from './garden_display.js?v=161';
import { getHarvestImagePath } from '../content/resource_paths.js';
import { plantSprite } from './garden_landscape.js?v=161';

const palettes=[
  ['#ffdfac','#ce733c','#512938'],['#d9ff8d','#52db5f','#104840'],
  ['#afffff','#4295ff','#142576'],['#ffcaff','#ae57ff','#441564'],
  ['#ffffaf','#ffc019','#a33420']
];
const clamp=x=>Math.max(0,Math.min(1,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const turn=Math.PI*2;
function sparkle(c,x,y,r,ink){
  x=Math.round(x); y=Math.round(y);
  c.fillStyle=ink;
  c.fillRect(x-r,y,r*2+1,1);
  c.fillRect(x,y-r,1,r*2+1);
  if(r>2)c.fillRect(x-1,y-1,3,3);
}

// A 160 × 120 transparent stage directly over the live field. Each phase
// uses elapsed time, so a slower device skips frames, never game actions.
function aura(c,rank,t,opacity){
  const [shine,bright,shadow]=palettes[rank];
  c.save();
  c.translate(80,57);
  c.globalAlpha=opacity;
  c.fillStyle=shadow;
  c.fillRect(-80,-57,160,120);
  const beams=rank>=3?23:15;
  for(let i=0;i<beams;i++){
    c.save();
    c.rotate(i*turn/beams+t*.00036);
    c.globalAlpha=opacity*(i%2?.58:.3);
    c.fillStyle=i%2?bright:shine;
    c.beginPath();
    c.moveTo(0,0);c.lineTo(106,-6);c.lineTo(106,5+i%5);c.fill();
    c.restore();
  }
  if(rank===4){
    for(let x=-40;x<=40;x+=4){
      c.fillStyle=shine;
      c.globalAlpha=opacity*(1-Math.abs(x)/44)*.8;
      c.fillRect(x,-57,4,120);
    }
  }
  if(rank>=3){
    c.globalAlpha=opacity;
    c.strokeStyle=shine;
    c.lineWidth=1.5;
    for(const dir of [-1,1]){
      const flicker=Math.floor(t/78);
      c.beginPath();c.moveTo(0,0);
      for(let i=1;i<12;i++){
        const offset=Math.sin(flicker+i*7)*10;
        c.lineTo(dir*(i*6+offset),Math.sin(i*.5+flicker)*24+offset);
      }
      c.stroke();
    }
  }
  c.restore();
}

function confetti(c,rank,t,age){
  const [shine,bright]=palettes[rank];
  for(let i=0;i<17+rank*7;i++){
    const a=i*2.4,r=age*(.15+(i%7)*.02);
    const x=80+Math.cos(a)*r,y=56+Math.sin(a)*r*.8+age*age*.00019;
    if(i%3===0){
      c.save();c.translate(Math.round(x),Math.round(y));c.rotate(i+t*.013);
      c.fillStyle=i%2?'#f6b15c':'#ffdf85';
      c.fillRect(-1,-2,2,5);c.restore();
    }else if(rank===1){
      c.fillStyle=i%2?shine:bright;
      c.fillRect(Math.round(x),Math.round(y),4,2);
      c.fillRect(Math.round(x)+2,Math.round(y)-1,3,2);
    }else sparkle(c,x,y,i%3,i%2?shine:bright);
  }
  for(let i=1;i<=rank*6+5;i++){
    const x=i*37%158,y=117-((i*53+t*.036)%115);
    sparkle(c,x,y,Math.floor(2+Math.sin(t*.021+i)*1.6),i%2?shine:'#fffce6');
  }
}

function frame(c,{rank,wealth,sprite,x,y,pop,end},t){
  c.clearRect(0,0,160,120);
  const [shine,bright]=palettes[rank];
  const landing=410,age=t-pop,returning=clamp((t-end+260)/260);
  const drop=clamp((t-235)/(landing-235));
  const zoom=clamp((t-landing)/215);
  const charge=clamp((t-landing)/(pop-landing));
  const dim=zoom*(1-returning);
  const bx=lerp(x,80,zoom),by=lerp(y+9,78,zoom)-Math.sin(Math.PI*zoom)*15;
  c.save();
  if(rank>1 && age>=0 && age<155){
    const jolt=rank*(1-age/155);
    c.translate(Math.round(jolt*Math.cos(t*.25)),Math.round(jolt*Math.sin(t*.4)));
  }
  if(dim){
    c.fillStyle='rgba(11,7,30,'+dim*.69+')';
    c.fillRect(0,0,160,120);
    const strength=age<0?clamp((charge-.48)*1.8):1;
    aura(c,rank,t,strength*dim*(rank ? .95 : .55));
  }
  if(t<580){
    // Wing beats carry the parcel into the chosen bed, then the crow veers off.
    const fly=clamp(t/235),exit=clamp((t-235)/345);
    const cx=lerp(184,x+6,1-(1-fly)**2)-exit*(x+32);
    const cy=lerp(29,Math.max(y-21,25),fly)-Math.sin(exit*Math.PI)*24+Math.sin(t*.04)*2;
    if(t<landing)bag(c,lerp(cx-5,x,drop),lerp(cy+11,y+9,drop*drop),.92,1,.09*Math.sin(t*.034));
    merchant(c,cx,cy,wealth,Math.floor(t/49));
  }
  if(age<0 && t>=landing){
    for(let i=0;i<12;i++){
      const r=clamp((t-landing)/200);
      if(r<1)sparkle(c,x+(i%2?1:-1)*(5+r*(10+i)),y+8-Math.sin(r*Math.PI)*(4+i/2),1,'#ffd588');
    }
    const wobble=charge<.35?0:Math.sin((charge-.35)*Math.PI*6)*charge;
    if(charge>.34)for(let i=0;i<8+rank*4;i++){
      const phase=(i*.37+charge*1.8)%1;
      sparkle(c,bx+Math.sin(i*3.9)*(24+phase*16),by-55*phase,Math.round(2*phase),shine);
    }
    const squash=1-.25*Math.max(0,1-zoom*3)-.16*Math.abs(wobble);
    bag(c,bx,by,1+zoom*1.05,squash,wobble*.22);
    if(charge>.65){
      c.fillStyle=shine;
      c.fillRect(61,35,38,2);
      for(let i=0;i<4;i++)sparkle(c,61+i*12,35,Math.floor(2+Math.sin(i+t*.03)*2),'#ffffed');
    }
  }
  if(age>=0){
    if(age<85){
      c.fillStyle=shine;c.globalAlpha=.8*(1-age/85);
      c.fillRect(0,0,160,120);c.globalAlpha=1;
    }
    confetti(c,rank,t,age);
    const leap=clamp(age/245);
    const land=returning*returning;
    c.translate(Math.round(lerp(80,x,land)),Math.round(lerp(53,y-1,land)-Math.sin(leap*Math.PI)*10));
    c.rotate(leap===1?0:turn*(leap-1));
    const scale=lerp(.45+1.32*leap+.6*Math.sin(leap*Math.PI),.9,land);
    c.scale(scale,scale);
    c.drawImage(sprite,-21,-18);
  }
  c.restore();
}

// The bird poses for a receipt photo only when the player buys him new clothes.
function victory(c,wealth,age){
  const zoom=clamp(age/185);
  c.clearRect(0,0,160,120);
  c.save();
  aura(c,1,age,.87*zoom);
  for(let i=0;i<17;i++){
    const x=(i*47)%159,y=(i*29+age*.105)%125;
    const w=1+Math.round(3*Math.abs(Math.sin(i+age*.012)));
    c.fillStyle='#ac4e1c';c.fillRect(x-w,y-4,w*2,9);
    c.fillStyle='#ffcd31';c.fillRect(x-w+1,y-3,w*2-1,7);
    c.fillStyle='#fffdb2';c.fillRect(x-w+1,y-3,w,2);
  }
  const bounce=Math.max(0,Math.sin((age-180)*.014))*(age<420?1:0);
  c.translate(Math.round(80+(1-zoom)*120),Math.round(90-6*bounce));
  c.scale(3,3);
  merchant(c,0,0,wealth);
  const size=Math.round(4*Math.abs(Math.sin(age*.01)));
  sparkle(c,[-2,-1,-4,4,14,9,8,5][wealth],[-12,-6,-13,-20,-4,-5,-7,-8][wealth],size,'#fffde9');
  c.restore();
}

// All money and crop state is already settled. Skipping only fast-forwards
// the presentation, including the reaction if it hasn't fired yet.
export function playDip(result,node,deps,reveal,finish){
  const area=el('dip-stage'),field=el('field'),canvas=area.querySelector('canvas');
  const rank=tiers.indexOf(result.grade);
  if(deps.reduced()){reveal();finish();return;}
  const rect=node.getBoundingClientRect(),bounds=field.getBoundingClientRect();
  const c=canvas.getContext('2d');
  c.imageSmoothingEnabled=false;
  const pop=[835,980,1160,1410,1740][rank],end=pop+[610,700,850,1040,1370][rank];
  const wealth=crowRank(result.spent);
  const previous=crowRank(Math.round((result.spent-result.cost)*10)/10);
  const info={pop,end,rank,wealth:previous,
    sprite:plantSprite(icon(getHarvestImagePath(result.item)),result.grade,result.item.id),
    x:(rect.x+rect.width/2-bounds.x)*160/bounds.width,
    y:(rect.y+rect.height/2-bounds.y)*120/bounds.height};
  const title=area.querySelector('strong');
  title.classList.remove('g-swag');
  title.textContent=result.grade.toUpperCase()+(rank>=2?'!':'');
  title.style.color=palettes[rank][0];
  title.hidden=true;
  const muted=[...field.parentElement.children,...field.children].filter(n=>n!==area && n!==field && !n.inert && !n.hidden);
  muted.forEach(n=>n.inert=true);
  const cues=[[0,'flap'],[410,'plant'],[535,'rustle'],[pop-160,'rustle']];
  if(rank>=2)cues.push([pop-105,'charge']);
  let shown=false,done=false,raf,start,posing=false;
  function close(){
    if(done)return;
    done=true;
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown',key,true);
    area.hidden=true;
    area.onclick=null;
    muted.forEach(n=>n.inert=false);
    c.clearRect(0,0,160,120);
    try{if(!shown)reveal();}
    finally{finish();}
  }
  function key(e){
    if(!['Escape','Enter',' '].includes(e.key))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)close();
  }
  function animate(now){
    start??=now;
    const t=now-start;
    if(wealth>previous && t>=end && t<end+1050){
      if(!posing){
        posing=true;
        title.classList.add('g-swag');
        title.textContent='NEW '+wardrobe[wealth].toUpperCase()+'!';
        title.style.color='';
        title.hidden=false;
        deps.sound.play('crow');
      }
      victory(c,wealth,t-end);
      raf=requestAnimationFrame(tick);
      return;
    }
    if(t>=end)return close();
    while(cues.length && t>=cues[0][0])deps.sound.play(cues.shift()[1]);
    if(t>=pop && !shown){
      shown=true;
      reveal();
      title.hidden=false;
      if(rank>1)deps.sound.play('burst');
    }
    if(t>end-260)title.hidden=true;
    frame(c,info,t);
    raf=requestAnimationFrame(tick);
  }
  function tick(now){
    try{animate(now);}
    catch(error){close();console.error(error);}
  }
  area.hidden=false;
  area.focus({preventScroll:true});
  area.onclick=close;
  document.addEventListener('keydown',key,true);
  raf=requestAnimationFrame(tick);
}
