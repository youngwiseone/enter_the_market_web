// Garden positions map to actual 7x7 farm cells. Additional plots stay accessible.
export const patch = [16,17,18,23,24,25,30,31,32];
export const tiers = ['common','uncommon','rare','epic','legendary','mythic'];
export const mergeRates = [1.2,3,8,24,80,300];

export function upgrade(a, b) {
  if (!a?.isProduce || !b?.isProduce || a.farmId !== b.farmId || !a.instanceId ||
    a.instanceId === b.instanceId || a.itemId !== b.itemId || a.rarity !== b.rarity) return null;
  const rank = tiers.indexOf(a.rarity);
  return rank >= 0 ? tiers[rank + 1] || null : null;
}

export function holdRisk(holds) {
  return Math.min(75, Math.max(0, holds - 1) * 25);
}

// Use the same order in the shop, garden, story and level-up announcement.
export function cropLadder(items) {
  return (items || []).filter(item=>Number.isInteger(item?.id) &&
    (item.type==='produce' || item.table_key==='produce_market'))
    .sort((a,b)=>a.price-b.price || a.id-b.id);
}

// Only new garden placements receive these timings. Keep the original
// six-day carrot and the one-time introductory override separate.
const daysByCrop = {
  2:3, 6:4, 5:5, 15:2, 12:4, 14:3, 9:4, 10:5, 13:3, 16:5,
  18:3, 19:2, 20:4, 21:3, 23:4, 24:5, 26:5, 28:4, 30:5
};
export function gardenDays(item) {
  return daysByCrop[item.id] ?? item.growDays;
}

// Common sale in displayed G at a neutral market, keyed by stable crop ID.
// Keep raw market history intact so yesterday's percentage moves still apply.
const commonGold = {
  4:20, 2:120, 6:480, 5:1000, 15:1800, 12:3000, 14:4600, 3:6500,
  7:8800, 9:11500, 10:15000, 17:19000, 1:24000, 11:29500, 13:36000,
  16:42500, 8:50000, 18:59000, 19:69000, 20:80000, 21:93000, 22:108000,
  23:125000, 24:145000, 25:168000, 26:195000, 27:226000, 28:262000,
  29:304000, 30:353000, 31:410000,
  36:490000, 37:600000, 38:735000, 39:900000, 40:1120000, 41:1430000, 42:1800000, 43:2300000, 44:2900000, 45:3650000, 46:4650000, 47:5900000, 48:7400000, 49:9250000, 50:11750000, 51:15100000, 52:19000000, 53:25300000, 54:33000000
};

export function gardenScale(item){
  const gold=commonGold[item?.id];
  return gold && item.price>0 ? gold/(1000*mergeRates[0]*item.price) : 1;
}

// Requests offer 20% over the normal price for the delivered grade.
// They stay fixed while the market moves, so a good day can beat the offer.
export function orderPrice(item,grade){
  const normal=item.price*gardenScale(item)*mergeRates[tiers.indexOf(grade)];
  return Math.round(normal*1200)/1000;
}

export function seedPrice(item,level,ladder) {
  if(item.id===4)return 0;
  if(item.id===2)return .08;
  const rank=ladder ? ladder.findIndex(c=>c.id===item.id)+1 : 0;
  const rate=rank>=6 && rank===level ? .82 : .72;
  const gold=commonGold[item.id] ?? item.price*1200;
  return Math.round(gold*rate/10)/100;
}

// Show recorded market days at this crop's current grade and farm multiplier.
// The final point always matches settlement, including the unrounded market tick.
export function chartPoints(history, day, quote,rushes=[]) {
  const mult = quote.quote.saleMultiplier/(quote.frenzy||1);
  const points = (history || []).filter(e => e.day < day && Number.isFinite(e.prices?.[quote.itemId]))
    .slice(-9).map(e=>{
      const event=rushes.find(r=>r.id===quote.itemId && e.day>=r.from && e.day<=r.to);
      return {day:e.day, price:e.prices[quote.itemId]*mult*(event?.factor||1)};
    });
  return [...points, { day, price:quote.sellNow }];
}
