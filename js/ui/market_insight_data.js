import { getDishSaleQuote } from '../sim/dish_quote.js';
import { getSaleQuote, getCropCostBasis } from '../sim/sale_quote.js';
import { getCropCycleOffsetPercent } from '../sim/crop_identity.js';
import { isProduceItem, getNormalizedItemTableKey } from '../content/item_types.js';
import { getRefillableTankState, getSprinklerPlacementConfig } from '../controllers/watering_infrastructure.js?v=121';
import { getPlantFertiliserEffectsSummary, isPlantWateredForDay } from '../controllers/fertiliser_controller.js?v=121';
import { RARITY_ROLLS } from '../sim/rarity.js';
import { getCropAdjustedRarityMultiplier, getCropIdentity, getCropIdentityLabels, getExpectedCropRarityMultiplier } from '../sim/crop_identity.js';

function getMarketContext(state, item, entry) {
  const average = entry.daysCount > 0 ? entry.priceSum / entry.daysCount : item.price;
  const relative = average > 0 ? (entry.price / average - 1) * 100 : 0;
  const cycleChange = getCropCycleOffsetPercent(item, state.player.day + 1) - getCropCycleOffsetPercent(item, state.player.day);
  return { relative, average, cycleChange, growDays: item.growDays };
}

export function getSelectedShopItemInsightDataAction(deps) {
  const {
    state,
    selectedShopItemId,
    getFreePurchaseCount,
    expectedRarityMultiplier,
    rarityMultipliers,
    getActiveFarmSellMultiplier = () => 1
  } = deps;

  if (!selectedShopItemId) return null;
  const item = Array.isArray(state.items) ? state.items.find((it) => it.id === selectedShopItemId) : null;
  const shopEntry = Array.isArray(state.shop) ? state.shop.find((entry) => entry.itemId === selectedShopItemId) : null;
  if (!item) return null;
  const isProduce = isProduceItem(item);
  const tableKey = getNormalizedItemTableKey(item);
  if (!isProduce) {
    const buyPrice = Math.max(0, Number(item.price) || 0);
    const resaleValue = buyPrice * 0.8;
    const sprinklerConfig = String(item.type || '').trim().toLowerCase() === 'sprinkler'
      ? getSprinklerPlacementConfig(null)
      : null;
    return {
      isProduce: false,
      tableKey,
      itemType: String(item.type || '').trim().toLowerCase(),
      itemName: item.name,
      description: String(item.description || '').trim(),
      buyPrice,
      effectiveCost: buyPrice,
      freeCount: 0,
      expectedSale: resaleValue,
      guaranteedSale: resaleValue,
      projectedDelta: resaleValue - buyPrice,
      guaranteedDelta: resaleValue - buyPrice,
      resaleValue,
      resaleRatePct: 80,
      sprinklerLevel: sprinklerConfig ? sprinklerConfig.level : null,
      sprinklerRadius: sprinklerConfig ? sprinklerConfig.radius : null,
      sprinklerEfficiencyLevel: sprinklerConfig ? sprinklerConfig.efficiencyLevel : null,
      marginPct: buyPrice > 0 ? -20 : 0
    };
  }
  if (!shopEntry) return null;
  const buyPrice = Math.max(0, Number(shopEntry.price) || 0);
  const freeCount = getFreePurchaseCount(selectedShopItemId);
  const effectiveCost = freeCount > 0 ? 0 : buyPrice;
  const cropExpectedRarityMultiplier = getExpectedCropRarityMultiplier(item, (rarity) => rarityMultipliers[rarity] || 1, RARITY_ROLLS);
  const guaranteedMultiplier = getCropAdjustedRarityMultiplier(item, 'common', (rarity) => rarityMultipliers[rarity] || 1);
  const farmMultiplier = getActiveFarmSellMultiplier();
  const expectedSale = buyPrice * cropExpectedRarityMultiplier * farmMultiplier;
  const guaranteedSale = buyPrice * guaranteedMultiplier * farmMultiplier;
  const projectedDelta = expectedSale - effectiveCost;
  const guaranteedDelta = guaranteedSale - effectiveCost;
  const marginPct = effectiveCost > 0 ? ((projectedDelta / effectiveCost) * 100) : 0;
  const openingCarrot = item.id === 4 && !!state.player?.openingTrade && !state.player.openingTrade.completed;
  const introductoryGrowth = openingCarrot && !!state.player.openingTrade.carrotAvailable;
  const normalGrowthDays = Math.max(0, Number(item.growDays) || 0);
  return {
    isProduce: true,
    tableKey,
    itemName: item.name,
    identityLabels: getCropIdentityLabels(item),
    identitySummary: getCropIdentity(item).identitySummary,
    marketContext: getMarketContext(state, item, shopEntry),
    buyPrice,
    effectiveCost,
    freeCount,
    expectedSale,
    guaranteedSale,
    projectedDelta,
    guaranteedDelta,
    marginPct,
    growthDays: introductoryGrowth ? 2 : normalGrowthDays,
    introductoryGrowth,
    normalGrowthDays,
    growthLabel: introductoryGrowth ? 'First carrot' : openingCarrot ? 'Next carrot' : 'Growth',
    openingCarrot,
    farmMultiplier,
    farmId: state.activeFarmId || 1
  };
}

