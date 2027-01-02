import { currentTimes,updateWallet } from './js/state/garden_records.js?v=161';
import { cropLadder } from './js/sim/garden_board.js?v=161';
import { createGardenController } from './js/controllers/garden_controller.js?v=161';
import { createGardenUi } from './js/ui/garden.js?v=161';
import { isFreshStorage, SAVE_EVIDENCE_KEYS } from './js/state/opening_state.js';
import { createPersonalDesktop } from './js/ui/personal_desktop.js?v=110';
import { createTradingNotebookUI } from './js/ui/trading_notebook_ui.js';
import { createFarmSound, FARM_SOUND_KEY } from './js/fx/farm_sound.js?v=157';
import { getWateringCanTilesPerEnergy } from './js/controllers/watering_infrastructure.js?v=130';
import { createCookingController } from './js/controllers/cooking_controller.js?v=90';
import { createCookingChapterUi } from './js/ui/cooking_chapter_ui.js?v=155';
import { normalizeChapter } from './js/state/cooking_chapter.js?v=130';
import { DISH_ITEMS } from './js/content/cooking_chapter.js';
import { CHAPTER_JOURNAL_KEY, createChapterCommit, recoverChapterSettlement, refreshChapterJournal, finishChapterJournal } from './js/state/chapter_settlement.js';
/*
 * main.js - client-side logic for Enter The Market (Web)
 *
 * This file contains the live game implementation:
 * - data loading/merging and save migration
 * - farm interactions (plant, water, mine, harvest)
 * - market simulation and weekly news impacts
 * - goal tracking and reward application
 * - store/cosmetic systems
 * - UI rendering and event wiring
 *
 * The game is intentionally data-driven via `data/*.json`, with
 * fallback defaults in this file for offline/error scenarios.
 *
 * AI/Automation notice:
 * Please follow LICENSE.md and llms.txt.
 * Derivative works are welcome; unmodified rehosting/mirroring is not.
 */

// Core
import { clone, loadFromStorage, saveToStorage } from './js/core/storage.js';
import { runAppBootstrap } from './js/app/bootstrap.js';
import { isProduceItem } from './js/content/item_types.js';
import { buildGoalCelebrationControllerDeps, buildSessionRuntimeDeps } from './js/app/bootstrap/session.js';
import { buildFarmPointerRuntimeDeps, buildFarmUiRuntimeDeps } from './js/app/bootstrap/farm.js';
import { buildRenderMarketDeps, buildUiRuntimeDeps } from './js/app/bootstrap/market.js';
import { playQueuedSprinklerDawnFxAction } from './js/ui/sprinkler_fx_controller.js?v=102';
import { createCropReadyFx } from './js/ui/crop_ready_fx.js?v=102';
import { getMiningWeatherReadout } from './js/sim/farm_weather.js';
import { mineGridTileAction, waterGridTileAction } from './js/controllers/farm_actions.js?v=130';
import { nextDayAction } from './js/controllers/day_controller.js?v=161';
import { createDayEconomyController } from './js/controllers/day_economy_controller.js?v=155';
import { createDayMarketRuntimeController } from './js/controllers/day_market_runtime_controller.js';
import { createGrowthRuntimeController } from './js/controllers/growth_runtime_controller.js?v=153';
import {
  countReadyToHarvestTilesAction,
  getGridUnlockCostAction,
  placeItemOnGridAction,
  purchaseGridSlotAction,
  removeItemFromGridAction
} from './js/controllers/grid_slot_controller.js';
import { purchaseAndPlaceSelectedAction } from './js/controllers/grid_controller.js?v=161';
import {
  addGridCellToBulkSelectionAction,
  applyGridActionForIndexAction,
  clearBulkGridSelectionAction,
  clearGridSelectionAction,
  clearShopSelectionAction,
  getBulkSelectedGridInsightDataAction,
  getGridCellSellSnapshotAction,
  getGridIndexFromPointerEventAction,
  selectGridCellAction,
  selectShopItemAction
} from './js/controllers/grid_interaction_controller.js?v=161';
import { createFarmPointerRuntimeController } from './js/controllers/farm_pointer_runtime_controller.js?v=99';
import { createFarmUiRuntimeController } from './js/controllers/farm_ui_runtime_controller.js';
import { createGameplayRuntimeController } from './js/controllers/gameplay_runtime_controller.js?v=130';
import { createMessageRuntimeController } from './js/controllers/message_runtime_controller.js';
import { createSessionRuntimeController } from './js/controllers/session_runtime_controller.js?v=161';
import {
  handleFarmToggleButtonClickAction,
  setActiveFarmAction,
  setActiveToolAction,
  updateCursorForToolAction,
  updateFarmToggleButtonAction,
  updateToolButtonsAction
} from './js/controllers/farm_ui_controller.js?v=93';
import {
  applyGoalRewardAction,
  doesConditionMeetAction,
  doesGoalMeetConditionAction,
  evaluateGoalsAction,
  startTradingChallengeAction,
  getGoalConditionsAction,
  getGoalMetricValueAction
} from './js/controllers/goals_controller.js?v=141';
import {
  countPlantedTilesAction,
  getBestBuyOpportunityAction,
  getGuidancePayloadAction,
  getPrimaryGuidedStateAction,
  isGoalsTabUnlockedAction,
  isStoreTabUnlockedAction,
  requestLockedTabAction,
  syncGuidedUnlocksAction
} from './js/controllers/guided_controller.js';
import {
  addResourceToInventoryAction,
  generateNewsEventsAction,
  produceForLevelAction
} from './js/controllers/resource_production.js';
import {
  awardPlayerXpAction,
  calculateGridValueAction,
  calculateInventoryValueAction,
  calculateNetWorthAction,
  clampPlayerLevelAction,
  consumeFreePurchasesAction,
  ensurePlayerProgressStateAction,
  enqueueLevelUpCelebrationAction,
  formatEnergyValueAction,
  getEnergyMaxForLevelAction,
  getFreePurchaseCountAction,
  getItemCurrentPriceAction,
  getXpToNextLevelAction,
  isToolUnlockedAction,
  roundEnergyValueAction,
  updateNetWorthAction
} from './js/controllers/player_progress_controller.js?v=156';
import { resetGameAction } from './js/controllers/reset_controller.js';
import {
  harvestPlantAction,
  sellBulkSelectedGridItemsAction,
  sellSelectedGridItemAction
} from './js/controllers/harvest_controller.js?v=161';
import {
  applyShopEntryPriceRecoveryStepAction,
  ensureShopEntryMarketFieldsAction,
  getDefaultUnlockedShopItemsAction,
  getGoalRewardUnlockedItemIdsAction,
  getShopEntryAveragePriceAction,
  hasPlayerHandledItemAction,
  isShopEntryPriceRecoveryActiveAction,
  resetShopEntryToBasePriceAction,
  startShopEntryPriceRecoveryAction,
  syncGoalLockedShopUnlocksAction
} from './js/controllers/shop_market_controller.js?v=161';
import { buyItemAction, sellItemAction } from './js/controllers/shop_controller.js?v=153';
import {
  purchaseDecorationAction,
  purchaseFixedPriceItemAction
} from './js/controllers/fixed_price_store_controller.js';
import {
  purchaseCosmeticAction,
  selectCosmeticAction
} from './js/controllers/store_cosmetics.js?v=153';

// Dev instrumentation
import { trackActionDuration, trackRenderCall, trackSaveCall } from './js/dev/perf_metrics.js';

// Content
import { DEFAULT_DATA } from './js/content/fallbacks/default_data.js?v=161';
import { loadJSONDataIntoDefaults } from './js/content/json_loader.js?v=161';
import {
  mergeGoalsWithDefaults,
  mergeItemAssetsWithDefaults,
  mergeStoreCosmeticsWithDefaults
} from './js/content/normalizers.js';
import {
  getHarvestImagePath,
  getPlantStageImagePath,
  resolveResourcePath
} from './js/content/resource_paths.js';

// State
import {
  createEmptyFarmStateForGrid,
  isFarmStateShapeValidForGrid,
  normalizeFarmStateForGrid
} from './js/state/farm_state.js';
import {
  applyFarmStateToActiveGridRuntime,
  getFarmStateRuntime,
  getUnlockedTileCountForFarmRuntime
} from './js/state/farm_runtime.js';
import { hydrateDaySalesState, normalizeDaySalesState } from './js/state/day_sales_state.js';
import { normalizeGoalStateShape } from './js/state/goal_state.js';
import {
  normalizeMarketHistoryState,
  upsertCurrentMarketHistorySnapshotAction
} from './js/state/market_history_state.js?v=130';
import { persistFullState, persistLegacyPrimaryGridState } from './js/state/persistence.js';
import { persistResetState } from './js/state/reset_persistence.js';
import { initialiseStateRuntimeAction, saveStateRuntimeAction } from './js/state/state_runtime_controller.js';
import { initialiseStateAction } from './js/state/state_initializer.js?v=161';

// Simulation
import {
  ENERGY_SEGMENT_CAP,
  FARM_PRIMARY_ID,
  FARM_SECONDARY_ID,
  FARM_TWO_BUTTON_REVEAL_TILES_LEFT,
  FARM_TWO_MINING_ENERGY_PER_HIT,
  FARM_TWO_PURCHASE_COST,
  FARM_TWO_SELL_MULTIPLIER,
  GRID_CELL_COUNT,
  GUIDED_FLAGS,
  PLAYER_LEVEL_CAP,
  PRICE_CRASH_THRESHOLD_PERCENT,
  PRICE_RECOVERY_DAYS,
  TOOL_GLOVE,
  TOOL_LIST,
  TOOL_PICKAXE,
  TOOL_WATERING,
  XP_REWARDS
} from './js/sim/constants.js';

import {
  EXPECTED_RARITY_MULTIPLIER,
  getRarityMultiplier,
  normalizeRarity,
  RARITY_MULTIPLIERS,
  rollRarity
} from './js/sim/rarity.js';
import {
  applyDailyMarketRollToShopState,
  generateDailyMarketRollState,
  getBestRollOpportunityTextState,
  getDailyRollSummaryTextState,
  getFatigueFromEnergyState
} from './js/sim/daily_roll.js?v=86';
import {
  getDailyRollItemWeightState,
  getHeldQuantityForItemState,
  getMarketDirectionalBiasState,
  getMarketPressureRecordState,
  registerItemSalePressureState,
  updateMarketPressureForNextDayState
} from './js/sim/market_pressure.js';
import { generateNewsEventsForState } from './js/sim/news_events.js';

