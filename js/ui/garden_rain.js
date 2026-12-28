// The same pixel grid as the landscape, including the extra strip for the pet.
// Each drop follows one path right through to the splash on the ground.
export function paintRain(ctx,height,tick){
  ctx.clearRect(0,0,160,height);
  ctx.fillStyle='#23499620';
  ctx.fillRect(0,0,160,height);
  for(let i=0;i<72;i++){
    const near=i%3===0;
    const period=near?22:31;
    const time=tick+i*13;
    const cycle=Math.floor(time/period);
    const age=time%period;
    const ground=12+(i*47+cycle*23)%(height-14);
    const x=(i*89+cycle*61)%160;
    const distance=(period-4-age)*(near?7:5);
    if(distance>ground+6)continue;
    if(distance>0){
      const left=x+Math.floor(distance/3),top=ground-distance;
      ctx.fillStyle=near?'#b4efffaa':'#b5e6ff78';
      ctx.fillRect(left,top,1,near?3:2);
      ctx.fillRect(left+1,top-3,1,3);
      if(near){
        ctx.fillStyle='#e6ffffdb';
        ctx.fillRect(left,top+2,1,1);
      }
    }else{
      const stage=age-period+4;
      // Leave the grade and watering text clear along the foot of each bed.
      if(x>=17 && x<143 && ground<108 && (ground-12)%32>=26)continue;
      ctx.fillStyle=['#ebffffdb','#beefffba','#a8ddff90','#94ceff60'][stage];
      if(!stage)ctx.fillRect(x-1,ground,3,1);
      else {
        for(const side of [-1,1]){
          ctx.fillRect(x+side*stage,ground-(stage===1?2:1),1,1);
          ctx.fillRect(x+side*stage-1,ground,2,1);
        }
      }
    }
  }
}

export function createGardenRain(canvas){
  let timer=null,tick=0;
  const draw=()=>paintRain(canvas.getContext('2d'),canvas.height,tick++);
  return (wet,height,reduced)=>{
    const animate=wet && !reduced;
    if(!animate && timer!==null){
      clearInterval(timer);
      timer=null;
    }
    if(!wet){
      canvas.hidden=true;
      return;
    }
    if(canvas.hidden || canvas.height!==height){
      canvas.height=height;
      canvas.hidden=false;
      draw();
    }
    if(animate && timer===null){
      timer=setInterval(()=>{if(!document.hidden)draw();},55);
    }
  };
}