export function getSelectedGridItemInsightDataAction(deps) {
  const {
    state,
    selectedGridCellIndex,
    getPlantGrowthState,
    getGridRarity,
    getRarityMultiplier,
    getActiveFarmSellMultiplier
  } = deps;

  if (selectedGridCellIndex === null) return null;
  if (!Array.isArray(state.gridItems) || selectedGridCellIndex < 0 || selectedGridCellIndex >= state.gridItems.length) return null;
  const itemId = state.gridItems[selectedGridCellIndex];
  if (!itemId) return null;
  const item = Array.isArray(state.items) ? state.items.find((it) => it.id === itemId) : null;
  const shopEntry = Array.isArray(state.shop) ? state.shop.find((entry) => entry.itemId === itemId) : null;
  if (!item) return null;
  const isProduce = isProduceItem(item);
  const tableKey = getNormalizedItemTableKey(item);
  const growth = getPlantGrowthState(item, selectedGridCellIndex);
  const buyPrice = Array.isArray(state.gridPurchasePrice)
    ? Math.max(0, Number(state.gridPurchasePrice[selectedGridCellIndex]) || 0)
    : 0;
  if (!isProduce) {
    if (item.type === 'dish') {
      const quote = getDishSaleQuote(state.gridPlacedMeta?.[selectedGridCellIndex]);
      if (!quote) return null;
      return { cellIndex: selectedGridCellIndex, itemName: item.name, isProduce: false,
        isDish: true, itemType: 'dish', tableKey, quote, rarity: state.gridRarity?.[selectedGridCellIndex],
        growth: { isGrown: true, daysLeft: 0 }, canSell: true, buyPrice: quote.cost,
        currentBasePrice: quote.saleValue, sellNow: quote.saleValue, profitNow: quote.profit,
        tankCapacity: null, tankCurrent: null,
        recipeId: state.gridPlacedMeta[selectedGridCellIndex].dish.recipeId };
    }
    const fallbackBase = Math.max(0, Number(item.price) || 0);
    const sellNow = Math.max(0, (buyPrice > 0 ? buyPrice : fallbackBase) * 0.8);
    const placedMeta = Array.isArray(state.gridPlacedMeta) ? state.gridPlacedMeta[selectedGridCellIndex] : null;
    const tankState = getRefillableTankState(item, placedMeta);
    const sprinklerConfig = String(item.type || '').trim().toLowerCase() === 'sprinkler'
      ? getSprinklerPlacementConfig(placedMeta)
      : null;
    return {
      cellIndex: selectedGridCellIndex,
      isProduce: false,
      tableKey,
      itemType: String(item.type || '').trim().toLowerCase(),
      itemName: item.name,
      buyPrice,
      currentBasePrice: fallbackBase,
      rarity: 'n/a',
      growth: { isGrown: true, daysLeft: 0 },
      canSell: true,
      sellNow,
      profitNow: sellNow - buyPrice,
      resaleRatePct: 80,
      tankCurrent: tankState ? tankState.current : null,
      tankCapacity: tankState ? tankState.capacity : null,
      sprinklerLevel: sprinklerConfig ? sprinklerConfig.level : null,
      sprinklerRadius: sprinklerConfig ? sprinklerConfig.radius : null,
      sprinklerEfficiencyLevel: sprinklerConfig ? sprinklerConfig.efficiencyLevel : null
    };
  }
  if (!shopEntry) return null;
  const currentBasePrice = Math.max(0, Number(shopEntry.price) || 0);
  const rarity = growth.isGrown ? (getGridRarity(selectedGridCellIndex) || 'common') : 'unknown';
  const costBasis = getCropCostBasis({ buyPrice, placedMeta: state.gridPlacedMeta?.[selectedGridCellIndex] });
  const quote = getSaleQuote({ item, marketPrice: currentBasePrice, buyPrice, ...costBasis, rarity: rarity === 'unknown' ? 'common' : rarity, getRarityMultiplier, farmMultiplier: getActiveFarmSellMultiplier() });
  const sellNow = growth.isGrown ? quote.saleValue : 0;
  const profitNow = sellNow - quote.cost;
  const fertiliserSummary = getPlantFertiliserEffectsSummary(state, item, selectedGridCellIndex, RARITY_ROLLS);
  return {
    cellIndex: selectedGridCellIndex,
    isProduce: true,
    tableKey,
    itemName: item.name,
    identityLabels: getCropIdentityLabels(item),
    identitySummary: getCropIdentity(item).identitySummary,
    marketContext: getMarketContext(state, item, shopEntry),
    buyPrice,
    currentBasePrice,
    rarity,
    growth,
    wateredToday: state.gridWateredDay?.[selectedGridCellIndex] === state.player?.day,
    waterRetainedToday: isPlantWateredForDay(state, selectedGridCellIndex) && state.gridWateredDay?.[selectedGridCellIndex] !== state.player?.day,
    canSell: growth.isGrown,
    sellNow,
    profitNow,
    quote,
    fertiliser: fertiliserSummary
  };
}

