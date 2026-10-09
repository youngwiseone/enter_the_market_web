import assert from 'node:assert/strict';
import { getFarmSceneryPhase, getFarmMilestones } from '../../ui/farm_scenery_state.js';
const state = (energy, spent = 10 - energy) => ({ player: { energy, energyMax: 10 }, dayEnergySpent: spent });
for (const [energy, expected] of [[10, 'morning'], [8, 'morning'], [7.5, 'midday'], [5, 'afternoon'], [2.5, 'evening'], [0.01, 'evening'], [0, 'night']]) {
  assert.equal(getFarmSceneryPhase(state(energy)), expected);
}
assert.equal(getFarmSceneryPhase(state(10, 8)), 'evening', 'energy refill retains work spent');
assert.equal(getFarmSceneryPhase(state(10, 0)), 'morning', 'rest resets the visual day');
assert.equal(getFarmSceneryPhase({ player: { energy: 5, energyMax: 10 } }), 'afternoon', 'legacy save fallback');
assert.equal(getFarmSceneryPhase(state(-3)), 'night');
assert.equal(getFarmMilestones({}).tier, 'opening');
assert.equal(getFarmMilestones({ totalItemsSold: 25 }).tier, 'established');
assert.equal(getFarmMilestones({ totalItemsSold: 100 }).tier, 'market');
assert.equal(getFarmMilestones({ goalsClaimed: { 'cash-1000000-boost': true } }).tier, 'market', 'legacy claimed cash milestone earns the stall');
const completed = { activeFarmId: 2, player: { cookingChapter: { stage: 3, keepsakes: ['bea-flowers', 'rowan-mailbox'] } } };
assert.deepEqual(getFarmMilestones(completed), { tier: 'opening', farm: 2, restaurant: true, flowers: true, mailbox: true });
const before = JSON.stringify(completed);
getFarmMilestones(completed);
assert.equal(JSON.stringify(completed), before, 'scenery derivation never mutates saves');
console.log('Farm scenery checks passed: five phases, exhaustion, rest, refills and legacy fallback.');
