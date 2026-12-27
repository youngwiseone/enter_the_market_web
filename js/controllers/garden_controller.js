import { clearConsumedCell } from './cooking_controller.js';
import { isPlantWateredForDay, withAppliedPlantFertiliserMeta, persistRetainedWaterProgress } from './fertiliser_controller.js?v=121';
import { isSaleCropPresent, withNewCropIdentity } from '../state/crop_identity.js';
import { gardenProgress, openPlots } from '../state/garden_bonus.js?v=121';
import { holdRisk, upgrade, seedPrice, cropLadder, tiers, mergeRates } from '../sim/garden_board.js?v=121';
import { getWateringCanTilesPerEnergy } from './watering_infrastructure.js?v=121';

import { skills, beside, lanternRate } from '../sim/garden_unlocks.js';
import { gardenRequest } from '../content/garden_story.js?v=130';

export function createGardenController(deps) {
  const { state, getGrowth, snapshot, isUnlocked, freeSeeds, commit, saveState } = deps;
  const busy = () => !!(state.runtimeFlags?.isSellBatchInFlight || state.runtimeFlags?.isRestInProgress || raid());
  function raid() {
    const target = state.player?.garden?.raid;
    return target && target.farmId===state.activeFarmId && target.day===state.player.day &&
      isSaleCropPresent(state,target) ? target : null;
  }
  const enabled = () => state.player?.garden?.enabled ?? !state.player?.desktopPreferences?.enabled;
  const garden = () => state.player.garden ??= {};
  const blocked = () => busy() || !enabled();
  function setEnabled(value) {
    if (busy()) return;
    garden().enabled = value;
    saveState();
  }
  function view() {
    const { player } = state;
    const g = player.garden || {};
    const ladder = cropLadder(state.items);
    const crops = ladder.filter(item=>isUnlocked(item.id));
    const seeds = crops.map(item=>({item,cost:freeSeeds(item.id) ? 0 : seedPrice(item)}));
    const level = player.playerLevel || 1;
    const next = ladder.find(item=>!isUnlocked(item.id));
    const xpGoal=deps.getXpToNextLevel(level);
    let xpLeft = -(player.playerXp || 0);
    // A legacy farm may already own one or more upcoming seeds.
    if (next) for(let l=level;l<=ladder.indexOf(next);l++) xpLeft+=deps.getXpToNextLevel(l);
    const plots = [];
    state.gridUnlocked.forEach((open, index) => {
      if (!open) return;
      const item = state.items.find(entry => entry.id === state.gridItems[index]);
      const growth = item?.type === 'produce' ? getGrowth(item, index) : null;
      const dry = growth && !growth.isGrown && !isPlantWateredForDay(state,index);
      const quote = growth?.isGrown || item?.type === 'dish' ? snapshot(index) : null;
      if (quote) quote.day = player.day;
      const meta = state.gridPlacedMeta[index];
      const holds = meta?.holds || 0;
      const canBoost = growth?.daysLeft > 1 && !meta?.introductoryGrowDays;
      const canFeed = g.food > 0 && canBoost;
      plots.push({ index, item, growth, dry, quote, holds, risk:0, canFeed, canBoost,
        light:lanternRate(player,index), gift:meta?.fromBea });
    });
    const order = gardenRequest(g,crops);
    const minimum=tiers.indexOf(order?.grade);
    const matches=plots.filter(p=>p.quote?.isProduce && p.item.id===order?.crop && tiers.indexOf(p.quote.rarity)>=minimum);
    for (const p of matches) {
      const rank=tiers.indexOf(p.quote.rarity);
      p.payout=Math.round(1000*order.price*mergeRates[rank]/mergeRates[minimum])/1000;
    }
    matches.sort((a,b)=>a.payout-b.payout);
    const growing = plots.filter(p => p.growth && !p.growth.isGrown);
    const capacity = state.unlockedTools?.watering ? Math.floor((player.energy+.0001)*getWateringCanTilesPerEnergy(state)) : 0;
    const waterCount = Math.min(capacity,growing.filter(p=>p.dry).length);
    const ripe = plots.filter(p=>p.quote?.isProduce);
    // All-wet beds can wait while the player plants, trades or merges.
    // Rest is an explicit way out of a full or rain-watered field.
    const needsRest = growing.length ? !waterCount : player.energy < 1 || ripe.length>0;
    // Only the oldest crop is threatened. One tap protects this entire day.
    const canMove=level>=skills.cart.level && g.cartDay!==player.day;
    const target = g.crowScaredDay===player.day || g.protectedThrough>=player.day ? null :
      ripe.reduce((oldest,p)=>p.holds > (oldest?.holds ?? 1) ? p : oldest,null);
    if (target) target.risk=holdRisk(target.holds);
    return { seeds, level, ladder, canMove, next, xpLeft, xpGoal, plots, growing, ripe, target, needsRest, waterCount, matches, order, garden:g, player, busy:busy() };
  }
  function plant(id, index, visiblePlots) {
    if (blocked()) return false;
    const seed = view().seeds.find(s => s.item.id === id);
    if (!seed || seed.cost > state.player.cash || state.player.energy < 1
      || !state.gridUnlocked[index] || state.gridItems[index]) return false;
    garden().enabled = true;
    deps.plant(id,index);
    if (state.gridItems[index] !== id) return false;
    return finishWork(visiblePlots);
  }
  function boost(index) {
    persistRetainedWaterProgress(state,index);
    state.gridPlacedMeta[index] = withAppliedPlantFertiliserMeta(state.gridPlacedMeta[index], 'speedGrow', 0);
  }
  function feed(index) {
    if (blocked() || !view().plots.find(p => p.index === index)?.canFeed) return false;
    commit(() => {
      boost(index);
      garden().food--;
      deps.registerDayAction();
    });
    return true;
  }
  // Every drag carries a crop identity. A move, sale or dawn invalidates the old quote.
  function valid(cell) {
    return cell?.isProduce && cell.day === state.player.day && cell.farmId === state.activeFarmId && isSaleCropPresent(state,cell)
      && snapshot(cell.cellIndex)?.sellNow === cell.sellNow;
  }
  function move(cell,to) {
    if (blocked() || !valid(cell) || !Number.isInteger(to) || !state.gridUnlocked[to] ||
        state.gridItems[to] || !view().canMove) return false;
    commit(()=>{
      const from=cell.cellIndex;
      for (const key of ['gridItems','gridPlantedDay','gridWateredDay','gridWateredCount',
                         'gridRarity','gridPurchasePrice','gridPlacedMeta']) {
        const cells=state[key];
        [cells[from],cells[to]]=[cells[to],cells[from]];
      }
      garden().cartDay=state.player.day;
      deps.registerDayAction();
    });
    deps.updateNetWorth();
    return true;
  }
  function settle(fn,baseXp,completedOrder) {
    commit(() => {
      fn();
      // Merges and deliveries keep paying a useful fraction of a level
      // even after the original farm's exponential XP curve kicks in.
      const needed=deps.getXpToNextLevel(state.player.playerLevel || 1);
      deps.awardPlayerXp(Math.max(baseXp,Math.ceil(needed*baseXp/100)));
      if (completedOrder) {
        const crops=cropLadder(state.items).filter(item=>isUnlocked(item.id));
        const current=crops.findIndex(item=>item.id===completedOrder.crop);
        garden().requestCrop=crops[(current+1)%crops.length].id;
      }
      gardenProgress(state);
      deps.registerDayAction();
    });
    deps.updateNetWorth();
    deps.evaluateGoals();
    saveState();
  }
  function merge(a,b) {
    const grade = upgrade(a,b);
    if (blocked() || !grade || !valid(a) || !valid(b)) return false;
    const index = b.cellIndex;
    const inputs = [a,b];
    const neighbours=state.player.playerLevel>=skills.compost.level
      ? view().growing.filter(p=>p.canBoost && beside(index,p.index)) : [];
    const cost = inputs.reduce((n,c) => n + c.quote.seedCost,0);
    const paidCost = inputs.reduce((n,c) => n + c.quote.treatmentCost,0);
    const historicalCostUnknown = inputs.some(c => c.quote.historicalCostUnknown || state.gridPurchasePrice[c.cellIndex] == null);
    const meta = withNewCropIdentity({ merged:true, fertiliser:{ paidCost, historicalCostUnknown } });
    settle(() => {
      for (const p of neighbours) boost(p.index);
      inputs.forEach(c => clearConsumedCell(state,c.cellIndex));
      state.gridItems[index] = b.itemId;
      state.gridPlacedMeta[index] = meta;
      state.gridRarity[index] = grade;
      state.gridPurchasePrice[index] = cost;
      state.gridPlantedDay[index] = state.player.day;
      state.gridWateredCount[index] = b.item.growDays + 1;
      const g = garden();
      g.merges = (g.merges || 0) + 1;
      delete g.lesson;
      g.collection ??= {};
      g.collection[b.itemId] = [...new Set([...(g.collection[b.itemId] || []), b.rarity, grade])];
      if (grade === 'rare') openPlots(state,[17,31]);
      if (grade === 'mythic') g.trophy = true;
    },9);
    return grade;
  }

  function water(indices,visiblePlots) {
    if (blocked() || !deps.canRest()) return false;
    const { growing, needsRest } = view();
    if (needsRest) return false;
    let changed = false;
    for (const index of new Set(indices)) {
      if (state.player.energy+.0001 < 1 / getWateringCanTilesPerEnergy(state)) break;
      if (!growing.some(p => p.index === index && p.dry) || !state.unlockedTools?.watering) continue;
      deps.water(index);
      changed ||= isPlantWateredForDay(state,index);
    }
    if (!changed) return false;
    deps.soundWater();
    return finishWork(visiblePlots);
  }

  function finishWork(visiblePlots) {
    // XP from the action may have refilled energy. Check the settled balance.
    if (state.player.energy>0 || !deps.canRest()) return true;
    // Flush the deferred batch paint before nextDay replaces the wet plots.
    deps.onExhausted?.();
    return advance(view(),visiblePlots);
  }

  function rest(visiblePlots) {
    if (blocked() || !deps.canRest()) return false;
    const current=view();
    if (!current.needsRest) return false;
    return advance(current,visiblePlots);
  }

  // Age only crops already ripe at dawn. Keep the old 'holds' counter in saves.
  // Never attack a crop the player couldn't see on this page.
  function advance({ripe,target},visiblePlots) {
    if (target && (!visiblePlots || visiblePlots.includes(target.index))
      && (deps.random || Math.random)()*100 < target.risk) {
      const {farmId,itemId,day,cellIndex,instanceId}=target.quote;
      commit(()=>{ garden().raid={farmId,itemId,day,cellIndex,instanceId}; });
      return 'raid';
    }
    ageCrops(ripe);
    deps.nextDay();
    return 'dawn';
  }

  function ageCrops(ripe) {
    for (const p of ripe) {
      if (isSaleCropPresent(state,p.quote)) state.gridPlacedMeta[p.index].holds=p.holds+1;
    }
  }

  function protectFields(g) {
    g.crows = (g.crows || 0) + 1;
    if (state.player.playerLevel>=skills.captain.level) g.protectedThrough=state.player.day+1;
  }
  function resolveRaid(target,saved) {
    if (!target || raid()!==target || !deps.canRest()) return false;
    const cell = snapshot(target.cellIndex);
    if (!cell?.isProduce || cell.instanceId!==target.instanceId) return false;
    commit(() => {
      const g = garden();
      ageCrops(view().ripe);
      delete g.raid;
      if (saved) {
        state.gridPlacedMeta[cell.cellIndex].holds = 0;
        protectFields(g);
      } else {
        clearConsumedCell(state,cell.cellIndex);
        g.biggestLoss = Math.max(g.biggestLoss || 0, Math.round(cell.sellNow * 1000));
      }
    });
    deps.updateNetWorth();
    deps.nextDay();
    return cell;
  }

  function scare(cell) {
    if (blocked() || !valid(cell) || view().target?.index!==cell.cellIndex) return false;
    commit(()=>{
      state.gridPlacedMeta[cell.cellIndex].holds=0;
      const g = garden();
      g.crowScaredDay=state.player.day;
      protectFields(g);
    });
    return true;
  }

  function deliver(cell) {
    if (blocked() || !valid(cell)) return false;
    const { order,matches } = view();
    const match=matches.find(p=>p.index===cell.cellIndex && p.quote.instanceId===cell.instanceId);
    if (!match) return false;
    order.price=match.payout;
    settle(() => {
      const g = garden();
      clearConsumedCell(state,cell.cellIndex);
      g.deliveries = (g.deliveries || 0) + 1;
      g.food = (g.food || 0) + 2;
      g.gifts = [...new Set([...(g.gifts || []),order.gift])];
      state.player.cash += order.price;
      if (state.player.playerLevel>=skills.soup.level) {
        const player=state.player;
        order.energyGained=Math.max(0,Math.min(2,player.energyMax-player.energy));
        player.energy+=order.energyGained;
      }
      g.best = Math.max(g.best || 0, Math.round(order.price * 1000));
    },12,order);
    return order;
  }
  return { enabled, setEnabled, view, plant, merge, water, rest, raid, resolveRaid, scare, deliver, feed, move };
}
