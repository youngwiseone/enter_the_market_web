import assert from 'node:assert/strict';
import { buildTradingNotebook, getNotebookReservations, setNotebookPin } from '../../state/trading_notebook.js';
import { getDishSaleQuote } from '../../sim/dish_quote.js';

const state = { player: { day: 10, cookingChapter: { knownRecipes: [101], active: {
  title: 'Soup for Bea', deadlineDay: 12, requirements: [{ itemId: 101, quantity: 3 }], delivered: { 101: 1 }
} } }, items: [{ id: 4, name: 'Carrot', type: 'produce' }, { id: 5, name: 'Potato', type: 'produce' },
  { id: 101, name: 'Garden Soup', type: 'dish' }, { id: 99, name: 'Hidden crop', type: 'produce' }],
  unlockedShopItems: { 4: true, 5: true }, shop: [{ itemId: 4, price: 7 }], activeFarmId: 2,
  gridItems: [4, 101, 5], gridPurchasePrice: [2, null, 1], marketHistory: Array.from({ length: 10 }, (_, index) => ({ day: index + 1, prices: { 4: index + 1 } })) };
const original = JSON.stringify(state);
const meal = getDishSaleQuote({ dish: { saleValue: 17, cost: 4, seedCost: 3, treatmentCost: 1, historicalCostUnknown: true } });
const insight = index => index === 0 ? { canSell: true, isProduce: true, itemName: 'Carrot',
  quote: { saleValue: 7, cost: 2, seedCost: 2, treatmentCost: 0, profit: 5, historicalCostUnknown: false } }
  : index === 1 ? { canSell: true, isDish: true, itemName: 'Garden Soup', quote: meal }
    : { canSell: false, isProduce: true };
let model = buildTradingNotebook(state, insight);
assert.equal(JSON.stringify(state), original, 'Rendering must never normalize/mutate game state');
assert.equal(model.total.saleValue, 24, 'Meal quote remains frozen, without another farm or rarity multiplier');
assert.equal(model.total.profit, 18);
assert.equal(model.total.unknownCount, 1);
assert.equal(model.total.count, 2, 'Growing crops are not sale-ready');
state.gridPurchasePrice[0] = null;
assert.equal(buildTradingNotebook(state, insight).total.unknownCount, 2, 'Legacy missing seed costs are not silently assumed free');
state.gridPurchasePrice[0] = 2;
assert.equal(model.crops[0].recent.length, 7);
assert.equal(model.crops[0].recent[0].day, 4);
assert.equal(model.choices.some(choice => choice.itemId === 99), false, 'Undiscovered crops stay hidden');
assert.deepEqual(model.reservations.map(row => [row.itemId, row.quantity]), [[101, 2], [4, 2], [5, 2]]);
assert.equal(setNotebookPin(state, 'recipe:soup'), 'recipe:soup');
model = buildTradingNotebook(JSON.parse(JSON.stringify(state)), insight);
assert.equal(model.pinned.label, 'Garden Soup', 'Pin survives ordinary player serialization');
assert.deepEqual(model.recipeIngredients.map(row => row.ready), [1, 0]);
assert.equal(setNotebookPin(state, 'crop:99'), null);
state.player.day = 13;
assert.deepEqual(getNotebookReservations(state), [], 'Expired requests do not reserve produce');
state.player.day = 10;
state.player.cookingChapter.active = { deadlineDay: 12, requirements: [{ itemId: 4, quantity: 3, commonOnly: true }], delivered: { 4: 2 } };
assert.deepEqual(getNotebookReservations(state).map(row => [row.quantity, row.commonOnly]), [[1, true]]);
console.log('Trading notebook checks passed');
