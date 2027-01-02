import { getHarvestImagePath } from '../content/resource_paths.js';
import { getQuickRollPreference } from './daily_roll_modal.js';
import { getAppliedRollImpactPercent } from '../sim/daily_roll.js';
import { gardenBurst } from './garden_particles.js?v=130';
import { icon } from './garden_display.js?v=161';

// The economy has already settled. Animations only read that exact roll.
export function playGardenRoll(area,roll,{day,seeds,reduced,sound,finish,rush}) {
  const picks=roll.picks || [];
  const hits=[...roll.byItem.values()];
  const quiet=!hits.some(hit=>hit.adjustedImpactPct);
  const quick=reduced || getQuickRollPreference();
  const describe=hit=>{
    const pct=Number(getAppliedRollImpactPercent(hit.adjustedImpactPct).toFixed(2));
    return hit.itemName+(hit.hits>1 ? ' ×'+hit.hits : '')+' '+(pct>0?'+':'')+pct+'%';
  };
  const title=document.createElement('b');
  title.textContent='DAY '+day+'  ·  MARKET ROLL';
  const windowEl=document.createElement('span');
  windowEl.className='g-reels';
  const results=document.createElement('span');
  results.className='g-outcome';
  const caption=document.createElement('small');
  caption.textContent='Tap to skip';
  area.replaceChildren(title,windowEl,results,caption);
  area.hidden=false;
  const timers=[];
  let finished=false;
  function close() {
    if (finished) return;
    finished=true;
    timers.forEach(clearTimeout);
    document.removeEventListener('keydown',key,true);
    area.onclick=null;
    area.hidden=true;
    area.replaceChildren();
    finish();
  }
  function key(e) {
    if (!['Escape','Enter',' '].includes(e.key)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    close();
  }
  area.onclick=close;
  document.addEventListener('keydown',key,true);
  if (quiet) {
    results.textContent='Quiet market';
    windowEl.hidden=true;
  } else {
    // At higher levels, show the biggest three hits on the reels and all
    // other price effects below. Multiple hits on one crop stack together.
    hits.sort((a,b)=>Math.abs(b.adjustedImpactPct)-Math.abs(a.adjustedImpactPct));
    const count=Math.min(3,hits.length);
    const cells=[];
    for (let i=0;i<count;i++) {
      const hit=hits[i];
      const cell=document.createElement('span');
      const strip=document.createElement('span');
      const winner=picks.find(p=>p.itemId===hit.itemId);
      const steps=quick ? 0 : 10+3*i;
      for(let j=0;j<steps;j++) {
        const seed=seeds[(j+day+i)%seeds.length];
        strip.append(icon(getHarvestImagePath(seed.item)));
      }
      strip.append(icon(winner.harvestImage,hit.itemName));
      cell.append(strip);
      cells.push(cell);
      windowEl.append(cell);
      if (!quick) strip.animate([
        {transform:'translateY(0)'},
        {transform:'translateY(-'+(steps*100)+'%)'}
      ],{duration:480+i*130,easing:'cubic-bezier(.13,.55,.2,1)',fill:'forwards'});
    }
    function land() {
      cells.forEach(cell=>{
        cell.classList.add('landed');
        if (!quick) gardenBurst(cell,'star',6);
      });
      for (const hit of hits) {
        const line=document.createElement('span');
        const delta=getAppliedRollImpactPercent(hit.adjustedImpactPct);
        line.className=delta<0 ? 'g-down' : '';
        line.textContent=describe(hit);
        results.append(line);
      }
      caption.textContent='Tap to continue';
      if (!quick) sound.play('sale');
    }
    if (quick) land();
    else timers.push(setTimeout(land,480+(count-1)*130));
  }
  if(rush){
    const left=rush.to-day+1;
    title.textContent='DAY '+day+' · '+rush.name.toUpperCase()+' ×'+rush.factor+' · '+(left===1?'LAST DAY':left+' DAYS');
    if(day===rush.from){
      const headline=document.createElement('strong');
      headline.textContent=rush.headline;
      area.insertBefore(headline,windowEl);
    }
  }
  const news=rush?.from===day?rush.headline+'. ':'';
  area.setAttribute('aria-label',title.textContent+'. '+news+(quiet?'Quiet market':hits.map(describe).join(', '))+'. Tap to skip.');
  timers.push(setTimeout(close,rush?.from===day ? 3800 : quiet ? 520 : quick ? 850 : 1320+Math.min(hits.length-1,5)*180));
  return close;
}
