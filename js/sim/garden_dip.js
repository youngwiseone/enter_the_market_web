import { tiers, gardenScale, mergeRates } from './garden_board.js?v=161';

export const dipLevel=8;
// Tickets per thousand, in garden grade order. Mythic stays merge-only.
export const dipWeights=[650,250,80,18,2];
export function dipGrade(roll){
  let ticket=Math.floor(roll*1000);
  for(const [index,weight] of dipWeights.entries()){
    if(ticket<weight)return tiers[index];
    ticket-=weight;
  }
  throw new RangeError('Invalid Lucky Dip roll');
}

export function dipOffer({level,garden,seeds,aboard}){
  if(aboard || level<dipLevel || !seeds.length)return null;
  const total=seeds.reduce((sum,{item})=>sum+Math.round(item.price*gardenScale(item)*mergeRates[0]*1000),0);
  // 3x mean common value, rounded to 100 displayed G, in save units.
  const price=Math.round(3*total/seeds.length/100)/10;
  const count=garden.dip?.count || 0;
  return {count,price,cost:count?price:0};
}

export const crowRank=spent=>[10,50,250,1000,10000,100000,1000000].filter(price=>spent>=price).length;
