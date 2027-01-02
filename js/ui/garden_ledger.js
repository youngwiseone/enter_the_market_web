import { duration } from '../state/garden_records.js?v=161';
import { salesSummary,dipSummary } from '../state/sales_ledger.js?v=161';
import { crowRank } from '../sim/garden_dip.js?v=161';
import { traderIcon } from './garden_dip_art.js?v=161';
import { getHarvestImagePath } from '../content/resource_paths.js';
import { species } from '../sim/garden_fishing.js?v=161';
import { seaIcon } from './garden_fishing_art.js?v=141';
import { el,icon,say } from './garden_display.js?v=161';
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

function signed(value){
  if(value==null)return '—';
  if(Math.abs(value)<.0005)return '0 G';
  return (value<0?'−':'+')+gardenMoney(Math.abs(value));
}

function showDipReceipt(state){
  const receipt=el('dip-receipt'),dip=dipSummary(state);
  receipt.hidden=!dip;
  if(!dip)return;
  const header=receipt.querySelector('header');
  header.querySelector('canvas')?.remove();
  header.prepend(traderIcon(crowRank(dip.spent)));
  say('bags',dip.bags.toLocaleString('en-US')+(dip.bags===1?' bag':' bags'));
  say('dip-spent',gardenMoney(dip.spent));
  say('return-label',dip.missing?'Recorded returns':'Made back');
  say('dip-return',dip.missing && !dip.settled?'—':gardenMoney(dip.returned));
  say('dip-net',signed(dip.net));
  el('dip-net').classList.toggle('in-red',dip.net<0);
  for(const key of ['win','loss']){
    const record=dip[key],crop=el(key+'-crop');
    say('dip-'+key,signed(record?.net));
    crop.replaceChildren();
    const item=record && state.items.find(it=>it.id===record.itemId);
    if(!item)continue;
    crop.append(icon(getHarvestImagePath(item)),(record.stolen?'Stolen':record.grade)+' '+item.name);
  }
  const notes=[];
  if(dip.pending)notes.push(dip.pending+(dip.pending===1?' bag still on the farm.':' bags still on the farm.'));
  if(dip.missing)notes.push('All spending included. Missing receipts for '+dip.missing+
    (dip.missing===1?' older bag.':' older bags.'));
  say('dip-note',notes.join(' '));
}

function farmStats(state,rows,times){
  const {player:p}=state,g=p.garden,w=g.wallet||{},d=p.salesLedger?.dip;
  const crops=rows.filter(r=>r.key.startsWith('item:'));
  const pets=Object.values(g.pets||{});
  const profit=Object.entries(g.profits||{}).sort((a,b)=>b[1]-a[1])[0];
  const sum=(items,key)=>items.reduce((total,item)=>total+(item[key]||0),0);
  const best=w.bestDay && w.bestDay.net>w.net?w.bestDay:{day:p.day,net:w.net||0};
  say('run-time',duration(times.run));
  say('all-time',duration(times.lifetime));
  const entries=[
    ['Day / Level',p.day+' / '+p.playerLevel],
    ['Crops sold',sum(crops,'sold')],
    ['Fish caught',g.fishing?.log?.total||0],
    ['Orders filled',g.deliveries||0],
    ['Mythics merged',g.mythics||0],
    ['Crows chased',g.crows||0],
    ['Pet rescues',sum(pets,'saves')],
    ['Pet pats',sum(pets,'pats')],
    ['Times broke',w.broke||0],
    ['Peak balance',gardenMoney((w.peak??p.cash*1000)/1000)],
    ['Best payout',g.best?gardenMoney(g.best/1000):'—'],
    ['Worst theft',g.biggestLoss?gardenMoney(g.biggestLoss/1000):'—'],
    ['Best cash flow','Day '+best.day+' · '+signed(best.net)],
    ['Most sold',crops.length?entryLabel(state,crops.sort((a,b)=>b.sold-a.sold)[0].key)[0]:'—'],
    ['Highest profit',profit?entryLabel(state,'item:'+profit[0])[0]+' · '+signed(profit[1]):'—'],
    ['First million',duration(w.times?.[1e6])],
    ['First billion',duration(w.times?.[1e9])],
    ['First trillion',duration(w.times?.[1e12])]
  ];
  if(d)entries.push(['Dip win streak',d.wins||0],['Dip loss streak',d.losses||0]);
  el('farm-stats').replaceChildren(...entries.map(([key,value])=>{
    const row=document.createElement('div');
    row.append(key,Object.assign(document.createElement('b'),{textContent:value.toLocaleString('en-US')}));
    return row;
  }));
}
export function showLedger(state,times){
  showDipReceipt(state);
  const {sold,earned,rows,incomplete,unknownFish}=salesSummary(state.player);
  farmStats(state,rows,times);
  say('sold',sold.toLocaleString('en-US')+(unknownFish?'+':''));
  say('earnings-label',incomplete?'Recorded earnings':'Total earned');
  say('earned',gardenMoney(earned));
  el('earned').style.setProperty('--figures',el('earned').textContent.length);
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
