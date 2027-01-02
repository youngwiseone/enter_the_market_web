import { currentFrenzy } from '../sim/garden_frenzy.js?v=161';
import { deeds } from '../content/after_hours.js?v=161';
import { nextOrder } from '../content/garden_fortune.js?v=161';
import { recordPayout, rescue } from '../state/garden_records.js?v=161';
import { createFishingController } from './garden_fishing.js?v=161';
import { recordLedgerSale,mergedDipPart,settleDip } from '../state/sales_ledger.js?v=161';
import { clearConsumedCell } from './cooking_controller.js';
import { isPlantWateredForDay, withAppliedPlantFertiliserMeta, persistRetainedWaterProgress } from './fertiliser_controller.js?v=121';
import { isSaleCropPresent, withNewCropIdentity } from '../state/crop_identity.js';
import { gardenProgress, openPlots } from '../state/garden_bonus.js?v=161';
import { patch, holdRisk, upgrade, seedPrice, cropLadder, tiers, orderPrice } from '../sim/garden_board.js?v=161';
import { shopLevel,petStats } from '../content/garden_extras.js?v=151';
import { clothing,equipped,shelves } from '../content/garden_style.js?v=161';
import { getWateringCanTilesPerEnergy } from './watering_infrastructure.js?v=121';
import { dipOffer,dipGrade } from '../sim/garden_dip.js?v=161';

import { skills, beside, lanternRate } from '../sim/garden_unlocks.js?v=157';
import { gardenRequest } from '../content/garden_story.js?v=161';
import { pets, gifts, petLevel, secondPetLevel, secondPetPrice, snackPrice } from '../content/garden_pets.js?v=151';