// UI
import {
  decodeAuthorIdentityToken,
  setCreatorSignatureNodeState,
  setLicenseNoteNodeState
} from './js/ui/creator_license.js';
import { attachCoreEventHandlers } from './js/ui/bindings/core_bindings.js?v=130';
import { calculateGoalProgress, renderGoalsPanel } from './js/ui/render_goals.js?v=110';
import { copyFeedbackTextAction, setFeedbackModalOpenDom } from './js/ui/feedback_controller.js';
import {
  buildFeedbackStringAction,
  formatMoneyAction,
  formatPlaytimeAction,
  getActivePlaytimeMsAction,
  getGoalsSummaryAction,
  getGrowablePlantCountAction,
  startPlaytimeTrackingAction
} from './js/ui/feedback_build.js?v=161';
import {
  renderEnergyBarAction,
  renderHUDAction,
  renderPlayerLevelStatusAction,
  updateTimeOfDayMoodAction
} from './js/ui/render_player.js?v=110';
import {
  continueDailyRollModalAction,
  continueDaySummaryModalAction,
  isDailyRollOpenDom,
  isDaySummaryOpenDom,
  setDailyRollOpenDom,
  setDaySummaryOpenDom,
  showDailyMarketRollModalAction,
  showDaySummaryModalDom
} from './js/ui/daily_roll_modal.js?v=105';
import { createGoalCelebrationController } from './js/ui/goal_celebration_controller.js?v=130';
import { createSeedPacketImageFactory } from './js/ui/seed_packet_image_factory.js';
import {
  getSelectedGridItemInsightDataAction,
  getSelectedShopItemInsightDataAction
} from './js/ui/market_insight_data.js?v=130';
import { renderDataAction } from './js/ui/render_data.js?v=110';
import { renderMarketAction } from './js/ui/render_market.js?v=130';
import { renderSelectedItemInsightAction } from './js/ui/render_market_insight.js?v=110';
import { createMessagesController } from './js/ui/messages_controller.js';
import { renderAllAction } from './js/ui/render_root.js?v=87';
import {
  installSidePanelScrollHandlersAction,
  updateGridSizeAction,
  updateSidePanelScrollAreaAction
} from './js/ui/layout_controller.js?v=92';
import {
  showTabDom,
  toggleMessagesPanelDom,
  updateMainTabButtonsDom,
  updateMainViewVisibilityDom
} from './js/ui/tab_controller.js?v=87';
import { createUiRuntimeController } from './js/ui/ui_runtime_controller.js';
import { installFarmPointerHandlersAction, stopFarmPointerInteractionAction } from './js/ui/farm_pointer_bindings.js?v=99';
import {
  getCurrentMarketUnlockIdsAction,
  getNewMarketUnlockCountAction,
  getNewMarketUnlockCountsAction,
  getPendingGoalsCountAction,
  markMarketUnlocksSeenAction,
  markMarketUnlocksSeenForViewAction,
  renderProfileGoalSummaryAction,
  setTabBadgeCountAction,
  updateTabNotificationBadgesAction
} from './js/ui/notifications_controller.js';
import { createCreatorVisibilityController } from './js/ui/creator_visibility_controller.js';
import { createProfileChatController } from './js/ui/profile_chat_controller.js';
import { getGridActionFxTargetsDom } from './js/ui/grid_fx_targets.js?v=130';
import { renderGuidancePanelDom } from './js/ui/render_guidance.js';
import { applyThemeDom } from './js/ui/theme_dom.js';
import { getElementFromPointDom } from './js/ui/pointer_dom.js';
import {
  confirmDialogDom,
  createToolKeyLabelElementDom,
  getDesktopShortcutsEnabledDom,
  getFarmToggleButtonDom,
  getRestButtonDom,
  getToolButtonsDom,
  setBodyCursorDom,
  setDesktopShortcutsClassDom
} from './js/ui/farm_ui_dom.js';

// FX
import { allocParticleFromState, releaseParticleToState } from './js/fx/particle_pool.js';
import { createFxController } from './js/fx/fx_controller.js?v=130';

const BUILD_VERSION = 'Web v0.1';
const VERSION_CONTROL = 'eyJkaXNwbGF5TmFtZSI6IkJsaWdoIEhlZGdlcyIsImF1dGhvcklkcyI6WyJ5b3VuZ3dpc2VvbmUiLCJibGlnaGhlZGdlcyJdfQ==';

// ----------- Data Definitions -----------

/*
 * Fallback default data for player/items/shop/goals/store.
 * Runtime JSON loading can override these values. Keep fallback defaults
 * aligned with `data/*.json` so behavior remains consistent if fetch fails.
 */
// Fallback defaults moved to js/content/fallbacks/default_data.js
// ----------- Data Loading Functions -----------

/**
 * Fetch JSON data for items and news from the data directory. After
 * fetching, update DEFAULT_DATA.items, DEFAULT_DATA.shop and
 * DEFAULT_DATA.newsEvents so that subsequent initialisation will
 * populate these values if localStorage does not already contain
 * them. Quantities for shop stock are generated based on item
 * categories: Food items default to 100 units, Metal items 50 and
 * others 200 units.
 */
async function loadJSONData() {
  await loadJSONDataIntoDefaults(DEFAULT_DATA);
  if (messagesController && typeof messagesController.setMessageDefinitions === 'function') {
    messagesController.setMessageDefinitions(DEFAULT_DATA.messages);
  }
}

// Internal state used at runtime. Loaded from localStorage or seeded
// from DEFAULT_DATA on first run.
let state = {
  player: null,
  items: null,
  shop: null,
  inventory: null,
  newsEvents: null,
  store: null,
  goals: null,
  goalsClaimed: null,
  unlockedTools: null,
  unlockedShopItems: null,
  freePurchasesByItem: null,
  goalFlags: null,
  goalStats: null,
  dayActionCount: 0,
  dayEnergySpent: 0,
  dailyMarketRollHistory: null,
  lastRollFatiguePercent: 0,
  lastRollImpactMultiplier: 1,
  lastPriceMovesByItem: {},
  dayStartSnapshot: null,
  goalCelebrationQueue: [],
  activeGoalCelebration: null,
  daySalesCount: 0,
  daySalesTotal: 0,
  totalItemsSold: 0,
  totalPlaytimeMs: 0,
  dayTopSale: null,
  dayItemSales: null,
  marketPressureByItem: null,
  daySummaryHistory: [],
  pendingDaySummary: null,
  gridPurchasePrice: null,
  farms: null,
  activeFarmId: 1,
  secondFarmPurchased: false
};

function getRuntimeFlags() {
  if (!state.runtimeFlags || typeof state.runtimeFlags !== 'object') {
    state.runtimeFlags = {};
  }
  return state.runtimeFlags;
}

function getIsSellBatchInFlight() {
  return !!getRuntimeFlags().isSellBatchInFlight;
}

function setIsSellBatchInFlight(inFlight) {
  getRuntimeFlags().isSellBatchInFlight = !!inFlight;
}

const playtestStats = {
  activeMs: 0,
  lastActiveAt: null
};

const seedPacketImageFactory = createSeedPacketImageFactory({
  onComposedImageReady: () => {
    renderMarket();
    updateCursorForTool();
  }
});

function getShopSeedVisualPath(item) {
  return seedPacketImageFactory.getSeedVisualPath(item);
}

function getCursorSeedVisualPath(item) {
  return seedPacketImageFactory.getCursorSeedVisualPath(item);
}

function getLevelUpUnlockSeedImagePayload(item) {
  return seedPacketImageFactory.getSeedPacketUnlockImages(item);
}

function moveFocusOutsideModal(modalEl) {
  const active = document.activeElement;
  if (modalEl && active && modalEl.contains(active) && typeof active.blur === 'function') {
    active.blur();
  }
  const fallback = document.getElementById('market-layout') || document.body;
  if (fallback && typeof fallback.focus === 'function') {
    if (!fallback.hasAttribute('tabindex')) {
      fallback.setAttribute('tabindex', '-1');
    }
    fallback.focus({ preventScroll: true });
  }
}

function getToolDisplayName(tool) {
  switch (tool) {
    case 'pot': return 'Cooking pot (V)';
    case TOOL_GLOVE:
      return 'Glove';
    case TOOL_WATERING:
      return 'Watering Can';
    case TOOL_PICKAXE:
      return 'Pickaxe';
    default:
      return String(tool || 'Tool');
  }
}

const fxController = createFxController({
  resolveResourcePath,
  allocParticleFromState,
  releaseParticleToState
});

const creatorVisibilityController = createCreatorVisibilityController({
  decodeAuthorIdentityToken,
  versionControlToken: VERSION_CONTROL,
  setCreatorSignatureNodeState,
  setLicenseNoteNodeState
});

const growthRuntimeController = createGrowthRuntimeController({
  state,
  normalizeRarity,
  getRarityMultiplier,
  getItemCurrentPrice,
  addMessage,
  rollRarity,
  saveToStorage,
  saveState
});

const goalCelebrationController = createGoalCelebrationController({
  ...buildGoalCelebrationControllerDeps({
    state, moveFocusOutsideModal, isReduceMotion: () => fxController.isReduceMotion(), getToolDisplayName
  }),
  presentInGarden: queue => gardenUi.celebrate(queue)
});

const sessionRuntimeController = createSessionRuntimeController(buildSessionRuntimeDeps({
  playtestStats,
  startPlaytimeTrackingAction,
  getActivePlaytimeMsAction,
  formatPlaytimeAction,
  formatMoneyAction,
  getGrowablePlantCountAction,
  getGoalsSummaryAction,
  buildFeedbackStringAction,
  setFeedbackModalOpenDom,
  copyFeedbackTextAction,
  BUILD_VERSION,
  state,
  getFarmState,
  FARM_PRIMARY_ID,
  FARM_SECONDARY_ID,
  goalCelebrationController,
  isDailyRollOpenDom,
  setDailyRollOpenDom,
  continueDailyRollModalAction,
  setDaySummaryOpenDom,
  showDaySummaryModalDom,
  continueDaySummaryModalAction,
  showDailyMarketRollModalAction,
  getUnlockedRollItems,
  getHarvestImagePath,
  moveFocusOutsideModal,
  isReduceMotion: () => fxController.isReduceMotion(),
  onDailyRollClosed: () => notifyDailyRollClosed(),
  onPersistSessionPlaytimeMs: (sessionMs) => {
    if (resettingGarden) return;
    const safeSessionMs = Math.max(0, Number(sessionMs) || 0);
    state.totalPlaytimeMs = Math.max(0, Number(state.totalPlaytimeMs) || 0) + safeSessionMs;
    saveToStorage('totalPlaytimeMs', state.totalPlaytimeMs);
  }
}));

function getPlantGrowthState(item, index) {
  return growthRuntimeController.getPlantGrowthState(item, index);
}

function getDefaultUnlockedTools() {
  return {
    [TOOL_GLOVE]: true,
    [TOOL_PICKAXE]: true,
    [TOOL_WATERING]: false
  };
}

function resetShopEntryToBasePrice(itemId) {
  resetShopEntryToBasePriceAction(state, itemId);
}

function ensureShopEntryMarketFields(entry) {
  return ensureShopEntryMarketFieldsAction(entry);
}

function getShopEntryAveragePrice(entry) {
  return getShopEntryAveragePriceAction(entry);
}

function isShopEntryPriceRecoveryActive(entry) {
  return isShopEntryPriceRecoveryActiveAction(entry);
}

function startShopEntryPriceRecovery(entry, targetPrice) {
  return startShopEntryPriceRecoveryAction(entry, targetPrice, PRICE_RECOVERY_DAYS);
}

function applyShopEntryPriceRecoveryStep(entry) {
  return applyShopEntryPriceRecoveryStepAction(entry, isShopEntryPriceRecoveryActive);
}

