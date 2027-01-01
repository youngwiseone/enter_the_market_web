// Run with node js/dev/garden_economy.mjs. Prices and profits are displayed in G.
import { readFileSync } from 'node:fs';
import { baits, fishValue, haulNets, newFishery } from '../sim/garden_fishing.js';
import { cropLadder, gardenDays, gardenScale, mergeRates, seedPrice } from '../sim/garden_board.js';
import { lanternRate } from '../sim/garden_unlocks.js';
import { getXpToNextLevelAction } from '../controllers/player_progress_controller.js';

const ladder=cropLadder(JSON.parse(readFileSync(new URL('../../data/items.json',import.meta.url))).items);
const gold=x=>Math.round(1000*x);
const average=list=>list.reduce((sum,x)=>sum+x,0)/list.length;
let seed=713;
const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const trials=10000;
// Haul and immediately sell nine nets. Include misses and all bait costs.
// One-time licences are excluded from recurring profit.
for(const [kind,bait] of baits.entries()){
  const g={fishing:newFishery()};
  const daily=Array.from({length:trials},(_,day)=>{
    g.fishing.nets=Array.from({length:9},()=>({bait:kind}));
    haulNets(g,roll);
    return g.fishing.nets.reduce((sum,fish)=>sum+(fish?fishValue(fish,day+1):0),-9*bait.cost);
  }).sort((a,b)=>a-b);
  console.log(bait.name,{mean:gold(average(daily)),median:gold(daily[trials/2]),lossPercent:daily.filter(x=>x<0).length/100});
}
// Conservative comparison: only common crops and normal market prices,
// no merging, boosts, gifts, orders or discounts. Divide by growing days.
for(const level of [16,18,19,20,22,25,27,31]){
  const item=ladder[level-1];
  const player={garden:{enabled:true},playerLevel:level};
  const light=[23,24,25].reduce((n,i)=>n+lanternRate(player,i),6);
  const gross=light*item.price*gardenScale(item)*mergeRates[0];
  console.log(level,item.name,gold((gross-9*seedPrice(item,level,ladder))/gardenDays(item)));
}

// Start at the docks. Sell each haul immediately, spending only the cash
// on hand. Fill any nets we can't afford with free worms.
function trip(wallet){
  const g={fishing:newFishery()};
  const days=[],sea=g.fishing;
  let fallback=0;
  for(let day=1;day<=365;day++){
    const kind=days.length;
    sea.nets=Array.from({length:9},()=>{
      if(wallet<baits[kind].cost){
        fallback++;
        return {bait:0};
      }
      wallet-=baits[kind].cost;
      return {bait:kind};
    });
    haulNets(g,roll);
    for(const fish of sea.nets)if(fish)wallet+=fishValue(fish,day+40);
    if(sea.haul.unlock)days.push(day);
    if(days.length===baits.length-1)return {days,fallback};
  }
  throw new Error('Bait progression stalled');
}
for(const start of [0,407.603]){
  const runs=Array.from({length:1000},()=>trip(start));
  console.log('Start',gold(start),'G. Mean fallback nets:',average(runs.map(r=>r.fallback)));
  for(const [i,b] of baits.slice(1).entries()){
    const days=runs.map(r=>r.days[i]).sort((a,b)=>a-b);
    console.log(b.name,'fishing days to milestone (10th, 50th, 90th percentile)',days[100],days[500],days[900]);
  }
}
const toBoat=Array.from({length:15},(_,i)=>getXpToNextLevelAction(i+1,n=>n));
console.log('Total XP to board',toBoat.reduce((a,b)=>a+b,0));
