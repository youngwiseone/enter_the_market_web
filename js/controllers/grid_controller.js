import { seedPrice, gardenDays, cropLadder } from '../sim/garden_board.js?v=154';
import { takeIntroCropMeta } from '../state/opening_state.js';
import { withNewCropIdentity } from '../state/crop_identity.js';
import { withTradingChallengeCropMeta } from '../state/trading_challenge.js';
import {
  consumeSeedBuyStreakMessageId,
  shouldSuppressSeedStandardBuyMessage
} from './seed_buy_streak_controller.js';
import { isProduceItem, getNormalizedItemTableKey } from '../content/item_types.js';
import { ensureInfrastructureMetaForPlacedItem } from './watering_infrastructure.js?v=121';
import {
  canApplyFertiliserToPlant,
  getFertiliserTypeKeyForItem,
  isFertiliserItem,
  withAppliedPlantFertiliserMeta,
  persistRetainedWaterProgress
} from './fertiliser_controller.js?v=121';
import { RARITY_ROLLS } from '../sim/rarity.js';

export function purchaseAndPlaceSelectedAction(deps) {
  if (deps.state.runtimeFlags?.isSellBatchInFlight || deps.state.runtimeFlags?.isRestInProgress) return;
  const {
    state,
    selectedShopItemId,
    cellIndex,
    setSelectedGridCellIndex,
    isShopItemUnlocked,
    addMessage,
    getFreePurchaseCount,
    consumeEnergy,
    registerDayAction,
    guidedPlantedFlag,
    consumeFreePurchases,
    awardPlayerXp,
    xpRewards,
    updateNetWorth,
    evaluateGoals,
    saveState,
    renderAll,
    getTileCenter,
    getGridActionFxTargets,
    spawnBurst,
    triggerFxClass,
    pulseHud,
    getHudCenters,
    spawnCoinTravel,
    showXpGainFeedback
  } = deps;

  if (!selectedShopItemId) return;
  if (!isShopItemUnlocked(selectedShopItemId)) {
    addMessage({ id: 'progress.item_not_available' });
    return;
  }
  const item = state.items.find((it) => it.id === selectedShopItemId);
  if (!item) return;
  const isFertiliser = isFertiliserItem(item);
  const triggerInvalidFertiliserTargetFx = () => {
    const fxTargets = typeof getGridActionFxTargets === 'function' ? getGridActionFxTargets(cellIndex) : null;
    const cell = fxTargets ? fxTargets.cell : null;
    if (cell && typeof triggerFxClass === 'function') {
      triggerFxClass(cell, 'fx-shake');
    }
  };

  if (isFertiliser) {
    const targetItemId = Array.isArray(state.gridItems) ? state.gridItems[cellIndex] : null;
    const targetItem = targetItemId ? state.items.find((it) => it.id === targetItemId) : null;
    const validation = canApplyFertiliserToPlant({
      state,
      cellIndex,
      fertiliserItem: item,
      targetItem,
      rarityRolls: RARITY_ROLLS
    });
    if (!validation.ok) {
      addMessage({
        id: validation.messageId || 'progress.fertiliser_only_on_plants',
        meta: {
          speaker: 'player',
          emotion: 'wrong',
          category: 'progress',
          priority: 'normal',
          replaceKey: 'progress:fertiliser'
        }
      });
      triggerInvalidFertiliserTargetFx();
      return;
    }

    const baseBuyPrice = Math.max(0, Number(item.price) || 0);
    if (state.player.cash < baseBuyPrice) {
      addMessage({
        id: 'progress.insufficient_funds',
        meta: {
          speaker: 'player',
          emotion: 'wrong',
          category: 'progress',
          priority: 'high'
        }
      });
      return;
    }
    if (!consumeEnergy(1, 'apply fertiliser')) return;
    registerDayAction();
    state.player.cash -= baseBuyPrice;
    setSelectedGridCellIndex(cellIndex);
    persistRetainedWaterProgress(state, cellIndex);
    if (Array.isArray(state.gridPlacedMeta)) {
      state.gridPlacedMeta[cellIndex] = withAppliedPlantFertiliserMeta(
        state.gridPlacedMeta[cellIndex],
        validation.fertiliserTypeKey || getFertiliserTypeKeyForItem(item),
        baseBuyPrice
      );
    }
    awardPlayerXp(xpRewards.plant);
    updateNetWorth();
    evaluateGoals();
    saveState();
    addMessage({
      id: 'progress.fertiliser_applied',
      vars: {
        fertiliserName: item.name || 'Fertiliser',
        plantName: targetItem?.name || 'plant',
        stackCount: Number(validation.nextStackCount || 1)
      },
      meta: {
        speaker: 'player',
        emotion: 'neutral',
        category: 'progress',
        priority: 'normal',
        replaceKey: 'progress:fertiliser'
      }
    });
    renderAll();
    const center = getTileCenter(cellIndex);
    if (center) {
      const fxTargets = getGridActionFxTargets(cellIndex);
      const cell = fxTargets ? fxTargets.cell : null;
      if (cell) triggerFxClass(cell, 'fx-pop');
      showXpGainFeedback(xpRewards.plant, center);
    }
    return;
  }
  const isProduce = isProduceItem(item);
  const tableKey = getNormalizedItemTableKey(item);
  const shopEntry = Array.isArray(state.shop)
    ? state.shop.find((entry) => entry.itemId === selectedShopItemId)
    : null;
  if (isProduce && !shopEntry) return;
  const baseBuyPrice = deps.gardenPlant && isProduce ? seedPrice(item,state.player.playerLevel,cropLadder(state.items)) : isProduce
    ? Math.max(0, Number(shopEntry?.price) || 0)
    : Math.max(0, Number(item.price) || 0);
  const freeQty = isProduce ? Math.min(getFreePurchaseCount(selectedShopItemId), 1) : 0;
  const totalCost = baseBuyPrice * (1 - freeQty);
  if (state.player.cash < totalCost) {
    addMessage({
      id: 'progress.insufficient_funds',
      meta: {
        speaker: 'player',
        emotion: 'wrong',
        category: 'progress',
        priority: 'high'
      }
    });
    return;
  }
  if (!consumeEnergy(1, isProduce ? 'plant a seed' : 'place an item')) return;
  registerDayAction();
  if (state.goalFlags && typeof state.goalFlags === 'object') {
    state.goalFlags[guidedPlantedFlag] = true;
  }
  if (freeQty > 0) consumeFreePurchases(selectedShopItemId, 1);
  state.player.cash -= totalCost;
  state.gridItems[cellIndex] = selectedShopItemId;
  // Keep farm placement in buy-flow mode instead of auto-selecting the placed tile.
  // This prevents mobile sell/grow action takeover after a purchase placement.
  setSelectedGridCellIndex(null);
  if (Array.isArray(state.gridPurchasePrice)) state.gridPurchasePrice[cellIndex] = totalCost;
  if (Array.isArray(state.gridPlacedMeta)) {
    state.gridPlacedMeta[cellIndex] = withNewCropIdentity(isProduce
      ? withTradingChallengeCropMeta(state, deps.gardenPlant
        ? { ...takeIntroCropMeta(state, item), gardenSeed:true, gardenDays:gardenDays(item) }
        : takeIntroCropMeta(state, item), { seedCost: totalCost })
      : ensureInfrastructureMetaForPlacedItem(item, {
        tableKey,
        itemType: String(item.type || '').trim().toLowerCase() || 'unknown'
      }));
  }
  if (Array.isArray(state.gridRarity)) state.gridRarity[cellIndex] = null;
  if (Array.isArray(state.gridPlantedDay)) {
    state.gridPlantedDay[cellIndex] = isProduce ? state.player.day : null;
  }
  if (Array.isArray(state.gridWateredCount)) {
    if (isProduce) {
      const wateredToday = Array.isArray(state.gridWateredDay) && state.gridWateredDay[cellIndex] === state.player.day;
      state.gridWateredCount[cellIndex] = wateredToday ? 1 : 0;
    } else {
      state.gridWateredCount[cellIndex] = 0;
    }
  }
  if (isProduce && String(state.weather?.id || '') === 'rain') {
    if (Array.isArray(state.gridWateredDay)) state.gridWateredDay[cellIndex] = state.player.day;
    if (Array.isArray(state.gridWateredCount)) state.gridWateredCount[cellIndex] = 1;
  } else if (!isProduce && Array.isArray(state.gridWateredDay)) {
    state.gridWateredDay[cellIndex] = null;
  }
  awardPlayerXp(xpRewards.plant);
  updateNetWorth();
  evaluateGoals();
  saveState();
  const streakMessageId = isProduce
    ? consumeSeedBuyStreakMessageId(state.player.day, selectedShopItemId, 1, item)
    : null;
  const suppressStandardBuyMessage = isProduce
    ? shouldSuppressSeedStandardBuyMessage(selectedShopItemId, item)
    : false;

  if (!suppressStandardBuyMessage) {
    if (freeQty > 0) {
      addMessage({
        id: 'commerce.purchased_and_placed_free',
        vars: { itemName: item.name },
        meta: { speaker: 'farmer' }
      });
    } else {
      addMessage({
        id: 'commerce.purchased_and_placed',
        vars: { itemName: item.name, price: baseBuyPrice.toFixed(2) },
        meta: { speaker: 'farmer' }
      });
    }
  }

  if (isProduce && streakMessageId === 'commerce.buy_streak_seed') {
    addMessage({
      id: 'commerce.buy_streak_seed',
      vars: { itemName: item.name }
    });
  } else if (isProduce && streakMessageId === 'commerce.buy_streak_seed_mixed') {
    addMessage({ id: 'commerce.buy_streak_seed_mixed' });
  }
  if (String(item?.type || '').trim().toLowerCase() === 'sprinkler') {
    if (!state.goalFlags || typeof state.goalFlags !== 'object') state.goalFlags = {};
    if (!state.goalFlags.sprinklerTutorialShown) {
      state.goalFlags.sprinklerTutorialShown = true;
      addMessage({
        id: 'tip.sprinkler_dawn_refill',
        meta: {
          speaker: 'farmer',
          category: 'tips',
          priority: 'normal',
          replaceKey: 'tip:sprinkler-basics'
        }
      });
    }
  }

  renderAll();
  const center = getTileCenter(cellIndex);
  if (center) {
    spawnBurst({
      x: center.x,
      y: center.y + 6,
      count: 6,
      imgList: ['resources/effects/dust_puff_01.png', 'resources/effects/dust_puff_02.png'],
      speedRange: [10, 40],
      sizeRange: [8, 14],
      gravity: 30,
      lifeRange: [220, 460]
    });
    const fxTargets = getGridActionFxTargets(cellIndex);
    const cell = fxTargets ? fxTargets.cell : null;
    if (cell) triggerFxClass(cell, 'fx-pop');
  }
  pulseHud(false);
  const hudCenters = getHudCenters();
  if (totalCost && center && hudCenters.length > 0) spawnCoinTravel(hudCenters[0], center, 5);
  if (center) showXpGainFeedback(xpRewards.plant, center);
}
