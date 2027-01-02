import { landlordSet } from './garden_estate.js?v=161';
import { getHarvestImagePath } from '../content/resource_paths.js';
import { cropLadder } from '../sim/garden_board.js?v=161';
import { seaIcon,netLesson } from './garden_fishing_art.js?v=141';
import { marketStory,midnightScenes } from '../content/garden_story.js?v=161';
import { adventure } from '../content/garden_extras.js?v=151';
import { prop as drawProp } from './garden_pet_defense.js?v=161';
import { skillAt } from '../sim/garden_unlocks.js?v=157';
import { paintStage } from './garden_stage.js?v=157';
import { merchant,bag } from './garden_dip_art.js?v=161';
import { el, portrait, guestPosition, icon } from './garden_display.js?v=161';
import { crowIcon } from './garden_pixels.js?v=130';
import { petChapter,pets,petLevel } from '../content/garden_pets.js?v=151';
import { drawPet } from './garden_pet_art.js?v=161';

// The story only presents earned abilities. Skip and replay never change a save.
export function playChapter(level,deps,onFinish) {
  playScene(marketStory[level-1],level,deps,onFinish);
}
export function playMidnight(deps,finish){
  const g=deps.state.player.garden;
  const name=pets[g.companion]?.name || 'Someone';
  const [title,...shots]=midnightScenes(name)[g.moonEpisode];
  playScene({title,shots,moon:true,prop:g.moonEpisode?'apron':null,place:'farm'},0,deps,finish);
}
export function playPetChapter(kind,step,deps,rank) {
  const wear=deps.state?.player?.garden?.pets?.[kind];
  playScene(rank?adventure(kind,rank):petChapter(kind,step),0,deps,null,{kind,stage:step+1,rank,wear});
}
export function playScene(chapter,level,{sound,reduced,state},onFinish,pet) {
  const skill=skillAt(level);
  const film=el('film'), advance=el('line'), canvas=el('stage');
  if (!chapter || film.open) return;
  const last=chapter.shots.length-1+Number(!!skill);
  let shot=0, tick=0, timer,blastTimer;
  const ctx=canvas.getContext('2d');
  const set=['limo','desk','island','yacht'].includes(chapter.prop);
  const fruit=level>=32 && cropLadder(state.items)[level-1];
  const lesson=chapter.prop==='nets'?netLesson():null;
  const paint=()=>{
    paintStage(ctx,chapter,level,shot,tick);
    if(set)landlordSet(ctx,chapter.prop,tick,merchant,chapter.prop==='desk'?shot:2);
    if(chapter.prop==='dip'){
      const leaving=shot===last;
      ctx.save();
      ctx.translate(0,Math.round(Math.sin(tick*.6))*2);
      ctx.scale(2,2);
      merchant(ctx,leaving?68:65,leaving?26:32,0,leaving?tick:-1);
      if(shot && !leaving)bag(ctx,46,36,1,1,shot===1?-.12:0);
      ctx.restore();
    }
    if(lesson && shot===2)lesson(ctx,reduced()?10:tick);
    if(pet){
      ctx.save();
      ctx.translate(85,6);
      ctx.scale(3,3);
      drawPet(ctx,pet.kind,pet.stage,tick,{happy:shot===last,wear:pet.wear});
      if(pet.rank===2 && shot && shot<last && !(pet.kind==='cat' && shot===3)){
        ctx.translate(pet.kind==='dog'?-4:0,15);
        drawProp(ctx,pet.kind==='dog');
      }
      ctx.restore();
    }
    tick++;
  };
  const prefix=chapter.extra || (chapter.moon?'Midnight':pet?.rank?'Lv '+pet.rank:pet?'Extra '+pet.stage:'Ep. '+String(level).padStart(2,'0'));
  el('episode').textContent=prefix+'  ·  '+chapter.title;
  const draw=()=>{
    clearTimeout(blastTimer);
    const prize=shot===chapter.shots.length;
    const [actor,line,expression]=prize ? ['champion',skill.tip] : chapter.shots[shot];
    const guest=['Bea','Rowan','Mina'].includes(actor);
    const visitor=guest || actor==='Mum' || actor==='Crow';
    const loud=line.includes('!!') || line.includes('?!');
    const speaker=visitor ? actor : 'You';
    el('speaker').textContent=prize ? '★ '+skill.name : speaker;
    el('dialogue').textContent=line;
    el('dialogue').classList.toggle('g-shout',loud);
    const choosingPet=level===petLevel && !state?.player?.garden?.companion;
    const finishLabel=!onFinish || !level ? 'End \u25aa' : level===1 ? 'Start farming \u25b8' :
      choosingPet ? 'Next \u25b8' : 'Get seeds \u25b8';
    el('advance').textContent=shot===last ? finishLabel :
      skill && shot===last-1 ? (onFinish?'New ability! \u25b8':'Ability \u25b8') : 'Next \u25b8';
    const face=el('actor');
    const frame=['horror','squint','maniac','ghost'].indexOf(actor);
    const gag=['deadpan','spit','smug','crab'].indexOf(expression);
    face.className=guest?'g-guest':'g-face';
    if(actor.startsWith('fortune')){
      const pos=Number(actor.slice(7));
      face.className='g-fortune';
      face.style.backgroundPosition=pos%3*50+'% '+Math.floor(pos/3)*50+'%';
    }else if(gag>=0){
      face.className='g-guest-extreme';
      face.style.backgroundPosition=(gag%2)*100+'% '+Math.floor(gag/2)*100+'%';
    }else if(frame>=0){
      face.className='g-extreme';
      face.style.backgroundPosition=frame%2*100+'% '+Math.floor(frame/2)*100+'%';
    }else if(guest) face.style.backgroundPosition=guestPosition(actor,shot===2);
    else if(actor==='Mum'){
      face.className='g-mum';
      face.style.backgroundPosition=({awe:'100% 0%',angry:'0% 100%',hello:'100% 100%'})[expression] || '0% 0%';
    } else portrait(face,actor);
    face.classList.toggle('g-close',actor==='seedling');
    face.hidden=(level===1 && (shot===0 || shot===2)) || actor==='Crow';
    film.classList.toggle('g-bam',level===1 && shot===2);
    const insert=el('prop');
    insert.replaceChildren();
    insert.classList.toggle('g-speaking',actor==='Crow');
    insert.style.right=actor==='Crow' && pet?'58%':'';
    insert.style.width=actor==='Crow' && pet?'32%':'';
    insert.classList.remove('g-blown-away','g-broccoli');
    insert.classList.toggle('g-dip-tomato',chapter.prop==='dip' && !shot);
    if(!set && fruit && actor!=='Crow' && (chapter.prop==='golden' || chapter.prop==='fruit' || !shot)){
      insert.append(icon(getHarvestImagePath(fruit)));
    }else if(chapter.prop==='dip'){
      if(!shot)insert.append(icon('resources/items/produce/tomato.png'));
    }else if(!set && (actor==='Crow' || chapter.prop==='crow' || (prize && skill.prop==='crow'))) insert.append(icon(crowIcon));
    else if(chapter.prop==='nets' && shot<2)insert.append(icon(seaIcon(shot?{bait:0}:{fish:1,grade:0})));
    else if(chapter.prop==='catch'){
      if(shot===2)insert.append(icon(seaIcon({fish:2,grade:1})),icon(seaIcon({fish:2,grade:1})));
      else insert.append(icon(seaIcon({bait:shot?2:0})));
    }
    insert.classList.toggle('g-moon-crop',chapter.moon && !chapter.prop && shot>0);
    if(chapter.moon && !chapter.prop && shot>0)insert.append(icon('resources/items/produce/broccoli.png'));
    if(pet?.rank===2 && shot===last){
      insert.classList.add('g-broccoli');
      insert.append(icon('resources/items/produce/broccoli.png'));
    }
    tick=0;
    paint();
    if (!reduced()) {
      for(const node of [face,insert,canvas])node.getAnimations().forEach(a=>a.cancel());
      const intro=loud?'translateX(-24%) scale(1.24)':'translateX(-60%)';
      face.animate([{transform:intro},{transform:'none'}],{duration:180,easing:'steps(5)'});
      insert.animate([{transform:'translate(75%,-70%) rotate(16deg)'},{transform:'none'}],{duration:280,easing:'steps(7)'});
      if(loud || prize) canvas.animate([{transform:'scale(1.35)'},{transform:'none'}],{duration:270,easing:'steps(6)'});
    }
    if(pet?.rank===2 && shot===3){
      insert.classList.add('g-blown-away');
      const boom=document.createElement('strong');
      boom.textContent='KABOOM!';
      insert.append(boom);
      if(!reduced()){
        insert.querySelector('img').animate([
          {transform:'scale(1)'},{transform:'scale(.6)',offset:.35},
          {transform:'translate(-70%,-190%) rotate(-480deg) scale(.2)',opacity:0}
        ],{delay:650,duration:620,easing:'steps(10)',fill:'forwards'});
        boom.animate([{transform:'scale(0)'},{transform:'scale(1.2)',offset:.45},{transform:'scale(1)'}],
          {delay:650,duration:540,easing:'steps(7)',fill:'backwards'});
      }
      blastTimer=setTimeout(()=>sound.play('boom'),reduced()?0:780);
    }else if(prize) sound.play('merge');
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
    clearTimeout(blastTimer);
    clearInterval(timer);
    film.classList.remove('g-midnight','g-bam');
    advance.onclick=el('skip').onclick=film.onclose=null;
    onFinish?.();
  };
  film.classList.toggle('g-midnight',!!chapter.moon);
  film.showModal();
  advance.focus({preventScroll:true});
  draw();
  if (!reduced()) timer=setInterval(paint,125);
}

