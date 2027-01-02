import { fortuneIndex } from '../content/garden_fortune.js?v=161';

export function recordPayout(state,value,source,cost){
  const g=state.player.garden,day=state.player.day;
  const gold=Math.round(value*1000);
  if(gold>(g.best||0)){
    g.best=gold;
    g.receipt={...source,day};
  }
  if(source.itemId && Number.isFinite(cost)){
    const profits=g.profits??={};
    profits[source.itemId]=(profits[source.itemId]||0)+value-cost;
  }
}

export function rescue(g){
  const pet=g.pets?.[g.companion];
  if(pet)pet.saves=(pet.saves||0)+1;
}

// Sample actual balance changes at save boundaries, including shop purchases,
// bait, dips and orders. Cost basis for individual crops is kept separately.
export function updateWallet(player,elapsed){
  const g=player?.garden;
  if(!g || !Number.isFinite(player.cash))return;
  const gold=Math.round(player.cash*1000);
  const w=g.wallet??={cash:player.cash,day:player.day,peak:gold,net:0};
  if(w.day!==player.day){
    if(!w.bestDay || w.net>w.bestDay.net)w.bestDay={day:w.day,net:w.net};
    w.net=0;
    w.day=player.day;
  }
  if(gold===0 && Math.round(w.cash*1000)>0)w.broke=(w.broke||0)+1;
  w.net+=player.cash-w.cash;
  w.cash=player.cash;
  for(const mark of [1e6,1e9,1e12]){
    if(w.peak<mark && gold>=mark)(w.times??={})[mark]=elapsed;
  }
  if(gold>w.peak || !w.peakDay)w.peakDay=player.day;
  w.peak=Math.max(w.peak,gold);
  const tier=fortuneIndex(w.peak);
  if(tier>(w.seen??-1))w.pending=tier;
}
export function currentTimes(run,prior){
  return {run,lifetime:run+Math.max(0,Number(prior)||0)};
}
export function duration(ms){
  if(ms==null)return '—';
  const mins=Math.floor(ms/60000);
  return mins>=60?Math.floor(mins/60)+'h '+mins%60+'m':mins+'m '+Math.floor(ms/1000)%60+'s';
}