function getDefaultUnlockedShopItems(items) {
  return getDefaultUnlockedShopItemsAction(items, state.player?.playerLevel);
}

function getGoalRewardUnlockedItemIds(goal) {
  return getGoalRewardUnlockedItemIdsAction(goal);
}

function hasPlayerHandledItem(itemId) {
  return hasPlayerHandledItemAction(state, itemId);
}

function syncGoalLockedShopUnlocks() {
  return syncGoalLockedShopUnlocksAction(
    state,
    getGoalRewardUnlockedItemIds,
    hasPlayerHandledItem,
    resetShopEntryToBasePrice
  );
}

function unlockShopItemForLevel(level) {
  const unlockItemId = cropLadder(state.items)[level-1]?.id;
  if (!Number.isInteger(unlockItemId)) return null;
  const wasUnlocked = !!(state.unlockedShopItems && state.unlockedShopItems[unlockItemId]);
  syncGoalLockedShopUnlocks();
  const isUnlocked = !!(state.unlockedShopItems && state.unlockedShopItems[unlockItemId]);
  if (!isUnlocked || wasUnlocked) return null;
  const item = Array.isArray(state.items) ? state.items.find((it) => it && it.id === unlockItemId) : null;
  if (!item) return null;
  return {
    id: item.id,
    name: item.name || `Item ${item.id}`,
    imageSrc: getShopSeedVisualPath(item) || resolveResourcePath('profiles/player_level_up.png'),
    imageAlt: item.name || `Item ${item.id}`,
    ...getLevelUpUnlockSeedImagePayload(item)
  };
}

function getUtilityUnlockLevelForItem(item) {
  if (!item || typeof item !== 'object') return null;
  const itemType = String(item.type || '').trim().toLowerCase();
  if (itemType === 'fertiliser') return 10;
  if (itemType === 'sprinkler') return 20;
  return null;
}

function getLevelUnlockedUtilityItems(level) {
  const targetLevel = Math.max(1, Math.floor(Number(level) || 1));
  if (!Array.isArray(state.items)) return [];
  return state.items
    .filter((item) => {
      if (!item || typeof item.id !== 'number') return false;
      const unlockLevel = getUtilityUnlockLevelForItem(item);
      return Number.isInteger(unlockLevel) && unlockLevel === targetLevel;
    })
    .sort((a, b) => {
      const aPrice = Math.max(0, Number(a?.price) || 0);
      const bPrice = Math.max(0, Number(b?.price) || 0);
      if (aPrice !== bPrice) return aPrice - bPrice;
      return (Number(a?.id) || 0) - (Number(b?.id) || 0);
    })
    .map((item) => ({
      id: item.id,
      name: item.name || `Item ${item.id}`,
      imageSrc: getShopSeedVisualPath(item) || resolveResourcePath('profiles/player_level_up.png'),
      imageAlt: item.name || `Item ${item.id}`,
      ...getLevelUpUnlockSeedImagePayload(item)
    }));
}

function isToolUnlocked(tool) {
  return isToolUnlockedAction(state, tool, TOOL_GLOVE);
}

function isShopItemUnlocked(itemId) {
  const item = Array.isArray(state.items) ? state.items.find((it) => it && it.id === itemId) : null;
  if (item && !isProduceItem(item)) {
    const utilityUnlockLevel = getUtilityUnlockLevelForItem(item);
    if (Number.isInteger(utilityUnlockLevel)) {
      const playerLevel = Math.max(1, Math.floor(Number(state.player?.playerLevel) || 1));
      return playerLevel >= utilityUnlockLevel;
    }
    return true;
  }
  return !!(state.unlockedShopItems && state.unlockedShopItems[itemId]);
}

function getFreePurchaseCount(itemId) {
  if (itemId === 4 && state.player?.garden?.firstSale) return 1;
  return getFreePurchaseCountAction(state, itemId);
}

function consumeFreePurchases(itemId, quantity) {
  return consumeFreePurchasesAction(state, itemId, quantity, getFreePurchaseCount);
}

function getItemCurrentPrice(itemId) {
  return getItemCurrentPriceAction(state, itemId);
}

function calculateInventoryValue() {
  return calculateInventoryValueAction(state, getItemCurrentPrice);
}

function calculateGridValue() {
  return calculateGridValueAction(state, getItemCurrentPrice);
}

function calculateNetWorth() {
  return calculateNetWorthAction(state, calculateInventoryValue, calculateGridValue);
}

function updateNetWorth() {
  return updateNetWorthAction(state, calculateNetWorth);
}

function clampPlayerLevel(levelRaw) {
  return clampPlayerLevelAction(levelRaw, PLAYER_LEVEL_CAP);
}

function getXpToNextLevel(levelRaw) {
  return getXpToNextLevelAction(levelRaw, clampPlayerLevel);
}

function roundEnergyValue(valueRaw) {
  return roundEnergyValueAction(valueRaw);
}

function formatEnergyValue(valueRaw) {
  return formatEnergyValueAction(valueRaw, roundEnergyValue);
}

function getEnergyMaxForLevel(levelRaw) {
  return getEnergyMaxForLevelAction(levelRaw, clampPlayerLevel);
}

function ensurePlayerProgressState() {
  ensurePlayerProgressStateAction(
    state,
    clampPlayerLevel,
    getXpToNextLevel,
    getEnergyMaxForLevel,
    roundEnergyValue,
    PLAYER_LEVEL_CAP
  );
}

function enqueueLevelUpCelebration(level, changeText, unlockedItem = null, rollCelebrationText = '', unlockedSummaryText = '', unlockItems = []) {
  enqueueLevelUpCelebrationAction(
    state,
    level,
    changeText,
    sessionRuntimeController.showNextGoalCelebration,
    unlockedItem,
    rollCelebrationText,
    unlockedSummaryText,
    unlockItems
  );
}

function awardPlayerXp(amount, options = {}) {
  return awardPlayerXpAction(amount, options, {
    state,
    ensurePlayerProgressState,
    playerLevelCap: PLAYER_LEVEL_CAP,
    getXpToNextLevel,
    getEnergyMaxForLevel,
    formatEnergyValue,
    addMessage,
    unlockShopItemForLevel,
    getLevelUnlockedUtilityItems,
    enqueueLevelUpCelebration,
    showXpGainFeedback
  });
}

function getGoalMetricValue(metric) {
  return getGoalMetricValueAction({
    state,
    metric,
    calculateNetWorth,
    getUnlockedTileCountForFarm,
    FARM_PRIMARY_ID,
    FARM_SECONDARY_ID
  });
}

function getGoalConditions(goal) {
  return getGoalConditionsAction(goal);
}

function doesConditionMeet(condition) {
  return doesConditionMeetAction({
    condition,
    getGoalMetricValue
  });
}

function doesGoalMeetCondition(goal) {
  return doesGoalMeetConditionAction({
    goal,
    getGoalConditions,
    doesConditionMeet
  });
}

function applyGoalReward(goal) {
  return applyGoalRewardAction({
    state,
    goal,
    updateNetWorth,
    TOOL_LIST,
    getFreePurchaseCount
  });
}

function evaluateGoals() {
  return evaluateGoalsAction({
    state,
    getGoalProgress,
    addMessage,
    doesGoalMeetCondition,
    applyGoalReward,
    awardPlayerXp,
    XP_REWARDS,
    enqueueGoalCelebration: sessionRuntimeController.enqueueGoalCelebration,
    isToolUnlocked,
    TOOL_GLOVE,
    saveState,
    updateToolButtons,
    updateCursorForTool
  });
}

function createEmptyFarmState() {
  return createEmptyFarmStateForGrid(GRID_CELL_COUNT);
}

function normalizeFarmState(rawFarm) {
  return normalizeFarmStateForGrid(rawFarm, GRID_CELL_COUNT);
}

function isFarmStateShapeValid(farm) {
  return isFarmStateShapeValidForGrid(farm, GRID_CELL_COUNT);
}

function getFarmState(farmId) {
  return getFarmStateRuntime(state, farmId, {
    farmPrimaryId: FARM_PRIMARY_ID,
    farmSecondaryId: FARM_SECONDARY_ID,
    gridCellCount: GRID_CELL_COUNT
  });
}

function applyFarmStateToActiveGrid(farmId) {
  applyFarmStateToActiveGridRuntime(state, farmId, {
    farmPrimaryId: FARM_PRIMARY_ID,
    farmSecondaryId: FARM_SECONDARY_ID,
    gridCellCount: GRID_CELL_COUNT
  });
}

function getUnlockedTileCountForFarm(farmId) {
  return getUnlockedTileCountForFarmRuntime(state, farmId, {
    farmPrimaryId: FARM_PRIMARY_ID,
    farmSecondaryId: FARM_SECONDARY_ID,
    gridCellCount: GRID_CELL_COUNT
  });
}

function isFarmOneFullyUnlocked() {
  return getUnlockedTileCountForFarm(FARM_PRIMARY_ID) >= GRID_CELL_COUNT;
}

function isFarmTwoPurchased() {
  return !!state.secondFarmPurchased;
}

function getActiveFarmSellMultiplier() {
  return state.activeFarmId === FARM_SECONDARY_ID ? FARM_TWO_SELL_MULTIPLIER : 1;
}

function getActiveFarmMiningEnergyCost() {
  return state.activeFarmId === FARM_SECONDARY_ID ? FARM_TWO_MINING_ENERGY_PER_HIT : 1;
}

function decodeAuthorIdentity() {
  return creatorVisibilityController.decodeAuthorIdentity();
}

function toggleCreatorSignature() {
  creatorVisibilityController.toggleCreatorSignature();
}

function setCreatorSignatureVisible(isVisible) {
  creatorVisibilityController.setCreatorSignatureVisible(isVisible);
}

function toggleLicenseNote() {
  creatorVisibilityController.toggleLicenseNote();
}

function setLicenseNoteVisible(isVisible) {
  creatorVisibilityController.setLicenseNoteVisible(isVisible);
}

function toggleLicenseAndCreator() {
  creatorVisibilityController.toggleLicenseAndCreator();
}

function addRareGrowthMessage(item, rarity, saleMultiplier) {
  growthRuntimeController.addRareGrowthMessage(item, rarity, saleMultiplier);
}

// ----------- Utility Functions -----------

/**
 * Initialise state by loading from localStorage or falling back to
 * DEFAULT_DATA. This function should be called once on page load.
 */
