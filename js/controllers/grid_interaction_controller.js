import { currentFrenzy } from '../sim/garden_frenzy.js?v=161';
import { lanternRate } from '../sim/garden_unlocks.js?v=157';
import { getSaleQuote, getCropCostBasis } from '../sim/sale_quote.js?v=161';
import { ensureCropInstanceId } from '../state/crop_identity.js';
import { getDishSaleQuote } from '../sim/dish_quote.js';
import {
  isProduceItem,
  isUtilityItem,
  isDecorationItem,
  getNormalizedItemTableKey
} from '../content/item_types.js';
import { getRefillableTankState } from './watering_infrastructure.js';
import { isFertiliserItem } from './fertiliser_controller.js';

function getBulkSelectionGroupKey(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return '';
  const item = snapshot.item;
  if (item && typeof item === 'object') {
    const tableKey = getNormalizedItemTableKey(item);
    if (tableKey) return tableKey;
  }
  if (snapshot.isProduce) return 'produce_market';
  return 'utility';
}

export function getGridIndexFromPointerEventAction(event, getElementFromPoint) {
  if (!(event && typeof event === 'object')) return null;
  let targetCell = null;
  if (event.target instanceof Element) {
    targetCell = event.target.closest('.grid-cell');
  }
  if (!targetCell && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
    const hovered = getElementFromPoint(event.clientX, event.clientY);
    if (hovered instanceof Element) {
      targetCell = hovered.closest('.grid-cell');
    }
  }
  if (!targetCell) return null;
  const index = Number(targetCell.getAttribute('data-index'));
  return Number.isInteger(index) ? index : null;
}