export function createGardenController(deps) {
  const { state, getGrowth, snapshot, isUnlocked, freeSeeds, commit, saveState } = deps;
  const busy = () => !!(state.runtimeFlags?.isSellBatchInFlight || state.runtimeFlags?.isRestInProgress || raid());
  function raid() {
    if(state.activeFarmId===2)return null;
    const target = state.player?.garden?.raid;
    return target && target.farmId===state.activeFarmId && target.day===state.player.day &&
      isSaleCropPresent(state,target) ? target : null;
  }
  const enabled = () => state.player?.garden?.enabled ?? !state.player?.desktopPreferences?.enabled;
  const garden = () => state.player.garden ??= {};
  const blocked = () => busy() || !enabled();
  const fishing=createFishingController(deps,blocked,settle);
  function setEnabled(value) {
    if (busy()) return;
    garden().enabled = value;
    saveState();
  }
  function visitMenu(key) {
    const seen=garden().menuSeen ??= [];
    if(seen.includes(key))return;
    seen.push(key);
    saveState();
  }
  function view() {
    const { player } = state;
    const g = player.garden || {};
    const ladder = cropLadder(state.items);
    const crops = ladder.filter(item=>isUnlocked(item.id));
    const seeds = crops.map(item=>({
      item,cost:freeSeeds(item.id) ? 0 : seedPrice(item,player.playerLevel,ladder)
    }));
    const level = player.playerLevel || 1;
    const next = ladder.find(item=>!isUnlocked(item.id));
    const xpGoal=deps.getXpToNextLevel(level);
    let xpLeft = -(player.playerXp || 0);
    // A legacy farm may already own one or more upcoming seeds.
    if (next) for(let l=level;l<=ladder.indexOf(next);l++) xpLeft+=deps.getXpToNextLevel(l);
    const aboard=state.activeFarmId===2;
    const order=gardenRequest(g,crops);
    if(aboard)return {seeds,level,ladder,next,xpLeft,xpGoal,player,garden:g,aboard,order,busy:busy(),
      plots:[],growing:[],ripe:[],matches:[],target:null,sea:fishing.view()};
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
        lunar:!!meta?.lunar, light:lanternRate(player,index,meta), gift:meta?.fromBea });
    });
    const minimum=tiers.indexOf(order?.grade);
    const matches=g.firstSale?[]:plots.filter(p=>p.quote?.isProduce && p.item.id===order?.crop && tiers.indexOf(p.quote.rarity)>=minimum);
    for (const p of matches) {
      p.payout=p.quote.rarity===order.grade ? order.price : orderPrice(p.item,p.quote.rarity);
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
    return { seeds, level, ladder, rush:currentFrenzy(player), canMove, next, xpLeft, xpGoal, plots, growing, ripe, target, needsRest, waterCount, matches, order, garden:g, player, aboard, busy:busy() };
  }
  // Revalidate the displayed offer before drawing. Count also invalidates
  // a double submission after a crop has been moved or sold.
  function dip(index,offer){
    if(blocked() || state.activeFarmId!==1 || !Number.isInteger(index) ||
       !state.gridUnlocked[index] || state.gridItems[index]!=null)return false;
    const model=view(),current=dipOffer(model);
    if(!current || current.count!==offer?.count || current.cost!==offer.cost ||
       !(state.player.cash>=current.cost))return false;
    const {cost,count}=current;
    const random=deps.random || Math.random;
    const {item}=model.seeds[Math.floor(random()*model.seeds.length)];
    const grade=dipGrade(random());
    const g=garden();
    commit(()=>{
      state.player.cash-=cost;
      state.gridItems[index]=item.id;
      state.gridPlacedMeta[index]=withNewCropIdentity({gardenSeed:true,luckyDip:true});
      state.gridPurchasePrice[index]=cost;
      state.gridRarity[index]=grade;
      state.gridPlantedDay[index]=state.player.day;
      state.gridWateredCount[index]=item.growDays+1;
      const value=snapshot(index).sellNow;
      g.dip={count:count+1,spent:Math.round(((g.dip?.spent || 0)+cost)*10)/10,
        losses:value<cost?(g.dip?.losses || 0)+1:0};
      g.collection ??= {};
      g.collection[item.id]=[...new Set([...(g.collection[item.id] || []),grade])];
      deps.registerDayAction();
      deps.updateNetWorth();
    });
    return {item,grade,cost,index,...g.dip};
  }
  function plant(id, index, visiblePlots) {
    if (blocked() || state.activeFarmId===2) return false;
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
    return state.activeFarmId!==2 && cell?.isProduce && cell.day === state.player.day && cell.farmId === state.activeFarmId && isSaleCropPresent(state,cell)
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
        nextOrder(garden(),crops,completedOrder);
      }
      gardenProgress(state);
      deps.registerDayAction();
    });
    deps.updateNetWorth();
    deps.evaluateGoals();
    saveState();
  }
  // Wait for a playable pair so even a slow farm can use its first night.
  function midnight(){
    const {day,playerLevel}=state.player;
    const g=garden();
    if(state.activeFarmId!==1 || !enabled() || raid() || day<20 || playerLevel<7 ||
       day<(g.moonDay ?? 0)+7)return false;
    const ripe=view().ripe.filter(p=>patch.includes(p.index));
    const twins=ripe.filter(p=>ripe.some(t=>upgrade(t.quote,p.quote)));
    if(!twins.length)return false;
    const lucky=twins[Math.floor((deps.random || Math.random)()*twins.length)];
    const episode=g.moonFinds || 0;
    g.moonEpisode=episode<3 && episode!==(g.moonSeen ?? -1) ? episode : null;
    if(g.moonEpisode!==null)g.moonSeen=episode;
    g.moonDay=day;
    g.moonPlot=lucky.index;
    saveState();
    return true;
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
    const night=garden().moonDay===state.player.day;
    const inherited=inputs.some(c=>state.gridPlacedMeta[c.cellIndex]?.lunar);
    const lunar=inherited || (night && (inputs.some(c=>c.cellIndex===garden().moonPlot) ||
      (deps.random || Math.random)()<.3));
    const meta = withNewCropIdentity({ merged:true, lunar, fertiliser:{ paidCost, historicalCostUnknown } });
    const part=mergedDipPart(state,a.cellIndex,b.cellIndex);
    if(part)meta.dipPart=part;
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
      if(lunar && !inherited && g.lastDiscovery!==state.player.day){
        g.lastDiscovery=state.player.day;
        g.moonFinds=Math.min(3,(g.moonFinds || 0)+1);
      }
      g.merges = (g.merges || 0) + 1;
      delete g.lesson;
      g.collection ??= {};
      g.collection[b.itemId] = [...new Set([...(g.collection[b.itemId] || []), b.rarity, grade])];
      if (grade === 'rare') openPlots(state,[17,31]);
      if (grade === 'mythic') {
        g.trophy = true;
        g.mythics=(g.mythics||0)+1;
      }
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
      if (!growing.some(p => p.index === index && p.dry) || !state.unlockedTools?.watering ||
          isPlantWateredForDay(state,index)) continue;
      deps.water(index);
      if (!isPlantWateredForDay(state,index)) continue;
      changed=true;
      const g=garden(),level=petStats(g.pets?.[g.companion]).level;
      if(level>=3 && g.helpDay!==state.player.day){
        const extra=growing.filter(p=>p.dry && !isPlantWateredForDay(state,p.index))
          .slice(0,level>=8?3:level>=5?2:1);
        if(extra.length)commit(()=>{
          for(const {index:i} of extra){
            persistRetainedWaterProgress(state,i);
            state.gridWateredDay[i]=state.player.day;
            state.gridWateredCount[i]=(state.gridWateredCount[i] || 0)+1;
          }
          g.helpDay=state.player.day;
          g.helped=extra.length;
        });
      }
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
      const pet=g.pets?.[g.companion];
      if (!saved && pet?.ready) {
        pet.ready=false;
        cell.rescuer=g.companion;
      }
      if (saved || cell.rescuer) {
        state.gridPlacedMeta[cell.cellIndex].holds = 0;
        protectFields(g);
        if(cell.rescuer || saved==='pet')rescue(g);
      } else {
        settleDip(state,state,cell.cellIndex,0,true);
        clearConsumedCell(state,cell.cellIndex);
        const lost=Math.round(cell.sellNow*1000);
        if(lost>(g.biggestLoss||0)){
          g.biggestLoss=lost;
          g.theft={itemId:cell.itemId,grade:cell.rarity,day:state.player.day};
        }
      }
    });
    deps.updateNetWorth();
    deps.nextDay();
    return cell;
  }

  function scare(cell,byPet=false) {
    if (blocked() || !valid(cell) || view().target?.index!==cell.cellIndex) return false;
    commit(()=>{
      state.gridPlacedMeta[cell.cellIndex].holds=0;
      const g = garden();
      if(byPet)rescue(g);
      g.crowScaredDay=state.player.day;
      protectFields(g);
    });
    return true;
  }

  function passOrder(gift){
    const {order,seeds}=view(),g=garden();
    if(blocked() || !order?.line || order.gift!==gift)return false;
    commit(()=>{
      g.passedGift=gift;
      const crops=seeds.map(s=>s.item);
      delete g.favour;
      g.requestCrop=crops.at(-1).id;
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
      settleDip(state,state,cell.cellIndex,order.price);
      clearConsumedCell(state,cell.cellIndex);
      recordLedgerSale(state,'item:'+order.crop,order.price);
      g.deliveries = (g.deliveries || 0) + 1;
      g.food = (g.food || 0) + 2;
      g.gifts = [...new Set([...(g.gifts || []),order.gift])];
      state.player.cash += order.price;
      if (state.player.playerLevel>=skills.soup.level) {
        const player=state.player;
        order.energyGained=Math.max(0,Math.min(2,player.energyMax-player.energy));
        player.energy+=order.energyGained;
      }
      if(order.line){
        g.finishes=[...new Set([...(g.finishes||[]),order.gift])];
        delete g.passedGift;
      }
      recordPayout(state,order.price,{itemId:cell.itemId,grade:cell.rarity,order:order.name},
        cell.quote.historicalCostUnknown?null:cell.buyPrice);
    },12,order);
    return order;
  }
  // The UI submits the displayed step, never a price. Repeating a purchase
  // cannot buy the following gift or stack a second crow rescue.
  function careForPet(kind,action,step) {
    const {player}=state;
    if (blocked() || (!(player.playerLevel>=petLevel) && !player.garden?.pets?.[kind]) || !Object.hasOwn(pets,kind)) return false;
    const g=garden(), pet=g.pets?.[kind];
    if (!Number.isInteger(step) || step!==(pet?.stage ?? 0)) return false;
    if(action==='play'){
      if(!pet || kind!==g.companion || pet.mealDay!==player.day)return false;
      commit(()=>{pet.xp=(pet.xp || 0)+3;});
      return true;
    }
    if (action==='pat' || action==='meal') {
      if (!pet || kind!==g.companion) return false;
      const day=player.day;
      if (action==='meal' && pet.mealDay===day) return false;
      // Count accepted pats without granting extra XP.
      if (action==='pat' && pet.careDay===day){pet.pats=(pet.pats||0)+1;saveState();return true;}
      commit(()=>{
        if(action==='pat')pet.pats=(pet.pats||0)+1;
        if (pet.careDay!==day) pet.daysTogether=(pet.daysTogether || 0)+1;
        pet.careDay=day;
        if (action==='meal'){
          pet.mealDay=day;
          pet.xp=(pet.xp || 0)+6;
        }
      });
      return true;
    }
    let price;
    const hasPet=Object.keys(pets).some(key=>g.pets?.[key]);
    if (action==='adopt' && !pet && hasPet && player.playerLevel>=secondPetLevel) price=secondPetPrice;
    else if (action==='gift' && gifts[step] && (step || !hasPet)) price=gifts[step].price;
    else if (action==='snack' && pet && !pet.ready) price=snackPrice;
    else if (action==='switch' && pet && g.companion!==kind) price=0;
    else return false;
    if (!(player.cash>=price)) return false;
    commit(()=>{
      player.cash-=price;
      g.pets ??= {};
      if (action==='gift' || action==='adopt') g.pets[kind]={...pet,stage:step+1,ready:true};
      if (action==='snack') pet.ready=true;
      g.companion=kind;
      deps.updateNetWorth();
    });
    return true;
  }
  // Crossings happen once. A manual return to either location survives reloads.
  function voyage() {
    const level=state.player.playerLevel;
    if (blocked() || level<16 || !state.farms?.[2]) return null;
    const g=garden();
    const leg=level<27?'outbound':'home';
    if (g.voyage===leg) return null;
    const returning=g.voyage==='outbound';
    commit(()=>{
      if (!state.secondFarmPurchased) {
        state.secondFarmPurchased=true;
        openPlots(state.farms[2],patch);
      }
      g.voyage=leg;
    });
    return leg==='outbound'?2:returning?1:null;
  }
  function purchaseDeed(index){
    const g=garden(),deed=deeds[index];
    if(blocked() || !deed || index!==(g.deeds||0) || !(state.player.playerLevel>=32)
      || !(state.player.cash>=deed.price))return false;
    commit(()=>{
      state.player.cash-=deed.price;
      g.deeds=index+1;
      deps.updateNetWorth();
    });
    return true;
  }
  function decorate(id,slot='finish'){
    if(!Object.hasOwn(shelves,slot))return false;
    const g=garden(),item=shelves[slot].find(f=>f.id===id);
    const owner=clothing(slot)?g.pets?.[g.companion]:g;
    if(blocked() || !(state.player.playerLevel>=shopLevel) || !owner || !item || id===equipped(g,slot))return false;
    if(item.exclusive && !g.finishes?.includes(id))return false;
    const price=g.finishes?.includes(id)?0:item.price;
    if(!(state.player.cash>=price))return false;
    commit(()=>{
      state.player.cash-=price;
      if(price)(g.finishes??=[]).push(id);
      owner[slot]=id;
      deps.updateNetWorth();
    });
    return true;
  }
  return { purchaseDeed, passOrder, fishing, midnight, enabled, setEnabled, visitMenu, view, dip, plant, merge, water, rest, raid, resolveRaid, scare, deliver, feed, move, careForPet, voyage, decorate };
}
