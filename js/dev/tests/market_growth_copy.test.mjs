import assert from "node:assert/strict";
import {getSelectedShopItemInsightDataAction as get} from "../../ui/market_insight_data.js";
function insight(openingTrade, id = 4) {
  return get({
    state: {
      player: { day: 1, openingTrade },
      items: [{ id, name: 'Crop', type: 'produce', growDays: 6, price: 1 }],
      shop: [{ itemId: id, price: 1, daysCount: 1, priceSum: 1 }]
    },
    selectedShopItemId: id,
    getFreePurchaseCount: () => 0,
    rarityMultipliers: {}
  });
}
for (const [opening, id, expected] of [
  [{ carrotAvailable: true }, 4, ['First carrot', 2, true]],
  [{ carrotAvailable: false }, 4, ['Next carrot', 6, true]],
  [{ completed: true }, 4, ['Growth', 6, false]],
  [undefined, 4, ['Growth', 6, false]],
  [{ carrotAvailable: true }, 5, ['Growth', 6, false]]
]) {
  const state = insight(opening, id);
  assert.deepEqual([state.growthLabel, state.growthDays, state.openingCarrot], expected);
}
