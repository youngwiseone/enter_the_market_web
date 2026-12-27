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

export function seedPrice(item) {
  return item.id === 4 ? 0 : Math.max(.01, Math.round(item.price * 40) / 100);
}

// Show recorded market days at this crop's current grade and farm multiplier.
// The final point always matches settlement, including the unrounded market tick.
export function chartPoints(history, day, quote) {
  const mult = quote.quote.saleMultiplier;
  const points = (history || []).filter(e => e.day < day && Number.isFinite(e.prices?.[quote.itemId]))
    .slice(-9).map(e => ({ day:e.day, price:e.prices[quote.itemId] * mult }));
  return [...points, { day, price:quote.sellNow }];
}