export function applyGridActionForIndexAction(deps) {
  const {
    state,
    index,
    mode,
    TOOL_PICKAXE,
    TOOL_WATERING,
    TOOL_GLOVE,
    selectedShopItemId,
    isFarmActionBlocked,
    mineGridTile,
    waterGridTile,
    addGridCellToBulkSelection,
    selectGridCell,
    purchaseAndPlaceSelected,
    addMessage,
    setChatProfile,
    getSelectedGridCellIndex,
    setSelectedGridCellIndex,
    selectedGridCellIndices,
    getPlantGrowthState,
    updateCursorForTool,
    saveState,
    renderMarket,
    playGridItemMoveFx,
    cookIngredient
  } = deps;

  if (state.runtimeFlags?.isSellBatchInFlight || state.runtimeFlags?.isRestInProgress || isFarmActionBlocked()) return false;
  if (state.activeTool === 'pot') {
    if (mode === 'drag') return false;
    return typeof cookIngredient === 'function' ? cookIngredient(index) : false;
  }
  const isDragMode = mode === 'drag';
  const allowInfoSelection = !isDragMode;
  if (!Array.isArray(state.gridUnlocked) || !Array.isArray(state.gridItems)) return false;
  if (index < 0 || index >= state.gridUnlocked.length || index >= state.gridItems.length) return false;

  const unlockedNow = !!state.gridUnlocked[index];
  if (state.activeTool === TOOL_PICKAXE) {
    if (!unlockedNow) {
      const didMessage = mineGridTile(index);
      if (!didMessage) setChatProfile('player', 'neutral');
      return true;
    }
    setChatProfile('player', 'neutral');
    return false;
  }

  if (state.activeTool === TOOL_WATERING) {
    if (!unlockedNow) {
      if (mode !== 'drag') {
        addMessage({ id: 'progress.tile_locked_mine_first' });
      }
      return false;
    }
    // The opening leaves Water equipped after the last watering. A tap on
    // that ripe carrot should open its quote, without selling or changing tools.
    if (allowInfoSelection && state.player?.openingTrade && !state.player.openingTrade.completed
      && state.gridPlacedMeta?.[index]?.introductoryGrowDays > 0) {
      const crop = state.items?.find(item => item.id === state.gridItems[index]);
      if (isProduceItem(crop) && getPlantGrowthState(crop, index).isGrown) {
        selectGridCell(index);
        return true;
      }
    }
    const didMessage = waterGridTile(index);
    if (!didMessage) setChatProfile('player', 'neutral');
    return true;
  }

  if (!unlockedNow) {
    if (mode !== 'drag') {
      addMessage({ id: 'progress.use_pickaxe_to_mine' });
    }
    return false;
  }

  if (state.gridItems[index]) {
    if (selectedShopItemId) {
      const selectedShopItem = Array.isArray(state.items)
        ? state.items.find((it) => it && it.id === selectedShopItemId)
        : null;
      if (isFertiliserItem(selectedShopItem)) {
        purchaseAndPlaceSelected(index);
        return true;
      }
    }
    if (isDragMode && !selectedShopItemId && state.activeTool === TOOL_GLOVE) {
      if (addGridCellToBulkSelection(index)) {
        return true;
      }
      return false;
    }
    if (allowInfoSelection) {
      selectGridCell(index);
      return true;
    }
    return false;
  }

  if (selectedShopItemId) {
    purchaseAndPlaceSelected(index);
    return true;
  }

  const selectedGridCellIndex = typeof getSelectedGridCellIndex === 'function'
    ? getSelectedGridCellIndex()
    : null;

  if (
    state.activeTool === TOOL_GLOVE
    && Number.isInteger(selectedGridCellIndex)
    && selectedGridCellIndex >= 0
    && selectedGridCellIndex < state.gridItems.length
    && selectedGridCellIndex !== index
    && state.gridItems[selectedGridCellIndex]
  ) {
    const sourceItemId = state.gridItems[selectedGridCellIndex];
    const sourceItem = Array.isArray(state.items)
      ? state.items.find((it) => it && it.id === sourceItemId)
      : null;
    if (sourceItem) {
      const isProduce = isProduceItem(sourceItem);
      const canMove = isUtilityItem(sourceItem)
        || isDecorationItem(sourceItem)
        || (isProduce && !!getPlantGrowthState(sourceItem, selectedGridCellIndex)?.isGrown);
      if (canMove) {
        const moveFxDurationMs = typeof playGridItemMoveFx === 'function'
          ? Math.max(0, Number(playGridItemMoveFx({ fromIndex: selectedGridCellIndex, toIndex: index })) || 0)
          : 0;
        const movedFields = [
          'gridItems',
          'gridPlantedDay',
          'gridWateredDay',
          'gridWateredCount',
          'gridRarity',
          'gridPurchasePrice',
          'gridPlacedMeta'
        ];
        movedFields.forEach((fieldName) => {
          if (!Array.isArray(state[fieldName])) return;
          state[fieldName][index] = state[fieldName][selectedGridCellIndex];
          state[fieldName][selectedGridCellIndex] = null;
        });
        if (!state.runtimeFlags || typeof state.runtimeFlags !== 'object') {
          state.runtimeFlags = {};
        }
        if (moveFxDurationMs > 0) {
          state.runtimeFlags.gridItemMoveVisual = {
            fromIndex: selectedGridCellIndex,
            toIndex: index,
            hideUntilMs: Date.now() + moveFxDurationMs
          };
        } else {
          state.runtimeFlags.gridItemMoveVisual = null;
        }
        setSelectedGridCellIndex(null);
        if (selectedGridCellIndices && typeof selectedGridCellIndices.clear === 'function') {
          selectedGridCellIndices.clear();
        }
        if (typeof updateCursorForTool === 'function') updateCursorForTool();
        if (typeof saveState === 'function') saveState();
        if (typeof renderMarket === 'function') renderMarket();
        if (moveFxDurationMs > 0 && typeof renderMarket === 'function') {
          window.setTimeout(() => {
            const runtimeFlags = (state.runtimeFlags && typeof state.runtimeFlags === 'object')
              ? state.runtimeFlags
              : null;
            if (runtimeFlags?.gridItemMoveVisual) {
              runtimeFlags.gridItemMoveVisual = null;
            }
            renderMarket();
          }, Math.max(80, moveFxDurationMs + 34));
        }
        return true;
      }
    }
  }

  if (mode !== 'drag') {
    addMessage({ id: 'progress.select_item_first' });
  }
  return false;
}

