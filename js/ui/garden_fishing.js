import { payoutLine } from '../content/garden_fortune.js?v=161';
import { baits,species,twins,fishValue,fishHistory,fishingLog } from '../sim/garden_fishing.js?v=161';
import { tiers } from '../sim/garden_board.js?v=161';
import { installShark } from './garden_shark.js?v=161';
import { el,say,icon,demonstrate,portrait,drawPriceChart } from './garden_display.js?v=161';
import { gardenMoney as money } from './garden_money.js?v=131';
import { moonIcon } from './garden_pixels.js?v=134';
import { getQuickRollPreference } from './daily_roll_modal.js';
import { seaIcon,netSprite } from './garden_fishing_art.js?v=141';
import { markDrop } from './garden_drag.js?v=153';
import { pose,flight } from './garden_motion.js?v=153';

const tag=(name,text='')=>Object.assign(document.createElement(name),{textContent:text});
const tile=i=>el('beds').children[i];
const grade=n=>tiers[n.grade][0].toUpperCase()+tiers[n.grade].slice(1);
const title=n=>grade(n)+' '+species[n.fish].name;
const odds=b=>b.bite+'% bite · '+b.rare+'% rare+';
const price=cost=>cost?money(cost):'Free';
export function installFishing(deps,listen,render,burst,petUi){
  const fish=deps.controller.fishing;
  let model,chosen=0,selected,message,armed;
  const {visit,dismissShark}=installShark(deps,petUi);
  const quote=net=>fishValue(net,model.player.day);
  function reset(){
    dismissShark();
    chosen=0;
    selected=message=armed=null;
  }
  function report(mood,label,cue,amount=''){
    message={mood,label,cue,amount};
    render();
    deps.pop(el('girl'),mood==='angry'?'fx-shake':'fx-pop');
  }
  function cast(kind=chosen,index){
    selected=message=armed=null;
    chosen=kind;
    const day=model.player.day;
    const slots=fish.cast(kind,index);
    if(!slots){
      if(model.player.cash<baits[kind].cost)return report('wrong','Too expensive!','Worms are free.');
      return render();
    }
    if(day!==model.player.day)return;
    render();
    for(const i of slots){
      if(!deps.reduced())pose(tile(i),'bait',slots.indexOf(i)*35);
      burst(tile(i),'water',5);
    }
    deps.sound.play('water');
    petUi.respond('plant',slots[0]);
  }
  function sell(net=selected){
    const index=model.sea.nets.indexOf(net);
    const send=deps.reduced()?null:flight(tile(index));
    const value=fish.sell(net);
    if(!value)return render();
    selected=armed=null;
    deps.sound.play('sale');
    report('greedy',payoutLine(value,'SOLD! '+species[net.fish].name),'Tap + to bait again.','+'+money(value));
    send?.(el('gold'));
    burst(tile(index),'coin',18);
    petUi.respond('sale');
  }
  function merge(from,to){
    const index=model.sea.nets.indexOf(to);
    const send=deps.reduced()?null:flight(tile(model.sea.nets.indexOf(from)));
    const result=fish.merge(from,to);
    if(!result)return report('nervous','No match','Same fish, same grade.');
    selected=result;
    armed=null;
    deps.sound.play('merge');
    report('champion',title(result)+'!',result.grade>=4?'WE NEED A BIGGER BOAT.':'Look at those scales!',money(quote(result)));
    send?.(tile(index),true);
    if(!deps.reduced())pose(tile(index),'merge',230);
    burst(tile(index),'star',16);
    petUi.respond('merge',index);
  }
  function tap(index){
    const net=model.sea.nets[index];
    if(!net)return cast(chosen,index);
    if(twins(armed,net))return merge(armed,net);
    if(!net.id){
      selected=armed=null;
      return report('analyst',baits[net.bait].name+' · '+odds(baits[net.bait]),'Rest to pull the nets.');
    }
    message=null;
    selected=armed=net===armed?null:net;
    render();
    if(selected && !deps.reduced())pose(tile(index),'pick');
  }
  function draw(next){
    model=next;
    const {nets}=model.sea;
    const {total}=fishingLog(model.sea);
    if(total<baits[chosen].unlock)chosen=0;
    if(!nets.includes(selected))selected=armed=null;
    const beds=el('beds'),tray=el('seeds');
    const focus=beds.contains(document.activeElement)?document.activeElement.dataset.plot:null;
    beds.replaceChildren(...nets.map((net,i)=>{
      const b=tag('button');
      b.type='button';
      b.dataset.plot=i;
      b.disabled=model.busy;
      b.onclick=listen(()=>tap(i));
      let label='Bait with '+baits[chosen].name;
      if(!net){
        b.className='g-open-net';
        b.textContent='+';
      }else{
        b.append(netSprite(net));
        if(net.id){
          b.dataset.grade=tiers[net.grade];
          b.setAttribute('aria-pressed',String(net===selected));
          b.classList.toggle('g-twin',twins(armed,net));
          b.append(tag('span',grade(net)));
          label=title(net)+' · '+money(quote(net));
        }else{
          label=baits[net.bait].name+' · Set';
          b.className='g-bobber';
          b.append(tag('span',baits[net.bait].name));
        }
      }
      b.setAttribute('aria-label','Net '+(i+1)+' · '+label);
      return b;
    }));
    if(focus)tile(+focus)?.focus({preventScroll:true});
    const choices=total>=baits[2].unlock?baits:baits.slice(0,3);
    if(tray.firstChild?.dataset?.seed!=='bait0' || tray.children.length!==choices.length){
      tray.replaceChildren(...choices.map((bait,i)=>{
        const b=tag('button');
        b.type='button';
        b.dataset.seed='bait'+i;
        b.append(tag('span',bait.name),icon(seaIcon({bait:i})),tag('b',price(bait.cost)));
        b.onclick=listen(()=>{
          if(bait.license && !model.sea.prism){
            if(!window.confirm('Unlock Prism permanently for '+money(bait.license)+'? Each net then costs '+money(bait.cost)+'.') || !fish.buyLicense(i))return;
            deps.sound.play('merge');
          }
          chosen=i;
          selected=message=armed=null;
          render();
        });
        return b;
      }));
    }
    choices.forEach((bait,i)=>{
      const b=tray.children[i],locked=total<bait.unlock;
      const purchase=!locked && bait.license && !model.sea.prism;
      b.disabled=locked || model.busy || !!(purchase && model.player.cash<bait.license);
      b.dataset.seed=purchase?'':'bait'+i;
      b.title=locked?'Catch '+bait.unlock+' fish to unlock '+bait.name:odds(bait)+' on a catch';
      b.classList.toggle('g-locked-bait',locked);
      b.lastChild.textContent=locked?total+'/'+bait.unlock+(choices.length===4 || total>=100?'':' fish'):purchase?'Buy '+bait.license+'k':price(bait.cost);
      b.ariaLabel=locked?bait.name+' · '+total+' of '+bait.unlock+' fish caught':
        bait.name+' · '+(purchase?'License '+money(bait.license)+' · ':'')+price(bait.cost)+' per net · '+odds(bait);
      b.setAttribute('aria-pressed',String(chosen===i));
    });
    const rest=el('water');
    rest.querySelector('img').src=moonIcon;
    rest.querySelector('span').textContent='Rest';
    rest.title='Haul the nets tomorrow';
    rest.classList.add('g-resting');
    rest.disabled=model.busy || (!nets.some(Boolean) && model.player.energy>=1);
    el('sell').disabled=!selected || model.busy;
    el('food').hidden=el('actions').hidden=true;
    el('book').hidden=false;
    const count=fish.capacity(chosen);
    el('order').hidden=false;
    el('order').disabled=!count || model.busy;
    el('order').classList.toggle('g-ready',!!count);
    const bait=baits[chosen];
    say('request',count?'Bait '+count+(count===1?' net':' nets')+' · '+bait.name:
      !nets.includes(null)?'All nets full':model.player.energy<1?'Out of energy':'Need more gold');
    say('reward',count?price(count*bait.cost):nets.includes(null) && model.player.energy>=1?'Try worms':'');
  }
  function display(){
    const {nets,haul}=model.sea;
    const ready=nets.filter(n=>n?.id);
    const waiting=nets.filter(n=>n?.bait!=null).length;
    const bait=baits[chosen];
    const demo=!haul && !nets.some(Boolean) && !message;
    demonstrate(demo?el('seeds').children[chosen]:null,tile(4),deps.reduced());
    let mood='hello',label=odds(bait),amount='',cue='Tap + to bait a net.';
    const chart=el('chart');
    chart.hidden=!selected;
    chart.closest('#garden').classList.toggle('g-chart',!!selected);
    const delta=selected?drawPriceChart(fishHistory(selected,model.player.day)):0;
    if(message)({mood,label,cue,amount}=message);
    else if(selected){
      mood=delta<0?'wrong':selected.grade>=2?'awe':'analyst';
      label=title(selected);amount=money(quote(selected));
      const change=delta?(delta>0?'▲ ':'▼ ')+money(Math.abs(delta))+'  ':'';
      cue=change+(armed && nets.some(n=>twins(armed,n))?'Tap twin.':'Sell or wait?');
    }else if(!nets.includes(null) && !waiting){
      mood='awe';label='Nets full!';
      cue='Merge twins or sell.';
    }else if(bait.cost>model.player.cash && !waiting){
      mood='wrong';cue='Too pricey. Try worms!';
    }else if(waiting){
      cue=waiting+' set · Rest to haul!';
    }else if(ready.length){
      mood='excited';
      cue='Tap fish or bait +';
    }
    portrait(el('girl'),mood);
    say('label',label);say('pot',amount);say('cue',cue);
    return mood;
  }
  function start(node){
    if(node.dataset.seed)return {type:'seed',kind:+node.dataset.seed.slice(4)};
    const net=model.sea.nets[+node.dataset.plot];
    if(net?.id)return {type:'crop',net};
  }
  function hint({net}){
    demonstrate();
    model.sea.nets.forEach((n,i)=>{
      if(net && twins(net,n))markDrop(tile(i),'merge','↑ '+grade({grade:net.grade+1}));
      if(!net && !n)markDrop(tile(i),'bait','Bait');
    });
    if(net){
      el('sell').disabled=false;
      markDrop(el('sell'),'sell','+'+money(quote(net)));
    }
    say('cue',net?'Drop on a twin or Sell.':'Drop on an empty net.');
  }
  function drop({net,kind},node){
    if(net && node===el('sell'))return sell(net);
    const i=+node?.dataset.plot;
    if(Number.isInteger(i)){
      const target=model.sea.nets[i];
      if(net && target?.id && net!==target)return merge(net,target);
      if(!net && !target)return cast(kind,i);
    }
    render();
  }
  function playRoll(finish){
    // Keep a watched quote on screen at dawn. A merge still needs a fresh tap.
    message=armed=null;
    const {casts,catches,unlock,gifts}=fish.view().haul || {casts:0,catches:[]};
    const area=el('roll'),row=tag('span');
    row.className='g-haul';
    const quick=deps.reduced() || getQuickRollPreference();
    const first=catches.filter(n=>n.first).sort((a,b)=>b.fish-a.fish);
    const best=catches.reduce((a,n)=>n.grade>(a?.grade ?? -1)?n:a,null);
    catches.forEach((n,i)=>{
      const img=icon(seaIcon(n),title(n));
      img.dataset.grade=tiers[n.grade];
      if(n.first)img.className='g-discovery';
      row.append(img);
      if(!quick)img.animate([{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],
        {duration:220,delay:i*82,fill:'backwards',easing:'steps(6)'});
    });
    const heading=tag('b','DAY '+model.player.day+' · LUCKY MINNOW');
    const count=catches.length;
    const result=casts?count+' caught · '+(casts-count)+' got away':'Morning at sea';
    const detail=first.length?'NEW! '+first.map(n=>species[n.fish].name).join(' · '):best?title(best):casts?'They ate the bait!':'';
    if(unlock)heading.textContent=unlock==='Prism'?'PRISM NOW FOR SALE!':unlock.toUpperCase()+' BAIT UNLOCKED!';
    area.ariaLabel=[heading.textContent,result,detail,'Tap to skip.'].filter(Boolean).join(' · ');
    area.replaceChildren(heading,row,tag('span',result),tag('small',detail));
    if(gifts)area.append(tag('small','★ '+gifts.join(' · ')));
    area.hidden=false;
    if(count)deps.sound.play(best.grade>=2?'merge':'water');
    let closed=false;
    const timer=setTimeout(close,quick?850:(first.length || unlock?2250:1350)+count*85);
    function close(){
      if(closed)return;
      closed=true;
      clearTimeout(timer);
      document.removeEventListener('keydown',skip,true);
      area.onclick=null;
      area.hidden=true;
      area.replaceChildren();
      finish();
    }
    function skip(e){
      if(!['Escape','Enter',' '].includes(e.key))return;
      e.preventDefault();
      e.stopImmediatePropagation();
      close();
    }
    document.addEventListener('keydown',skip,true);
    area.onclick=close;
    return close;
  }
  return {reset,draw,display,start,hint,drop,visit,dismissShark,playRoll,sell:()=>sell(),rest:()=>fish.rest(),fill:()=>cast()};
}
