import { marketStory } from '../content/garden_story.js?v=130';
import { skillAt } from '../sim/garden_unlocks.js';
import { paintStage } from './garden_stage.js?v=130';
import { el, portrait, guestPosition, icon } from './garden_display.js?v=130';
import { crowIcon } from './garden_pixels.js?v=130';

// The story only presents earned abilities. Skip and replay never change a save.
export function playChapter(level,{sound,reduced},onFinish) {
  const chapter=marketStory[level-1], skill=skillAt(level);
  const film=el('film'), advance=el('line'), canvas=el('stage');
  if (!chapter || film.open) return;
  const last=chapter.shots.length-1+Number(!!skill);
  let shot=0, tick=0, timer;
  const paint=()=>paintStage(canvas.getContext('2d'),chapter,level,shot,tick++);
  el('episode').textContent='Ep. '+String(level).padStart(2,'0')+'  ·  '+chapter.title;
  const draw=()=>{
    const prize=shot===chapter.shots.length;
    const [actor,line,expression]=prize ? ['champion',skill.tip] : chapter.shots[shot];
    const guest=['Bea','Rowan','Mina'].includes(actor);
    const visitor=guest || actor==='Mum' || actor==='Crow';
    const loud=line.includes('!!') || line.includes('?!');
    const speaker=visitor ? actor : 'You';
    el('speaker').textContent=prize ? '★ '+skill.name : speaker;
    el('dialogue').textContent=line;
    el('dialogue').classList.toggle('g-shout',loud);
    el('advance').textContent=shot===last ? (onFinish?'Get seeds ▸':'End ▪') :
      skill && shot===last-1 ? (onFinish?'New ability! ▸':'Ability ▸') : 'Next ▸';
    const face=el('actor');
    face.className=guest?'g-guest':'g-face';
    if(guest) face.style.backgroundPosition=guestPosition(actor,shot===2);
    else portrait(face,actor==='Mum'?(expression || 'seedling'):actor);
    face.classList.toggle('g-close',actor==='Mum' || actor==='seedling');
    face.classList.toggle('g-mum',actor==='Mum');
    face.hidden=(level===1 && !shot) || actor==='Crow';
    const insert=el('prop');
    insert.replaceChildren();
    insert.classList.toggle('g-speaking',actor==='Crow');
    if(actor==='Crow' || chapter.prop==='crow' || (prize && skill.prop==='crow') || (level===8 && !shot) || (chapter.prop==='potato' && shot===2)) insert.append(icon(crowIcon));
    else if(chapter.prop==='potato' && shot) insert.append(icon('resources/items/produce/potato.png'));
    tick=0;
    paint();
    if (!reduced()) {
      for(const node of [face,insert,canvas])node.getAnimations().forEach(a=>a.cancel());
      const intro=actor==='Mum'?'translateX(18%) scaleX(-1)':'translateX(-60%)';
      face.animate([{transform:intro},{transform:actor==='Mum'?'scaleX(-1)':'none'}],{duration:180,easing:'steps(5)'});
      insert.animate([{transform:'translate(75%,-70%) rotate(16deg)'},{transform:'none'}],{duration:280,easing:'steps(7)'});
      if(loud || prize) canvas.animate([{transform:'scale(1.35)'},{transform:'none'}],{duration:270,easing:'steps(6)'});
    }
    if(prize) sound.play('merge');
    else if(loud) sound.play('boom');
    else if(actor==='Crow') sound.play('crow');
  };
  advance.onclick=()=>{
    if(shot===last) return film.close();
    shot++;
    draw();
  };
  el('skip').onclick=()=>film.close();
  film.onclose=()=>{
    clearInterval(timer);
    advance.onclick=el('skip').onclick=film.onclose=null;
    onFinish?.();
  };
  film.showModal();
  advance.focus({preventScroll:true});
  draw();
  if (!reduced()) timer=setInterval(paint,125);
}
