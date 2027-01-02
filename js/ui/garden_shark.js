import { el,icon } from './garden_display.js?v=161';
import { seaIcon } from './garden_fishing_art.js?v=141';
import { launch } from './garden_pet_defense.js?v=161';
import { pixelBlast } from './garden_blast.js?v=161';

// A passing visitor. It never owns a net, a catch or a turn.
export function installShark(deps,petUi){
  let button,timer;
  function dismissShark(){
    clearTimeout(timer);
    button?.remove();
    button=null;
  }
  function visit(){
    dismissShark();
    if(Math.random()>=.18)return;
    const {state,sound,reduced}=deps;
    const day=state.player.day;
    const aboard=()=>state.activeFarmId===2 && state.player.day===day;
    function splash(){
      dismissShark();
      if(!aboard())return;
      sound.play('boom');
      pixelBlast(reduced());
      petUi.respond('happy');
    }
    function leave(){
      const kind=state.player.garden?.companion;
      if(!aboard() || !kind || document.hidden || document.querySelector('dialog[open]'))return dismissShark();
      button.disabled=true;
      if(reduced())return splash();
      launch(kind,button.getBoundingClientRect());
      timer=setTimeout(splash,700);
    }
    timer=setTimeout(()=>{
      if(!aboard() || document.hidden || document.querySelector('dialog[open],#garden-menu[open],#garden.g-dragging'))return;
      button=document.createElement('button');
      button.type='button';
      button.className='g-shark';
      button.ariaLabel='Tap the shark to chase it away';
      button.append(icon(seaIcon('shark')));
      el('field').append(button);
      button.onclick=splash;
      if(!reduced())button.animate([{transform:'translateY(50%) scale(.45)'},{transform:'translateY(-8%)'},{transform:'none'}],
        {duration:420,easing:'steps(7)'});
      sound.play('water');
      timer=setTimeout(leave,state.player.garden.companion?2500:4400);
    },650);
  }
  return {visit,dismissShark};
}