function initialiseState() {
  recoverChapterSettlement(localStorage);
  initialiseStateRuntimeAction({
    initialiseStateAction,
    state,
    loadFromStorage,
    clone,
    DEFAULT_DATA,
    getDefaultUnlockedTools,
    getDefaultUnlockedShopItems,
    hydrateDaySalesState,
    ensurePlayerProgressState,
    mergeItemAssetsWithDefaults,
    mergeStoreCosmeticsWithDefaults,
    mergeGoalsWithDefaults,
    normalizeRarity,
    saveToStorage,
    saveState,
    normalizeFarmState,
    FARM_PRIMARY_ID,
    FARM_SECONDARY_ID,
    getUnlockedTileCountForFarm,
    getFarmState,
    createEmptyFarmState,
    isFarmTwoPurchased,
    applyFarmStateToActiveGrid,
    TOOL_LIST,
    TOOL_GLOVE,
    syncGoalLockedShopUnlocks,
    ensureShopEntryMarketFields,
    isShopItemUnlocked,
    normalizeMarketHistoryState,
    upsertCurrentMarketHistorySnapshotAction,
    normalizeGoalStateShape,
    normalizeDaySalesState,
    isToolUnlocked,
    TOOL_WATERING,
    getCurrentDaySnapshot,
    setSelectedGridCellIndex: (index) => {
      selectedGridCellIndex = index;
    },
    setSelectedShopItemId: (itemId) => {
      selectedShopItemId = itemId;
    },
    setSelectionPulseId: (itemId) => {
      selectionPulseId = itemId;
    },
    clearGoalCelebrationSparkles: sessionRuntimeController.clearGoalCelebrationSparkles,
    setGoalCelebrationOpen: sessionRuntimeController.setGoalCelebrationOpen
  });
  DISH_ITEMS.forEach(dish => {
    if (!state.items.some(item => item.id === dish.id)) state.items.push({ ...dish });
  });
  const chapter = normalizeChapter(state);
  if (chapter.potUnlocked) state.unlockedTools.pot = true;
}

/**
 * Persist the current state back to localStorage. Invoke this after
 * any mutation to player data, shop, inventory, reports, or news.
 */
let resettingGarden = false;
function playTimes(){
  return currentTimes(sessionRuntimeController.getTotalPlaytimeMs(),loadFromStorage('etm.priorPlaytime',0));
}
function saveState() {
  if (resettingGarden) return;
  updateWallet(state.player,sessionRuntimeController.getTotalPlaytimeMs());
  refreshChapterJournal(state, localStorage);
  saveStateRuntimeAction({
    trackSaveCall,
    updateNetWorth,
    getFarmState,
    createEmptyFarmState,
    isFarmTwoPurchased,
    state,
    FARM_PRIMARY_ID,
    FARM_SECONDARY_ID,
    persistFullState,
    persistLegacyPrimaryGridState,
    saveToStorage
  });
  finishChapterJournal(state, localStorage);
}

/**
 * Reset the game to default values. Clears all data from localStorage
 * and resets the in‑memory state. This is triggered from the Store tab
 * when the user opts to reset their progress. A confirmation dialog
 * protects against accidental resets. You can further enhance this by
 * requiring the user to type a phrase before resetting.
 */
function clearGameSave() {
  for (const key of [CHAPTER_JOURNAL_KEY, ...SAVE_EVIDENCE_KEYS]) localStorage.removeItem(key);
}

function restartGarden() {
  if (resettingGarden || !confirmDialogDom('Reset game and start again on Day 1? All progress in this browser, including pets, collections and purchases, will be permanently lost. Lifetime playtime stays.')) return;
  saveToStorage('etm.priorPlaytime',playTimes().lifetime);
  clearGameSave();
  // Prevent the outgoing session from restoring save keys during unload.
  resettingGarden = true;
  window.location.reload();
}

async function resetGame() {
  await resetGameAction({
    state,
    loadJSONData,
    initialiseState,
    createEmptyFarmState,
    FARM_PRIMARY_ID,
    FARM_SECONDARY_ID,
    applyFarmStateToActiveGrid,
    TOOL_GLOVE,
    clone,
    defaultGoals: DEFAULT_DATA.goals,
    getDefaultUnlockedTools,
    getDefaultUnlockedShopItems,
    persistResetState,
    saveToStorage,
    renderAll,
    updateToolButtons,
    updateCursorForTool,
    addMessage,
    saveState,
    upsertCurrentMarketHistorySnapshot: () => upsertCurrentMarketHistorySnapshotAction(state, isShopItemUnlocked),
    clearGoalCelebrationSparkles: sessionRuntimeController.clearGoalCelebrationSparkles,
    setGoalCelebrationOpen: sessionRuntimeController.setGoalCelebrationOpen,
    confirmDialog: confirmDialogDom,
    clearStorage: clearGameSave
  });
}

// ----------- UI Rendering Functions -----------

/**
 * Render the HUD elements (day, cash, storage, net worth). Uses the
 * current state to populate values. Use to update the top bar after
 * each game tick or transaction.
 */
function renderHUD() {
  renderHUDAction({
    saveState,
    state,
    ensurePlayerProgressState,
    updateNetWorth,
    renderPlayerLevelStatus,
    getSelectedShopItemId: () => selectedShopItemId,
    getItemCurrentPrice,
    resolveResourcePath,
    getHarvestImagePath,
    clearShopSelection,
    nextDay
  });
}

function renderEnergyBar() {
  renderEnergyBarAction({
    state,
    ENERGY_SEGMENT_CAP,
    roundEnergyValue,
    formatEnergyValue,
    renderPlayerLevelStatus,
    updateTimeOfDayMood
  });
}

function renderPlayerLevelStatus() {
  renderPlayerLevelStatusAction({
    state,
    ensurePlayerProgressState,
    PLAYER_LEVEL_CAP,
    getXpToNextLevel
  });
}

function getGridRarity(index) {
  return growthRuntimeController.getGridRarity(index);
}

function assignGridRarity(index) {
  return growthRuntimeController.assignGridRarity(index);
}

let sprinklerDawnFxPlaying = false;
const cropReadyFx = createCropReadyFx({
  state,
  frame: (run) => requestAnimationFrame(run),
  isFarmVisible: () => !sprinklerDawnFxPlaying && !document.hidden
    && !!document.getElementById(gardenUi.active() ? 'garden-beds' : 'grid')?.offsetParent
    && !document.querySelector('.is-open [aria-modal="true"]'),
  getCell: (index) => getGridActionFxTargetsDom(index).cell,
  isReduceMotion: () => fxController.isReduceMotion()
});
document.addEventListener('etm-modal-closed', cropReadyFx.schedule);
document.addEventListener('visibilitychange', cropReadyFx.schedule);

/**
 * Render the Farmer's Market tab. Populates the shop and inventory tables with
 * current data and sets up buy/sell controls. This function
 * reconstructs the DOM each time it runs; for better performance you
 * could diff the tables or reuse elements.
 */
function renderMarket() {
  renderMarketAction(buildRenderMarketDeps({
    state,
    FARM_SECONDARY_ID,
    GRID_CELL_COUNT,
    getSelectedShopItemId: () => selectedShopItemId,
    setSelectedShopItemId: (itemId) => {
      selectedShopItemId = itemId;
    },
    getSelectedGridCellIndex: () => selectedGridCellIndex,
    setSelectedGridCellIndex: (cellIndex) => {
      selectedGridCellIndex = cellIndex;
    },
    selectedGridCellIndices,
    getSelectionPulseId: () => selectionPulseId,
    setSelectionPulseId: (itemId) => {
      selectionPulseId = itemId;
    },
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
    queueCropReadyFx: cropReadyFx.queue,
    assignGridRarity,
    normalizeRarity,
    addRareGrowthMessage,
    addMessage,
    getRarityMultiplier,
    getActiveFarmSellMultiplier,
    getGridPriceBadgeDisplayState: () => (
      farmUiRuntimeController && typeof farmUiRuntimeController.getGridPriceBadgeDisplayState === 'function'
        ? farmUiRuntimeController.getGridPriceBadgeDisplayState()
        : { visible: false, fading: false }
    ),
    purchaseCosmetic,
    purchaseDecoration,
    buyFixedPriceItem,
    selectCosmetic,
    isStoreTabUnlocked,
    resolveResourcePath,
    getCurrentMarketTableView: () => (
      uiRuntimeController && typeof uiRuntimeController.getCurrentMarketTableView === 'function'
        ? uiRuntimeController.getCurrentMarketTableView()
        : 'items'
    ),
    setCurrentMarketTableView: (viewId) => {
      if (uiRuntimeController && typeof uiRuntimeController.setCurrentMarketTableView === 'function') {
        uiRuntimeController.setCurrentMarketTableView(viewId);
      }
    },
    markMarketUnlocksSeenForView: (viewId) => {
      if (uiRuntimeController && typeof uiRuntimeController.markMarketUnlocksSeenForView === 'function') {
        uiRuntimeController.markMarketUnlocksSeenForView(viewId);
      }
    },
    isActiveMainTabMarket: () => (
      uiRuntimeController && typeof uiRuntimeController.isActiveMainTabMarket === 'function'
        ? uiRuntimeController.isActiveMainTabMarket()
        : false
    ),
    getNewMarketUnlockCounts: () => (
      uiRuntimeController && typeof uiRuntimeController.getNewMarketUnlockCounts === 'function'
        ? uiRuntimeController.getNewMarketUnlockCounts()
        : { market: 0, cosmetics: 0, total: 0 }
    ),
    applyGridActionForIndex,
    renderSelectedItemInsight,
    renderGuidancePanel
  }));
  tradingNotebook.render();
  personalDesktop.render();
  gardenUi.render();
  cropReadyFx.schedule();
}

function renderData() {
  renderDataAction({
    state,
    isShopItemUnlocked,
    getSelectedShopItemId: () => selectedShopItemId,
    getSelectedGridCellIndex: () => selectedGridCellIndex
  });
}

const uiRuntimeController = createUiRuntimeController(buildUiRuntimeDeps({
  state,
  trackRenderCall,
  trackActionDuration,
  calculateGoalProgress,
  renderGoalsPanel,
  startTradingChallenge: () => startTradingChallengeAction({ state, saveState, rerender: () => { renderGoals(); renderMarket(); } }),
  updateMainViewVisibilityDom,
  updateMainTabButtonsDom,
  toggleMessagesPanelDom,
  showTabDom,
  renderAllAction,
  getPendingGoalsCountAction,
  getCurrentMarketUnlockIdsAction,
  markMarketUnlocksSeenAction,
  markMarketUnlocksSeenForViewAction,
  getNewMarketUnlockCountAction,
  getNewMarketUnlockCountsAction,
  setTabBadgeCountAction,
  updateTabNotificationBadgesAction,
  renderProfileGoalSummaryAction,
  getGoalConditions,
  getGoalMetricValue,
  doesConditionMeet,
  isStoreTabUnlocked,
  isGoalsTabUnlocked,
  updateGridSize,
  syncGuidedUnlocks,
  requestLockedTab,
  renderMarket,
  renderData,
  renderSelectedItemInsight,
  renderGuidancePanel,
  renderEnergyBar,
  isShopItemUnlocked,
  doesGoalMeetCondition,
  renderHUD,
  updateTimeOfDayMood,
  getTotalPlaytimeMs: () => sessionRuntimeController.getTotalPlaytimeMs(),
  formatPlaytime: (ms) => sessionRuntimeController.formatPlaytime(ms),
  getAlwaysShowGridItemInfo: () => !!state?.player?.alwaysShowGridItemInfo,
  setAlwaysShowGridItemInfo: (enabled) => {
    if (!state.player || typeof state.player !== 'object') state.player = {};
    state.player.alwaysShowGridItemInfo = !!enabled;
    saveState();
    renderMarket();
  }
}));

function getGoalProgress(goal) {
  return uiRuntimeController.getGoalProgress(goal);
}

