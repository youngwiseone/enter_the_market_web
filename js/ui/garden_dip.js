import { payoutLine } from '../content/garden_fortune.js?v=161';
import { dipOffer,dipWeights,crowRank } from '../sim/garden_dip.js?v=161';
import { tiers } from '../sim/garden_board.js?v=161';
import { traderIcon,wardrobe } from './garden_dip_art.js?v=161';
import { el } from './garden_display.js?v=161';
import { gardenMoney as money } from './garden_money.js?v=131';

const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const tag=(name,text)=>Object.assign(document.createElement(name),{textContent:text});

export function offerDip(model,light,buy){
  const offer=dipOffer(model);
  const row=el('dip-row'),roll=el('dip'),odds=el('odds'),panel=el('chances');
  const toggle=open=>{
    odds.setAttribute('aria-expanded',String(open));
    panel.hidden=!open;
    el('options').hidden=open;
  };
  toggle(false);
  row.hidden=!offer;
  if(!offer)return;
  const rank=crowRank(model.garden.dip?.spent || 0);
  roll.disabled=model.player.cash<offer.cost;
  const copy=tag('span','Crow’s Lucky Dip');
  copy.append(tag('small',light>1?'Ripe crop · No ×'+light:'One ripe mystery crop'));
  const price=tag('b',offer.cost?money(offer.cost):'FREE!');
  roll.replaceChildren(traderIcon(rank,true),copy,price);
  roll.title='Open one bag · '+price.textContent;
  roll.onclick=()=>buy(offer);
  panel.replaceChildren(tag('strong','Each of your '+model.seeds.length+' crops is equally likely.'));
  dipWeights.forEach((weight,i)=>{
    const row=tag('div',cap(tiers[i]));
    row.dataset.grade=tiers[i];
    row.append(tag('b',weight/10+'%'));
    panel.append(row);
  });
  panel.append(tag('p','One bag costs '+money(offer.price)+'. '+(!offer.count?'Your first is free. ':'')+
    'No energy needed. Sell, deliver or merge the crop. Merge to earn harvest XP and use lantern bonuses. Mythic is merge-only.'));
  panel.append(tag('small','Crow’s wardrobe · '+wardrobe[rank]+' · Spent '+money(model.garden.dip?.spent || 0)));
  odds.onclick=()=>toggle(panel.hidden);
}

export function dipReaction(result,value,twin,cash){
  const {grade,item,cost,losses,spent,count}=result;
  const label=cap(grade)+' '+item.name;
  const amount=money(value);
  const paid=cost>0,win=value>=cost;
  const loss=paid && !win;
  const rank=crowRank(spent);
  let face,mood,cue;
  if(twin){
    mood='awe';cue='WAIT. I CAN MERGE THAT!';
  }else if(grade==='legendary' && loss){
    face='blank';cue='…';
  }else if(loss && cash<.0005){
    face='blank';cue='Back to carrots.';
  }else if(loss && losses>=3){
    face='blank';cue=losses===3?'Three in a row.':'…';
  }else if(loss && value<cost*.25){
    face='rage';cue=item.id===4?'THESE ARE FREE!!':'I PAID HOW MUCH?!';
  }else if((value>=1000 && value>cost) || (paid && value>=3*cost) || (!paid && tiers.indexOf(grade)>=2)){
    face='rich';cue=payoutLine(value,'I’M A GENIUS!!');
  }else if(!paid){
    mood='excited';cue='Mine! Tap to check prices.';
  }else if(rank>crowRank(Math.round((spent-cost)*10)/10)){
    mood='nervous';cue=['','I bought him a chain?!','Nice shades, thief.','I paid for that hat.','A CAPE?!','He has a DRIVER?!','I bought him a yacht.','THAT ISLAND IS HIS?!'][rank];
  }else if(loss){
    mood='wrong';cue=['Keep the receipt.','He saw me coming.','Mum bought 43?!'][count%3];
  }else{
    mood='greedy';cue='Up '+money(value-cost)+' today!';
  }
  return {label,amount,cue,mood:mood || 'awe',face};
}
