import { getCurrentGazette } from '../state/day_sales_state.js?v=104';
import { renderCurrentGazette } from './market_gazette.js?v=104';
import { prepareFarmKeyboard } from './farm_keyboard.js?v=103';
import { shouldUseFarmCellClick } from './farm_pointer_bindings.js?v=99';
import { getSeedChallengeNote, renderSeedDrawer } from './seed_drawer.js?v=101';
import { getTradingChallengeView } from '../state/trading_challenge.js';
import { getFieldCropState, getFieldReadout } from './field_readout.js?v=94';
import { isProduceItem as isProduceTypedItem, getNormalizedItemTableKey } from '../content/item_types.js';
import { resolveResourcePath } from '../content/resource_paths.js';
import { getRefillableTankState } from '../controllers/watering_infrastructure.js';
import { isPlantWateredForDay } from '../controllers/fertiliser_controller.js';
import { getCropAdjustedRarityMultiplier } from '../sim/crop_identity.js';

const MARKET_SORT_KEYS = Object.freeze({
  NAME: 'name',
  PRICE: 'price',
  PERCENT: 'percent'
});

const lastPriceCueDayByItem = new Map();
let activeMarketSortKey = MARKET_SORT_KEYS.PRICE;
let activeMarketSortDirection = 'asc';
let activeCosmeticsSortKey = 'price';
let activeCosmeticsSortDirection = 'asc';
const GRID_PRICE_BADGE_HIDE_FADE_MS = 240;
let lastGridPriceBadgeVisible = false;
let lastDesiredGridPriceBadgeVisible = false;
let gridPriceBadgeHideFadeUntilMs = 0;
const MARKET_SUBTAB_PANEL_ID = 'market-subtable-panel';

function getAveragePrice(entry) {
  if (!entry || typeof entry !== 'object') return 0;
  const currentPrice = Math.max(0, Number(entry.price) || 0);
  if (!entry.daysCount || !entry.priceSum) return currentPrice;
  return Number(entry.priceSum) / Number(entry.daysCount);
}

function getAverageDelta(entry) {
  const currentPrice = Math.max(0, Number(entry?.price) || 0);
  const averagePrice = getAveragePrice(entry);
  if (averagePrice <= 0) return 0;
  return (currentPrice - averagePrice) / averagePrice;
}

function compareMarketRows(left, right, sortKey, sortDirection) {
  const leftName = String(left?.item?.name || '').toLowerCase();
  const rightName = String(right?.item?.name || '').toLowerCase();
  const leftPrice = Math.max(0, Number(left?.entry?.price) || 0);
  const rightPrice = Math.max(0, Number(right?.entry?.price) || 0);
  const leftDelta = getAverageDelta(left?.entry);
  const rightDelta = getAverageDelta(right?.entry);

  let primary = 0;
  if (sortKey === MARKET_SORT_KEYS.NAME) {
    primary = leftName.localeCompare(rightName);
    if (primary === 0) primary = leftPrice - rightPrice;
  } else if (sortKey === MARKET_SORT_KEYS.PERCENT) {
    primary = leftDelta - rightDelta;
    if (primary === 0) primary = leftPrice - rightPrice;
    if (primary === 0) primary = leftName.localeCompare(rightName);
  } else {
    primary = leftPrice - rightPrice;
    if (primary === 0) primary = leftName.localeCompare(rightName);
  }

  if (primary === 0) {
    const leftId = Number(left?.item?.id) || 0;
    const rightId = Number(right?.item?.id) || 0;
    primary = leftId - rightId;
  }

  return sortDirection === 'desc' ? -primary : primary;
}

function createGridPriceDeltaBadge(percentDelta, isFading = false) {
  if (typeof percentDelta !== 'number' || !Number.isFinite(percentDelta)) return null;
  const trendClass = percentDelta < 0 ? 'bad' : (percentDelta > 0 ? 'good' : 'neutral');
  const isPositive = percentDelta >= 0;
  const badge = document.createElement('span');
  badge.className = `grid-cell-price-delta ${trendClass}${isFading ? ' is-fading' : ''}`;
  badge.textContent = `${isPositive ? '+' : '-'}${Math.abs(percentDelta * 100).toFixed(0)}%`;
  badge.title = `Market ${isPositive ? 'above' : 'below'} average by ${(Math.abs(percentDelta) * 100).toFixed(0)}%`;
  badge.setAttribute('aria-label', `Market ${isPositive ? 'up' : 'down'} ${Math.abs(percentDelta * 100).toFixed(0)} percent`);
  return badge;
}

function createGridTankBadge(currentUnits, capacityUnits, isFading = false) {
  const current = Math.max(0, Math.floor(Number(currentUnits) || 0));
  const capacity = Math.max(1, Math.floor(Number(capacityUnits) || 1));
  const ratio = current / capacity;
  const toneClass = ratio <= 0 ? 'bad' : (ratio <= 0.25 ? 'neutral' : 'good');
  const badge = document.createElement('span');
  badge.className = `grid-cell-price-delta ${toneClass}${isFading ? ' is-fading' : ''}`;
  badge.textContent = `${current}/${capacity}`;
  badge.title = `Sprinkler tank days ${current}/${capacity}`;
  badge.setAttribute('aria-label', `Sprinkler tank days ${current} of ${capacity}`);
  return badge;
}

