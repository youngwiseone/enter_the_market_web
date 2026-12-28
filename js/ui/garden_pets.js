import { gifts, pets, snackPrice } from '../content/garden_pets.js?v=151';
import { el, say } from './garden_display.js?v=145';
import { gardenMoney as money } from './garden_money.js?v=131';
import { paintPetFrame,drawToy } from './garden_pet_art.js?v=153';
import { drawCompanion } from './garden_pet_portrait.js?v=137';
import { petWalk } from '../sim/garden_pet_motion.js?v=153';
import { playPetChapter } from './garden_cinema.js?v=151';
import { adventures,adventure,petStats } from '../content/garden_extras.js?v=151';

const pats={
  cat:['Prrrrrrr…','She leans into your hand.','Tiny paws knead your sleeve.','She bonks your chin.'],
  dog:['His whole butt wags.','He flops over. Belly rubs!','A big wet kiss.','He puts your hand back.']
};

export function installPets(deps,listen,onChange,burst,patrol) {
  let model,chosen,tick=0,timer,walk,kind,day,aimUntil=0,careTimer,strokes=0;
  let stillUntil=0;
  const panel=el('pets'),buddy=el('buddy');
  const care=el('care'),scratch=el('scratch'),meal=el('meal'),field=el('field');
  const activePet=()=>model.garden.pets?.[kind];
  const canvas=buddy.querySelector('canvas'),portrait=scratch.querySelector('canvas'),toy=el('toy');
  new ResizeObserver(([entry])=>{
    const ratio=window.devicePixelRatio || 1;
    const scale=Math.max(1,Math.round(entry.contentRect.width*ratio/166));
    canvas.style.setProperty('--pet-width',20*scale/ratio+'px');
  }).observe(field);
  function paint(){
    if(document.hidden || !model || buddy.hidden) return;
    const {garden:g}=model;
    const pet=activePet(),frame=walk?.frame();
    toy.hidden=!frame?.toy || deps.reduced();
    if(!toy.hidden){
      toy.style.left=(frame.toy.x+5)/160*100+'%';
      toy.style.top=(frame.toy.y+14-frame.toy.lift)/120*100+'%';
    }
    if(frame){
      buddy.style.left=frame.x/160*100+'%';
      buddy.style.top=frame.y/120*100+'%';
      frame.bonded=pet.daysTogether>=3;
      frame.wear=pet;
    }
    const time=frame?.pose==='run'?tick:Math.floor(tick/2);
    paintPetFrame(canvas,kind || 'cat',pet?.stage || 0,time,frame);
    if(!care.hidden)drawCompanion(portrait,kind,pet.stage,time,frame.pose,pet);
    if(panel.open) for(const key of Object.keys(pets)){
      paintPetFrame(el(key).querySelector('canvas'),key,g.pets?.[key]?.stage || 0,time,{happy:key===chosen,wear:g.pets?.[key]});
    }
  }
  function show(){
    const {garden:g,player}=model;
    const pet=g.pets?.[chosen],stage=pet?.stage || 0;
    const {name,snack}=pets[chosen],gift=gifts[stage];
    const away=pet && g.companion!==chosen;
    for(const key of Object.keys(pets)) {
      el(key).hidden=!g.pets?.[key];
      el(key).setAttribute('aria-pressed',String(chosen===key));
    }
    say('wallet',money(player.cash));
    say('pet-status',
      away ? name+' is resting at home.' : pet.ready ? 'On crow watch. Tap '+name+' on the farm to pet and feed.' : 'A guard treat or gift puts '+name+' back on watch.');
    function offer(id,action,text,price,visible){
      const b=el(id);
      b.hidden=!visible;
      if(!visible) return;
      b.disabled=price>player.cash;
      b.textContent=text+(price?' · '+money(price):'');
      b.onclick=listen(()=>{
        if (!panel.open || !deps.controller.careForPet(chosen,action,stage)) return;
        panel.close();
        deps.sound.play(action==='gift'?'merge':'plant');
        onChange(chosen,action);
        if(action==='gift')playPetChapter(chosen,stage,deps);
      });
    }
    offer('bring','switch','Bring '+name+' along',0,away);
    offer('snack','snack',snack+' guard treat',snackPrice,pet && !pet.ready && !away);
    offer('gift','gift',gift?.name+' + story',gift?.price,pet && gift && !away);
    el('reruns').replaceChildren(...(pet?adventures.map(({level})=>{
      const b=document.createElement('button');
      b.disabled=petStats(pet).level<level;
      b.textContent=(b.disabled?'':'▶ ')+'Lv '+level+' · '+adventure(chosen,level).title;
      b.onclick=()=>playPetChapter(chosen,stage-1,deps,level);
      return b;
    }):[]),...gifts.slice(0,stage).map((entry,i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.textContent='▶ '+entry[chosen][0];
      b.onclick=()=>playPetChapter(chosen,i,deps);
      return b;
    }));
    paint();
  }
  function dismiss(){
    clearTimeout(careTimer);
    care.hidden=true;
    strokes=0;
  }
  const open=listen(()=>{
    dismiss();
    el('menu').open=false;
    chosen=model.garden.companion || 'cat';
    panel.showModal();
    show();
  });
  let story,playUntil=0;
  function xpLine(pet){
    const {level,progress}=petStats(pet);
    say('pet-xp','Lv '+level+' · '+progress+'/12 XP');
    say('gifts',story?'Story!':'Gifts');
  }
  el('gifts').onclick=listen(()=>{
    if(!story)return open();
    dismiss();
    playPetChapter(kind,activePet().stage-1,deps,story);
    story=null;
  });
  for(const key of Object.keys(pets))el(key).onclick=()=>{chosen=key;show();};
  function respond(action,slot){
    if(!walk)return;
    aimUntil=0;
    walk.react(action,slot);
    stillUntil=performance.now()+1800;
    paint();
  }
  function interact(action,node,keyboard=false){
    const pet=activePet();
    const before=petStats(pet).level;
    if(!pet || !deps.controller.careForPet(kind,action,pet.stage))return;
    const cat=kind==='cat',fed=pet.mealDay===day,eating=action==='meal';
    const name=pets[kind].name;
    const first=care.hidden;
    const sleepy=walk.frame().pose==='nap';
    care.hidden=false;
    say('pet-name',name+' ♥');
    const level=petStats(pet).level;
    if(level>before && adventure(kind,level)){
      story=level;
      const owner=kind;
      setTimeout(()=>{
        if(!care.hidden && kind===owner && story===level && !scratch.matches(':active'))el('gifts').click();
      },1400);
    }
    xpLine(pet);
    scratch.setAttribute('aria-label','Pet '+name+' again');
    const playful=fed;
    meal.textContent=playful?(cat?'Roll yarn':'Throw ball'):fed?'Full today':cat?'Feed fish':'Feed kibble';
    meal.disabled=fed && !playful;
    let line=pats[kind][strokes++%pats[kind].length];
    if(first && pet.daysTogether>=3)line=cat?'She saved you a flower.':'He brought his ball!';
    if(sleepy)line=cat?'One eye opens. Mrrp?':'A very sleepy woof.';
    if(eating)line=cat?'She licks both paws clean.':'Where did the kibble go?!';
    if(playful && (eating || first))line=cat?'She paws at the yarn.':'One more throw?';
    say('pet-line',eating?'+6 XP · '+(level>before?'Level up!':cat?'Prrrr…':'BURP!'):line);
    respond(eating?'eat':'pat');
    burst(node,'heart',eating?10:5);
    deps.sound.play(eating?'crunch':cat?'purr':'yip');
    if(keyboard && (first || eating)) (meal.disabled?scratch:meal).focus({preventScroll:true});
    clearTimeout(careTimer);
    careTimer=setTimeout(()=>{
      if(!care.querySelector(':focus-visible'))dismiss();
    },7500);
  }
  meal.onclick=listen(e=>{
    const pet=activePet();
    if(!pet || care.hidden)return;
    if(pet.mealDay!==day)return interact('meal',scratch,e.detail===0);
    const before=petStats(pet).level;
    if(performance.now()<playUntil || !deps.controller.careForPet(kind,'play',pet.stage))return;
    playUntil=performance.now()+1800;
    const level=petStats(pet).level;
    dismiss();
    respond(deps.reduced()?'catch':'play');
    deps.sound.play('plant');
    if(level>before && adventure(kind,level)){
      story=null;
      playPetChapter(kind,pet.stage-1,deps,level);
    }else{
      const badge=document.createElement('span');
      badge.textContent=pets[kind].name+' +3 XP'+(level>before?' · Lv '+level+'!':'');
      badge.style.cssText='position:absolute;top:4%;left:30%;background:#041208;color:#aaff93;padding:4px;pointer-events:none;z-index:3';
      field.append(badge);setTimeout(()=>badge.remove(),1200);
    }
  });
  for(const node of [buddy,scratch]){
    let last;
    node.addEventListener('pointerdown',e=>{
      if(!kind || !e.isPrimary || e.button!==0 || model.busy)return;
      node.setPointerCapture(e.pointerId);
      last={x:e.clientX,y:e.clientY,time:0};
    });
    const rub=listen(()=>interact('pat',node));
    node.addEventListener('pointermove',e=>{
      if(!last || !node.hasPointerCapture(e.pointerId) || !e.buttons)return;
      if(Math.hypot(last.x-e.clientX,last.y-e.clientY)<9 || (last.rub && performance.now()-last.time<420))return;
      if(!deps.reduced()){
        const tilt=e.clientX>last.x?8:-8;
        portrait.animate([{rotate:'0deg'},{rotate:tilt+'deg'},{rotate:'0deg'}],
          {duration:360,easing:'steps(4)'});
      }
      last={x:e.clientX,y:e.clientY,time:performance.now(),rub:true};
      rub();
    });
    node.onclick=listen(e=>{
      if(!kind)return;
      if(!e.detail || !last?.rub)interact('pat',node,e.detail===0);
    });
  }
  buddy.onpointerenter=()=>{aimUntil=performance.now()+800;};
  document.addEventListener('pointerdown',e=>{
    if(!care.hidden && !care.contains(e.target) && !buddy.contains(e.target))dismiss();
  },true);
  document.addEventListener('focusin',e=>{
    if(!care.hidden && !care.contains(e.target) && e.target!==buddy)dismiss();
  });
  document.addEventListener('keydown',e=>{
    if(!care.hidden && e.key==='Escape'){dismiss();buddy.focus({preventScroll:true});}
  });
  function animate(){
    if(document.hidden || buddy.hidden || !document.body.classList.contains('garden-mode') ||
       el('film').open || !el('roll').hidden || !el('event').hidden)return;
    if(deps.reduced()){
      if(walk && performance.now()>=stillUntil && walk.frame().pose!=='idle'){
        walk.react('idle');
        paint();
      }
      return;
    }
    tick++;
    if(walk && !panel.open && performance.now()>=aimUntil &&
       !buddy.matches(':active,:focus-visible') && !scratch.matches(':active') &&
       (care.hidden || walk.frame().pose!=='idle')){
      const before=walk.frame().pose;
      walk.step();
      if(before==='run' && walk.frame().pose==='catch'){
        burst(buddy,'heart',7);
        deps.sound.play(kind==='dog'?'yip':'purr');
      }
    }
    paint();
    if(walk && walk.frame().pose==='run' && model.target && care.hidden && !model.busy &&
       !document.querySelector('dialog[open],#garden-menu[open],#garden.g-dragging'))patrol();
  }
  function render(next) {
    model=next;
    const current=model.garden.companion;
    buddy.hidden=!current;
    if(current!==kind || buddy.hidden){
      dismiss();
      kind=buddy.hidden?null:current;
      story=null;
      walk=kind?petWalk(kind):null;
      toy.hidden=true;
      if(kind)drawToy(toy,kind);
      buddy.style.left=buddy.style.top='';
    }
    field.classList.toggle('g-has-pet',!!kind);
    if(buddy.hidden) return;
    if(day!==model.player.day){
      dismiss();
      day=model.player.day;
      respond('morning');
    }
    buddy.title='Pet '+pets[kind].name+' · Feed & gifts';
    buddy.setAttribute('aria-label',buddy.title);
    buddy.disabled=model.busy;
    if(!timer)timer=setInterval(animate,80);
    paint();
  }
  function rescue(tile){
    respond('happy');
    if (!tile || deps.reduced()) return;
    const start=buddy.getBoundingClientRect(), end=tile.getBoundingClientRect();
    const x=end.x+end.width/2-start.x-start.width/2;
    const y=end.y+end.height/2-start.y-start.height/2;
    buddy.animate([
      {transform:'none'},
      {transform:'translate('+x*.5+'px,'+(y*.5-45)+'px) scale(1.5)',offset:.19},
      {transform:'translate('+x+'px,'+y+'px) scale(1.3)',offset:.38},
      {transform:'translate('+x+'px,'+(y-14)+'px) scale(1.45)',offset:.55},
      {transform:'translate('+x+'px,'+y+'px) scale(1.3)',offset:.72},
      {transform:'none'}
    ],{duration:1150,easing:'steps(14)'});
  }
  return {render,respond,rescue};
}