export function getGridCellSellSnapshotAction(deps) {
  const {
    state,
    cellIndex,
    getPlantGrowthState,
    getGridRarity,
    getRarityMultiplier,
    getActiveFarmSellMultiplier
  } = deps;

  if (!Array.isArray(state.gridItems) || cellIndex < 0 || cellIndex >= state.gridItems.length) return null;
  const itemId = state.gridItems[cellIndex];
  if (!itemId) return null;
  const item = Array.isArray(state.items) ? state.items.find((it) => it.id === itemId) : null;
  const shopEntry = Array.isArray(state.shop) ? state.shop.find((entry) => entry.itemId === itemId) : null;
  if (!item) return null;
  const identity = { farmId: Number(state.activeFarmId || 1), instanceId: ensureCropInstanceId(state, cellIndex) };
  const isProduce = isProduceItem(item);
  if (item.type === 'dish') {
    const quote = getDishSaleQuote(state.gridPlacedMeta?.[cellIndex]);
    if (!quote) return null;
    return { ...identity, cellIndex, itemId, item, rarity: state.gridRarity?.[cellIndex] || 'common',
      sellNow: quote.saleValue, buyPrice: quote.cost, profitNow: quote.profit, isProduce: false, quote };
  }
  if (!isProduce) {
    const buyPrice = Array.isArray(state.gridPurchasePrice)
      ? Math.max(0, Number(state.gridPurchasePrice[cellIndex]) || 0)
      : 0;
    const fallbackBase = Math.max(0, Number(item.price) || 0);
    const basis = buyPrice > 0 ? buyPrice : fallbackBase;
    const sellNow = basis * 0.8;
    return {
      ...identity,
      cellIndex,
      itemId,
      item,
      rarity: null,
      sellNow,
      buyPrice,
      profitNow: sellNow - buyPrice,
      isProduce: false
    };
  }
  if (!shopEntry) return null;
  const growth = getPlantGrowthState(item, cellIndex);
  if (!growth.isGrown) return null;
  const rarity = getGridRarity(cellIndex) || 'common';
  const placedMeta = state.gridPlacedMeta?.[cellIndex];
  const basis = getCropCostBasis({ buyPrice: state.gridPurchasePrice?.[cellIndex], placedMeta });
  // Pre-garden crops lack placement tags. Their chart and settlement still
  // use the same currency as a newly planted crop on this board.
  const gardenGrade = basis.gardenGrade || (!!state.player?.garden && state.player.garden.enabled !== false);
  const rush=gardenGrade && currentFrenzy(state.player);
  const frenzy=rush && rush.id===itemId ? rush.factor : 1;
  const farmMultiplier = frenzy * getActiveFarmSellMultiplier() * lanternRate(state.player,cellIndex,placedMeta)
    * (placedMeta?.merged && placedMeta.lunar ? 4 : 1);
  const quote = getSaleQuote({ item, marketPrice: shopEntry.price, ...basis, gardenGrade,
    rarity, getRarityMultiplier, farmMultiplier });
  if (!Number.isFinite(quote.saleValue)) return null;
  const sellNow = quote.saleValue;
  return {
    ...identity,
    farmMultiplier,frenzy,
    cellIndex,
    itemId,
    item,
    rarity,
    sellNow,
    buyPrice: quote.cost,
    profitNow: quote.profit,
    isProduce: true,
    quote
  };
}

export function addGridCellToBulkSelectionAction(deps) {
  const {
    cellIndex,
    selectedGridCellIndices,
    getGridCellSellSnapshot,
    setSelectedGridCellIndex,
    renderMarket
  } = deps;

  const snapshot = getGridCellSellSnapshot(cellIndex);
  if (!snapshot) return false;
  const nextGroupKey = getBulkSelectionGroupKey(snapshot);
  let activeGroupKey = '';
  selectedGridCellIndices.forEach((index) => {
    if (activeGroupKey) return;
    const selectedSnapshot = getGridCellSellSnapshot(index);
    const selectedGroupKey = getBulkSelectionGroupKey(selectedSnapshot);
    if (selectedGroupKey) activeGroupKey = selectedGroupKey;
  });
  if (activeGroupKey && nextGroupKey && activeGroupKey !== nextGroupKey) return false;
  if (selectedGridCellIndices.has(cellIndex)) return false;
  selectedGridCellIndices.add(cellIndex);
  setSelectedGridCellIndex(null);
  renderMarket();
  return true;
}

export function clearBulkGridSelectionAction(deps) {
  const { selectedGridCellIndices, shouldRefresh = false, renderMarket } = deps;
  if (!selectedGridCellIndices.size) return;
  selectedGridCellIndices.clear();
  if (shouldRefresh) {
    renderMarket();
  }
}

export function getBulkSelectedGridInsightDataAction(deps) {
  const {
    state,
    selectedGridCellIndices,
    getGridCellSellSnapshot
  } = deps;

  if (!selectedGridCellIndices.size) return null;
  const cells = [];
  selectedGridCellIndices.forEach((index) => {
    const snapshot = getGridCellSellSnapshot(index);
    if (snapshot) cells.push(snapshot);
  });
  if (!cells.length) return null;
  cells.sort((left, right) => left.cellIndex - right.cellIndex);
  const totalSale = cells.reduce((sum, cell) => sum + cell.sellNow, 0);
  const totalBuy = cells.reduce((sum, cell) => sum + cell.buyPrice, 0);
  const totalProfit = totalSale - totalBuy;
  const byItem = new Map();
  cells.forEach((cell) => {
    const key = String(cell.itemId);
    byItem.set(key, (byItem.get(key) || 0) + 1);
  });
  const itemBreakdown = Array.from(byItem.entries()).map(([itemIdText, qty]) => {
    const item = state.items.find((it) => String(it.id) === String(itemIdText));
    return `${item ? item.name : 'Item'} x${qty}`;
  });
  return {
    cells,
    count: cells.length,
    totalSale,
    totalBuy,
    totalProfit,
    itemBreakdown
  };
}

