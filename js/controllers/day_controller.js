import { rollFrenzy } from '../sim/garden_frenzy.js?v=161';
import { haulNets } from '../sim/garden_fishing.js?v=161';
import { recordDaySummary } from '../state/day_sales_state.js?v=104';
import { buildMarketBulletin, getPriorMarketRange } from '../sim/market_bulletin.js?v=87';
import { WEATHER_IDS, rollWeatherId, normalizeWeatherId } from '../sim/weather.js';
import { isProduceItem } from '../content/item_types.js';
import { buildItemsByIdMap } from '../content/item_index.js';
import { getCropCycleAnchorPrice } from '../sim/crop_identity.js';
import { applyDawnSprinklersToFarm, refillSprinklersForRainToFull } from './watering_infrastructure.js?v=121';
import { getPlantGrowthProgressWithFertiliser, persistRetainedWaterProgress } from './fertiliser_controller.js?v=121';

const ROLL_MEAN_REVERSION_DAYS = 3;

export function applyRainWateringToFarm(farm, dayNumber, itemsById) {
  if (!farm || typeof farm !== 'object') return;
  if (!Array.isArray(farm.gridItems) || !Array.isArray(farm.gridWateredDay) || !Array.isArray(farm.gridWateredCount)) {
    return;
  }
  for (let i = 0; i < farm.gridItems.length; i += 1) {
    const itemId = farm.gridItems[i];
    if (!itemId) continue;
    const item = itemsById.get(String(itemId));
    if (!item || !isProduceItem(item)) continue;
    if (getPlantGrowthProgressWithFertiliser({ ...farm, player: { day: dayNumber } }, item, i).isGrown) continue;
    if (farm.gridWateredDay[i] === dayNumber) continue;
    persistRetainedWaterProgress(farm, i, dayNumber);
    farm.gridWateredDay[i] = dayNumber;
    farm.gridWateredCount[i] = Math.max(0, Number(farm.gridWateredCount[i]) || 0) + 1;
  }
}

function applyDailyWeatherEffects(state, addMessage, farms) {
  const dayNumber = Math.max(1, Number(state.player?.day) || 1);
  const weatherId = normalizeWeatherId(state.weather?.id);
  const itemsById = buildItemsByIdMap(state.items);

  if (weatherId !== WEATHER_IDS.RAIN) {
    return { rainApplied: false, sprinklersRefilled: 0, waterUnitsAdded: 0 };
  }

  let refillSummary = { sprinklersRefilled: 0, waterUnitsAdded: 0 };
  if (state.farms && typeof state.farms === 'object') {
    farms.forEach((farm) => {
      const summary = refillSprinklersForRainToFull({ farm, itemsById });
      refillSummary.sprinklersRefilled += summary.sprinklersRefilled;
      refillSummary.waterUnitsAdded += summary.waterUnitsAdded;
    });
  } else {
    refillSummary = refillSprinklersForRainToFull({ farm: state, itemsById });
  }

  if (state.farms && typeof state.farms === 'object') {
    farms.forEach((farm) => {
      applyRainWateringToFarm(farm, dayNumber, itemsById);
    });
  } else {
    applyRainWateringToFarm(state, dayNumber, itemsById);
  }

  addMessage({
    id: 'weather.rain_today',
    meta: {
      speaker: 'farmer',
      category: 'weather',
      priority: 'normal',
      replaceKey: 'weather:today'
    }
  });
  return {
    rainApplied: true,
    sprinklersRefilled: refillSummary.sprinklersRefilled,
    waterUnitsAdded: refillSummary.waterUnitsAdded
  };
}

