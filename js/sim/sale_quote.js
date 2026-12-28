import { getCropAdjustedRarityMultiplier } from './crop_identity.js';
import { mergeRates, tiers, gardenScale } from './garden_board.js?v=150';

// Keep payment precision unchanged; round only presentation, never each batch total.
export function getCropCostBasis({ buyPrice = 0, placedMeta = null }) {
  const treatment = placedMeta?.fertiliser;
  const hasTreatment = Object.values(treatment?.stacks || {}).some((count) => Number(count) > 0);
  const seedCost = Math.max(0, Number(buyPrice) || 0);
  const treatmentCost = Math.max(0, Number(treatment?.paidCost) || 0);
  return { buyPrice: seedCost, seedCost, treatmentCost, cost: seedCost + treatmentCost,
    gardenGrade: !!(placedMeta?.merged || placedMeta?.gardenSeed || placedMeta?.fromBea),
    historicalCostUnknown: !!treatment?.historicalCostUnknown || (hasTreatment && !Number.isFinite(treatment?.paidCost)) };
}

export function getSaleQuote({ item, marketPrice, buyPrice = 0, treatmentCost = 0, historicalCostUnknown = false, rarity = 'common', getRarityMultiplier, farmMultiplier = 1, isProduce = true, gardenGrade = false }) {
  const seedCost = Math.max(0, Number(buyPrice) || 0);
  const knownTreatmentCost = isProduce ? Math.max(0, Number(treatmentCost) || 0) : 0;
  const cost = seedCost + knownTreatmentCost;
  const scale=gardenGrade && isProduce ? gardenScale(item) : 1;
  const ordinaryValue = scale * Math.max(0, Number(isProduce ? item.price : (seedCost || item.price)) || 0);
  const tick = isProduce ? Math.max(0, Number(marketPrice) || 0) : ordinaryValue * 0.8;
  const marketValue = tick * scale;
  const multiplier = gardenGrade && isProduce ? mergeRates[tiers.indexOf(rarity)] ?? 1
    : isProduce ? getCropAdjustedRarityMultiplier(item, rarity, getRarityMultiplier) : 1;
  const saleMultiplier = scale * multiplier * (isProduce ? farmMultiplier : 1);
  const saleValue = tick * saleMultiplier;
  return { saleValue, saleMultiplier,
    cost, seedCost, treatmentCost: knownTreatmentCost, historicalCostUnknown: !!historicalCostUnknown,
    profit: saleValue - cost, ordinaryValue, marketEffect: marketValue - ordinaryValue,
    rarityBonus: marketValue * (multiplier - 1), farmBonus: saleValue - marketValue * multiplier };
}