export function selectGridCellAction(deps) {
  const {
    state,
    cellIndex,
    selectedGridCellIndices,
    getSelectedGridCellIndex,
    setSelectedGridCellIndex,
    setSelectedShopItemId,
    setSelectionPulseId,
    updateCursorForTool,
    renderMarket,
    addMessage
  } = deps;

  if (!Array.isArray(state.gridItems) || cellIndex < 0 || cellIndex >= state.gridItems.length) return;
  if (!state.gridItems[cellIndex]) return;
  if (getSelectedGridCellIndex() === cellIndex) return;
  selectedGridCellIndices.clear();
  setSelectedGridCellIndex(cellIndex);
  setSelectedShopItemId(null);
  setSelectionPulseId(null);
  const selectedItemId = state.gridItems[cellIndex];
  const selectedItem = Array.isArray(state.items) ? state.items.find((it) => it && it.id === selectedItemId) : null;
  if (selectedItem && !isProduceItem(selectedItem)) {
    const isSprinkler = String(selectedItem.type || '').trim().toLowerCase() === 'sprinkler';
    if (!isSprinkler) {
      updateCursorForTool();
      renderMarket();
      return;
    }
    const tankState = getRefillableTankState(
      selectedItem,
      Array.isArray(state.gridPlacedMeta) ? state.gridPlacedMeta[cellIndex] : null
    );
    if (tankState && typeof addMessage === 'function') {
      const current = Math.max(0, Number(tankState.current || 0));
      const capacity = Math.max(1, Number(tankState.capacity || 1));
      if (current <= 0) {
        addMessage({
          id: 'progress.sprinkler_out_of_water',
          meta: {
            speaker: 'farmer',
            emotion: 'watering',
            category: 'progress',
            priority: 'normal',
            replaceKey: 'progress:sprinkler-dry'
          }
        });
      } else if (current <= Math.max(1, Math.floor(capacity * 0.25))) {
        addMessage({
          id: 'progress.sprinkler_tank_low',
          vars: { currentUnits: current, capacityUnits: capacity },
          meta: {
            speaker: 'farmer',
            emotion: 'watering',
            category: 'progress',
            priority: 'low',
            replaceKey: 'progress:sprinkler-low'
          }
        });
      }
    }
  }
  updateCursorForTool();
  renderMarket();
}

export function clearGridSelectionAction(deps) {
  const {
    selectedGridCellIndices,
    getSelectedGridCellIndex,
    setSelectedGridCellIndex,
    shouldRefresh = false,
    renderMarket
  } = deps;
  if (getSelectedGridCellIndex() === null && selectedGridCellIndices.size === 0) return;
  setSelectedGridCellIndex(null);
  selectedGridCellIndices.clear();
  if (shouldRefresh) {
    renderMarket();
  }
}

export function selectShopItemAction(deps) {
  const {
    state,
    itemId,
    isShopItemUnlocked,
    addMessage,
    getSelectedShopItemId,
    setSelectedShopItemId,
    clearGridSelection,
    setSelectionPulseId,
    setActiveTool,
    TOOL_GLOVE,
    getFreePurchaseCount,
    updateCursorForTool,
    renderMarket,
    renderHUD,
    guidedSelectedFlag
  } = deps;

  if (!isShopItemUnlocked(itemId)) {
    addMessage({ id: 'progress.item_not_available' });
    return;
  }
  if (getSelectedShopItemId() === itemId) {
    setSelectedShopItemId(null);
    updateCursorForTool();
    renderMarket();
    if (typeof renderHUD === 'function') renderHUD();
    return;
  }
  clearGridSelection();
  setSelectedShopItemId(itemId);
  if (state.goalFlags && typeof state.goalFlags === 'object') {
    state.goalFlags[guidedSelectedFlag] = true;
  }
  setSelectionPulseId(itemId);
  setActiveTool(TOOL_GLOVE);
  const freeCount = getFreePurchaseCount(itemId);
  if (freeCount > 0) {
    const item = state.items.find((it) => it.id === itemId);
    addMessage({
      id: 'tips.free_purchases_left',
      vars: {
        freeCount,
        suffix: freeCount === 1 ? '' : 's',
        itemName: item ? item.name : 'this item'
      },
      meta: {
        speaker: 'merchant',
        category: 'tips',
        priority: 'low',
        replaceKey: 'tip:free-purchase'
      }
    });
  }
  updateCursorForTool();
  renderMarket();
  if (typeof renderHUD === 'function') renderHUD();
}

export function clearShopSelectionAction(deps) {
  const {
    getSelectedShopItemId,
    setSelectedShopItemId,
    setSelectionPulseId,
    updateCursorForTool,
    renderMarket,
    renderHUD
  } = deps;
  if (!getSelectedShopItemId()) return;
  setSelectedShopItemId(null);
  setSelectionPulseId(null);
  updateCursorForTool();
  renderMarket();
  if (typeof renderHUD === 'function') renderHUD();
}