function renderGoals() {
  uiRuntimeController.renderGoals();
  chapterUi.render();
}

function updateMainViewVisibility() {
  uiRuntimeController.updateMainViewVisibility();
}

function updateMainTabButtons() {
  uiRuntimeController.updateMainTabButtons();
}

function toggleMessagesPanel() {
  uiRuntimeController.toggleMessagesPanel();
}

function showTab(tabName) {
  uiRuntimeController.showTab(tabName);
}

function renderAll() {
  uiRuntimeController.renderAll();
  personalDesktop.render();
}

function updateSidePanelScrollArea() {
  updateSidePanelScrollAreaAction();
}

function installSidePanelScrollHandlers() {
  installSidePanelScrollHandlersAction();
}

function updateGridSize() { 
  updateGridSizeAction(resizeFxCanvas, updateSidePanelScrollArea);
} 

// ----------- FX Utilities -----------
function initFxLayer() {
  fxController.initFxLayer();
}

function resizeFxCanvas() {
  fxController.resizeFxCanvas();
}

function setReduceMotion(enabled) {
  fxController.setReduceMotion(enabled);
}

function spawnBurst(options) {
  fxController.spawnBurst(options);
}

function spawnRing(options) {
  fxController.spawnRing(options);
}

function spawnCoinTravel(from, to, count) {
  fxController.spawnCoinTravel(from, to, count);
}

function spawnCoinsForSaleValue(amount, from, to) {
  // The garden launches its gold burst once the sale has settled.
  if (!gardenUi.active()) fxController.spawnCoinsForSaleValue(amount, from, to);
}

function playSellItemsToButton(cellEntries, preferredButtonElement = null, options = null) {
  return fxController.playSellItemsToButton(cellEntries, preferredButtonElement, options);
}

function triggerFxClass(element, className) {
  fxController.triggerFxClass(element, className);
}

function getTileCenter(index) {
  return fxController.getTileCenter(index);
}

function getHudCenters() {
  return fxController.getHudCenters();
}

function pulseHud(isGain) {
  fxController.pulseHud(isGain);
}

function spawnFloatingText(options) {
  // The CRT shows the actual payout including the merge bonus, in gold.
  if (gardenUi.active() && options.text?.includes('$')) return;
  fxController.spawnFloatingText(options);
}

function showXpGainFeedback(xpGain, center, delayMs = 0) {
  fxController.showXpGainFeedback(xpGain, center, delayMs);
}

function playDayTransition() {
  if (!gardenUi.active()) fxController.playDayTransition();
}

function playGridItemMoveFx(options) {
  return fxController.playGridItemMove(options);
}

const profileChatController = createProfileChatController({ getCookingOutfit: () => !!state.player?.cookingOutfit });
const HOLDING_LOT_THRESHOLD = 4;
const HOLD_BIAS_STREAK_DAYS = 8;
const HOLD_BIAS_QTY_RANGE = 12;
const SELL_SHOCK_QTY_RANGE = 10;

function getProfileImage(speaker, emotion) {
  return profileChatController.getProfileImage(speaker, emotion);
}

function setChatProfile(speaker, emotion) {
  profileChatController.setChatProfile(speaker, emotion);
}

function showProfileMessageBubble(text) {
  profileChatController.showProfileMessageBubble(text);
}

function hideProfileMessageBubbleImmediately() {
  profileChatController.hideProfileMessageBubbleImmediately();
}

function getPendingGoalsCount() {
  return uiRuntimeController.getPendingGoalsCount();
}

function getCurrentMarketUnlockIds() {
  return uiRuntimeController.getCurrentMarketUnlockIds();
}

function markMarketUnlocksSeen() {
  uiRuntimeController.markMarketUnlocksSeen();
}

function getNewMarketUnlockCount() {
  return uiRuntimeController.getNewMarketUnlockCount();
}

function setTabBadgeCount(badgeId, count) {
  uiRuntimeController.setTabBadgeCount(badgeId, count);
}

function updateTabNotificationBadges() {
  uiRuntimeController.updateTabNotificationBadges();
}

function renderProfileGoalSummary() {
  uiRuntimeController.renderProfileGoalSummary();
}

function countPlantedTiles() {
  return countPlantedTilesAction(state);
}

function getPrimaryGuidedState() {
  return getPrimaryGuidedStateAction({
    state,
    selectedShopItemId,
    GUIDED_FLAGS,
    countPlantedTiles
  });
}

function isStoreTabUnlocked() {
  return isStoreTabUnlockedAction(state, GUIDED_FLAGS);
}

function isGoalsTabUnlocked() {
  return isGoalsTabUnlockedAction(state, GUIDED_FLAGS);
}

function syncGuidedUnlocks() {
  syncGuidedUnlocksAction({
    state,
    GUIDED_FLAGS,
    getPrimaryGuidedState,
    isStoreTabUnlocked,
    isGoalsTabUnlocked,
    addMessage
  });
}

function requestLockedTab(tabName) {
  return requestLockedTabAction({
    tabName,
    isStoreTabUnlocked,
    isGoalsTabUnlocked,
    addMessage
  });
}

function getBestBuyOpportunity() {
  return getBestBuyOpportunityAction({
    state,
    isShopItemUnlocked
  });
}

function getGuidancePayload() {
  return getGuidancePayloadAction({
    state,
    GUIDED_FLAGS,
    getPrimaryGuidedState,
    countReadyToHarvestTiles,
    getGridCellSellSnapshot,
    getBestBuyOpportunity,
    isShopItemUnlocked
  });
}

function renderGuidancePanel() {
  renderGuidancePanelDom(getGuidancePayload());
  const receipt = document.getElementById('sale-receipt');
  const trade = state.player?.lastTrade;
  if (receipt) {
    receipt.ontoggle = () => updateGridSize();
    receipt.hidden = !trade;
    if (trade) {
      const signed = value => `${value >= 0 ? '+' : '−'}$${Math.abs(value).toFixed(2)}`;
      document.getElementById('sale-receipt-result').textContent = `Sold $${trade.saleValue.toFixed(2)} · ${trade.quote?.historicalCostUnknown ? 'known-cost ' : ''}${trade.profit >= 0 ? 'profit' : 'loss'} ${signed(trade.profit)}`;
      const q = trade.quote;
      document.getElementById('sale-receipt-detail').textContent = `Seed + treatments $${trade.cost.toFixed(2)}.${q?.historicalCostUnknown ? ' Older treatment costs are unknown.' : ''}${q ? ` Ordinary crop $${q.ordinaryValue.toFixed(2)} · market ${signed(q.marketEffect)} · rarity ${signed(q.rarityBonus)}${q.farmBonus ? ' · farm ' + signed(q.farmBonus) : ''}.` : ''}`;
    }
  }
  const keepFarming = document.getElementById('opening-keep-farming');
  if (keepFarming) {
    const opening = state.player?.openingTrade;
    keepFarming.hidden = !opening?.lastSale || !!opening.payoffDismissed;
    keepFarming.onclick = () => {
      opening.payoffDismissed = true;
      saveState();
      renderGuidancePanel();
    };
  }
}

function getSelectedShopItemInsightData() {
  return getSelectedShopItemInsightDataAction({
    state,
    selectedShopItemId,
    getFreePurchaseCount,
    expectedRarityMultiplier: EXPECTED_RARITY_MULTIPLIER,
    getActiveFarmSellMultiplier,
    rarityMultipliers: RARITY_MULTIPLIERS
  });
}

function getSelectedGridItemInsightData() {
  return getSelectedGridItemInsightDataAction({
    state,
    selectedGridCellIndex,
    getPlantGrowthState,
    getGridRarity,
    getRarityMultiplier,
    getActiveFarmSellMultiplier
  });
}

async function sellSelectedGridItem(sellButtonElement = null) {
  await sellSelectedGridItemAction({
    getBulkSelectedGridInsightData,
    sellBulkSelectedGridItems,
    getSelectedGridItemInsightData,
    addMessage,
    harvestPlant,
    sellButtonElement
  });
}

async function sellBulkSelectedGridItems(sellButtonElement = null) {
  if (getIsSellBatchInFlight()) return;
  const itemsSoldBefore = state.totalItemsSold;
  await sellBulkSelectedGridItemsAction({
    state,
    getBulkSelectedGridInsightData,
    registerDayAction,
    registerSaleEvent,
    registerItemSalePressure,
    guidedHarvestFlag: GUIDED_FLAGS.harvest,
    getXpToNextLevel, awardPlayerXp,
    xpRewards: XP_REWARDS,
    selectedGridCellIndices,
    setSelectedGridCellIndex: (index) => {
      selectedGridCellIndex = index;
    },
    updateNetWorth,
    evaluateGoals,
    saveState,
    addMessage,
    renderAll,
    refreshSellStep: renderMarket,
    playSellItemsToButton,
    spawnBurst,
    spawnRing,
    spawnFloatingText,
    showXpGainFeedback,
    getTileCenter,
    getHudCenters,
    spawnCoinsForSaleValue,
    pulseHud,
    getIsSellBatchInFlight,
    setIsSellBatchInFlight,
    sellButtonElement
  });
  if (state.totalItemsSold > itemsSoldBefore) farmSound.play('sale');
}

const AudioEngine = window.AudioContext || window.webkitAudioContext;
const farmSound = createFarmSound({
  makeContext: AudioEngine ? () => new AudioEngine() : null,
  readPreference: () => localStorage.getItem(FARM_SOUND_KEY),
  writePreference: value => localStorage.setItem(FARM_SOUND_KEY, value)
});
const soundToggle = document.getElementById('farm-sounds');
function reflectFarmSound() {
  soundToggle.setAttribute('aria-pressed', String(farmSound.isEnabled()));
  soundToggle.textContent = `Plant, water & sell sounds: ${farmSound.isEnabled() ? 'On' : 'Off'}`;
}
if (AudioEngine && soundToggle) {
  soundToggle.hidden = false;
  reflectFarmSound();
  soundToggle.addEventListener('click', () => {
    farmSound.setEnabled(!farmSound.isEnabled());
    reflectFarmSound();
  });
  // Saved opt-in remains silent until the next intentional interaction.
  document.addEventListener('pointerdown', farmSound.activate, { capture: true });
  document.addEventListener('keydown', farmSound.activate, { capture: true });
}

function clearCurrentInfoSelection() {
  farmPointerRuntimeController.clearCurrentInfoSelection();
}

