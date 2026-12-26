import assert from 'node:assert/strict';
import { applyGridActionForIndexAction } from '../../controllers/grid_interaction_controller.js';

function act({ grown = true, mode = 'tap', introductory = true, completed = false } = {}) {
  const calls = [];
  const state = {
    activeTool: 'watering',
    player: { openingTrade: { completed } },
    gridUnlocked: [true],
    gridItems: [4],
    gridPlacedMeta: [introductory ? { introductoryGrowDays: 2 } : null],
    items: [{ id: 4, type: 'produce' }]
  };
  assert.equal(applyGridActionForIndexAction({
    state, index: 0, mode, TOOL_WATERING: 'watering', TOOL_PICKAXE: 'pickaxe',
    isFarmActionBlocked: () => false,
    waterGridTile: i => calls.push(['water', i]),
    selectGridCell: i => calls.push(['inspect', i]),
    getPlantGrowthState: () => ({ isGrown: grown })
  }), true);
  assert.equal(state.activeTool, 'watering');
  return calls;
}

assert.deepEqual(act(), [['inspect', 0]]);
assert.deepEqual(act({ grown: false }), [['water', 0]]);
assert.deepEqual(act({ mode: 'drag' }), [['water', 0]]);
assert.deepEqual(act({ introductory: false }), [['water', 0]]);
assert.deepEqual(act({ completed: true }), [['water', 0]]);
