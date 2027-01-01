import { pets,secondPetLevel,secondPetPrice } from '../content/garden_pets.js?v=151';
import { playPetChapter } from './garden_cinema.js?v=157';
import { shelves,clothing,equipped } from '../content/garden_style.js?v=151';
import { el,say } from './garden_display.js?v=157';
import { gardenMoney as money } from './garden_money.js?v=131';
import { drawLandscape } from './garden_landscape.js?v=138';
import { drawPet,paintPetFrame } from './garden_pet_art.js?v=137';
import { decorationIcon } from './garden_decor.js';

export function installBoutique(deps,listen,getModel,render,guide){
  const shop=el('shop'),sample=el('sample'),tabs=el('shelves'),grid=el('finishes'),apply=el('apply');
  const button=name=>Object.assign(document.createElement('button'),{type:'button',textContent:name});
  const labels={finish:'Paint',hat:'Hats',suit:'Outfits',left:'Left',right:'Right'};
  function preview(slot,item){
    const {garden:g,level,aboard,player}=getModel();
    const owned=!item.price || g.finishes?.includes(item.id);
    const active=item.id===equipped(g,slot);
    const kind=g.companion || 'cat',pet=g.pets?.[kind];
    const choice={...g,[slot]:item.id};
    say('purse',money(player.cash));
    delete sample.dataset.field;
    drawLandscape(sample,Array(9).fill({}),level,aboard,false,shelves.finish.find(f=>f.id===choice.finish),choice);
    if(pet || clothing(slot)){
      const ctx=sample.getContext('2d');
      if(aboard){
        ctx.fillStyle='#231b37';ctx.fillRect(38,94,84,14);
        ctx.fillStyle='#dc8850';ctx.fillRect(39,95,82,9);
        ctx.fillStyle='#ffdf94';ctx.fillRect(39,95,82,2);
      }
      ctx.save();ctx.translate(40,8);ctx.scale(4,4);
      drawPet(ctx,kind,pet?.stage || 1,4,{wear:{...pet,[slot]:item.id}});
      ctx.restore();
    }
    for(const b of grid.children)b.setAttribute('aria-pressed',String(b.dataset.id===item.id));
    const missing=clothing(slot) && !pet;
    apply.disabled=missing || active || (!owned && player.cash<item.price);
    apply.textContent=missing?'Adopt a pet first':active?'Equipped':owned?'Equip '+item.name:'Buy & equip · '+money(item.price);
    apply.onclick=listen(()=>{
      if(!shop.open || !deps.controller.decorate(item.id,slot))return;
      deps.sound.play(owned?'plant':'sale');
      render();preview(slot,item);
    });
  }
  function select(slot){
    const g=getModel().garden;
    for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.slot===slot));
    grid.replaceChildren(...shelves[slot].map(item=>{
      const b=button(item.name);
      b.dataset.id=item.id;
      if(slot==='finish'){
        b.style.setProperty('--a',item.wood);b.style.setProperty('--b',item.light);
      }else{
        const tile=document.createElement('canvas');
        tile.width=20;tile.height=26;
        if(clothing(slot))paintPetFrame(tile,g.companion || 'cat',g.pets?.[g.companion]?.stage || 1,4,{wear:{[slot]:item.id}});
        else decorationIcon(tile,item.id);
        b.prepend(tile);
      }
      b.onclick=()=>preview(slot,item);
      return b;
    }));
    preview(slot,shelves[slot].find(item=>item.id===equipped(g,slot)) || shelves[slot][0]);
  }
  for(const [slot,label] of Object.entries(labels)){
    const tab=button(label);
    tab.dataset.slot=slot;tab.onclick=()=>select(slot);
    tabs.append(tab);
  }
  const petTab=button('Pets');
  tabs.append(petTab);
  petTab.onclick=()=>{
    const {garden:g,player,level,aboard}=getModel();
    const kind=Object.keys(pets).find(k=>!g.pets?.[k]);
    if(!kind || !g.companion)return;
    for(const b of tabs.children)b.setAttribute('aria-pressed',String(b===petTab));
    const name=pets[kind].name;
    grid.replaceChildren();
    delete sample.dataset.field;
    drawLandscape(sample,Array(9).fill({}),level,aboard,false,shelves.finish.find(f=>f.id===g.finish),g);
    const ctx=sample.getContext('2d');
    for(const [i,key] of [g.companion,kind].entries()){
      ctx.save();ctx.translate(10+80*i,22);ctx.scale(3,3);
      drawPet(ctx,key,g.pets[key]?.stage || 1,4,{happy:true,wear:g.pets[key]});
      ctx.restore();
    }
    apply.disabled=player.cash<secondPetPrice;
    apply.textContent='Adopt '+name+' · '+money(secondPetPrice);
    apply.onclick=listen(()=>{
      if(!shop.open || !deps.controller.careForPet(kind,'adopt',0))return;
      shop.close();
      deps.sound.play('merge');
      render();
      playPetChapter(kind,0,deps);
    });
  };
  el('paint').onclick=listen(()=>{
    const {garden:g,level}=getModel();
    for(const tab of tabs.children)if(tab.dataset.slot && clothing(tab.dataset.slot))tab.hidden=!g.companion;
    petTab.hidden=level<secondPetLevel || !g.companion || Object.keys(pets).every(k=>g.pets?.[k]);
    el('menu').open=false;
    const feature=guide.key('paint');
    if(feature==='pets' && !petTab.hidden)petTab.click();
    else select(feature==='clothes'?'hat':'finish');
    shop.showModal();
    guide.visit('paint');
  });
}
