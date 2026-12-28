import { el,icon } from './garden_display.js?v=130';
import { crowIcon } from './garden_pixels.js?v=134';

// Allow three seconds of visible play. Hidden tabs never run down the rescue clock.
export function startRaid({ reduced, resolve, intercept }) {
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
    if(remaining<2150 && intercept?.())return finish('pet');
    if (remaining<=0) return finish(false);
    area.style.setProperty('--time',remaining/3000);
    frame=requestAnimationFrame(tick);
  }
  if (!reduced) {
    document.addEventListener('visibilitychange',pause);
    frame=requestAnimationFrame(tick);
  }
}
