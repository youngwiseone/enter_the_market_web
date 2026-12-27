import { heartIcon } from './garden_pixels.js?v=117';

const effects = {
  coin:['coin_particle_03','coin_particle_03','sparkle_gold_02','coin_particle_03'],
  water:['water_drop_01','water_drop_02'],
  soil:['dust_puff_01','dust_puff_02','rock_chip_02'],
  star:['sparkle_gold_01','sparkle_gold_02'],
  prism:['prism_sparkle_01','prism_sparkle_02','sparkle_gold_02'],
  heart:[heartIcon]
};
const active = new Set();

// Anchor to viewport coordinates so a redraw of the field won't cut the burst short.
export function gardenBurst(source,kind,count,cash) {
  const box=source?.getBoundingClientRect();
  if (!box?.width || !box.height || !source.animate) return;
  const sale=kind==='coin';
  const dest=sale && cash.getBoundingClientRect();
  const x=box.left+box.width/2, y=box.top+box.height*.52;
  const images=effects[kind];
  const size=Math.min(1.2,Math.max(.75,innerWidth/430));
  // Keep headroom for a sale even just after a full field ripens.
  const limit=sale ? 90 : 66;
  for (let i=0;i<count && active.size<limit;i++) {
    const sprite=images[i%images.length];
    const coin=sprite==='coin_particle_03';
    const node=new Image();
    node.alt='';
    node.draggable=false;
    node.src=sprite===heartIcon ? heartIcon : 'resources/effects/'+sprite+'.png';
    node.className='garden-particle';
    const w=Math.round((coin ? 26 : kind==='star'||kind==='prism'||sale ? 21 : 14)*size*(.8+Math.random()*.5));
    node.style.cssText='position:fixed;z-index:9999;pointer-events:none;image-rendering:pixelated;left:'+
      Math.round(x-w/2)+'px;top:'+Math.round(y-w/2)+'px;width:'+w+'px;height:'+w+'px';
    if (coin) node.style.filter='drop-shadow(1px 2px #612600)';
    if (kind==='soil') node.style.filter='sepia(1) saturate(4) brightness(.72)';
    const angle=(i+Math.random()*.7)*2*Math.PI/count;
    const radius=size*(sale ? 60+Math.random()*65 : 26+Math.random()*37);
    const dx=Math.cos(angle)*radius, dy=Math.sin(angle)*radius;
    const frame=(tx,ty,scale,opacity,offset)=>({
      transform:'translate('+Math.round(tx)+'px,'+Math.round(ty)+'px) scale('+scale+')', opacity,offset
    });
    const frames=[frame(0,0,.25,0,0)];
    if (coin) {
      const tx=dest.right-Math.min(42,dest.width/2)-x, ty=dest.top+dest.height/2-y;
      const arc=dy*.65-43;
      frames.push(frame(dx*.7,arc*.8,1,1,.15),frame(dx,arc,'0.3,1',1,.31),
        frame(dx*.82+tx*.16,arc+16,1,1,.47),frame(dx*.46+tx*.53,ty*.45+arc*.68,'0.3,1',1,.72),
        frame(tx*.94,ty*.92,.95,1,.95),frame(tx,ty,.55,0,1));
    } else if (kind==='water'||kind==='soil'||kind==='heart') {
      const rise=-(25+Math.abs(dy)*.85);
      frames.push(frame(dx*.24,rise*.55,1,1,.16),frame(dx*.68,rise,1,1,.49),
        frame(dx,kind==='heart' ? rise-30 : 18,.45,0,1));
    } else {
      frames.push(frame(dx*.5,dy*.5,1.3,1,.25),frame(dx,dy,.92,1,.6),frame(dx*1.15,dy*1.15,.1,0,1));
    }
    document.body.append(node);
    active.add(node);
    const animation=node.animate(frames,{
      duration:(coin ? 770 : kind==='water'||kind==='soil' ? 350 : 550)+Math.random()*170,
      delay:i*(sale ? 12 : 5),fill:'backwards'
    });
    animation.onfinish=animation.oncancel=()=>{active.delete(node); node.remove();};
  }
}
