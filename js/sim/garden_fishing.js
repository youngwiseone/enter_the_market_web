import { tiers,mergeRates } from './garden_board.js?v=136';

// Grade chances are cumulative percentages of successful bites.
export const baits=[
  {name:'Worm',unlock:0,cost:0,bite:30,uncommon:18,rare:3,epic:0},
  {name:'Shrimp',unlock:50,cost:10,bite:60,uncommon:85,rare:45,epic:3},
  {name:'Squid',unlock:500,cost:19,bite:80,uncommon:90,rare:60,epic:6},
  {name:'Prism',unlock:750,license:600,cost:30,bite:100,uncommon:95,rare:68,epic:7}
];
// Stable fish IDs. Each column totals 100% of the catches on that bait.
export const species=[
  {name:'Mackerel',base:1.1,chance:[28,12,10,10]},
  {name:'Clownfish',base:1.54,chance:[26,8,8,8]},
  {name:'Puffer',base:1.98,chance:[20,14,12,12]},
  {name:'Sailfish',base:2.64,chance:[15,18,18,18]},
  {name:'Sunfish',base:3.96,chance:[10,24,22,21],prize:"toads",gift:"Toadstools"},
  {name:'Ribbon Eel',base:6.38,chance:[1,18,19,16],prize:"sailor",gift:"Captain hat"},
  {name:'Lanternjaw',base:11.22,chance:[0,6,10.5,8],prize:"lagoon",gift:"Sea glass paint"},
  {name:'Comet Koi',base:22,chance:[0,0,.5,7],prize:"moon",gift:"Midnight arcade paint"}
];

export const newFishery=()=>({nets:Array(9).fill(null),serial:0,log:{total:0,grades:{}}});
export const twins=(a,b)=>!!a?.id && !!b?.id && a.id!==b.id &&
  a.fish===b.fish && a.grade===b.grade && a.grade<tiers.length-1;

// The tide and shoals follow the calendar. Derive the whole chart from the
// same daily price used at settlement, even on a player's first trip.
export function fishValue({fish,grade},day){
  const tide=Math.sin(day*1.13+fish*2.4);
  const shoal=Math.sin(day*(.43+.047*fish)-fish*1.9);
  const market=100+Math.round(14*tide+22*shoal);
  return Math.round(species[fish].base*mergeRates[grade]*market*10)/1000;
}

export function fishHistory(net,day){
  const points=[];
  for(let d=Math.max(1,day-9);d<=day;d++)points.push({day:d,price:fishValue(net,d)});
  return points;
}

export function recordFish(log,{fish,grade}){
  const grades=log.grades[fish]??=[];
  if(!grades.includes(grade))grades.push(grade);
}

// Older boats retain fish in nets and a record of the last haul. Those
// overlap, so only count the larger known group toward bait progress.
export function fishingLog(sea){
  if(sea?.log)return sea.log;
  const held=sea?.nets.filter(net=>net?.id) || [];
  const last=sea?.haul?.catches || [];
  const log={total:Math.max(held.length,last.length),grades:{}};
  for(const net of [...held,...last])recordFish(log,net);
  return log;
}

export function rollSpecies(kind,roll){
  let limit=0;
  for(const [id,entry] of species.entries()){
    limit+=entry.chance[kind];
    if(roll*100<limit)return id;
  }
  throw new RangeError('Invalid fish roll');
}

export function haulNets(g,random=Math.random){
  const sea=g?.fishing;
  if(!sea || g.enabled===false)return;
  const log=sea.log??=fishingLog(sea);
  const before=log.total;
  const haul={casts:0,catches:[]};
  sea.nets.forEach((net,i)=>{
    if(!net || net.id)return;
    haul.casts++;
    const bait=baits[net.bait];
    if(random()*100>=bait.bite){
      sea.nets[i]=null;
      return;
    }
    const roll=random()*100;
    const grade=roll<bait.epic?3:roll<bait.rare?2:roll<bait.uncommon?1:0;
    const fish=rollSpecies(net.bait,random());
    sea.nets[i]={fish,grade,id:++sea.serial};
    const first=!log.grades[fish];
    const {prize,gift}=species[fish];
    if(first && prize && !g.finishes?.includes(prize)){
      (g.finishes??=[]).push(prize);
      (haul.gifts??=[]).push(gift);
    }
    haul.catches.push({fish,grade,first});
    recordFish(log,{fish,grade});
    log.total++;
  });
  haul.unlock=baits.find(b=>before<b.unlock && log.total>=b.unlock)?.name;
  sea.haul=haul;
}
