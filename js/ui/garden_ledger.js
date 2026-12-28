import { salesSummary } from '../state/sales_ledger.js?v=155';
import { getHarvestImagePath } from '../content/resource_paths.js';
import { species } from '../sim/garden_fishing.js?v=151';
import { seaIcon } from './garden_fishing_art.js?v=141';
import { el,icon,say } from './garden_display.js?v=153';
import { gardenMoney } from './garden_money.js?v=131';

function entryLabel(state,key){
  const [kind,id]=key.split(':');
  if(kind==='fish' && species[id]){
    return [species[id].name,seaIcon({fish:Number(id),grade:0})];
  }
  if(kind==='item'){
    const item=state.items.find(it=>it.id===Number(id));
    if(item)return [item.name,getHarvestImagePath(item)];
  }
  const labels={earlier:'Earlier sales',oldMarket:'Older market sales',oldOrders:'Earlier orders',
    oldFish:'Earlier fish sales',kitchen:'Kitchen orders'};
  return [labels[kind] || 'Other sales'];
}

export function showLedger(state){
  const {sold,earned,rows,incomplete,unknownFish}=salesSummary(state.player);
  say('sold',sold.toLocaleString('en-US')+(unknownFish?'+':''));
  say('earnings-label',incomplete?'Recorded earnings':'Total earned');
  say('earned',gardenMoney(earned));
  say('accounts-note',incomplete
    ? 'Some older sales have no receipt. Only known earnings are shown.'
    : 'Sales and paid orders, before costs.');
  el('no-sales').hidden=rows.length>0;
  el('entries').replaceChildren(...rows.map(({key,sold,earned})=>{
    const tr=document.createElement('tr');
    const label=document.createElement('th');
    label.scope='row';
    const [name,src]=entryLabel(state,key);
    if(src)label.append(icon(src));
    label.append(name);
    tr.append(label);
    tr.insertCell().textContent=sold.toLocaleString('en-US');
    tr.insertCell().textContent=earned==null?'—':gardenMoney(earned);
    return tr;
  }));
  const dialog=el('accounts');
  dialog.showModal();
  dialog.querySelector('.g-pages').scrollTop=0;
}
