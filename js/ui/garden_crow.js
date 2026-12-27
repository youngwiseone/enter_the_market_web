import { el,icon } from './garden_display.js?v=130';
import { crowIcon } from './garden_pixels.js?v=130';

// Allow three seconds of visible play. Hidden tabs never run down the rescue clock.
export function startRaid({ reduced, resolve }) {
  const area=el('raid'), hit=el('hit'), pass=el('yield');
  const bird=icon(crowIcon);
  const speech=document.createElement('span');
  speech.textContent='caw caw type shit';
  hit.replaceChildren(bird,speech);
  area.hidden=false;
  pass.hidden=!reduced;
  hit.focus({preventScroll:true});
  let frame,last,remaining=3000,done=false;
  const finish=saved=>{
    if (done) return;
    done=true;
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',pause);
    area.hidden=true;
    hit.onclick=pass.onclick=null;
    resolve(saved);
  };
  hit.onclick=()=>finish(true);
  pass.onclick=()=>finish(false);
  function pause(){ last=null; }
  function tick(now) {
    if (!document.hidden && last!=null) remaining-=Math.min(100,now-last);
    last=document.hidden?null:now;
    if (remaining<=0) return finish(false);
    area.style.setProperty('--time',remaining/3000);
    frame=requestAnimationFrame(tick);
  }
  if (!reduced) {
    document.addEventListener('visibilitychange',pause);
    frame=requestAnimationFrame(tick);
  }
}

// Draw the blast with the same pixel grid as the farm. A single amber shockwave,
// a column of dust and a rolling mushroom cloud. No white strobe.
let animation;
export function explodeCrow(reduced) {
  if (reduced) return;
  const c=el('blast'),ctx=c.getContext('2d');
  cancelAnimationFrame(animation);
  c.hidden=false;
  const start=performance.now();
  const box=(x,y,w,h,color)=>{
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));
  };
  function puff(x,y,r,color) {
    for (let i=-r;i<=r;i++) {
      const w=Math.floor(Math.sqrt(r*r-i*i));
      box(x-w,y+i,w*2+1,1,color);
    }
  }
  function draw(now){
    const t=Math.floor((now-start)/40)/30;
    if(t>=1){ c.hidden=true; return; }
    ctx.clearRect(0,0,160,120);
    ctx.globalAlpha=Math.min(1,(1-t)*4);
    const rise=Math.min(1,t*2.6);
    const top=87-rise*57;
    const size=Math.ceil(5+rise*13);
    for(let i=0;i<36;i++){
      const a=i*2.4, r=(50+i%7*13)*t;
      box(80+Math.cos(a)*r,84+Math.sin(a)*r*.8-105*t+95*t*t,2+i%2,2+i%3,['#fff49f','#ff9323','#432242'][i%3]);
    }
    for(let i=0;i<120;i++) {
      const a=i*Math.PI/60;
      box(80+Math.cos(a)*125*t,90+Math.sin(a)*31*t,4,2,'#ffe77a');
    }
    const colors=['#422535','#973339','#ec5815','#ffb523','#fff7a1'];
    const cloud=(x,y,r)=>{
      for (let i=0;i<5;i++) puff(x,y-i,Math.max(1,r-Math.ceil(r*i*.21)),colors[i]);
    };
    for(let i=0;i<11;i++) {
      const h=i/10;
      cloud(80+Math.round(3*Math.sin(i+t*16)),88-h*(84-top),Math.ceil(12-5*Math.sin(h*3)));
    }
    // Dust rolls out along the ground while a second ring curls under the cap.
    for(let i=-5;i<=5;i++) {
      cloud(80+i*rise*12,94+Math.sin(i*4)*3,Math.ceil(9+3*Math.cos(i+t*5)));
    }
    for(let i=-4;i<=4;i++) {
      const k=i+4;
      const r=Math.max(3,size+[0,2,-1,3,4,1,-2,1,-3][k]);
      cloud(80+i*rise*12,top+[13,6,11,2,1,6,9,8,13][k],r);
    }
    for(let i=-3;i<=3;i++) {
      cloud(80+i*rise*10,top+15-Math.abs(i),Math.round(9+Math.sin(i+t*12)*2));
    }
    if (t>.3) {
      for(let i=0;i<30;i++){
        const a=i*1.7;
        box(80+Math.sin(a)*(38+t*32),90-75*t+45*Math.cos(a),2,2,'#ffed89');
      }
    }
    ctx.globalAlpha=1;
    animation=requestAnimationFrame(draw);
  }
  draw(start);
}