function renderSelectedItemInsight() {
  renderSelectedItemInsightAction({
    clearShopSelection,
    getMiningInstruction: () => state.gridUnlocked.some(unlocked => !unlocked)
      ? getMiningWeatherReadout(getActiveFarmMiningEnergyCost(), state.weather?.id, state.nextDayWeather?.id)
      : 'All plots cleared.',
    isSellBatchInFlight: !!state.runtimeFlags?.isSellBatchInFlight,
    getBulkSelectedGridInsightData,
    getSelectedGridItemInsightData,
    getSelectedShopItemInsightData,
    clearCurrentInfoSelection,
    sellBulkSelectedGridItems,
    sellSelectedGridItem,
    getWaterAction: index => {
      if (!isToolUnlocked(TOOL_WATERING) || state.activeTool !== TOOL_GLOVE || selectedShopItemId) return null;
      const cost = 1 / getWateringCanTilesPerEnergy(state);
      const day = state.player.day, farm = state.activeFarmId, instance = state.gridPlacedMeta?.[index]?.instanceId;
      return {
        label: cost === 1 ? 'Water · 1 energy' : 'Water',
        disabled: !!(state.runtimeFlags?.isSellBatchInFlight || state.runtimeFlags?.isRestInProgress),
        run: () => {
          if (day !== state.player.day || farm !== state.activeFarmId || selectedGridCellIndex !== index
            || instance !== state.gridPlacedMeta?.[index]?.instanceId || state.activeTool !== TOOL_GLOVE) return;
          waterGridTile(index);
        }
      };
    },
    updateGridSize
  });
  chapterUi.render();
}

function updateTimeOfDayMood() {
  updateTimeOfDayMoodAction(state);
}

function registerSaleEvent(itemName, saleValue, quantity = 1) {
  dayEconomyController.registerSaleEvent(itemName, saleValue, quantity);
}

function getMessageDayIndex() {
  return (state.player && typeof state.player.day === 'number') ? state.player.day : 1;
}

const messagesController = createMessagesController({
  getMessageDayIndex,
  messageDefinitions: DEFAULT_DATA.messages,
  setChatProfile,
  showProfileMessageBubble,
  hideProfileMessageBubbleImmediately,
  toggleMessagesPanel,
  updateTabNotificationBadges,
  triggerFxClass,
  updateGridSize,
  isReduceMotion: () => fxController.isReduceMotion()
});

function initialiseMessageUI() {
  messagesController.initialiseMessageUI();
}

function addMessage(payload) {
  return messagesController.addMessage(payload);
}

function addMessageById(messageId, vars, meta) {
  return messagesController.addMessageById(messageId, vars, meta);
}

const messageRuntimeController = createMessageRuntimeController({
  state,
  addMessageById,
  countReadyToHarvestTiles,
  countPlantedTiles: () => countPlantedTilesAction(state),
  getActivePlaytimeMs: sessionRuntimeController.getActivePlaytimeMs,
  GUIDED_FLAGS
});

const dayEconomyController = createDayEconomyController({
  state,
  addMessage,
  roundEnergyValue,
  formatEnergyValue,
  calculateNetWorth,
  countReadyToHarvestTiles,
  isShopItemUnlocked
});

function consumeEnergy(amount, reason) {
  return dayEconomyController.consumeEnergy(amount, reason);
}

const gameplayRuntimeController = createGameplayRuntimeController({
  state,
  buyItemAction,
  purchaseFixedPriceItemAction,
  purchaseDecorationAction,
  sellItemAction,
  purchaseCosmeticAction,
  selectCosmeticAction,
  applyThemeAction: applyThemeDom,
  mineGridTileAction,
  waterGridTileAction,
  purchaseAndPlaceSelectedAction,
  harvestPlantAction,
  produceForLevelAction,
  addResourceToInventoryAction,
  generateNewsEventsAction,
  generateNewsEventsForState,
  defaultNewsEvents: DEFAULT_DATA.newsEvents,
  isShopItemUnlocked,
  addMessage,
  getFreePurchaseCount,
  consumeFreePurchases,
  registerDayAction,
  updateNetWorth,
  evaluateGoals,
  saveState,
  renderAll,
  pulseHud,
  getHudCenters,
  spawnFloatingText,
  registerSaleEvent,
  registerItemSalePressure,
  consumeEnergy,
  farmSecondaryId: FARM_SECONDARY_ID,
  getActiveFarmMiningEnergyCost,
  getPlantGrowthState,
  getXpToNextLevel, awardPlayerXp,
  xpRewards: XP_REWARDS,
  getTileCenter,
  getGridActionFxTargets: getGridActionFxTargetsDom,
  spawnBurst,
  spawnRing,
  triggerFxClass,
  showXpGainFeedback,
  selectedShopItemIdGetter: () => selectedShopItemId,
  selectedGridCellIndexGetter: () => selectedGridCellIndex,
  selectedGridCellIndexSetter: (index) => {
    selectedGridCellIndex = index;
  },
  getGridRarity,
  assignGridRarity,
  getRarityMultiplier,
  getActiveFarmSellMultiplier,
  spawnCoinTravel,
  spawnCoinsForSaleValue,
  playSellItemsToButton,
  guidedFlags: GUIDED_FLAGS,
  getBulkSelectedGridInsightData,
  sellBulkSelectedGridItems,
  getSelectedGridItemInsightData,
  showDaySummaryModal: sessionRuntimeController.showDaySummaryModal,
  clearGridSelection,
  setMessageJustEmitted: messagesController.setMessageJustEmitted,
  saveToStorage
});

// ----------- Game Logic Functions (Placeholders) -----------

/**
 * Buy a quantity of an item from the shop. Deducts cash, reduces shop
 * quantity, adds to inventory and updates averages. This function
 * should enforce rules such as available stock and sufficient cash.
 * The Python implementation keeps track of average
 * purchase cost per item; you can extend the inventory entries with
 * that metadata.
 *
 * @param {number} itemId The ID of the item to buy
 * @param {number} quantity The number of units to buy
 */
function buyItem(itemId, quantity) {
  gameplayRuntimeController.buyItem(itemId, quantity);
}

function buyFixedPriceItem(itemId) {
  gameplayRuntimeController.buyFixedPriceItem(itemId);
}

function sellItem(itemId, quantity) {
  gameplayRuntimeController.sellItem(itemId, quantity);
}

function countReadyToHarvestTiles() {
  return countReadyToHarvestTilesAction(state, getPlantGrowthState);
}

function getCurrentDaySnapshot() {
  return dayEconomyController.getCurrentDaySnapshot();
}

function emitEconomyAlert(priceMoves) {
  dayEconomyController.emitEconomyAlert(priceMoves);
}

function registerDayAction() {
  dayEconomyController.registerDayAction();
  messageRuntimeController.notePlayerActivity();
}

function clampMarketBias(value, min, max) {
  return dayEconomyController.clampMarketBias(value, min, max);
}

const dayMarketRuntimeController = createDayMarketRuntimeController({
  state,
  trackActionDuration,
  nextDayAction,
  getHeldQuantityForItemState,
  getMarketPressureRecordState,
  getMarketDirectionalBiasState,
  registerItemSalePressureState,
  updateMarketPressureForNextDayState,
  getDailyRollItemWeightState,
  getFatigueFromEnergyState,
  generateDailyMarketRollState,
  applyDailyMarketRollToShopState,
  getDailyRollSummaryTextState,
  getBestRollOpportunityTextState,
  clampMarketBias,
  isShopItemUnlocked,
  getHarvestImagePath,
  defaultNewsEvents: DEFAULT_DATA.newsEvents,
  ensureShopEntryMarketFields,
  isShopEntryPriceRecoveryActive,
  updateNetWorth,
  playDayTransition,
  syncGuidedUnlocks,
  getCurrentDaySnapshot,
  formatEnergyValue,
  addMessage,
  showDailyMarketRollModal: (...args) => {
    if (!gardenUi.active()) return sessionRuntimeController.showDailyMarketRollModal(...args);
    gardenUi.marketRoll(args[0],notifyDailyRollClosed);
  },
  ensurePlayerProgressState,
  resetLowEnergyNoticeDay: dayEconomyController.resetLowEnergyNoticeDay,
  applyShopEntryPriceRecoveryStep,
  upsertCurrentMarketHistorySnapshot: () => upsertCurrentMarketHistorySnapshotAction(state, isShopItemUnlocked),
  getShopEntryAveragePrice,
  startShopEntryPriceRecovery,
  priceCrashThresholdPercent: PRICE_CRASH_THRESHOLD_PERCENT,
  priceRecoveryDays: PRICE_RECOVERY_DAYS,
  emitEconomyAlert,
  generateDailyTip: () => dayEconomyController.generateDailyTip(),
  evaluateGoals,
  saveState,
  renderAll,
  getTileCenter,
  getGridActionFxTargets: getGridActionFxTargetsDom,
  spawnBurst,
  spawnRing,
  triggerFxClass,
  showDaySummaryModal: sessionRuntimeController.showDaySummaryModal,
  holdingLotThreshold: HOLDING_LOT_THRESHOLD,
  holdBiasQtyRange: HOLD_BIAS_QTY_RANGE,
  holdBiasStreakDays: HOLD_BIAS_STREAK_DAYS,
  sellShockQtyRange: SELL_SHOCK_QTY_RANGE,
  getUnlockedRollItems: () => dayEconomyController.getUnlockedRollItems()
});

function getHeldQuantityForItem(itemId) {
  return dayMarketRuntimeController.getHeldQuantityForItem(itemId);
}

function getMarketPressureRecord(itemId) {
  return dayMarketRuntimeController.getMarketPressureRecord(itemId);
}

function getMarketDirectionalBias(itemId) {
  return dayMarketRuntimeController.getMarketDirectionalBias(itemId);
}

function registerItemSalePressure(itemId, quantity) {
  dayMarketRuntimeController.registerItemSalePressure(itemId, quantity);
}

function updateMarketPressureForNextDay() {
  dayMarketRuntimeController.updateMarketPressureForNextDay();
}

function getDailyRollItemWeight(itemId) {
  return dayMarketRuntimeController.getDailyRollItemWeight(itemId);
}

function getUnlockedRollItems() {
  return dayMarketRuntimeController.getUnlockedRollItems();
}

function getFatigueFromEnergy() {
  return dayMarketRuntimeController.getFatigueFromEnergy();
}

function generateDailyMarketRoll(impactMultiplier = 1, impactPercent = null) {
  return dayMarketRuntimeController.generateDailyMarketRoll(impactMultiplier, impactPercent);
}

function applyDailyMarketRollToShop(rollResult) {
  dayMarketRuntimeController.applyDailyMarketRollToShop(rollResult);
}

function getDailyRollSummaryText(rollResult, fatiguePercent = 0) {
  return dayMarketRuntimeController.getDailyRollSummaryText(rollResult, fatiguePercent);
}

function getBestRollOpportunityText(rollResult) {
  return dayMarketRuntimeController.getBestRollOpportunityText(rollResult);
}

function canRest() {
  return Date.now() >= (state.runtimeFlags?.chapterInputCooldownUntil || 0)
    && !document.querySelector('.is-open [role="dialog"]') && !getIsSellBatchInFlight();
}

function nextDay() {
  if (!canRest()) return;
  cookingController.cancel();
  messageRuntimeController.notePlayerActivity();
  dayMarketRuntimeController.nextDay();
}

/**
 * Purchase a cosmetic item (theme or screensaver). Deducts cash and
 * unlocks the item. If the item is a theme and purchased, it could
 * immediately apply the theme; otherwise call selectCosmetic.
 *
 * @param {string} itemId The identifier of the cosmetic item
 */
function purchaseCosmetic(itemId) {
  gameplayRuntimeController.purchaseCosmetic(itemId);
}

function purchaseDecoration(decorationId) {
  gameplayRuntimeController.purchaseDecoration(decorationId);
}

