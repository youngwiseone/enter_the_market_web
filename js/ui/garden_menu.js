import { shopLevel } from '../content/garden_extras.js?v=151';
import { pets,secondPetLevel } from '../content/garden_pets.js?v=151';
import { el } from './garden_display.js?v=161';

// One hint per destination. A new section replaces an older introduction
// to the same button, even if the player skipped the earlier lesson.
export function menuHints({garden:g,level,aboard},canTravel){
  const hints={};
  function offer(button,key,path,tip){
    if(g.menuSeen?.includes(key))delete hints[button];
    else hints[button]={key,path,tip};
  }
  if(!g.firstSale && (g.best || level>=2))
    offer('ledger','ledger','Ledger','See sales and total earnings');
  if(level>=3)offer('book','crops','Story & collection','Replay scenes and track crops');
  if(level>=shopLevel)offer('paint','shop','Bea’s shop','Buy paint and decorations');
  if(g.companion && level>=shopLevel){
    offer('paint','clothes','Bea’s shop → Hats','Dress up your pet');
    if(level>=secondPetLevel){
      if(Object.keys(pets).some(k=>!g.pets?.[k]))offer('paint','pets','Bea’s shop → Pets','Adopt a second pet');
      else delete hints.paint;
    }
  }
  if(level>=32)offer('paint','deeds','Bea’s shop → Deeds','Buy back the market');
  if(canTravel)offer('switch','travel',aboard?'Return to the garden':'Board the Lucky Minnow',
    aboard?'Your nets wait while you farm':'Your crops wait while you fish');
  if(g.fishing?.log?.total)offer('book','fish','Story & collection → Fish','See catches and bait odds');
  return hints;
}

export function createMenuGuide(controller,notify,isBusy){
  let hints={},owner,timer;
  const menu=el('menu'),summary=menu.querySelector('summary');
  function draw(){
    const fresh=Object.keys(hints).length>0;
    menu.classList.toggle('g-discovery-menu',fresh);
    summary.setAttribute('aria-label',fresh?'Menu, new items':'Menu');
    for(const name of ['ledger','book','paint','switch']){
      const button=el(name),hint=hints[name];
      button.querySelector('small')?.remove();
      if(hint)button.append(Object.assign(document.createElement('small'),{textContent:hint.tip}));
    }
  }
  function update(model,canTravel){
    const next=menuHints(model,canTravel);
    // Returning saves get the markers without a backlog of pop-ups.
    const added=['switch','book','paint','ledger'].find(id=>next[id] && next[id].key!==hints[id]?.key);
    if(owner===model.player && added){
      const hint=next[added];
      clearTimeout(timer);
      function announce(){
        if(hints[added]?.key!==hint.key || menu.open || owner!==model.player)return;
        if(isBusy())timer=setTimeout(announce,350);
        else notify('Menu → '+hints[added].path);
      }
      timer=setTimeout(announce,350);
    }
    owner=model.player;
    hints=next;
    draw();
  }
  function visit(id){
    const hint=hints[id];
    if(!hint)return;
    controller.visitMenu(hint.key);
    delete hints[id];
    draw();
  }
  return {update,visit,key:id=>hints[id]?.key};
}