function createMarketTableSwitcher({
  activeView,
  canShowCosmetics,
  canShowUtility = true,
  onSelectView,
  badgeCounts
}) {
  const switcher = document.createElement('div');
  switcher.className = 'market-table-switcher';
  switcher.setAttribute('role', 'tablist');
  switcher.setAttribute('aria-label', 'Market tables');

  const views = [
    {
      id: 'items',
      label: 'Produce',
      disabled: false,
      title: 'View produce market',
      badgeCount: Math.max(0, Number(badgeCounts?.market) || 0)
    },
    {
      id: 'utility',
      label: 'Utility',
      disabled: !canShowUtility,
      title: canShowUtility ? 'View utility items' : 'Unlocks later as you level up',
      badgeCount: Math.max(0, Number(badgeCounts?.utility) || 0)
    },
    {
      id: 'decorations',
      label: 'Decor',
      disabled: false,
      title: 'View decorations',
      badgeCount: Math.max(0, Number(badgeCounts?.decorations) || 0)
    },
    {
      id: 'cosmetics',
      label: 'Cosmetics',
      disabled: !canShowCosmetics,
      title: canShowCosmetics ? 'View cosmetics shop' : 'Unlocks after first harvest',
      badgeCount: Math.max(0, Number(badgeCounts?.cosmetics) || 0)
    }
  ];

  const focusableViewIds = views.filter((view) => !view.disabled).map((view) => view.id);
  const moveFocus = (currentId, direction) => {
    const currentIndex = focusableViewIds.indexOf(currentId);
    if (currentIndex < 0) return;
    let nextIndex = currentIndex;
    if (direction === 'first') nextIndex = 0;
    else if (direction === 'last') nextIndex = focusableViewIds.length - 1;
    else nextIndex = (currentIndex + direction + focusableViewIds.length) % focusableViewIds.length;
    const nextId = focusableViewIds[nextIndex];
    if (nextId && nextId !== currentId) {
      onSelectView(nextId);
    }
  };

  views.forEach(({ id, label, disabled, title, badgeCount }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `tab-button market-table-switcher-button${activeView === id ? ' active' : ''}`;
    button.id = `market-subtab-${id}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', activeView === id ? 'true' : 'false');
    button.setAttribute('aria-controls', MARKET_SUBTAB_PANEL_ID);
    button.tabIndex = activeView === id ? 0 : -1;
    button.disabled = disabled;
    button.setAttribute('aria-disabled', disabled ? 'true' : 'false');
    button.title = title;

    const labelSpan = document.createElement('span');
    labelSpan.textContent = label;
    button.appendChild(labelSpan);
    const badge = document.createElement('span');
    badge.className = `tab-badge${badgeCount > 0 ? ' has-count' : ''}`;
    badge.textContent = String(badgeCount);
    badge.setAttribute('aria-label', `${badgeCount} new unlock${badgeCount === 1 ? '' : 's'}`);
    button.appendChild(badge);

    button.addEventListener('click', () => {
      if (disabled || activeView === id) return;
      onSelectView(id);
    });
    button.addEventListener('keydown', (event) => {
      if (disabled) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        moveFocus(id, 1);
        return;
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        moveFocus(id, -1);
        return;
      }
      if (event.key === 'Home') {
        event.preventDefault();
        moveFocus(id, 'first');
        return;
      }
      if (event.key === 'End') {
        event.preventDefault();
        moveFocus(id, 'last');
      }
    });
    switcher.appendChild(button);
  });

  return switcher;
}

function getItemTableKey(item) {
  return getNormalizedItemTableKey(item);
}

function isProduceMarketItem(item) {
  return isProduceTypedItem(item);
}

function getDisplayItemIconPath(item, resolveResourcePath, getHarvestImagePath) {
  if (!item || typeof item !== 'object') return '';
  if (typeof item.image === 'string' && item.image) return resolveResourcePath(item.image);
  if (typeof getHarvestImagePath === 'function') return getHarvestImagePath(item);
  return '';
}

function compareCosmeticsRows(left, right, sortKey, sortDirection) {
  const leftName = String(left?.name || '').toLowerCase();
  const rightName = String(right?.name || '').toLowerCase();
  const leftPrice = left?.unlocked ? 0 : Math.max(0, Number(left?.price) || 0);
  const rightPrice = right?.unlocked ? 0 : Math.max(0, Number(right?.price) || 0);

  let primary = 0;
  if (sortKey === 'name') {
    primary = leftName.localeCompare(rightName);
    if (primary === 0) primary = leftPrice - rightPrice;
  } else {
    primary = leftPrice - rightPrice;
    if (primary === 0) primary = leftName.localeCompare(rightName);
  }

  if (primary === 0) {
    primary = String(left?.id || '').localeCompare(String(right?.id || ''));
  }

  return sortDirection === 'desc' ? -primary : primary;
}

function renderCosmeticsMarketTable(tableHost, state, purchaseCosmetic, selectCosmetic, rerender) {
  const hint = document.createElement('div');
  hint.className = 'market-subtable-note';
  hint.textContent = 'Unlocked cosmetics can be selected here.';
  tableHost.appendChild(hint);

  const table = document.createElement('table');
  table.className = 'zebra-table';
  const headerRow = document.createElement('tr');
  [
    { label: 'Name', sortKey: 'name' },
    { label: 'Price', sortKey: 'price' },
    { label: 'Buy/Select', sortKey: null }
  ].forEach(({ label, sortKey }) => {
    const th = document.createElement('th');
    if (!sortKey) {
      th.textContent = label;
      headerRow.appendChild(th);
      return;
    }
    const isActiveSort = activeCosmeticsSortKey === sortKey;
    const sortIndicator = isActiveSort ? (activeCosmeticsSortDirection === 'asc' ? ' ^' : ' v') : '';
    th.textContent = `${label}${sortIndicator}`;
    th.style.cursor = 'pointer';
    th.title = isActiveSort ? `Sorted ${activeCosmeticsSortDirection}. Click to toggle.` : 'Click to sort.';
    th.addEventListener('click', () => {
      if (activeCosmeticsSortKey === sortKey) {
        activeCosmeticsSortDirection = activeCosmeticsSortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        activeCosmeticsSortKey = sortKey;
        activeCosmeticsSortDirection = sortKey === 'price' ? 'asc' : 'asc';
      }
      rerender();
    });
    headerRow.appendChild(th);
  });
  table.appendChild(headerRow);

  const cosmetics = Array.isArray(state?.store?.cosmetics) ? state.store.cosmetics : [];
  cosmetics
    .slice()
    .sort((left, right) => compareCosmeticsRows(left, right, activeCosmeticsSortKey, activeCosmeticsSortDirection))
    .forEach((item) => {
    const row = document.createElement('tr');
    row.classList.add('market-row');

    const nameCell = document.createElement('td');
    nameCell.textContent = String(item?.name || '');
    row.appendChild(nameCell);

    const priceCell = document.createElement('td');
    if (item?.unlocked) {
      priceCell.textContent = 'Unlocked';
    } else {
      const priceValue = Number(item?.price);
      priceCell.textContent = Number.isFinite(priceValue) ? `$${priceValue.toFixed(2)}` : '$0.00';
    }
    row.appendChild(priceCell);

    const actionCell = document.createElement('td');
    const actionButton = document.createElement('button');
    actionButton.type = 'button';
    actionButton.className = 'button';

    if (!item?.unlocked) {
      actionButton.textContent = 'Buy';
      actionButton.addEventListener('click', () => {
        purchaseCosmetic(item.id);
      });
    } else {
      const isSelected = state?.player?.theme === item.id;
      if (isSelected) row.classList.add('market-row-selected');
      actionButton.textContent = isSelected ? 'Selected' : 'Select';
      actionButton.disabled = isSelected;
      actionButton.addEventListener('click', () => {
        if (isSelected) return;
        selectCosmetic(item.id);
      });
    }

    actionCell.appendChild(actionButton);
    row.appendChild(actionCell);
    table.appendChild(row);
    });

  if (cosmetics.length === 0) {
    const row = document.createElement('tr');
    const emptyCell = document.createElement('td');
    emptyCell.colSpan = 3;
    emptyCell.textContent = 'Keep harvesting to unlock more cosmetics.';
    row.appendChild(emptyCell);
    table.appendChild(row);
  }

  tableHost.appendChild(table);
}

function renderUtilityMarketTable(tableHost, deps) {
  const {
    state,
    isShopItemUnlocked,
    resolveResourcePath,
    getHarvestImagePath,
    getSelectedShopItemId,
    getSelectionPulseId,
    setSelectionPulseId,
    selectShopItem
  } = deps;
  const hint = document.createElement('div');
  hint.className = 'market-subtable-note';
  hint.textContent = 'Fixed prices. Fertilisers are consumed on crops; sprinklers water nearby crops at dawn and resell for 80%.';
  tableHost.appendChild(hint);

  const utilities = Array.isArray(state.items)
    ? state.items
      .filter((item) => item && item.type !== 'dish' && getItemTableKey(item) === 'utility' && (!isShopItemUnlocked || isShopItemUnlocked(item.id)))
      .slice()
      .sort((a, b) => {
        const priceDiff = (Number(a?.price) || 0) - (Number(b?.price) || 0);
        if (priceDiff !== 0) return priceDiff;
        return String(a?.name || '').localeCompare(String(b?.name || ''));
      })
    : [];

  const table = document.createElement('table');
  table.className = 'zebra-table';
  const headerRow = document.createElement('tr');
  ['Img', 'Name', 'Type', 'Price'].forEach((label) => {
    const th = document.createElement('th');
    th.textContent = label;
    headerRow.appendChild(th);
  });
  table.appendChild(headerRow);

  utilities.forEach((item) => {
    const row = document.createElement('tr');
    row.classList.add('market-row');
    row.style.cursor = 'pointer';

    const imgCell = document.createElement('td');
    const img = document.createElement('img');
    const imagePath = getDisplayItemIconPath(item, resolveResourcePath, getHarvestImagePath);
    if (imagePath) img.src = imagePath;
    else img.style.visibility = 'hidden';
    img.alt = String(item.name || 'Item');
    img.width = 32;
    img.height = 32;
    imgCell.appendChild(img);
    row.appendChild(imgCell);

    const nameCell = document.createElement('td');
    nameCell.textContent = String(item.name || '');
    row.appendChild(nameCell);

    const typeCell = document.createElement('td');
    typeCell.textContent = String(item.type || '');
    row.appendChild(typeCell);

    const priceCell = document.createElement('td');
    priceCell.textContent = `$${(Math.max(0, Number(item.price) || 0)).toFixed(2)}`;
    row.appendChild(priceCell);

    const isSelected = typeof getSelectedShopItemId === 'function' && getSelectedShopItemId() === item.id;
    if (isSelected) row.classList.add('market-row-selected');
    if (typeof getSelectionPulseId === 'function' && getSelectionPulseId() === item.id) {
      row.classList.add('market-row-pulse');
      row.addEventListener('animationend', () => row.classList.remove('market-row-pulse'), { once: true });
    }
    row.addEventListener('click', () => {
      if (typeof selectShopItem === 'function') selectShopItem(item.id);
    });

    table.appendChild(row);
  });

  if (utilities.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 4;
    cell.textContent = 'No utility items available yet.';
    row.appendChild(cell);
    table.appendChild(row);
  }

  tableHost.appendChild(table);
}

function renderDecorationsTable(tableHost, deps) {
  const {
    state,
    resolveResourcePath,
    getSelectedShopItemId,
    getSelectionPulseId,
    selectShopItem
  } = deps;
  const hint = document.createElement('div');
  hint.className = 'market-subtable-note';
  hint.textContent = 'Select then place on grid. Decorations use fixed prices. Resale is 80%.';
  tableHost.appendChild(hint);

  const decorations = Array.isArray(state?.items)
    ? state.items.filter((item) => item && getItemTableKey(item) === 'decorations').slice()
    : [];
  decorations.sort((a, b) => {
    const priceDiff = (Number(a?.price) || 0) - (Number(b?.price) || 0);
    if (priceDiff !== 0) return priceDiff;
    return String(a?.name || '').localeCompare(String(b?.name || ''));
  });

  const table = document.createElement('table');
  table.className = 'zebra-table';
  const headerRow = document.createElement('tr');
  ['Img', 'Name', 'Price'].forEach((label) => {
    const th = document.createElement('th');
    th.textContent = label;
    headerRow.appendChild(th);
  });
  table.appendChild(headerRow);

  decorations.forEach((decoration) => {
    const row = document.createElement('tr');
    row.classList.add('market-row');
    row.style.cursor = 'pointer';
    const isSelected = typeof getSelectedShopItemId === 'function' && getSelectedShopItemId() === decoration.id;
    if (isSelected) row.classList.add('market-row-selected');

    const imgCell = document.createElement('td');
    const img = document.createElement('img');
    const imagePath = decoration?.image ? resolveResourcePath(decoration.image) : '';
    if (imagePath) img.src = imagePath;
    else img.style.visibility = 'hidden';
    img.alt = String(decoration?.name || 'Decoration');
    img.width = 32;
    img.height = 32;
    imgCell.appendChild(img);
    row.appendChild(imgCell);

    const nameCell = document.createElement('td');
    nameCell.textContent = String(decoration?.name || '');
    row.appendChild(nameCell);

    const priceCell = document.createElement('td');
    priceCell.textContent = `$${(Math.max(0, Number(decoration?.price) || 0)).toFixed(2)}`;
    row.appendChild(priceCell);

    if (typeof getSelectionPulseId === 'function' && getSelectionPulseId() === decoration.id) {
      row.classList.add('market-row-pulse');
      row.addEventListener('animationend', () => row.classList.remove('market-row-pulse'), { once: true });
    }
    row.addEventListener('click', () => {
      if (typeof selectShopItem === 'function') selectShopItem(decoration.id);
    });
    table.appendChild(row);
  });

  if (decorations.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 3;
    cell.textContent = 'No decorations available yet.';
    row.appendChild(cell);
    table.appendChild(row);
  }

  tableHost.appendChild(table);
}

export function renderMarketAction(deps) {
  const {
    state,
    FARM_SECONDARY_ID,
    GRID_CELL_COUNT,
    getSelectedShopItemId,
    setSelectedShopItemId,
    getSelectedGridCellIndex,
    setSelectedGridCellIndex,
    selectedGridCellIndices,
    getSelectionPulseId,
    setSelectionPulseId,
    updateFarmToggleButton,
    isShopItemUnlocked,
    getGridCellSellSnapshot,
    getShopSeedVisualPath,
    getFreePurchaseCount,
    selectShopItem,
    getPlantGrowthState,
    getHarvestImagePath,
    getPlantStageImagePath,
    getGridRarity,
    queueCropReadyFx,
    assignGridRarity,
    normalizeRarity,
    addRareGrowthMessage,
    addMessage,
    getRarityMultiplier,
    getActiveFarmSellMultiplier,
    getGridPriceBadgeDisplayState,
    applyGridActionForIndex,
    renderSelectedItemInsight,
    renderGuidancePanel,
    purchaseCosmetic,
    purchaseDecoration,
    buyFixedPriceItem,
    selectCosmetic,
    isStoreTabUnlocked,
    resolveResourcePath,
    getCurrentMarketTableView,
    setCurrentMarketTableView,
    markMarketUnlocksSeenForView,
    isActiveMainTabMarket,
    getNewMarketUnlockCounts
  } = deps;

  const tableContainer = document.getElementById('market-table');
  const gridEl = document.getElementById('grid');
  const farmTitleEl = document.getElementById('farm-name');

  if (farmTitleEl) {
    const farmIndex = state.activeFarmId === FARM_SECONDARY_ID ? 1 : 0;
    farmTitleEl.textContent = String(state.player?.desktopPreferences?.names?.[farmIndex] || `Farm ${farmIndex + 1}`);
  }
  if (gridEl) {
    gridEl.classList.toggle('farm-two', state.activeFarmId === FARM_SECONDARY_ID);
    gridEl.classList.toggle('weather-rain', String(state.weather?.id || '') === 'rain');
  }

  updateFarmToggleButton();

  const selectedShopItemId = getSelectedShopItemId();
  if (selectedShopItemId && !isShopItemUnlocked(selectedShopItemId)) {
    setSelectedShopItemId(null);
  }
  const selectedSeed = selectedShopItemId && isShopItemUnlocked(selectedShopItemId)
    ? state.items.find(item => item.id === selectedShopItemId)
    : null;
  const isPlantingSeed = !!selectedSeed && isProduceTypedItem(selectedSeed);
  renderSeedDrawer({ state, isShopItemUnlocked, getFreePurchaseCount, getShopSeedVisualPath,
    selectShopItem, selectedItemId: selectedSeed?.id ?? null, isPlantingSeed });

  // This is the normal seed selection and planting flow, not a separate tutorial save.
  const starterCarrotId = 4;
  const starterSoil = state.player?.openingTrade?.carrotAvailable
    && !state.player.openingTrade.completed
    && state.activeFarmId !== FARM_SECONDARY_ID
    && !state.gridItems?.some(Boolean)
    ? (state.gridUnlocked?.findIndex(Boolean) ?? -1) : -1;
  const starterQuote = starterSoil >= 0 && isShopItemUnlocked(starterCarrotId)
    ? state.shop.find(entry => entry.itemId === starterCarrotId) : null;
  const starterSelected = !!starterQuote && isPlantingSeed && selectedSeed.id === starterCarrotId;
  const firstTicket = document.getElementById('first-seed-ticket');
  if (firstTicket) {
    firstTicket.hidden = !starterQuote;
    if (starterQuote) {
      const title = document.getElementById('first-seed-title');
      const note = document.getElementById('first-seed-note');
      const pick = document.getElementById('first-seed-pick');
      if (title) title.textContent = starterSelected ? 'Seed in hand' : 'Your first seed packet';
      const cost = getFreePurchaseCount(starterCarrotId) > 0
        ? 'free' : `$${Number(starterQuote.price).toFixed(2)}`;
      const text = starterSelected
        ? `Plant on the marked plot · ${cost}`
        : `Carrot · ${cost} to plant · 2 watered days`;
      if (note && note.textContent !== text) note.textContent = text;
      if (pick) {
        pick.hidden = starterSelected;
        pick.onclick = (event) => {
          selectShopItem(starterCarrotId);
          if (event.detail === 0) {
            window.requestAnimationFrame(() => {
              if (document.activeElement === document.body || document.activeElement === pick
                || document.activeElement?.classList?.contains('starter-seed-plot')) {
                gridEl?.querySelector('.starter-seed-plot')?.focus({ preventScroll: true });
              }
            });
          }
        };
      }
    }
  }

  const selectedGridCellIndex = getSelectedGridCellIndex();
  if (
    selectedGridCellIndex !== null
    && (!Array.isArray(state.gridItems)
      || selectedGridCellIndex < 0
      || selectedGridCellIndex >= state.gridItems.length
      || !state.gridItems[selectedGridCellIndex])
  ) {
    setSelectedGridCellIndex(null);
  }

  if (selectedGridCellIndices.size) {
    const stale = [];
    selectedGridCellIndices.forEach((index) => {
      if (!getGridCellSellSnapshot(index)) {
        stale.push(index);
      }
    });
    stale.forEach((index) => selectedGridCellIndices.delete(index));
  }

  const farmKeyboard = prepareFarmKeyboard(gridEl, {
    farm: state.activeFarmId,
    preferred: starterSelected ? starterSoil : -1,
    fallback: Array.isArray(state.gridUnlocked) ? state.gridUnlocked.findIndex(Boolean) : -1,
    count: GRID_CELL_COUNT,
    columns: 7,
    activate: (index) => applyGridActionForIndex(index, { mode: 'tap' })
  });
  if (tableContainer) tableContainer.innerHTML = '';
  if (gridEl) gridEl.innerHTML = '';

  const canShowCosmetics = typeof isStoreTabUnlocked === 'function' ? !!isStoreTabUnlocked() : true;
  const hasUnlockedUtilityItems = Array.isArray(state.items)
    ? state.items.some((item) => item && getItemTableKey(item) === 'utility' && isShopItemUnlocked(item.id))
    : false;
  let activeMarketTableView = typeof getCurrentMarketTableView === 'function'
    ? getCurrentMarketTableView()
    : 'items';
  if (!canShowCosmetics && activeMarketTableView === 'cosmetics') {
    activeMarketTableView = 'items';
    if (typeof setCurrentMarketTableView === 'function') {
      setCurrentMarketTableView('items');
    }
  }
  if (!hasUnlockedUtilityItems && activeMarketTableView === 'utility') {
    activeMarketTableView = 'items';
    if (typeof setCurrentMarketTableView === 'function') {
      setCurrentMarketTableView('items');
    }
  }
  if (
    typeof isActiveMainTabMarket === 'function'
    && isActiveMainTabMarket()
    && typeof markMarketUnlocksSeenForView === 'function'
  ) {
    markMarketUnlocksSeenForView(activeMarketTableView);
  }
  const marketUnlockBadgeCounts = typeof getNewMarketUnlockCounts === 'function'
    ? getNewMarketUnlockCounts()
    : { market: 0, utility: 0, decorations: 0, cosmetics: 0, total: 0 };

  renderCurrentGazette(document.getElementById('current-gazette'),
    activeMarketTableView === 'items' ? getCurrentGazette(state) : null);
  const tableHost = document.createElement('div');
  tableHost.id = MARKET_SUBTAB_PANEL_ID;
  tableHost.setAttribute('role', 'tabpanel');
  tableHost.setAttribute('aria-labelledby', `market-subtab-${activeMarketTableView}`);
  if (tableContainer) {
    tableContainer.appendChild(createMarketTableSwitcher({
      activeView: activeMarketTableView,
      canShowCosmetics,
      canShowUtility: hasUnlockedUtilityItems,
      badgeCounts: marketUnlockBadgeCounts,
      onSelectView: (nextView) => {
        if (typeof setCurrentMarketTableView === 'function') {
          setCurrentMarketTableView(nextView);
        }
        renderMarketAction(deps);
      }
    }));
    tableContainer.appendChild(tableHost);
  }

  if (activeMarketTableView === 'cosmetics') {
    renderCosmeticsMarketTable(tableHost, state, purchaseCosmetic, selectCosmetic, () => renderMarketAction(deps));
  } else if (activeMarketTableView === 'utility') {
    renderUtilityMarketTable(tableHost, {
      state,
      isShopItemUnlocked,
      resolveResourcePath,
      getHarvestImagePath,
      getSelectedShopItemId,
      getSelectionPulseId,
      setSelectionPulseId,
      selectShopItem
    });
  } else if (activeMarketTableView === 'decorations') {
    renderDecorationsTable(tableHost, {
      state,
      resolveResourcePath,
      getSelectedShopItemId,
      getSelectionPulseId,
      selectShopItem
    });
  } else {
    const produceHint = document.createElement('div');
    produceHint.className = 'market-subtable-note';
    produceHint.textContent = 'Tap seed → plant on cleared soil.';
    tableHost.appendChild(produceHint);
    const table = document.createElement('table');
    table.className = 'zebra-table';
    const headerRow = document.createElement('tr');
    [
      { label: 'Img', sortKey: null },
      { label: 'Item', sortKey: MARKET_SORT_KEYS.NAME },
      { label: 'Seed cost', sortKey: MARKET_SORT_KEYS.PRICE },
      { label: 'Vs avg', sortKey: MARKET_SORT_KEYS.PERCENT }
    ].forEach(({ label, sortKey }) => {
      const th = document.createElement('th');
      if (!sortKey) {
        th.textContent = label;
        headerRow.appendChild(th);
        return;
      }

      const isActiveSort = activeMarketSortKey === sortKey;
      const sortIndicator = isActiveSort ? (activeMarketSortDirection === 'asc' ? ' ^' : ' v') : '';
      th.textContent = `${label}${sortIndicator}`;
      th.style.cursor = 'pointer';
      th.title = isActiveSort ? `Sorted ${activeMarketSortDirection}. Click to toggle.` : 'Click to sort.';
      th.addEventListener('click', () => {
        if (activeMarketSortKey === sortKey) {
          activeMarketSortDirection = activeMarketSortDirection === 'asc' ? 'desc' : 'asc';
        } else {
          activeMarketSortKey = sortKey;
          activeMarketSortDirection = 'asc';
        }
        renderMarketAction(deps);
      });
      headerRow.appendChild(th);
    });
    table.appendChild(headerRow);

    const challengeActive = getTradingChallengeView(state).status === 'active';
    const marketRows = [];
    state.shop.forEach((entry) => {
      if (!isShopItemUnlocked(entry.itemId)) return;
      const item = state.items.find((it) => it.id === entry.itemId);
      if (!item || !isProduceMarketItem(item)) return;
      marketRows.push({ entry, item });
    });

    marketRows
      .sort((left, right) => compareMarketRows(left, right, activeMarketSortKey, activeMarketSortDirection))
      .forEach(({ entry, item }) => {
        const row = document.createElement('tr');
        row.style.cursor = 'pointer';

        const imgCell = document.createElement('td');
        const img = document.createElement('img');
        const seedImagePath = getShopSeedVisualPath(item);
        if (seedImagePath) {
          img.src = seedImagePath;
        } else {
          img.style.visibility = 'hidden';
        }
        img.alt = item.name;
        img.width = 48;
        img.height = 48;
        imgCell.appendChild(img);
        row.appendChild(imgCell);

        const nameCell = document.createElement('td');
        nameCell.textContent = item.name || '';
        row.appendChild(nameCell);

        const avgDelta = getAverageDelta(entry);
        const avgDeltaPct = Math.abs(avgDelta * 100).toFixed(0);
        const avgDeltaSigned = `${avgDelta >= 0 ? '+' : '-'}${avgDeltaPct}%`;

        const priceCell = document.createElement('td');
        const freeCount = getFreePurchaseCount(item.id);
        const priceText = document.createElement('span');
        priceText.className = 'market-price-value';
        priceText.textContent = freeCount > 0
          ? `$${entry.price.toFixed(2)} (${freeCount} free)`
          : `$${entry.price.toFixed(2)}`;
        priceCell.appendChild(priceText);
        const challengeNote = getSeedChallengeNote(challengeActive, entry.price, freeCount);
        if (challengeNote) {
          const note = document.createElement('small');
          note.className = 'market-day-move';
          note.style.display = 'block';
          note.textContent = challengeNote;
          priceCell.appendChild(note);
        }
        const dayMove = Number(state.lastPriceMovesByItem?.[String(item.id)]) || 0;
        if (dayMove !== 0) {
          const move = document.createElement('small');
          move.className = 'market-day-move';
          move.textContent = ` ${dayMove > 0 ? '↑' : '↓'} ${Math.abs(dayMove * 100).toFixed(0)}% today`;
          move.setAttribute('aria-label', `Price ${dayMove > 0 ? 'rose' : 'fell'} ${Math.abs(dayMove * 100).toFixed(0)} percent today`);
          priceCell.appendChild(move);
          if (lastPriceCueDayByItem.get(item.id) !== state.player.day) priceCell.classList.add('fx-pop');
        }
        lastPriceCueDayByItem.set(item.id, state.player.day);
        row.appendChild(priceCell);

        const percentCell = document.createElement('td');
        const trendChip = document.createElement('span');
        trendChip.className = 'insight-chip market-price-trend';
        if (avgDelta <= -0.05) {
          trendChip.textContent = `↓ Below (${avgDeltaSigned})`;
          trendChip.title = `${Math.abs(avgDelta * 100).toFixed(0)}% below average market price`;
        } else if (avgDelta >= 0.05) {
          trendChip.textContent = `↑ Above (${avgDeltaSigned})`;
          trendChip.title = `${Math.abs(avgDelta * 100).toFixed(0)}% above average market price`;
        } else {
          trendChip.textContent = `≈ Near (${avgDeltaSigned})`;
          trendChip.title = 'Near average market price';
        }
        percentCell.appendChild(trendChip);
        row.appendChild(percentCell);

        row.classList.add('market-row');
        row.dataset.itemId = String(item.id);
        if (getSelectedShopItemId() === item.id) {
          row.classList.add('market-row-selected');
        }
        if (getSelectionPulseId() === item.id) {
          row.classList.add('market-row-pulse');
          row.addEventListener('animationend', () => {
            row.classList.remove('market-row-pulse');
          }, { once: true });
        }
        row.addEventListener('click', () => {
          selectShopItem(item.id);
        });

        table.appendChild(row);
      });

    tableHost.appendChild(table);
  }
  if (getSelectionPulseId() !== null) {
    setSelectionPulseId(null);
  }
  const desiredGridPriceBadgeDisplayState = typeof getGridPriceBadgeDisplayState === 'function'
    ? getGridPriceBadgeDisplayState()
    : { visible: false, fading: false };
  const runtimeFlags = (state.runtimeFlags && typeof state.runtimeFlags === 'object')
    ? state.runtimeFlags
    : null;
  const suppressHideFadeOnce = !!runtimeFlags?.suppressGridPriceBadgeHideFadeOnce;
  if (runtimeFlags && suppressHideFadeOnce) {
    runtimeFlags.suppressGridPriceBadgeHideFadeOnce = false;
  }
  const nowMs = Date.now();
  if (!suppressHideFadeOnce && !desiredGridPriceBadgeDisplayState.visible && lastDesiredGridPriceBadgeVisible) {
    gridPriceBadgeHideFadeUntilMs = nowMs + GRID_PRICE_BADGE_HIDE_FADE_MS;
  }
  if (desiredGridPriceBadgeDisplayState.visible) {
    gridPriceBadgeHideFadeUntilMs = 0;
  }
  const gridPriceBadgeDisplayState = (
    !desiredGridPriceBadgeDisplayState.visible
    && nowMs < gridPriceBadgeHideFadeUntilMs
  )
    ? { visible: true, fading: true }
    : desiredGridPriceBadgeDisplayState;
  lastDesiredGridPriceBadgeVisible = !!desiredGridPriceBadgeDisplayState.visible;
  lastGridPriceBadgeVisible = !!gridPriceBadgeDisplayState.visible;
  let gridPriceBadgeCountRendered = 0;
  const alwaysShowGridItemInfo = !!state?.player?.alwaysShowGridItemInfo;
  const gridItemMoveVisual = (runtimeFlags && typeof runtimeFlags.gridItemMoveVisual === 'object')
    ? runtimeFlags.gridItemMoveVisual
    : null;
  let moveHiddenFromIndex = -1;
  let moveHiddenToIndex = -1;
  if (gridItemMoveVisual) {
    const hideUntilMs = Math.max(0, Number(gridItemMoveVisual.hideUntilMs) || 0);
    if (hideUntilMs > nowMs) {
      moveHiddenFromIndex = Number.isInteger(Number(gridItemMoveVisual.fromIndex))
        ? Number(gridItemMoveVisual.fromIndex)
        : -1;
      moveHiddenToIndex = Number.isInteger(Number(gridItemMoveVisual.toIndex))
        ? Number(gridItemMoveVisual.toIndex)
        : -1;
    } else if (runtimeFlags) {
      runtimeFlags.gridItemMoveVisual = null;
    }
  }

  const fieldMode = isPlantingSeed ? 'plant' : state.activeTool || 'glove';
  const field = { ready: 0, wet: 0, dry: 0, open: 0, refill: 0 };
  let firstCarrotState = '';
  if (gridEl) gridEl.dataset.fieldMode = fieldMode;
  for (let i = 0; i < GRID_CELL_COUNT; i++) {
    const cell = document.createElement('div');
    cell.className = 'grid-cell';
    cell.dataset.index = String(i);
    if (getSelectedGridCellIndex() === i) {
      cell.classList.add('grid-cell-selected');
    }
    if (selectedGridCellIndices.has(i)) {
      cell.classList.add('grid-cell-bulk-selected');
    }

    const unlocked = Array.isArray(state.gridUnlocked) ? state.gridUnlocked[i] : false;
    let plotDescription = unlocked
      ? (isPlantingSeed ? `Plant ${selectedSeed.name}` : 'Open soil')
      : 'Locked soil';
    if (unlocked) {
      cell.classList.add('revealed');
      if (!state.gridItems?.[i]) field.open++;
      if (isPlantingSeed && !state.gridItems?.[i]) cell.classList.add('plant-target');
      if (starterSelected && i === starterSoil) {
        const ghost = document.createElement('img');
        ghost.src = resolveResourcePath('items/produce/carrot.png');
        ghost.alt = '';
        ghost.className = 'seed-plot-ghost';
        cell.classList.add('starter-seed-plot');
        cell.appendChild(ghost);
      }
    }

    const hideItemVisualForMove = i === moveHiddenFromIndex || i === moveHiddenToIndex;
    if (!hideItemVisualForMove && state.gridUnlocked && state.gridUnlocked[i] && state.gridItems && state.gridItems[i]) {
      const itmId = state.gridItems[i];
      const it = state.items.find((itm) => itm.id === itmId);
      if (it) {
        const shopEntry = state.shop.find((entry) => entry.itemId === itmId);
        const gridMarketPercentDelta = shopEntry ? getAverageDelta(shopEntry) : Number.NaN;
        const itemType = String(it.type || '').trim().toLowerCase();
        const tableKey = String(it.table_key || '').trim().toLowerCase();
        const isProduceGridItem = itemType === 'produce' || tableKey === 'produce_market';
        const growth = isProduceGridItem ? getPlantGrowthState(it, i) : { isGrown: true, stageIndex: 1, daysLeft: 0 };
        const growDays = isProduceGridItem && typeof it.growDays === 'number' ? it.growDays : 0;
        const img = document.createElement('img');
        img.width = 24;
        img.height = 24;
        const gridImagePath = isProduceGridItem
          ? (growth.isGrown ? getHarvestImagePath(it) : getPlantStageImagePath(it, growth.stageIndex))
          : getDisplayItemIconPath(it, resolveResourcePath, getHarvestImagePath);
        if (gridImagePath) {
          img.src = gridImagePath;
        }
        img.alt = it.name;
        plotDescription = it.name;
        cell.appendChild(img);
        if (isProduceGridItem) {
          if (!growth.isGrown && Number(state.gridWateredCount?.[i] || 0) === 0) cell.classList.add('crop-seeded');
          const status = document.createElement('span');
          status.className = 'crop-state';
          const watered = isPlantWateredForDay(state, i);
          const cropState = getFieldCropState(growth, watered);
          cell.dataset.fieldCrop = cropState;
          field[cropState]++;
          if (itmId === starterCarrotId && state.gridPlacedMeta?.[i]?.introductoryGrowDays > 0) {
            firstCarrotState = cropState;
          }
          status.textContent = growth.isGrown ? '✓' : `${growth.daysLeft}d`;
          if (cropState === 'wet') status.classList.add('is-watered');
          if (cropState === 'dry') status.classList.add('needs-water');
          const moistureLabel = state.gridWateredDay?.[i] === state.player.day ? 'watered today' : 'retained moisture today';
          status.title = growth.isGrown ? 'Ready to sell or hold' : `${growth.daysLeft} watered growth days left; ${watered ? moistureLabel : 'needs water today'}`;
          status.setAttribute('aria-label', status.title);
          plotDescription += `, ${status.title}`;
          cell.appendChild(status);
        }
        if (isProduceGridItem && growth.isGrown) {
          const hadRarity = !!getGridRarity(i);
          const rarity = assignGridRarity(i);
          if (!hadRarity) {
            queueCropReadyFx?.(i, itmId);
            const normalizedRarity = normalizeRarity(rarity);
            if (normalizedRarity === 'rare' || normalizedRarity === 'mythic') {
              addRareGrowthMessage(it, normalizedRarity);
            } else {
              addMessage({
                id: 'progress.harvest_ready',
                vars: { itemName: it.name },
                meta: {
                  speaker: 'player',
                  emotion: 'excited',
                  category: 'progress',
                  priority: 'normal'
                }
              });
            }
          }
          if (rarity) {
            cell.classList.add('rarity-border', `rarity-${rarity}`);
            const frame = document.createElement('div');
            frame.className = 'rarity-frame';
            cell.appendChild(frame);
            if (rarity === 'mythic') {
              const holo = document.createElement('div');
              holo.className = 'rarity-holo';
              cell.appendChild(holo);
            }
          }
          const multiplier = getCropAdjustedRarityMultiplier(it, rarity, getRarityMultiplier);
          const sellPrice = shopEntry ? shopEntry.price * multiplier * getActiveFarmSellMultiplier() : 0;
          cell.title = `Harvest for $${sellPrice.toFixed(2)}`;
        } else if (isProduceGridItem && growDays > 0) {
          cell.title = `Grows in ${growth.daysLeft} day${growth.daysLeft === 1 ? '' : 's'}`;
        } else {
          const buyPrice = Array.isArray(state.gridPurchasePrice)
            ? Math.max(0, Number(state.gridPurchasePrice[i]) || 0)
            : 0;
          const fallbackBase = Math.max(0, Number(it.price) || 0);
          const resale = it.type === 'dish' ? (getGridCellSellSnapshot(i)?.sellNow || 0)
            : Math.max(0, (buyPrice > 0 ? buyPrice : fallbackBase) * 0.8);
          const tankState = getRefillableTankState(it, Array.isArray(state.gridPlacedMeta) ? state.gridPlacedMeta[i] : null);
          cell.title = tankState
            ? `Sell for $${resale.toFixed(2)} | Tank days ${Number(tankState.current || 0)}/${Number(tankState.capacity || 0)}`
            : `Sell for $${resale.toFixed(2)}`;
        }
        if (fieldMode === 'watering' && !isProduceGridItem) {
          const tank = getRefillableTankState(it, state.gridPlacedMeta?.[i]);
          if (tank && tank.current < tank.capacity) {
            cell.classList.add('field-refill');
            field.refill++;
          }
        }
        const explicitlySelected = selectedGridCellIndices.has(i) || getSelectedGridCellIndex() === i;
        if (gridPriceBadgeDisplayState.visible && isProduceGridItem && growth.isGrown
          && (alwaysShowGridItemInfo || (fieldMode === 'glove' && explicitlySelected))) {
          const priceDeltaBadge = createGridPriceDeltaBadge(gridMarketPercentDelta, !!gridPriceBadgeDisplayState.fading);
          if (priceDeltaBadge) {
            cell.appendChild(priceDeltaBadge);
            gridPriceBadgeCountRendered += 1;
          }
        }
        if (
          gridPriceBadgeDisplayState.visible
          && !isProduceGridItem
          && String(it?.type || '').trim().toLowerCase() === 'sprinkler'
          && (
            alwaysShowGridItemInfo
            || (
              String(state?.activeTool || '') === 'glove'
              && getSelectedGridCellIndex() !== null
            )
          )
        ) {
          const tankState = getRefillableTankState(it, Array.isArray(state.gridPlacedMeta) ? state.gridPlacedMeta[i] : null);
          if (tankState) {
            const tankBadge = createGridTankBadge(tankState.current, tankState.capacity, !!gridPriceBadgeDisplayState.fading);
            cell.appendChild(tankBadge);
            gridPriceBadgeCountRendered += 1;
          }
        }
      }
    }

    const miningHits = Array.isArray(state.gridMiningHits) ? state.gridMiningHits[i] : 0;
    if (!unlocked && miningHits > 0) {
      const crackIndex = Math.min(10, miningHits);
      const crackImg = document.createElement('img');
      crackImg.className = 'grid-overlay';
      crackImg.src = resolveResourcePath(`tools/crack${crackIndex}.png`);
      crackImg.alt = 'Mining progress';
      cell.appendChild(crackImg);
    }
    const pendingSprinklerVisualTargets = Array.isArray(state?.runtimeFlags?.pendingSprinklerDawnVisualTargetIndices)
      ? state.runtimeFlags.pendingSprinklerDawnVisualTargetIndices
      : [];
    const shouldHideWaterOverlayForPendingSprinklerFx = pendingSprinklerVisualTargets.includes(i);
    if (
      unlocked
      && Array.isArray(state.gridWateredDay)
      && state.gridWateredDay[i] === state.player.day
      && !shouldHideWaterOverlayForPendingSprinklerFx
    ) {
      const waterImg = document.createElement('img');
      waterImg.className = 'grid-overlay';
      waterImg.src = resolveResourcePath('tools/water.png');
      waterImg.alt = 'Watered';
      cell.appendChild(waterImg);
    }

    cell.addEventListener('click', (event) => {
      if (!shouldUseFarmCellClick(event)) return;
      applyGridActionForIndex(i, { mode: 'tap' });
    });
    cell.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
    });
    const keyboardLabel = starterSelected && i === starterSoil ? 'Plant carrot in this plot'
      : `Row ${Math.floor(i / 7) + 1}, column ${i % 7 + 1}: ${plotDescription}`;
    farmKeyboard.bind(cell, i, keyboardLabel);
    if (gridEl) gridEl.appendChild(cell);
  }
  farmKeyboard.restore();
  const offerFirstWater = firstCarrotState === 'dry'
    && (fieldMode === 'glove' || (fieldMode === 'plant' && field.open === 0));
  if (gridEl) {
    if (firstCarrotState) gridEl.dataset.firstCarrot = firstCarrotState;
    else delete gridEl.dataset.firstCarrot;
    gridEl.toggleAttribute('data-first-carrot-next-water', offerFirstWater);
  }
  const readout = document.getElementById('field-readout');
  const firstCarrotHint = offerFirstWater ? 'Water your carrot'
    : firstCarrotState === 'dry' && fieldMode === 'watering' ? 'Tap the carrot'
    : firstCarrotState === 'ready' && fieldMode === 'watering' && !state.player?.openingTrade?.completed ? 'Tap the carrot for its price' : '';
  const nextReadout = firstCarrotHint || getFieldReadout(fieldMode, field, alwaysShowGridItemInfo);
  if (readout && readout.textContent !== nextReadout) readout.textContent = nextReadout;
  if (gridEl && String(state.weather?.id || '') === 'rain') {
    const rainOverlay = document.createElement('div');
    rainOverlay.className = 'weather-rain-overlay';
    rainOverlay.setAttribute('aria-hidden', 'true');

    // Deterministic per-day/per-farm splash layout so visuals look lively
    // without flickering to new random positions on every render.
    let splashSeed = (
      ((Number(state.player?.day) || 1) * 1103515245)
      + ((Number(state.activeFarmId) || 1) * 12345)
    ) >>> 0;
    const nextSplashRand = () => {
      splashSeed = (splashSeed * 1664525 + 1013904223) >>> 0;
      return splashSeed / 4294967296;
    };
    const GRID_SIDE = 7;
    const totalCells = GRID_SIDE * GRID_SIDE;
    const cellIndices = Array.from({ length: totalCells }, (_, idx) => idx);
    for (let i = cellIndices.length - 1; i > 0; i -= 1) {
      const swapIndex = Math.floor(nextSplashRand() * (i + 1));
      const temp = cellIndices[i];
      cellIndices[i] = cellIndices[swapIndex];
      cellIndices[swapIndex] = temp;
    }

    const splashCount = 16;
    const appendSplash = ({ x, y, size, durationMs, delayMs, variant = '' }) => {
      const splash = document.createElement('span');
      splash.className = `weather-rain-splash size-${size}${variant ? ` ${variant}` : ''}`;
      splash.style.setProperty('--splash-x', `${Math.max(2, Math.min(98, x))}%`);
      splash.style.setProperty('--splash-y', `${Math.max(4, Math.min(96, y))}%`);
      splash.style.setProperty('--splash-duration', `${durationMs}ms`);
      splash.style.setProperty('--splash-delay', `${delayMs}ms`);
      rainOverlay.appendChild(splash);
    };

    for (let splashIndex = 0; splashIndex < splashCount; splashIndex += 1) {
      const cellIndex = cellIndices[splashIndex % cellIndices.length];
      const row = Math.floor(cellIndex / GRID_SIDE);
      const col = cellIndex % GRID_SIDE;
      const cellCenterX = ((col + 0.5) / GRID_SIDE) * 100;
      const cellCenterY = ((row + 0.5) / GRID_SIDE) * 100;
      const jitterX = (nextSplashRand() - 0.5) * 8.5;
      const jitterY = (nextSplashRand() - 0.5) * 8.5;
      const sizeRoll = nextSplashRand();
      const splashSize = sizeRoll < 0.5 ? 1 : (sizeRoll < 0.84 ? 2 : 3);
      const x = cellCenterX + jitterX;
      const y = cellCenterY + jitterY;
      const durationMs = 1800 + Math.round(nextSplashRand() * 1800);
      const delayMs = -Math.round(nextSplashRand() * durationMs);
      appendSplash({ x, y, size: splashSize, durationMs, delayMs });

      // Break larger impacts into a few smaller nearby splashes so they feel less blob-like.
      if (splashSize === 3) {
        const shardCount = 2 + Math.floor(nextSplashRand() * 2);
        for (let shardIndex = 0; shardIndex < shardCount; shardIndex += 1) {
          const angle = nextSplashRand() * Math.PI * 2;
          const radius = 1.5 + (nextSplashRand() * 3.8);
          const shardX = x + (Math.cos(angle) * radius);
          const shardY = y + (Math.sin(angle) * radius * 0.7);
          const shardDuration = Math.max(1200, durationMs - (220 + Math.round(nextSplashRand() * 500)));
          const shardDelay = delayMs + Math.round(nextSplashRand() * 180) - 90;
          const shardSize = nextSplashRand() < 0.7 ? 1 : 2;
          appendSplash({
            x: shardX,
            y: shardY,
            size: shardSize,
            durationMs: shardDuration,
            delayMs: shardDelay,
            variant: 'is-shard'
          });
        }
      }
    }
    gridEl.appendChild(rainOverlay);
  }
  if (runtimeFlags) {
    runtimeFlags.gridPriceBadgesVisibleLastRender = lastGridPriceBadgeVisible;
    runtimeFlags.gridPriceBadgesActuallyRenderedLastRender = gridPriceBadgeCountRendered > 0;
  }

  renderSelectedItemInsight();
  renderGuidancePanel();
}