export function nextDayAction(deps) {
  const {
    state,
    updateNetWorth,
    playDayTransition,
    syncGuidedUnlocks,
    getCurrentDaySnapshot,
    isShopItemUnlocked,
    getFatigueFromEnergy,
    formatEnergyValue,
    addMessage,
    updateMarketPressureForNextDay,
    generateDailyMarketRoll,
    getDailyRollSummaryText,
    showDailyMarketRollModal,
    ensurePlayerProgressState,
    resetLowEnergyNoticeDay,
    ensureShopEntryMarketFields,
    isShopEntryPriceRecoveryActive,
    applyShopEntryPriceRecoveryStep,
    applyDailyMarketRollToShop,
    emitEconomyAlert,
    upsertCurrentMarketHistorySnapshot,
    getBestRollOpportunityText,
    generateDailyTip,
    evaluateGoals,
    saveState,
    renderAll
  } = deps;

  if (state.runtimeFlags?.isSellBatchInFlight || state.runtimeFlags?.isRestInProgress) return;
  state.runtimeFlags = state.runtimeFlags || {};
  state.runtimeFlags.isRestInProgress = true;
  try {
    updateNetWorth();
    playDayTransition();
    syncGuidedUnlocks();
    const daySummaryStart = (state.dayStartSnapshot && typeof state.dayStartSnapshot === 'object')
      ? state.dayStartSnapshot
      : getCurrentDaySnapshot();
    const preRestCash = Number(state.player?.cash) || 0;

    const previousPrices = new Map();
    state.shop.forEach((entry) => {
      if (!isShopItemUnlocked(entry.itemId)) return;
      previousPrices.set(entry.itemId, Number(entry.price) || 0);
    });
    const fatigue = getFatigueFromEnergy();
    state.lastRollFatiguePercent = fatigue.fatiguePercent;
    state.lastRollImpactMultiplier = fatigue.impactMultiplier;
    addMessage({
      id: 'economy.roll_strength',
      vars: {
        fatiguePercent: fatigue.fatiguePercent,
        energySpent: formatEnergyValue(fatigue.energySpent),
        energyMax: formatEnergyValue(fatigue.energyMax)
      },
      meta: { speaker: 'farmer', category: 'economy', priority: 'normal' }
    });

    updateMarketPressureForNextDay();
    const dailyRoll = generateDailyMarketRoll(fatigue.impactMultiplier, fatigue.impactPercent);
    const rollSummary = getDailyRollSummaryText(dailyRoll, fatigue.fatiguePercent);
    if (dailyRoll.picks.length > 0) {
      addMessage({
        id: 'economy.market_roll',
        vars: { rollSummary },
        meta: {
          speaker: 'farmer',
          category: 'economy',
          priority: 'high'
        }
      });
    }

    const nextDayWeatherId = normalizeWeatherId(state.nextDayWeather?.id || rollWeatherId());
    state.player.day += 1;
    rollFrenzy(state);
    if(state.activeFarmId===2)haulNets(state.player.garden);
    resetLowEnergyNoticeDay();
    ensurePlayerProgressState();
    state.player.energy = state.player.energyMax;
    state.dayActionCount = 0;
    state.dayEnergySpent = 0;
    const dowIndex = (state.player.day - 1) % 7;
    if (dowIndex === 0 && state.player.day !== 1) state.player.week += 1;
    state.weather = {
      id: nextDayWeatherId,
      rolledOnDay: Math.max(1, Number(state.player.day) || 1)
    };
    state.nextDayWeather = {
      id: rollWeatherId(),
      rolledOnDay: Math.max(1, Number(state.player.day) || 1),
      day: Math.max(1, Number(state.player.day) || 1) + 1
    };
    const itemsById = buildItemsByIdMap(state.items);
    const activeFarmRef = state.farms?.[state.activeFarmId] || state;
    const pauseAway=state.player.garden && state.player.garden.enabled!==false && activeFarmRef!==state;
    const farmsToday=Object.values(state.farms || {active:state}).filter(farm=>{
      if (!pauseAway || farm===activeFarmRef) return true;
      // Keep yesterday's relative water dates on the parked board. This
      // preserves pending growth and retention without consuming tank water.
      farm.gridItems?.forEach((id,i)=>{
        if (!isProduceItem(itemsById.get(String(id)))) return;
        if (Number.isFinite(farm.gridWateredDay[i])) farm.gridWateredDay[i]++;
        const water=farm.gridPlacedMeta?.[i]?.growthWater;
        if (Number.isFinite(water?.throughDay)) water.throughDay++;
      });
      return false;
    });
    farmsToday.forEach((farm) => {
      farm.gridItems?.forEach((itemId, index) => {
        if (isProduceItem(itemsById.get(String(itemId)))) persistRetainedWaterProgress(farm, index, state.player.day);
      });
    });
    let dawnSprinklerSummary = {
      sprinklerCount: 0,
      activeSprinklerCount: 0,
      cropsWatered: 0,
      waterUnitsConsumed: 0,
      bonusGrowthTriggers: 0,
      waterUnitsRemaining: 0,
      events: [],
      emptyAtDawnCount: 0
    };
    let activeFarmSprinklerEvents = [];
    const weatherEffectsSummary = applyDailyWeatherEffects(state, addMessage, farmsToday);
    if (state.farms && typeof state.farms === 'object') {
      farmsToday.forEach((farm) => {
        const summary = applyDawnSprinklersToFarm({
          farm,
          itemsById,
          dayNumber: Math.max(1, Number(state.player?.day) || 1)
        });
        dawnSprinklerSummary.sprinklerCount += summary.sprinklerCount;
        dawnSprinklerSummary.activeSprinklerCount += summary.activeSprinklerCount;
        dawnSprinklerSummary.cropsWatered += summary.cropsWatered;
        dawnSprinklerSummary.waterUnitsConsumed += summary.waterUnitsConsumed;
        dawnSprinklerSummary.bonusGrowthTriggers += summary.bonusGrowthTriggers;
        dawnSprinklerSummary.waterUnitsRemaining += summary.waterUnitsRemaining;
        dawnSprinklerSummary.events.push(...(Array.isArray(summary.events) ? summary.events : []));
        dawnSprinklerSummary.emptyAtDawnCount += Math.max(0, Number(summary.emptyAtDawnCount) || 0);
        if (farm === activeFarmRef && Array.isArray(summary.events)) {
          activeFarmSprinklerEvents = summary.events.slice();
        }
      });
    } else {
      dawnSprinklerSummary = applyDawnSprinklersToFarm({
        farm: state,
        itemsById,
        dayNumber: Math.max(1, Number(state.player?.day) || 1)
      });
      activeFarmSprinklerEvents = Array.isArray(dawnSprinklerSummary.events) ? dawnSprinklerSummary.events.slice() : [];
    }
    if (dawnSprinklerSummary.cropsWatered > 0) {
      addMessage({
        id: 'progress.sprinklers_dawn_watered',
        vars: {
          sprinklerCount: dawnSprinklerSummary.activeSprinklerCount,
          cropsWatered: dawnSprinklerSummary.cropsWatered,
          waterUnitsConsumed: dawnSprinklerSummary.waterUnitsConsumed,
          bonusText: dawnSprinklerSummary.bonusGrowthTriggers > 0
            ? `, bonus growth x${dawnSprinklerSummary.bonusGrowthTriggers}`
            : ''
        },
        meta: {
          speaker: 'farmer',
          category: 'progress',
          priority: 'normal',
          replaceKey: 'progress:sprinklers-dawn'
        }
      });
    }
    if (weatherEffectsSummary?.rainApplied && weatherEffectsSummary.sprinklersRefilled > 0) {
      addMessage({
        id: 'progress.sprinklers_rain_refilled',
        vars: {
          sprinklersRefilled: weatherEffectsSummary.sprinklersRefilled,
          waterUnitsAdded: weatherEffectsSummary.waterUnitsAdded
        },
        meta: {
          speaker: 'farmer',
          category: 'weather',
          priority: 'low',
          replaceKey: 'weather:sprinkler-refill'
        }
      });
    }
    if (!weatherEffectsSummary?.rainApplied && dawnSprinklerSummary.emptyAtDawnCount > 0) {
      addMessage({
        id: 'progress.sprinklers_empty_at_dawn',
        vars: { sprinklerCount: dawnSprinklerSummary.emptyAtDawnCount },
        meta: {
          speaker: 'farmer',
          category: 'progress',
          priority: 'low',
          replaceKey: 'progress:sprinklers-empty-dawn'
        }
      });
    }
    if (!state.runtimeFlags || typeof state.runtimeFlags !== 'object') {
      state.runtimeFlags = {};
    }
    state.runtimeFlags.pendingSprinklerDawnFxEvents = activeFarmSprinklerEvents.slice();
    state.runtimeFlags.pendingSprinklerDawnVisualTargetIndices = activeFarmSprinklerEvents
      .map((event) => Number(event?.targetIndex))
      .filter((index) => Number.isInteger(index));

    const baselinePrices = new Map();
    state.shop.forEach((entry) => {
      if (!isShopItemUnlocked(entry.itemId)) return;
      ensureShopEntryMarketFields(entry);
      entry.priceSum = (entry.priceSum || 0) + entry.price;
      entry.daysCount = (entry.daysCount || 0) + 1;
      const item = state.items.find((it) => it.id === entry.itemId);
      if (!item || !isProduceItem(item)) return;
      entry.price = getCropCycleAnchorPrice(item, state.player.day, state.weather?.id);
      baselinePrices.set(entry.itemId, entry.price);
      entry.priceRecoveryDaysRemaining = 0;
      entry.priceRecoveryTarget = null;
    });
    applyDailyMarketRollToShop(dailyRoll);
    state.shop.forEach((entry) => {
      ensureShopEntryMarketFields(entry);
      if (!isShopItemUnlocked(entry.itemId)) return;
      entry.price = Math.max(0.01, Number(entry.price) || 0.01);
    });

    updateNetWorth();
    upsertCurrentMarketHistorySnapshot();
    const priceMoves = [];
    state.shop.forEach((entry) => {
      if (!isShopItemUnlocked(entry.itemId)) return;
      const previous = previousPrices.get(entry.itemId);
      if (typeof previous !== 'number' || previous <= 0) return;
      const current = Number(entry.price) || 0;
      const pctChange = (current - previous) / previous;
      const item = state.items.find((it) => it.id === entry.itemId);
      priceMoves.push({
        itemId: entry.itemId,
        itemName: item ? item.name : `Item ${entry.itemId}`,
        pctChange,
        previous,
        current,
        baseline: baselinePrices.get(entry.itemId)
      });
    });
    state.lastPriceMovesByItem = priceMoves.reduce((acc, move) => {
      const itemIdKey = String(move?.itemId ?? '');
      if (!itemIdKey) return acc;
      acc[itemIdKey] = Number(move?.pctChange) || 0;
      return acc;
    }, {});
    emitEconomyAlert(priceMoves);
    if (dailyRoll.picks.length > 0) {
      state.dailyMarketRollHistory.push({
        day: Number(state.player.day) || 1,
        week: Number(state.player.week) || 1,
        picks: dailyRoll.picks,
        summary: rollSummary
      });
      if (state.dailyMarketRollHistory.length > 30) {
        state.dailyMarketRollHistory = state.dailyMarketRollHistory.slice(-30);
      }
    }
    const daySummary = {
      day: Number(daySummaryStart.day) || Math.max(1, Number(state.player.day) - 1),
      itemsSold: Math.max(0, Number(state.daySalesCount) || 0),
      salesTotal: Math.max(0, Number(state.daySalesTotal) || 0),
      cashDelta: preRestCash - (Number(daySummaryStart.cash) || 0),
      topSale: state.dayTopSale || null,
      nextOpportunity: getBestRollOpportunityText(dailyRoll)
    };
    const marketBulletin = buildMarketBulletin(priceMoves);
    const marketLead = marketBulletin[0];
    if (marketLead) marketLead.priorRange = getPriorMarketRange(state.marketHistory, marketLead.itemId, state.player.day);
    const summaryWithGazette = { ...daySummary, marketBulletin };
    recordDaySummary(state, summaryWithGazette);
    state.pendingDaySummary = daySummary;
    showDailyMarketRollModal(dailyRoll, rollSummary, fatigue.fatiguePercent, summaryWithGazette);

    if (!state.player?.openingTrade || state.player.openingTrade.completed) generateDailyTip(dowIndex);
    state.daySalesCount = 0;
    state.daySalesTotal = 0;
    state.dayTopSale = null;
    evaluateGoals();
    syncGuidedUnlocks();
    state.dayStartSnapshot = getCurrentDaySnapshot();
    saveState();
    renderAll();
    state.pendingDaySummary = null;
  } finally { state.runtimeFlags.isRestInProgress = false; }
}
