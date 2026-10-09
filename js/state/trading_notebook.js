import { RECIPES } from '../content/cooking_chapter.js';
import { normalizeMarketHistoryState } from './market_history_state.js';

// Player-owned preferences travel with ordinary saves and reset with the player.
export function setNotebookPin(state, pin) {
  const options = getNotebookChoices(state);
  const safe = options.some(option => option.value === pin) ? pin : null;
  state.player ||= {};
  state.player.tradingNotebook = { pinned: safe };
  return safe;
}

export function getNotebookChoices(state) {
  const crops = (state.items || []).filter(item => item.type === 'produce' &&
    (state.unlockedShopItems?.[item.id] || Number(state.goalStats?.itemsHarvested?.[item.id]) > 0));
  const known = state.player?.cookingChapter?.knownRecipes || [];
  return [...crops.map(item => ({ value: `crop:${item.id}`, label: item.name, itemId: item.id })),
    ...RECIPES.filter(recipe => known.includes(recipe.dishId)).map(recipe => ({ value: `recipe:${recipe.id}`, label: recipe.name, itemId: recipe.dishId }))];
}

// A meal request reserves its remaining ingredients as well as finished meals.
// These counts are advice only; they never lock tiles or alter sale behaviour.
export function getNotebookReservations(state) {
  const request = state.player?.cookingChapter?.active;
  if (!request || Number(state.player?.day) > Number(request.deadlineDay ?? request.deadline)) return [];
  const byId = new Map();
  const add = (id, count, commonOnly = false, ingredient = false) => {
    const row = byId.get(id) || { itemId: id, quantity: 0, commonOnly: false, ingredient: false };
    row.quantity += count;
    row.commonOnly ||= commonOnly;
    row.ingredient ||= ingredient;
    byId.set(id, row);
  };
  for (const requirement of request.requirements || []) {
    const remaining = Math.max(0, Number(requirement.quantity) - Number(request.delivered?.[requirement.itemId] || 0));
    if (!remaining) continue;
    add(requirement.itemId, remaining, !!requirement.commonOnly);
    const recipe = RECIPES.find(recipe => recipe.dishId === requirement.itemId);
    recipe?.ingredients.forEach(id => add(id, remaining, false, true));
  }
  return [...byId.values()].map(row => ({ ...row, name: state.items?.find(item => item.id === row.itemId)?.name || `Item ${row.itemId}` }));
}

// Quote acquisition is injected so the notebook shares the live sale/insight path.
// It only sums sellable tiles in the current farm and never predicts future prices.
export function buildTradingNotebook(state, getCellInsight) {
  const choices = getNotebookChoices(state);
  const storedPin = state.player?.tradingNotebook?.pinned;
  const pinned = choices.find(choice => choice.value === storedPin) || null;
  const history = normalizeMarketHistoryState(state.marketHistory);
  const crops = choices.filter(choice => choice.value.startsWith('crop:')).map(choice => ({
    ...choice,
    currentPrice: state.shop?.find(entry => entry.itemId === choice.itemId)?.price ?? null,
    recent: history.filter(entry => Object.hasOwn(entry.prices, String(choice.itemId))).slice(-7)
      .map(entry => ({ day: entry.day, price: entry.prices[choice.itemId] }))
  }));
  const ready = [];
  (state.gridItems || []).forEach((id, index) => {
    if (!id) return;
    const insight = getCellInsight(index);
    if (!insight?.canSell || !(insight.isProduce || insight.isDish) || !insight.quote) return;
    const savedSeed = state.gridPurchasePrice?.[index];
    const seedCostMissing = insight.isProduce && (savedSeed == null || !Number.isFinite(Number(savedSeed)));
    ready.push({ itemId: id, name: insight.itemName, index, ...insight.quote,
      historicalCostUnknown: !!insight.quote.historicalCostUnknown || seedCostMissing });
  });
  const total = ready.reduce((sum, row) => ({ count: sum.count + 1,
    saleValue: sum.saleValue + row.saleValue, cost: sum.cost + row.cost,
    seedCost: sum.seedCost + row.seedCost, treatmentCost: sum.treatmentCost + row.treatmentCost,
    profit: sum.profit + row.profit, unknownCount: sum.unknownCount + Number(row.historicalCostUnknown) }),
  { count: 0, saleValue: 0, cost: 0, seedCost: 0, treatmentCost: 0, profit: 0, unknownCount: 0 });
  const pinnedRecipe = RECIPES.find(recipe => `recipe:${recipe.id}` === pinned?.value);
  const recipeIngredients = (pinnedRecipe?.ingredients || []).map(id => ({ itemId: id,
    name: state.items?.find(item => item.id === id)?.name || `Item ${id}`,
    ready: ready.filter(row => row.itemId === id).length }));
  return { choices, pinned, recipeIngredients, crops, ready, total, reservations: getNotebookReservations(state),
    request: state.player?.cookingChapter?.active, farmId: state.activeFarmId || 1 };
}