export function chooseCompanion(deps,finish){
  const film=el('film'),choice=el('choice'),line=el('line'),skip=el('skip');
  if(film.open)return;
  el('episode').textContent='Two for Supper';
  el('speaker').textContent='Bea';
  el('dialogue').textContent='The lantern drew these two in. I can keep one. Who’s coming home with you?';
  el('advance').textContent='';
  el('prop').replaceChildren();
  el('actor').hidden=true;
  line.disabled=skip.hidden=true;
  choice.hidden=false;
  film.oncancel=e=>e.preventDefault();
  const ctx=el('stage').getContext('2d');
  paintStage(ctx,marketStory[0],1,2,0);
  choice.replaceChildren();
  Object.entries(pets).forEach(([kind,pet],i)=>{
    ctx.save();
    ctx.translate(10+80*i,5);
    ctx.scale(3,3);
    drawPet(ctx,kind,1,4,{happy:true});
    ctx.restore();
    const pick=document.createElement('button');
    pick.type='button';
    pick.textContent=pet.name+' · '+pet.species;
    pick.onclick=()=>{
      if(!film.open || !deps.controller.careForPet(kind,'gift',0))return;
      film.onclose=()=>{
        film.oncancel=film.onclose=null;
        choice.hidden=true;
        choice.replaceChildren();
        line.disabled=skip.hidden=false;
        playScene(petChapter(kind,0),0,deps,finish,{kind,stage:1});
      };
      film.close();
    };
    choice.append(pick);
  });
  film.showModal();
}