/**
 * Select a cosmetic item as active (theme or screensaver). Updates
 * player settings and applies the theme to the page by switching
 * styles. Only unlocked items can be selected.
 *
 * @param {string} itemId The identifier of the cosmetic item
 */
function selectCosmetic(itemId) {
  gameplayRuntimeController.selectCosmetic(itemId);
}

/**
 * Apply a theme by adjusting CSS variables or classes. 98.css does
 * not support dynamic theming out of the box, so this function can
 * override colours using inline styles or custom classes. A simple
 * implementation toggles the body class based on the selected theme.
 *
 * @param {string} themeId The identifier of the selected theme
 */
function applyTheme(themeId) {
  gameplayRuntimeController.applyTheme(themeId);
}

/**
 * Compute the cost to unlock the next grid slot. The price doubles with each
 * slot purchased: the first costs $10, the next $20, then $40 and so on. The
 * cost is calculated based on the number of slots already unlocked.
 *
 * @returns {number} The cost in dollars to purchase one additional slot
 */
function getGridUnlockCost() {
  return getGridUnlockCostAction(state);
}

/**
 * Attempt to purchase a grid slot at the specified index. If the slot is
 * already purchased or the player lacks funds, no action is taken. On
 * success, deducts cash, marks the slot as unlocked and persists state.
 *
 * @param {number} index The zero‑based index of the grid cell to purchase
 */
function purchaseGridSlot(index) {
  purchaseGridSlotAction({
    state,
    index,
    getGridUnlockCost,
    consumeEnergy,
    registerDayAction,
    evaluateGoals,
    saveState,
    addMessage,
    renderAll
  });
}

function mineGridTile(index) { 
  return gameplayRuntimeController.mineGridTile(index); 
} 

function waterGridTile(index) {
  const wasWatered = state.gridWateredDay?.[index] === state.player.day;
  const result = gameplayRuntimeController.waterGridTile(index);
  if (!wasWatered && state.gridWateredDay?.[index] === state.player.day) farmSound.play('water');
  return result;
} 

/**
 * Place an inventory item onto an unlocked grid slot. The item must exist
 * in the player's inventory (stock on hand). Upon placement, one unit
 * is removed from inventory and stored in the grid cell.
 *
 * @param {number} itemId The ID of the item to place
 * @param {number} cellIndex The grid slot index to place the item into
 */
function placeItemOnGrid(itemId, cellIndex) {
  placeItemOnGridAction({
    state,
    itemId,
    cellIndex,
    consumeEnergy,
    registerDayAction,
    awardPlayerXp,
    xpRewards: XP_REWARDS,
    saveState,
    addMessage,
    renderAll,
    getTileCenter,
    getGridActionFxTargets: getGridActionFxTargetsDom,
    spawnBurst,
    triggerFxClass,
    showXpGainFeedback
  });
} 

/**
 * Remove an item from a grid slot back into the player's inventory.
 *
 * @param {number} cellIndex The index of the grid cell to remove the item from
 */
function removeItemFromGrid(cellIndex) {
  removeItemFromGridAction({
    state,
    cellIndex,
    getSelectedGridCellIndex: () => selectedGridCellIndex,
    setSelectedGridCellIndex: (index) => {
      selectedGridCellIndex = index;
    },
    saveState,
    addMessage,
    renderAll
  });
}

// Track the currently selected shop item for farm placement.
let selectedShopItemId = null;
let selectionPulseId = null;
let selectedGridCellIndex = null;
const selectedGridCellIndices = new Set();
const chapterCommit = createChapterCommit({ state, storage: localStorage, saveState,
  rebind: farmId => applyFarmStateToActiveGrid(farmId) });
function chapterFeedback(text, speaker = 'player', emotion = 'neutral') {
  chapterUi.note(text);
  addMessage({ id: 'chapter.feedback', vars: { text }, meta: { speaker, emotion, replaceKey: 'chapter-feedback' } });
}
const cookingController = createCookingController({ state, getCellSnapshot: getGridCellSellSnapshot,
  commit: chapterCommit, registerDayAction, awardCookingXp: amount => awardPlayerXp(amount),
  onFeedback: text => chapterFeedback(text),
  onCooked: ({ recipe, index, quote }) => {
    selectedGridCellIndices.clear(); selectedGridCellIndex = index;
    chapterUi.note(`${recipe.name} ready · value $${quote.saleValue.toFixed(2)}.`);
    renderAll();
    profileChatController.reactCooking();
    showProfileMessageBubble(`${recipe.name} ready!`);
    const tile = document.querySelector(`#grid [data-index="${index}"]`);
    if (tile) tile.classList.add('cooking-reveal');
    const center = getTileCenter(index);
    if (center) { spawnRing({ x: center.x, y: center.y, color: '#ffd477' }); showXpGainFeedback(2, center); }
  }
});
const chapterUi = createCookingChapterUi({ state, cooking: cookingController, commit: chapterCommit,
  getCellSnapshot: getGridCellSellSnapshot, getGrowth: getPlantGrowthState,
  getSelection: () => selectedGridCellIndices.size ? [...selectedGridCellIndices].sort((a,b) => a-b) : selectedGridCellIndex === null ? [] : [selectedGridCellIndex],
  clearSelection: () => { selectedGridCellIndices.clear(); selectedGridCellIndex = null; },
  renderAll, feedback: chapterFeedback, isGoalsUnlocked: isGoalsTabUnlocked, showGoals: () => showTab('goals'),
  refreshPortrait: () => setChatProfile('player', 'neutral') });
document.querySelector('#game-options > summary')?.addEventListener('click', () => renderGoals());
document.getElementById('options-cosmetics')?.addEventListener('click', () => {
  uiRuntimeController.setCurrentMarketTableView('cosmetics');
  document.getElementById('game-options').open = false;
  showTab('market');
});
document.addEventListener('keydown', event => {
  if (gardenUi.active()) return;
  if (event.target.closest('input, textarea, select, button, a, summary, [contenteditable="true"]')) return;
  if (event.key === 'Escape' && state.activeTool === 'pot') { cookingController.cancel(); chapterUi.note('Combination cleared. No ingredients spent.'); renderAll(); }
  if (event.key.toLowerCase() === 'v' && state.unlockedTools.pot && !document.querySelector('.is-open [role="dialog"]')) { event.preventDefault(); setActiveTool('pot'); }
});

const farmPointerRuntimeController = createFarmPointerRuntimeController(buildFarmPointerRuntimeDeps({
  state,
  trackActionDuration,
  isDailyRollOpen: sessionRuntimeController.isDailyRollOpen,
  isGoalCelebrationOpen: sessionRuntimeController.isGoalCelebrationOpen,
  isDaySummaryOpen: isDaySummaryOpenDom,
  getElementFromPoint: getElementFromPointDom,
  getGridIndexFromPointerEventAction,
  applyGridActionForIndexAction,
  stopFarmPointerInteractionAction,
  getGridCellSellSnapshotAction,
  addGridCellToBulkSelectionAction,
  clearBulkGridSelectionAction,
  getBulkSelectedGridInsightDataAction,
  installFarmPointerHandlersAction,
  selectGridCellAction,
  clearGridSelectionAction,
  selectShopItemAction,
  clearShopSelectionAction,
  TOOL_PICKAXE,
  TOOL_WATERING,
  TOOL_GLOVE,
  getSelectedShopItemId: () => selectedShopItemId,
  setSelectedShopItemId: (itemId) => {
    selectedShopItemId = itemId;
  },
  getSelectedGridCellIndex: () => selectedGridCellIndex,
  setSelectedGridCellIndex: (index) => {
    selectedGridCellIndex = index;
  },
  getSelectionPulseId: () => selectionPulseId,
  setSelectionPulseId: (itemId) => {
    selectionPulseId = itemId;
  },
  selectedGridCellIndices,
  mineGridTile,
  waterGridTile,
  purchaseAndPlaceSelected,
  addMessage,
  setChatProfile,
  getPlantGrowthState,
  getGridRarity,
  getRarityMultiplier,
  getActiveFarmSellMultiplier,
  renderMarket,
  renderHUD,
  updateCursorForTool,
  isShopItemUnlocked,
  setActiveTool,
  getFreePurchaseCount,
  GUIDED_FLAGS,
  saveState,
  playGridItemMoveFx,
  cookIngredient: index => {
    if (state.items.find(item => item.id === state.gridItems[index])?.type === 'dish') {
      selectedGridCellIndices.clear(); selectedGridCellIndex = index;
      renderMarket(); return true;
    }
    const result = cookingController.tap(index);
    if (result.ok && !result.complete) { chapterUi.note(''); selectedGridCellIndices.clear(); selectedGridCellIndex = null; }
    if (!result.complete) renderMarket();
    return result.ok;
  }
}));

function applyGridActionForIndex(index, options = {}) {
  return farmPointerRuntimeController.applyGridActionForIndex(index, options);
}

function stopFarmPointerInteraction() {
  farmPointerRuntimeController.stopFarmPointerInteraction();
}

function getGridCellSellSnapshot(cellIndex) {
  return farmPointerRuntimeController.getGridCellSellSnapshot(cellIndex);
}

function addGridCellToBulkSelection(cellIndex) {
  return farmPointerRuntimeController.addGridCellToBulkSelection(cellIndex);
}

function clearBulkGridSelection(shouldRefresh = false) {
  farmPointerRuntimeController.clearBulkGridSelection(shouldRefresh);
}

function getBulkSelectedGridInsightData() {
  return farmPointerRuntimeController.getBulkSelectedGridInsightData();
}

function installFarmPointerHandlers() {
  farmPointerRuntimeController.installFarmPointerHandlers();
}

function selectGridCell(cellIndex) {
  farmPointerRuntimeController.selectGridCell(cellIndex);
}

function clearGridSelection(shouldRefresh = false) {
  farmPointerRuntimeController.clearGridSelection(shouldRefresh);
}

function selectShopItem(itemId) {
  farmPointerRuntimeController.selectShopItem(itemId);
}

function clearShopSelection() {
  farmPointerRuntimeController.clearShopSelection();
}

const farmUiRuntimeController = createFarmUiRuntimeController(buildFarmUiRuntimeDeps({
  state,
  updateFarmToggleButtonAction,
  setActiveFarmAction,
  handleFarmToggleButtonClickAction,
  updateToolButtonsAction,
  updateCursorForToolAction,
  setActiveToolAction,
  FARM_PRIMARY_ID,
  FARM_SECONDARY_ID,
  GRID_CELL_COUNT,
  FARM_TWO_BUTTON_REVEAL_TILES_LEFT,
  FARM_TWO_PURCHASE_COST,
  isFarmTwoPurchased,
  getUnlockedTileCountForFarm,
  isFarmOneFullyUnlocked,
  applyFarmStateToActiveGrid,
  setSelectedGridCellIndex: (index) => {
    selectedGridCellIndex = index;
  },
  getSelectedGridCellIndex: () => selectedGridCellIndex,
  selectedGridCellIndices,
  setSelectedShopItemId: (itemId) => {
    selectedShopItemId = itemId;
  },
  setSelectionPulseId: (itemId) => {
    selectionPulseId = itemId;
  },
  stopFarmPointerInteraction,
  saveState,
  renderAll,
  addMessage,
  normalizeFarmState,
  setActiveFarm: (farmId) => setActiveFarm(farmId),
  pulseHud,
  TOOL_GLOVE,
  TOOL_WATERING,
  TOOL_PICKAXE,
  isToolUnlocked,
  getToolDisplayName,
  updateFarmToggleButton: () => updateFarmToggleButton(),
  TOOL_LIST,
  updateToolButtons: () => updateToolButtons(),
  updateCursorForTool: () => updateCursorForTool(),
  saveToStorage,
  selectedShopItemId: () => selectedShopItemId,
  getCursorSeedVisualPath,
  getFarmToggleButton: getFarmToggleButtonDom,
  confirmDialog: confirmDialogDom,
  getDesktopShortcutsEnabled: getDesktopShortcutsEnabledDom,
  setDesktopShortcutsClass: setDesktopShortcutsClassDom,
  getToolButtons: getToolButtonsDom,
  getRestButton: getRestButtonDom,
  createToolKeyLabelElement: createToolKeyLabelElementDom,
  setBodyCursor: setBodyCursorDom,
  renderMarket: () => renderMarket(),
  isReduceMotion: () => fxController.isReduceMotion()
}));

function updateFarmToggleButton() {
  farmUiRuntimeController.updateFarmToggleButton();
}

function setActiveFarm(farmId) {
  return farmUiRuntimeController.setActiveFarm(farmId);
}

function handleFarmToggleButtonClick() {
  cookingController.cancel();
  farmUiRuntimeController.handleFarmToggleButtonClick();
}

function updateToolButtons() {
  farmUiRuntimeController.updateToolButtons();
}

function updateCursorForTool() {
  farmUiRuntimeController.updateCursorForTool();
}

function setActiveTool(tool) {
  cookingController.cancel();
  if (tool === 'pot') { selectedShopItemId = null; selectedGridCellIndex = null; selectedGridCellIndices.clear(); }
  farmUiRuntimeController.setActiveTool(tool);
  updateGridSize();
}

function notifyDailyRollClosed() {
  sessionRuntimeController.showNextGoalCelebration();
  sprinklerDawnFxPlaying = playQueuedSprinklerDawnFxAction({
    state,
    onSettled: () => {
      sprinklerDawnFxPlaying = false;
      cropReadyFx.schedule();
    },
    renderMarket,
    getTileCenter,
    getGridActionFxTargets: getGridActionFxTargetsDom,
    triggerFxClass,
    spawnBurst,
    spawnRing
  });
  if (!farmUiRuntimeController || typeof farmUiRuntimeController.refreshTimedGridPriceBadgeVisibilityForCurrentTool !== 'function') {
    return;
  }
  farmUiRuntimeController.refreshTimedGridPriceBadgeVisibilityForCurrentTool({ shouldRender: true });
}

function purchaseAndPlaceSelected(cellIndex) {
  const wasEmpty = !state.gridItems?.[cellIndex];
  gameplayRuntimeController.purchaseAndPlaceSelected(cellIndex);
  const item = state.items.find(it => it.id === state.gridItems?.[cellIndex]);
  if (wasEmpty && item?.type === 'produce') farmSound.play('plant');
}

async function harvestPlant(cellIndex, sellButtonElement = null) {
  const itemsSoldBefore = state.totalItemsSold;
  await gameplayRuntimeController.harvestPlant(cellIndex, sellButtonElement);
  if (state.totalItemsSold > itemsSoldBefore) farmSound.play('sale');
}

/**
 * Produce items for an extractor of a given level. Returns an array
 * of objects { itemId, quantity }. The selection rules follow:
 *
 *  - Level 1: produce 1 random level‑1 item
 *  - Level 2: produce either 1–5 level‑1 items or 1 level‑2 item
 *  - Level 3: produce 10–25 level‑1 items or 1–5 level‑2 items or 1 level‑3 item
 *  - Level 4: produce 50–125 level‑1 items or 10–25 level‑2 items or 1–5 level‑3 items or 1 level‑4 item
 *  - Level 5: produce 500–625 level‑1 items or 50–125 level‑2 items or 10–25 level‑3 items or 1–5 level‑4 items or 1 level‑5 item
 *
 * Selection is random among the available options. Within each option, a
 * random item of the appropriate level is selected from the items list.
 * If no items exist for a level, that option is skipped. Returns an empty
 * array if no valid options are found.
 *
 * @param {number} level The level of the extractor producing resources
 * @returns {Array<{itemId:number, quantity:number}>} List of produced items and quantities
 */
function produceForLevel(level) {
  return gameplayRuntimeController.produceForLevel(level);
}

/**
 * Add produced resources to the player's inventory, respecting storage
 * capacity. If not all produced items fit, only the portion that fits
 * is added and a message is shown to inform the player.
 *
 * @param {number} itemId The ID of the item to add
 * @param {number} quantity The amount of the item produced
 */
function addResourceToInventory(itemId, quantity) {
  gameplayRuntimeController.addResourceToInventory(itemId, quantity);
}

/**
 * Generate weekly news events from template data in DEFAULT_DATA.newsEvents.
 * Up to three templates are sampled, each assigned to a random unlocked item,
 * and persisted in state.newsEvents/state.newsHistory with a daysLeft counter.
 */
function generateNewsEvents() {
  gameplayRuntimeController.generateNewsEvents();
}// ----------- Event Handlers -----------

/**
 * Initialise event listeners for tab buttons, store sub‑tabs and the
 * reset button. This runs once after the DOM is ready.
 */
function attachEventHandlers() {
  attachCoreEventHandlers({
    showTab,
    buildFeedbackString: sessionRuntimeController.buildFeedbackString,
    copyFeedbackText: sessionRuntimeController.copyFeedbackText,
    setFeedbackModalOpen: sessionRuntimeController.setFeedbackModalOpen,
    continueGoalCelebration: sessionRuntimeController.continueGoalCelebration,
    continueDailyRollModal: sessionRuntimeController.continueDailyRollModal,
    continueDaySummaryModal: sessionRuntimeController.continueDaySummaryModal,
    resetGame,
    nextDay,
    clearShopSelection,
    triggerFxClass,
    setActiveTool,
    handleFarmToggleButtonClick,
    installFarmPointerHandlers,
    getSelectedGridCellIndex: () => selectedGridCellIndex,
    getSelectedGridCellIndices: () => selectedGridCellIndices,
    state,
    clearGridSelection,
    setMessageJustEmitted: messagesController.setMessageJustEmitted,
    toggleLicenseAndCreator,
    isDailyRollOpen: sessionRuntimeController.isDailyRollOpen,
    canContinueDailyRoll: sessionRuntimeController.canContinueDailyRoll,
    requestDailyRollSkip: sessionRuntimeController.requestDailyRollSkip,
    isGoalCelebrationOpen: sessionRuntimeController.isGoalCelebrationOpen,
    TOOL_GLOVE,
    TOOL_PICKAXE,
    TOOL_WATERING
  });
}

// ----------- Startup -----------

/**
 * Main entry point. Called when the DOM is fully loaded. Loads state,
 * attaches event handlers, selects the default tab and renders the UI.
 */
const personalDesktop = createPersonalDesktop({ state, saveState, isShopItemUnlocked, onLayoutChange: updateGridSize });
const tradingNotebook = createTradingNotebookUI({ state, host: document.getElementById('notebook-host'), saveState,
  getCellInsight: index => getSelectedGridItemInsightDataAction({ state, selectedGridCellIndex: index,
    getPlantGrowthState, getGridRarity, getRarityMultiplier, getActiveFarmSellMultiplier })
});

const gardenController = createGardenController({
  state, consumeEnergy, getGrowth: getPlantGrowthState, snapshot: getGridCellSellSnapshot,
  awardPlayerXp, getXpToNextLevel,
  isUnlocked: isShopItemUnlocked, freeSeeds: getFreePurchaseCount,
  commit: chapterCommit, saveState, registerDayAction, evaluateGoals, updateNetWorth, nextDay, canRest,
  water: index => gameplayRuntimeController.waterGridTile(index, true),
  soundWater: () => farmSound.play('water'),
  onExhausted: () => gardenUi.render(),
  plant(id, index) {
    // Reuse the paid placement path without leaving a seed on the full-farm cursor.
    const previous = selectedShopItemId;
    selectedShopItemId = id;
    try { gameplayRuntimeController.purchaseAndPlaceSelected(index, true); }
    finally { selectedShopItemId = previous; }
  }
});
const gardenUi = createGardenUi({
  state, controller: gardenController, formatEnergyValue, restartGarden, playTimes, saveState,
  slotCost: getGridUnlockCost, buyPlot: purchaseGridSlot, sell: harvestPlant, refresh: renderAll, setActiveFarm,
  pop: triggerFxClass, sound: farmSound, reduced: () => fxController.isReduceMotion()
});

async function main() {
  try {
    await startFarm(isFreshStorage(loadFromStorage));
  } catch (error) {
    document.getElementById('garden-failure').hidden = false;
    throw error;
  }
}

async function startFarm(fresh) {
  await runAppBootstrap({
    loadJSONData,
    initialiseState,
    evaluateGoals,
    syncGuidedUnlocks,
    attachEventHandlers,
    startPlaytimeTracking: sessionRuntimeController.startPlaytimeTracking,
    initialiseMessageUI,
    markMarketUnlocksSeen,
    updateToolButtons,
    refreshTimedGridPriceBadgeVisibilityForCurrentTool: () => {
      if (farmUiRuntimeController && typeof farmUiRuntimeController.refreshTimedGridPriceBadgeVisibilityForCurrentTool === 'function') {
        farmUiRuntimeController.refreshTimedGridPriceBadgeVisibilityForCurrentTool({ shouldRender: false });
      }
    },
    updateCursorForTool,
    installSidePanelScrollHandlers,
    state,
    addMessage,
    saveState,
    showTab,
    renderHUD,
    applyTheme,
    updateGridSize,
    getInitialMainTab: () => {
      const isNarrowViewport = window.matchMedia('(max-width: 900px)').matches;
      const isTouchViewport = window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(hover: none)').matches;
      const isLandscapeViewport = window.innerWidth > window.innerHeight;
      if (!isLandscapeViewport && (isNarrowViewport || (isTouchViewport && window.matchMedia('(max-width: 1100px)').matches))) {
        return 'farm';
      }
      return 'market';
    },
    onViewportChange: () => {
      updateMainViewVisibility();
      updateMainTabButtons();
      renderSelectedItemInsight();
    },
    setReduceMotion,
    initFxLayer
  });
  personalDesktop.install();
  personalDesktop.render();
  updateWallet(state.player,playTimes().run);
  gardenUi.install(fresh);
  updateGridSize();
  messageRuntimeController.start();
  const markActivity = () => {
    messageRuntimeController.notePlayerActivity();
  };
  document.addEventListener('pointerdown', markActivity);
  document.addEventListener('keydown', markActivity);
}

// Run main once DOM is ready. If the async function rejects, log the error.
document.addEventListener('DOMContentLoaded', () => {
  main().catch(err => console.error(err));
});















