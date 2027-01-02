import { loadJSONDataIntoDefaults } from '../../content/json_loader.js';
import { DEFAULT_DATA } from '../../content/fallbacks/default_data.js';
import { createGrowthRuntimeController } from '../../controllers/growth_runtime_controller.js';
import { buyItemAction, sellItemAction } from '../../controllers/shop_controller.js';
import { shelves } from '../../content/garden_style.js';
import { mergeGoalsWithDefaults, mergeItemAssetsWithDefaults } from '../../content/normalizers.js';
import { applyGoalRewardAction, evaluateGoalsAction, doesGoalMeetConditionAction,
  getGoalConditionsAction, doesConditionMeetAction, getGoalMetricValueAction } from '../../controllers/goals_controller.js';
import { haulNets,newFishery,fishValue,fishHistory,species,baits,fishingLog,rollSpecies } from '../../sim/garden_fishing.js';
import { createGoalCelebrationController } from '../../ui/goal_celebration_controller.js';
import { skills, skillAt, lanternRate, beside } from '../../sim/garden_unlocks.js';
import { paintStage } from '../../ui/garden_stage.js';
import { cultivars, drawGrowingCrop } from '../../ui/garden_growth_art.js';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gardenRequest, marketStory, midnightScenes } from '../../content/garden_story.js';
import { menuHints } from '../../ui/garden_menu.js';
import { dipOffer,dipGrade,dipWeights,crowRank } from '../../sim/garden_dip.js';
import { dipReaction } from '../../ui/garden_dip.js';
import { adventures,adventure } from '../../content/garden_extras.js';
import { pets,gifts,petChapter } from '../../content/garden_pets.js';
import { drawPet } from '../../ui/garden_pet_art.js';
import { petWalk,verge } from '../../sim/garden_pet_motion.js';
import { awardPlayerXpAction, getXpToNextLevelAction } from '../../controllers/player_progress_controller.js';
import { syncGoalLockedShopUnlocksAction } from '../../controllers/shop_market_controller.js';
import { chartPoints, upgrade, tiers, mergeRates, gardenScale, orderPrice, seedPrice, holdRisk, cropLadder, gardenDays } from '../../sim/garden_board.js';
import { recordGardenSale, gardenProgress } from '../../state/garden_bonus.js';
import { createGardenController } from '../../controllers/garden_controller.js';
import { createEmptyFarmStateForGrid } from '../../state/farm_state.js';
import { beginOpening, takeIntroCropMeta } from '../../state/opening_state.js';
import { getPlantGrowthProgressWithFertiliser } from '../../controllers/fertiliser_controller.js';
import { getGridCellSellSnapshotAction } from '../../controllers/grid_interaction_controller.js';
import { upsertCurrentMarketHistorySnapshotAction } from '../../state/market_history_state.js';
import { gardenMoney } from '../../ui/garden_money.js';
import { createGardenRain } from '../../ui/garden_rain.js';
import { ensureSalesLedger, salesSummary, dipSummary } from '../../state/sales_ledger.js';
import { createDayEconomyController } from '../../controllers/day_economy_controller.js';
import { recordDaySummary } from '../../state/day_sales_state.js';
import { purchaseAndPlaceSelectedAction } from '../../controllers/grid_controller.js';
import { renderFarmCue } from '../../fx/farm_sound.js';
import { tryApplyGrowthAccelerationBonus } from '../../controllers/watering_infrastructure.js';
import { deeds } from '../../content/after_hours.js';
import { nextOrder, fortuneIndex, payoutLine, payday } from '../../content/garden_fortune.js';
import { currentTimes, duration, updateWallet } from '../../state/garden_records.js';
import { currentFrenzy, rollFrenzy } from '../../sim/garden_frenzy.js';
import { getActivePlaytimeMsAction } from '../../ui/feedback_build.js';
import { postcards } from '../../ui/garden_record.js';
import { clearConsumedCell } from '../../controllers/cooking_controller.js';
import { withNewCropIdentity } from '../../state/crop_identity.js';
import { XP_REWARDS } from '../../sim/constants.js';
import { settleDip } from '../../state/sales_ledger.js';
import { patch } from '../../sim/garden_board.js';

function lateGarden(){
  const run=setup();
  const {state}=run;
  state.items=JSON.parse(readFileSync(new URL('../../../data/items.json',import.meta.url))).items;
  state.shop=state.items.map(item=>({itemId:item.id,price:item.price}));
  state.unlockedShopItems=Object.fromEntries(cropLadder(state.items).map(item=>[item.id,true]));
  Object.assign(state.player,{garden:{enabled:true},playerLevel:50,energyMax:54,day:179});
  state.gridUnlocked[23]=true;
  state.gridItems[23]=36;
  state.gridRarity[23]='epic';
  state.gridWateredCount[23]=8;
  state.gridPurchasePrice[23]=1;
  state.gridPlacedMeta[23]={gardenSeed:true};
  return run;
}

test('After Hours seeds have stable fallback definitions and real harvest images',()=>{
  const crops=cropLadder(lateGarden().state.items);
  assert.equal(crops.length,50);
  const fallback=mergeItemAssetsWithDefaults(DEFAULT_DATA.items,DEFAULT_DATA.items).items;
  assert.deepEqual(crops.slice(31),cropLadder(fallback).slice(31));
  for(const crop of crops.slice(31)){
    const img=readFileSync(new URL('../../../resources/'+crop.harvestImage,import.meta.url));
    assert.equal(img.toString('ascii',1,4),'PNG');
  }
});

test('a level 34 save gets the missing market rows exactly once and keeps existing quotes',()=>{
  const {state,quote}=lateGarden();
  const catalog=state.items;
  state.items=mergeItemAssetsWithDefaults(catalog.filter(c=>c.id<36),catalog).items;
  state.shop=state.shop.filter(c=>c.itemId<36);
  state.shop.find(c=>c.itemId===13).price=9.75;
  state.player.playerLevel=34;
  state.player.garden.requestCrop=13;
  state.unlockedShopItems=Object.fromEntries(cropLadder(state.items).slice(0,31).map(c=>[c.id,true]));
  const sync=()=>syncGoalLockedShopUnlocksAction(state,null,null,()=>{});
  assert.ok(sync());
  assert.equal(sync(),false);
  assert.equal(state.shop.find(c=>c.itemId===13).price,9.75);
  assert.equal(state.shop.filter(c=>c.itemId>=36).length,19);
  assert.equal(state.unlockedShopItems[38],true);
  assert.ok(!state.unlockedShopItems[39]);
  assert.ok(quote(23).sellNow>0);
  assert.equal(state.player.cash,100);
  assert.equal(state.player.garden.requestCrop,13);
});

test('wealth scenes catch up once at the right scale and use the actual pending order',()=>{
  const p={garden:{},cash:1_926_228.251,day:179};
  updateWallet(p,28);
  const w=p.garden.wallet;
  assert.equal(w.pending,4);
  assert.equal(w.times,undefined);
  assert.equal(payoutLine(1_165_641.3),'I’M THE ECONOMY.');
  assert.equal(fortuneIndex(1e12-1),6);
  p.cash=1e9;
  updateWallet(p,7500);
  assert.equal(w.times[1e12],7500);
  assert.equal(w.pending,7);
  assert.match(payday(w.pending,'Rowan needs lettuce.').shots[2][1],/Rowan/);
  w.seen=w.pending;
  delete w.pending;
  p.cash=0;
  p.day++;
  updateWallet(p,8000);
  assert.equal(w.broke,1);
  assert.equal(w.bestDay.day,179);
  p.cash=1e9;
  updateWallet(p,9000);
  assert.equal(w.pending,undefined);
  assert.equal(w.times[1e12],7500);
  assert.equal(fortuneIndex(1e15),8);
});

test('idle or hidden time stops accruing and a fresh run adds to lifetime time',()=>{
  const clock={activeMs:700,lastActiveAt:100,until:90100};
  assert.equal(getActivePlaytimeMsAction(clock,120100),90700);
  assert.equal(getActivePlaytimeMsAction({...clock,lastActiveAt:null},120100),700);
  assert.deepEqual(currentTimes(0,'90700'),{run:0,lifetime:90700});
  assert.equal(duration(currentTimes(3500000,90700).lifetime),'59m 50s');
});

test('deeds charge once in order and can never overdraw a farm',()=>{
  const {controller,state:{player:p}}=lateGarden();
  assert.equal(controller.purchaseDeed(0),false);
  p.cash=deeds.reduce((s,d)=>s+d.price,0);
  p.playerLevel=31;
  assert.equal(controller.purchaseDeed(0),false);
  p.playerLevel++;
  assert.equal(controller.purchaseDeed(1),false);
  for(const d of deeds){
    assert.equal(controller.purchaseDeed(d.index),true);
    assert.equal(controller.purchaseDeed(d.index),false);
  }
  assert.equal(p.garden.deeds,7);
  assert.equal(p.cash,0);
});

test('Rowan keeps the lettuce order, followed by recent produce and optional cosmetics',()=>{
  const {controller,state,quote}=lateGarden();
  const g=state.player.garden,crops=cropLadder(state.items);
  Object.assign(g,{deliveries:14,requestCrop:13});
  const old=controller.view().order;
  assert.equal(old.name,'Rowan');
  assert.equal(old.grade,'uncommon');
  g.deliveries++;
  nextOrder(g,crops,old);
  assert.ok(crops.slice(-5).some(c=>c.id===g.requestCrop));
  g.deliveries++;
  nextOrder(g,crops,controller.view().order);
  assert.equal(g.favour,'berry');
  const fruit=quote(23);
  assert.equal(controller.deliver(fruit).gift,'berry');
  assert.equal(controller.deliver(fruit),false);
  assert.deepEqual(g.finishes,['berry']);
  assert.equal(g.receipt.order,'Bea');
  g.deliveries=20;
  nextOrder(g,crops,controller.view().order);
  assert.equal(controller.passOrder('berry'),false);
  assert.equal(controller.passOrder('melon'),true);
  assert.equal(controller.passOrder('melon'),false);
  assert.deepEqual(g.finishes,['berry']);
});

test('Frenzy respects the boat, multiplies a lunar lantern once, and expires on the chart',()=>{
  const {state,quote}=lateGarden();
  const p=state.player;
  Object.assign(state.gridPlacedMeta[23],{merged:true,lunar:true});
  const original=quote(23);
  assert.equal(original.farmMultiplier,12);
  assert.equal(rollFrenzy({...state,activeFarmId:2}),undefined);
  assert.equal(rollFrenzy({...state,player:{...p,playerLevel:33}}),undefined);
  const event=rollFrenzy(state,()=>0);
  assert.equal(event.id,36);
  assert.equal(event.factor,8);
  assert.equal(rollFrenzy(state),undefined);
  p.day=event.to;
  assert.equal(quote(23).sellNow,original.sellNow*8);
  upsertCurrentMarketHistorySnapshotAction(state,()=>true);
  p.day++;
  assert.equal(currentFrenzy(p),null);
  assert.equal(quote(23).sellNow,original.sellNow);
  const history=chartPoints(state.marketHistory,p.day,quote(23),p.garden.rushes);
  assert.equal(history[0].price,original.sellNow*8);
  assert.equal(history.at(-1).price,original.sellNow);
});

test('postcards only advertise earned records and never invent an old trade',()=>{
  const {state}=lateGarden(),g=state.player.garden;
  state.player.cash=0;
  const cards=()=>postcards(state,{run:90000},false);
  assert.deepEqual(cards().map(c=>c.name),['Farm report']);
  Object.assign(g,{best:1_165_641_300,biggestLoss:100,dip:{count:2,spent:100},
    wallet:{peak:1e12},pets:{cat:{stage:1}},fishing:{log:{total:4,grades:{7:[2]}}}});
  const all=cards();
  assert.equal(all.length,7);
  assert.equal(all[0].headline,'+1,165,641,300 G');
  assert.equal(all[0].detail,'Best payout');
  assert.ok(all.some(c=>c.headline==='Rare Comet Koi'));
  assert.ok(all.some(c=>c.label==='PAID THE CROW'));
});

test('a lucky watering roll cannot skip the introductory carrot stage',()=>{
  const {state}=setup();
  const args={farmState:state,cellIndex:24,item:state.items[0],dayNumber:1,random:()=>0};
  state.gridWateredDay[24]=1;
  state.gridWateredCount[24]=1;
  state.gridPlacedMeta[24]={introductoryGrowDays:2};
  assert.equal(tryApplyGrowthAccelerationBonus(args),false);
  state.gridPlacedMeta[24]={gardenSeed:true};
  assert.equal(tryApplyGrowthAccelerationBonus(args),true);
});

function setup({waterXp=0,onExhausted,evaluateGoals=()=>{},random=()=>0}={}) {
  const farm = createEmptyFarmStateForGrid(49);
  const state = { ...farm, farms:{1:farm,2:createEmptyFarmStateForGrid(49)}, activeFarmId:1,
    items:[{id:4,name:'Carrot',type:'produce',price:1,growDays:6},
      {id:2,name:'Tomato',type:'produce',price:2,growDays:6},
      {id:5,name:'Potato',type:'produce',price:3,growDays:6}],
    shop:[{itemId:4,price:1},{itemId:2,price:2},{itemId:5,price:3}],
    player:{day:1,cash:100,energy:8,playerLevel:1,playerXp:0}, unlockedTools:{}, unlockedShopItems:{4:true}, runtimeFlags:{} };
  const getGrowth = (item,i) => getPlantGrowthProgressWithFertiliser(state,item,i);
  const watered = [];
  const getXpToNextLevel=level=>getXpToNextLevelAction(level,n=>n);
  const awardPlayerXp=amount=>awardPlayerXpAction(amount,{},{
    state, ensurePlayerProgressState:()=>{},playerLevelCap:99,getXpToNextLevel,
    getEnergyMaxForLevel:n=>n+4,formatEnergyValue:String,addMessage:()=>{},
    unlockShopItemForLevel:()=>{syncGoalLockedShopUnlocksAction(state,null,null,()=>{});}
  });
  const controller = createGardenController({
    state, getGrowth, getXpToNextLevel, awardPlayerXp, snapshot:cellIndex => getGridCellSellSnapshotAction({
      state,cellIndex,getPlantGrowthState:getGrowth,getGridRarity:i=>state.gridRarity[i],
      getRarityMultiplier:()=>1.2,getActiveFarmSellMultiplier:()=>1
    }),
    isUnlocked:id=>!!state.unlockedShopItems[id],freeSeeds:()=>0,saveState:()=>{},commit:fn=>fn(),
    registerDayAction:()=>{},evaluateGoals,updateNetWorth:()=>{},soundWater:()=>{},
    plant:(id,i)=>{state.player.energy--;state.gridItems[i]=id;state.gridPlacedMeta[i]={gardenSeed:true};},
    water:i=>{watered.push(i);state.player.energy--;state.gridWateredDay[i]=state.player.day;state.gridWateredCount[i]++;if (waterXp) awardPlayerXp(waterXp);},
    consumeEnergy:n=>{state.player.energy-=n;return true;},
    onExhausted,canRest:()=>true,nextDay:()=>{state.player.day++;state.player.energy=state.player.energyMax;},random
  });
  const quote = i=>controller.view().plots.find(p=>p.index===i)?.quote;
  function pair() {
    beginOpening(state,farm);
    recordGardenSale(state,{itemId:4,sellNow:1.2});
    assert.equal(state.unlockedShopItems[2],undefined);
    awardPlayerXp(30);
  }
  return {state,controller,watered,quote,pair,awardPlayerXp};
}

// Nine beds at neutral prices. Assume common harvests, successful crow taps
// and no weather bonuses. Simulate planting, watering and single sales here,
// exercising the actual order, merge, net, price, level and shop controllers.
test('300 days from a free carrot to After Hours with fishing and Lucky Dip',t=>{
  let seed=713;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const {state,controller:c,awardPlayerXp:xp}=setup({random});
  const p=state.player;
  beginOpening(state,state.farms[1]);
  const g=p.garden;
  state.items=JSON.parse(readFileSync(new URL('../../../data/items.json',import.meta.url))).items;
  state.shop=[];
  syncGoalLockedShopUnlocksAction(state,null,null,()=>{});
  const times={},buys=[];
  let frenzies=0,boosted=0,lunar=0,fishDays=0,shrimpDays=0,orderDay=0;
  function sell(tile){
    const {index:i,quote:q}=tile;
    const bag=state.gridPlacedMeta[i]?.luckyDip;
    if(q.frenzy>1)boosted++;
    if(tile.lunar)lunar++;
    settleDip(state,state,i,q.sellNow);
    clearConsumedCell(state,i);
    p.cash+=q.sellNow;
    recordGardenSale(state,q);
    if(!bag)xp(XP_REWARDS.harvest);
  }
  for(p.day=1;p.day<=300;p.day++){
    for(const level of [2,16,32,34,50])if(p.playerLevel>=level)times[level]??=p.day;
    p.energy=p.energyMax=p.playerLevel+4;
    if(p.playerLevel>=16 && shrimpDays<3){
      state.activeFarmId=2;
      const kind=g.fishing?.log.total>=50 && p.cash>=90?1:0;
      if(kind)shrimpDays++;
      assert.equal(c.fishing.cast(kind).length,9);
      haulNets(g,random);
      for(const net of g.fishing.nets)if(net)c.fishing.sell(net);
      fishDays++;
      state.activeFarmId=1;
      continue;
    }
    if(rollFrenzy(state,random))frenzies++;
    c.midnight();
    for(let action=0;action<20;action++){
      const {ripe,matches,order}=c.view();
      if(!ripe.length)break;
      if(matches.length){
        assert.ok(c.deliver(matches[0].quote));
        orderDay=p.day;
        continue;
      }
      const sorted=ripe.sort((a,b)=>a.light-b.light);
      const a=sorted.find(a=>sorted.some(b=>upgrade(a.quote,b.quote)));
      if(a){
        const b=sorted.findLast(b=>upgrade(a.quote,b.quote));
        assert.ok(c.merge(a.quote,b.quote));
      }else{
        // Keep one of each useful grade until its twin ripens.
        const single=ripe.find(b=>g.firstSale || b.item.id!==order.crop || b.quote.frenzy>1);
        if(!single)break;
        sell(single);
      }
    }
    let model=c.view();
    if(model.order.line && p.day-orderDay>12){
      assert.ok(c.passOrder(model.order.gift));
      model=c.view();
      orderDay=p.day;
    }
    const deed=deeds[g.deeds||0];
    if(model.level>=32 && deed && p.cash>deed.price+9*model.seeds.at(-1).cost){
      assert.ok(c.purchaseDeed(deed.index));
      buys.push(p.day);
    }
    const empty=model.plots.filter(b=>!b.item && patch.includes(b.index));
    const offer=dipOffer(model);
    if(empty.length && offer && p.day%5===0 && p.cash>=offer.cost*2){
      const i=empty.pop().index;
      assert.ok(c.dip(i,offer));
      sell(c.view().ripe.find(b=>b.index===i));
    }
    for(const {index:i} of empty){
      if(p.energy<2)break;
      model=c.view();
      const hot=model.seeds.find(s=>s.item.id===model.rush?.id && p.day+gardenDays(s.item)<=model.rush.to);
      const request=model.seeds.find(s=>s.item.id===model.order.crop);
      const pick=hot || (p.day-orderDay>=6 && request) || model.seeds.at(-1);
      const {item,cost}=pick.cost<=p.cash?pick:model.seeds.findLast(s=>s.cost<=p.cash);
      p.cash-=cost;
      p.energy--;
      state.gridItems[i]=item.id;
      state.gridPlantedDay[i]=p.day;
      state.gridRarity[i]='common';
      state.gridPurchasePrice[i]=cost;
      state.gridPlacedMeta[i]=withNewCropIdentity({gardenSeed:true,gardenDays:gardenDays(item),...takeIntroCropMeta(state,item)});
      xp(XP_REWARDS.plant);
    }
    for(const tile of c.view().growing){
      if(p.energy<1)break;
      state.gridWateredDay[tile.index]=p.day;
      state.gridWateredCount[tile.index]++;
      p.energy--;
      xp(XP_REWARDS.water);
    }
    assert.ok(Number.isFinite(p.cash) && p.cash>=0);
  }
  t.diagnostic(JSON.stringify({times,buys,fishDays,fish:g.fishing?.log.total,bags:g.dip?.count,orders:g.deliveries,lastOrder:orderDay,
    frenzies,boosted,lunar,level:p.playerLevel,balance:gardenMoney(p.cash)}));
  assert.ok(times[50] && boosted && lunar && g.fishing.log.total>=50 && g.dip.count>1 && buys.length);
});

test('legacy saves get no teaching pair, first sale grants it exactly once on fresh farms',()=>{
  const {state,controller,quote,pair}=setup();
  recordGardenSale(state,{itemId:4,sellNow:2});
  assert.equal(state.player.cash,100);
  assert.equal(state.gridItems.filter(Boolean).length,0);
  assert.equal(takeIntroCropMeta(state,{id:4}),null);
  pair();
  assert.equal(state.player.cash,0);
  assert.equal(takeIntroCropMeta(state,{id:4}).introductoryGrowDays,2);
  assert.equal(takeIntroCropMeta(state,{id:4}),null);
  const id=quote(23).instanceId;
  recordGardenSale(state,{itemId:4,sellNow:3});
  assert.equal(quote(23).instanceId,id);
  assert.equal(state.gridItems.filter(Boolean).length,2);
  assert.deepEqual(controller.view().seeds.map(s=>s.cost),[0,.08]);
  assert.equal(seedPrice(state.items[2]),.72);
  assert.equal(controller.plant(2,24),false);
  assert.equal(state.player.garden.best,3000);
});

test('merge requires the same crop, farm, grade and two current identities',()=>{
  const {state,controller,quote,pair}=setup();
  pair();
  const a=quote(23),b=quote(25);
  for (const bad of [null,a,{...b,itemId:2},{...b,farmId:2},{...b,rarity:'rare'}])
    assert.equal(upgrade(a,bad),null);
  state.runtimeFlags.isSellBatchInFlight=true;
  assert.equal(controller.merge(a,b),false);
  state.runtimeFlags.isSellBatchInFlight=false;
  state.gridPlacedMeta[23].instanceId='changed';
  assert.equal(controller.merge(a,b),false);
  state.gridPurchasePrice[23]=.8;
  state.gridPlacedMeta[25].fertiliser={paidCost:2};
  assert.equal(controller.merge(quote(23),quote(25)),'uncommon');
  assert.equal(quote(25).quote.cost,2.8);
  assert.equal(quote(25).sellNow,.05);
  assert.notEqual(quote(25).instanceId,b.instanceId);
  assert.equal(controller.merge(a,b),false);
  assert.equal(state.gridItems[23],null);
  assert.equal(controller.deliver(b),false);
  const reward=quote(25);
  assert.equal(controller.deliver(reward).name,'Bea');
  assert.equal(controller.deliver(reward),false);
  assert.equal(state.player.cash,.065);
  assert.deepEqual(salesSummary(state.player).rows,[{key:'item:4',sold:1,earned:.065}]);
  assert.equal(state.unlockedShopItems[5],undefined);
  assert.equal(state.player.playerXp,21);
  assert.equal(controller.view().xpLeft,21);
  assert.equal(controller.view().order.name,'Mina');
  state.gridItems[24]=2;
  state.gridPlacedMeta[24]={instanceId:'growing'};
  assert.equal(controller.feed(24),true);
  assert.equal(controller.view().growing[0].growth.daysLeft,5);
  assert.equal(state.gridPlacedMeta[24].instanceId,'growing');
  assert.equal(state.player.garden.food,1);
});

test('grade ladder always beats selling two, mythic caps and land expands',()=>{
  const {state,controller,quote,pair}=setup();
  pair();
  for (let i=1;i<tiers.length;i++) {
    state.gridItems[23]=4;
    state.gridWateredCount[23]=7;
    state.gridRarity[23]=tiers[i-1];
    state.gridPlacedMeta[23]={gardenSeed:true};
    state.gridPurchasePrice[23]=0;
    assert.equal(quote(23).sellNow,quote(25).sellNow);
    assert.ok(mergeRates[i]>mergeRates[i-1]*2);
    assert.equal(controller.merge(quote(23),quote(25)),tiers[i]);
    assert.equal(quote(25).sellNow,mergeRates[i]/60);
  }
  assert.equal(state.gridUnlocked.filter(Boolean).length,5);
  assert.equal(state.player.garden.trophy,true);
  assert.equal(upgrade(quote(25),{...quote(25),instanceId:'another'}),null);
  state.player.cash=10;
  gardenProgress(state);
  assert.equal(state.gridUnlocked.filter(Boolean).length,9);
  state.player.cash=1000;
  gardenProgress(state);
  assert.ok(!state.secondFarmPurchased);
  assert.equal(state.farms[2].gridUnlocked.filter(Boolean).length,0);
});

test('two safe days, stale input blocked, third dawn can cost only the marked crop',()=>{
  const {state,controller,quote,pair}=setup();
  pair();
  state.player.cash=5;
  const old=quote(23);
  assert.deepEqual([0,1,2,3,4,5].map(holdRisk),[0,0,25,50,75,75]);
  assert.equal(controller.rest(),'dawn');
  assert.equal(controller.rest(),'dawn');
  assert.equal(controller.scare(old),false);
  assert.equal(controller.view().target.index,23);
  assert.equal(controller.view().ripe.filter(p=>p.risk).length,1);
  assert.equal(controller.rest(),'raid');
  const target=controller.raid();
  assert.equal(state.gridItems[23],4);
  assert.equal(controller.rest(),false);
  assert.equal(controller.resolveRaid(target,false).itemId,4);
  assert.equal(controller.resolveRaid(target,true),false);
  assert.equal(state.gridItems[23],null);
  assert.equal(state.gridItems[25],4);
  assert.equal(state.player.garden.biggestLoss,20);
  assert.equal(state.player.cash,5);
  assert.equal(state.player.day,4);
});

test('tap a perched bird or interrupt a dive to save the crop without paying twice',()=>{
  const {state,controller,quote,pair}=setup();
  pair();
  const id=quote(23).instanceId;
  state.gridItems[25]=null;
  for (let i=0;i<2;i++) controller.rest();
  assert.equal(controller.scare(quote(23)),true);
  assert.equal(controller.scare(quote(23)),false);
  for (let i=0;i<3;i++) controller.rest();
  const target=controller.raid();
  state.player.garden=JSON.parse(JSON.stringify(state.player.garden));
  assert.equal(controller.resolveRaid(target,false),false);
  assert.equal(controller.resolveRaid(controller.raid(),true).instanceId,id);
  assert.equal(state.player.garden.crows,2);
  assert.equal(state.player.garden.biggestLoss,undefined);
  assert.equal(quote(23).instanceId,id);
  assert.equal(state.gridPlacedMeta[23].holds,0);
  assert.equal(state.player.day,6);
  assert.equal(state.player.cash,0);
});

test('a completed sweep leaves energy available and never advances without Rest',()=>{
  const {state,controller,watered,pair}=setup();
  pair();
  state.gridWateredCount.fill(0);
  assert.equal(controller.water([23,23]),true);
  assert.equal(state.player.day,1);
  assert.equal(controller.rest(),false);
  assert.equal(controller.water([23,25]),true);
  assert.equal(controller.water([25]),false);
  assert.equal(state.player.day,1);
  assert.equal(controller.view().needsRest,true);
  assert.equal(controller.rest(),'dawn');
  assert.deepEqual(watered,[23,25]);
  assert.equal(state.player.day,2);
});

test('a watering level-up refills energy before deciding to rest',()=>{
  const {state,controller,pair,watered}=setup({waterXp:1});
  pair();
  state.gridWateredCount.fill(0);
  state.player.playerXp=controller.view().xpGoal-1;
  state.player.energy=1;
  assert.equal(controller.view().waterCount,1);
  assert.equal(controller.water([23,25]),true);
  assert.deepEqual(watered,[23,25]);
  assert.equal(state.player.day,1);
  assert.equal(state.player.energy,state.player.energyMax-1);
  assert.equal(state.player.playerLevel,3);
});

test('the cost and wet bed are painted together before refilling at dawn',()=>{
  const frames=[];
  const {state,controller,pair}=setup({
    onExhausted:()=>frames.push([state.player.day,state.player.energy,controller.view().growing[0].dry])
  });
  pair();
  state.gridWateredCount.fill(0);
  state.player.energy=1;
  assert.equal(controller.water([23,25]),'dawn');
  assert.deepEqual(frames,[[1,0,false]]);
  assert.equal(state.player.day,2);
  assert.ok(controller.view().growing[0].dry);
});

test('the last energy on either planting or watering advances exactly once',()=>{
  for (const action of ['plant','water']) {
    const {state,controller,pair,watered}=setup();
    pair();
    state.player.energy=1;
    if(action==='water') state.gridWateredCount.fill(0);
    const result=action==='plant' ? controller.plant(4,24) : controller.water([23,23,25]);
    assert.equal(result,'dawn');
    assert.equal(state.player.day,2);
    assert.equal(state.player.energy,state.player.energyMax);
    assert.equal(controller.rest(),false);
    if (action==='water') assert.deepEqual(watered,[23]);
  }
});

test('wet beds or exhausted energy allow Rest, and off-page crops cannot trigger raids',()=>{
  const {state,controller,watered,pair}=setup();
  pair();
  state.gridWateredCount[25]=0;
  state.gridWateredDay[25]=state.player.day;
  assert.equal(controller.view().needsRest,true);
  assert.equal(controller.rest(),'dawn');
  state.player.energy=0;
  assert.equal(controller.view().needsRest,true);
  assert.equal(controller.rest(),'dawn');
  assert.equal(controller.view().target.index,23);
  state.gridWateredDay[25]=state.player.day;
  assert.equal(controller.rest([25]),'dawn');
  assert.equal(state.gridPlacedMeta[23].holds,3);
  assert.deepEqual(watered,[]);
  assert.equal(controller.raid(),null);
});

test('garden celebrations drain the queue without opening a hidden blocking modal',t=>{
  const doc=globalThis.document;
  t.after(()=>{ if(doc) globalThis.document=doc; else delete globalThis.document; });
  globalThis.document={querySelector:()=>null,addEventListener:()=>{}};
  let queue=[{id:'level-up-2'},{id:'carrots'}], seen=[];
  const controller=createGoalCelebrationController({
    state:{},getActiveGoalCelebration:()=>null,
    getGoalCelebrationQueue:()=>queue, setGoalCelebrationQueue:q=>{queue=q;},
    presentInGarden:q=>{seen.push(...q); return true;},
    setActiveGoalCelebration:()=>assert.fail('opened a hidden modal')
  });
  controller.showNextGoalCelebration();
  controller.showNextGoalCelebration();
  assert.equal(queue.length,0);
  assert.deepEqual(seen.map(entry=>entry.id),['level-up-2','carrots']);
});

test('all produce has six growing sprites and is distinct from the first sprout',()=>{
  const {items}=JSON.parse(readFileSync(new URL('../../../data/items.json',import.meta.url)));
  const crops=items.filter(item=>item.type==='produce');
  const byDay=Array.from({length:6},()=>new Set());
  for (const {id,name} of crops) {
    assert.ok(cultivars[id],name);
    const stages=new Set();
    for (let s=0;s<6;s++) {
      const pixels=[];
      drawGrowingCrop({fillRect(x,y,w,h){
        assert.ok(x>=0 && y>=0 && x+w<=42 && y+h<=36,name);
        for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) pixels[j*42+i]=this.fillStyle;
      }},id,s);
      stages.add(pixels.join(','));
      byDay[s].add(pixels.join(','));
    }
    assert.equal(stages.size,6,name);
  }
  byDay.forEach((art,i)=>assert.equal(art.size,crops.length,'Day '+(i+1)));
});

test('Bea’s compost follows the merge destination and respects opening crops',()=>{
  for (const level of [3,4]) {
    const {state,controller,pair,quote}=setup();
    pair();
    state.player.playerLevel=level;
    for(const i of [24,18,26,32,16]) {
      state.gridUnlocked[i]=true;
      state.gridItems[i]=4;
      state.gridPlacedMeta[i]=i===18?{introductoryGrowDays:2}:{gardenSeed:true};
    }
    state.gridWateredCount[32]=5;
    assert.equal(controller.merge(quote(23),quote(25)),'uncommon');
    const days=i=>controller.view().growing.find(p=>p.index===i).growth.daysLeft;
    assert.equal(days(24),level===3?6:5);
    assert.equal(days(26),days(24));
    assert.equal(days(18),2);
    assert.equal(days(32),1);
    assert.equal(days(16),6);
    assert.equal(state.player.garden.food,undefined);
  }
  assert.equal(beside(6,7),false);
  assert.equal(beside(24,16),false);
});

test('the handcart preserves grade, age, identity and basis with one move per day',()=>{
  const {state,controller,pair,quote}=setup();
  pair();
  state.gridPlacedMeta[23].holds=3;
  state.gridPurchasePrice[23]=0.8;
  state.gridRarity[23]='uncommon';
  const before=quote(23);
  state.player.playerLevel=11;
  assert.equal(controller.move(before,24),false);
  state.player.playerLevel=12;
  assert.equal(controller.move(before,25),false);
  assert.equal(controller.move(before,0),false);
  assert.equal(controller.move(before,24),true);
  assert.equal(quote(23),null);
  const after=quote(24);
  assert.equal(after.instanceId,before.instanceId);
  assert.equal(after.rarity,before.rarity);
  assert.equal(after.buyPrice,0.8);
  assert.equal(after.sellNow,2*before.sellNow);
  assert.equal(state.gridPlacedMeta[24].holds,3);
  assert.equal(controller.view().matches[0].payout,.065);
  state.player.garden=JSON.parse(JSON.stringify(state.player.garden));
  assert.equal(controller.move(after,23),false);
  state.player.day++;
  assert.equal(controller.move(after,23),false);
  assert.equal(controller.move(quote(24),23),true);
  assert.equal(quote(23).sellNow,before.sellNow);
});

test('lanterns light only their own beds, including on older garden saves',()=>{
  for (const [level,expected] of [[6,[1,1,1]],[7,[1,2,1]],[26,[1,2,1]],[27,[2,2,2]],[31,[3,3,3]]]) {
    const player={playerLevel:level,garden:{}};
    assert.deepEqual([23,24,25].map(i=>lanternRate(player,i)),expected);
    assert.equal(lanternRate(player,17),1);
    player.garden.enabled=false;
    assert.equal(lanternRate(player,24),1);
  }
});

test('the captain grants tomorrow off after either a scare or a rescue',()=>{
  for (const dive of [true,false]) {
    const {state,controller,pair,quote}=setup();
    pair();
    state.player.playerLevel=18;
    controller.rest();controller.rest();
    if (dive) {
      assert.equal(controller.rest(),'raid');
      controller.resolveRaid(controller.raid(),true);
    } else {
      controller.scare(quote(23));
      controller.rest();
    }
    assert.equal(state.player.day,4);
    assert.equal(controller.view().target,null);
    controller.rest();
    assert.equal(controller.view().target.index,25);
  }
});

test('soup restores at most two energy on a real delivery, never on replayed input',()=>{
  for (const [level,energy,expected] of [[22,1,1],[23,1,3],[23,5,6]]) {
    const {state,controller,pair,quote}=setup();
    pair();
    Object.assign(state.player,{playerLevel:level,energy,energyMax:6});
    state.gridRarity[23]='uncommon';
    const crop=quote(23);
    assert.equal(controller.deliver(crop).name,'Bea');
    assert.equal(controller.deliver(crop),false);
    assert.equal(state.player.energy,expected);
  }
});

test('both pets have six illustrated scenes and purchases check level, price and stale steps',()=>{
  const {state,controller}=setup();
  state.player.cash=6000;
  const buy=controller.careForPet;
  assert.equal(buy('dog','gift',0),false);
  state.player.playerLevel=17;
  assert.equal(buy('ghost','gift',0),false);
  assert.equal(buy('cat','gift',1),false);
  assert.equal(buy('cat','snack',0),false);
  for(const kind of Object.keys(pets)){
    state.player.cash=kind==="cat"?2000:7000;
    for(let step=0;step<gifts.length;step++){
      const chapter=petChapter(kind,step);
      assert.equal(chapter.shots.length,3);
      for (const [,text] of chapter.shots)assert.ok(text.length<=76,text);
      drawPet({fillRect(x,y,w,h){
        assert.ok(this.fillStyle && x>=0 && y>=0 && x+w<=20 && y+h<=26);
      }},kind,step+1,3,{happy:true});
      if(step===4){
        assert.equal(state.player.cash,1437);
        assert.equal(buy(kind,'gift',step),false);
        state.player.cash=12500;
      }
      assert.equal(buy(kind,kind==='dog' && step===0?'adopt':'gift',step),true);
      assert.equal(buy(kind,'gift',step),false);
      assert.equal(buy(kind,'snack',step+1),false);
      state.player.garden=JSON.parse(JSON.stringify(state.player.garden));
    }
    assert.equal(state.player.cash,0);
    assert.equal(buy(kind,'gift',6),false);
  }
  assert.equal(buy('cat','switch',6),true);
  assert.equal(state.player.garden.companion,'cat');
});

test('a companion remembers care by game day without spending money or restoring guard duty',()=>{
  const {state,controller}=setup();
  const care=controller.careForPet;
  Object.assign(state.player,{cash:1000,playerLevel:7});
  assert.equal(care('cat','pat',0),false);
  care('cat','gift',0);
  state.player.garden.pets.cat.ready=false;
  const {energy,cash}=state.player;
  assert.equal(care('cat','pat',1),true);
  assert.equal(care('cat','pat',1),true);
  assert.equal(care('cat','meal',1),true);
  assert.equal(care('cat','meal',1),false);
  assert.equal(state.player.cash,cash);
  assert.equal(state.player.energy,energy);
  assert.equal(state.player.garden.pets.cat.ready,false);
  assert.equal(state.player.garden.pets.cat.daysTogether,1);
  care('cat','gift',1);
  Object.assign(state.player,{cash:5000,playerLevel:16});
  care('dog','adopt',0);
  assert.equal(care('cat','meal',2),false);
  assert.equal(care('dog','meal',1),true);
  state.player.garden=JSON.parse(JSON.stringify(state.player.garden));
  care('cat','switch',2);
  assert.equal(care('cat','meal',2),false);
  state.player.day+=8;
  assert.equal(care('cat','meal',2),true);
  assert.equal(state.player.garden.pets.cat.daysTogether,2);
  assert.equal(state.player.garden.pets.dog.daysTogether,1);
});

test('all pet hit boxes clear the beds, with distinct water reactions and bounded pixel art',()=>{
  for(let d=0;d<=335;d++){
    const {x,y}=verge(d);
    assert.ok(x>=0 && x+17<=160 && y>=0 && y+24<=132);
    assert.ok(x+17<=17 || x>=143 || y>=108);
  }
  for(const kind of Object.keys(pets)){
    const walk=petWalk(kind,()=>.25);
    walk.react('water',0);
    for(let i=0;i<10;i++)walk.step();
    assert.equal(walk.frame().pose,'run');
    assert.equal(walk.frame().x<14,kind==='dog');
    const seen=new Set();
    for(let i=0;i<1200;i++){walk.step();seen.add(walk.frame().pose);}
    assert.ok(seen.has('nap') && seen.has('sniff'));
    walk.react('play');
    assert.ok(walk.frame().toy);
    for(let i=0;i<60 && walk.frame().pose!=='catch';i++)walk.step();
    assert.equal(walk.frame().pose,'catch');
    assert.equal(walk.frame().toy,null);
    for(const pose of ['run','nap','sniff','pat','eat','water','shake','morning','sale','merge','crow','catch']){
      for(const dash of (pose==='run'?[true,false]:[false]))for(let t=0;t<12;t++)drawPet({fillRect(x,y,w,h){
        assert.ok(this.fillStyle && x>=0 && y>=0 && x+w<=20 && y+h<=26,kind+' '+pose);
      }},kind,6,t,{pose,dash,facingLeft:t%2===1,bonded:true});
    }
  }
});

test('front facing pets keep a symmetric silhouette around their asymmetric markings',()=>{
  for(const kind of ['cat','dog']){
    const pixels=new Set();
    drawPet({fillRect(x,y,w,h){
      for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)pixels.add(j*20+i);
    }},kind,0,3);
    for(let y=6;y<17;y++)for(let x=0;x<10;x++){
      assert.equal(pixels.has(y*20+x),pixels.has(y*20+19-x),kind+' row '+y);
    }
  }
});

test('paint is charged once and remains available after reloading',()=>{
  const {controller,state}=setup();
  state.player.cash=1;
  assert.equal(controller.decorate('sakura'),false);
  state.player.playerLevel=5;
  assert.equal(controller.decorate('gold'),false);
  assert.ok(controller.decorate('sakura'));
  assert.equal(state.player.cash,0);
  state.player.garden=JSON.parse(JSON.stringify(state.player.garden));
  assert.ok(controller.decorate('classic'));
  assert.ok(controller.decorate('sakura'));
  assert.equal(controller.decorate('sakura'),false);
  assert.equal(state.player.cash,0);
});

test('outfits are shared purchases but independent looks and decorations keep both slots',()=>{
  const {controller,state}=setup();
  Object.assign(state.player,{cash:2000,playerLevel:7});
  const {decorate,careForPet}=controller;
  assert.equal(decorate('bow','hat'),false);
  careForPet('cat','gift',0);
  assert.ok(decorate('bow','hat'));
  assert.ok(decorate('jeans','suit'));
  assert.equal(decorate('jeans','hat'),false);
  assert.ok(decorate('toads','left'));
  assert.ok(decorate('toads','right'));
  state.player.playerLevel=16;
  state.player.cash+=5000;
  careForPet('dog','adopt',0);
  assert.ok(decorate('bow','hat'));
  assert.ok(decorate('bare','hat'));
  assert.equal(gardenMoney(state.player.cash),'1,994,550 G');
  const g=state.player.garden;
  assert.equal(g.pets.cat.hat,'bow');
  assert.equal(g.pets.cat.suit,'jeans');
  assert.equal(g.pets.dog.hat,'bare');
  assert.equal(g.left,g.right);
});

test('play and food unlock a free watering assist once a day',()=>{
  const {controller,state,watered}=setup();
  state.player.playerLevel=7;
  state.unlockedTools.watering=true;
  const care=a=>controller.careForPet('cat',a,1);
  controller.careForPet('cat','gift',0);
  assert.equal(care('play'),false);
  care('meal');
  for(let i=0;i<6;i++)assert.ok(care('play'));
  assert.equal(state.player.garden.pets.cat.xp,24);
  for(const i of [16,17,18,23]){
    state.gridUnlocked[i]=true;
    controller.plant(4,i);
  }
  controller.water([16,17,18]);
  assert.deepEqual(watered,[16,18]);
  controller.water([23]);
  assert.deepEqual(watered,[16,18,23]);
});

test('late seed premium ends on level up and carrots stay free',()=>{
  const ladder=cropLadder(JSON.parse(readFileSync(new URL('../../../data/items.json',import.meta.url))).items);
  assert.equal(seedPrice(ladder[0],1,ladder),0);
  assert.equal(seedPrice(ladder[16],17,ladder),41);
  assert.equal(seedPrice(ladder[16],18,ladder),36);
});

test('the pet covers a missed raid once, a timely tap saves the snack',()=>{
  const {state,controller,pair,quote}=setup();
  pair();
  state.player.playerLevel=7;
  state.player.cash=.3;
  controller.careForPet('dog','gift',0);
  controller.rest();controller.rest();
  const pet=state.player.garden.pets.dog;
  for(const saved of [true,false,false]){
    assert.equal(controller.rest(),'raid');
    const raid=controller.raid();
    assert.equal(controller.careForPet('dog','snack',1),false);
    const crop=controller.resolveRaid(raid,saved);
    assert.equal(controller.resolveRaid(raid,false),false);
    if(saved)assert.equal(pet.ready,true);
    else if(crop.rescuer){
      assert.equal(crop.rescuer,'dog');
      assert.equal(pet.ready,false);
      assert.ok(quote(raid.cellIndex));
      controller.rest();
    }else assert.equal(quote(raid.cellIndex),null);
  }
  assert.equal(controller.careForPet('dog','snack',1),true);
  assert.equal(state.player.cash,0);
  assert.equal(pet.ready,true);
});

test('voyage unlocks once, preserves manual choices and returns home on landing',()=>{
  const {state,controller}=setup();
  state.player.playerLevel=15;
  assert.equal(controller.voyage(),null);
  state.player.playerLevel=17;
  assert.equal(controller.voyage(),2);
  assert.equal(state.farms[2].gridUnlocked.filter(Boolean).length,9);
  assert.equal(controller.voyage(),null);
  state.player.playerLevel=27;
  assert.equal(controller.voyage(),1);
  assert.equal(controller.voyage(),null);
});

test('gardening stays on land, bait charges just the affordable open nets',()=>{
  const {state,controller,watered}=setup();
  state.player.garden={enabled:true};
  state.gridItems[16]=4;
  state.gridUnlocked[16]=true;
  state.gridPlacedMeta[16]={gardenSeed:true};
  state.unlockedTools.watering=true;
  const sea=controller.fishing;
  assert.equal(sea.cast(0),false);
  state.activeFarmId=2;
  assert.equal(controller.water([16]),false);
  assert.equal(controller.plant(4,17),false);
  assert.deepEqual(controller.view().plots,[]);
  assert.equal(sea.cast(2,3),false);
  assert.equal(sea.cast(1,3),false);
  state.player.garden.fishing=newFishery();
  state.player.garden.fishing.log.total=500;
  state.player.cash=61;
  assert.deepEqual(sea.cast(2,3),[3]);
  assert.equal(sea.cast(2,3),false);
  assert.equal(sea.cast(-1),false);
  assert.deepEqual(sea.cast(2),[0,1]);
  assert.equal(state.player.cash,4);
  assert.equal(state.player.energy,5);
  assert.equal(sea.cast(2),false);
  state.activeFarmId=1;
  assert.equal(sea.rest(),false);
  controller.water([16]);
  assert.deepEqual(watered,[16]);
  assert.deepEqual(sea.view().nets[3],{bait:2});
});

test('baiting the last two nets you have energy for advances exactly one day',()=>{
  const {state,controller}=setup();
  state.activeFarmId=2;
  Object.assign(state.player,{garden:{enabled:true},energy:2,energyMax:10,cash:0});
  const sea=controller.fishing;
  assert.equal(sea.rest(),false);
  assert.equal(sea.cast(1),false);
  assert.deepEqual(sea.cast(0),[0,1]);
  assert.equal(state.player.day,2);
  assert.equal(state.player.energy,10);
  assert.equal(state.player.cash,0);
  haulNets(state.player.garden,()=>.99);
  assert.deepEqual(sea.view().nets,Array(9).fill(null));
  assert.deepEqual(sea.cast(0,5),[5]);
});

test('a full board pays the displayed bait price even on a miss, with exact bite cutoffs',()=>{
  const {state,controller}=setup();
  state.activeFarmId=2;
  const g=state.player.garden={enabled:true,fishing:newFishery()};
  const sea=controller.fishing;
  g.fishing.log.total=750;
  g.fishing.prism=true;
  for(const [kind,cost,bite] of [[0,0,30],[1,10,60],[2,19,80],[3,30,100]]){
    state.player.cash=407.603;
    state.player.energy=21;
    g.fishing.nets.fill(null);
    assert.equal(sea.cast(kind).length,9);
    assert.equal(Math.round(state.player.cash*1000),407603-cost*9000);
    haulNets(g,()=>(bite-.01)/100);
    assert.equal(g.fishing.haul.catches.length,9);
    if(bite===100)continue;
    g.fishing.nets.fill(null);
    sea.cast(kind,0);
    haulNets(g,()=>bite/100);
    assert.equal(g.fishing.haul.catches.length,0);
    assert.equal(Math.round(state.player.cash*1000),407603-cost*10000);
  }
});

test('neutral market net income increases by bait without eclipsing later crops',()=>{
  const ranges=[[8,10],[18,25],[35,45],[65,85]];
  for(const [kind,b] of baits.entries()){
    const grade=(mergeRates[0]*(100-b.uncommon)+mergeRates[1]*(b.uncommon-b.rare)+
      mergeRates[2]*(b.rare-b.epic)+mergeRates[3]*b.epic)/100;
    const value=species.reduce((sum,s)=>sum+s.base*s.chance[kind]/100,0);
    const profit=9*(b.bite/100*grade*value-b.cost);
    assert.ok(profit>ranges[kind][0] && profit<ranges[kind][1],b.name+' net '+profit);
  }
});

test('bait lasts one haul, expensive bait improves bite and rarity independently',()=>{
  const g={fishing:newFishery()};
  const {nets}=g.fishing;
  for(let i=0;i<6;i++)nets[i]={bait:i%3};
  const rolls=[.3,.6,.799,.03,.1,0,.1,0,0,.1,0,0,.1,0];
  haulNets(g,()=>rolls.shift());
  assert.deepEqual(nets.slice(0,6).map(n=>n?.grade),[undefined,undefined,3,1,2,2]);
  assert.equal(g.fishing.haul.catches.length,4);
  haulNets(g,()=>0);
  assert.equal(g.fishing.haul.casts,0);
  assert.equal(g.fishing.log.total,4);
  assert.equal(g.fishing.shark,undefined);
});

test('merged grades stay in the collection after sale and the final chart price is paid once',()=>{
  const {state,controller}=setup();
  state.activeFarmId=2;
  state.player.garden={enabled:true};
  state.player.playerLevel=17;
  const g=state.player.garden,sea=controller.fishing;
  for(let i=0;i<4;i++)sea.cast(0,i);
  haulNets(g,()=>.2);
  const [a,b,c]=sea.view().nets;
  assert.equal(sea.merge(a,a),false);
  const merged=sea.merge(a,b);
  assert.equal(merged.grade,1);
  assert.equal(sea.merge(merged,c),false);
  assert.equal(sea.merge(a,b),false);
  assert.equal(sea.sell(b),false);
  assert.deepEqual(sea.view().log.grades[a.fish],[0,1]);
  assert.equal(sea.view().log.total,4);
  state.player.day=17;
  const chart=fishHistory(merged,17);
  assert.equal(chart.length,10);
  assert.deepEqual(chart[0],{day:8,price:fishValue(merged,8)});
  assert.notEqual(chart[8].price,chart[9].price);
  const paid=chart.at(-1).price;
  assert.equal(sea.sell(merged),paid);
  assert.equal(sea.sell(merged),false);
  assert.equal(state.player.cash,100+paid);
  assert.deepEqual(salesSummary(state.player).rows,[{key:'fish:'+merged.fish,sold:1,earned:paid}]);
  assert.ok(state.player.playerXp>0);
  state.player.garden=structuredClone(g);
  assert.deepEqual(sea.view().log.grades[a.fish],[0,1]);
  assert.equal(sea.sell(c),false);
  for(let i=0;i<30;i++)haulNets(state.player.garden,()=>0);
  assert.equal(controller.raid(),null);
  assert.equal(sea.view().nets[2].id,c.id);
});

test('only successful catches unlock bait and both rewards survive reload',()=>{
  const {state,controller}=setup();
  state.activeFarmId=2;
  const sea=controller.fishing;
  state.player.garden={enabled:true,fishing:newFishery()};
  const g=state.player.garden;
  for(const [kind,total] of [[1,50],[2,500]]){
    g.fishing.log.total=total-1;
    assert.equal(sea.capacity(kind),0);
    assert.equal(sea.cast(kind,1),false);
    assert.deepEqual(sea.cast(0,1),[1]);
    haulNets(g,()=>.99);
    assert.equal(g.fishing.log.total,total-1);
    assert.equal(sea.cast(kind,1),false);
    sea.cast(0,1);
    haulNets(g,()=>.1);
    assert.equal(g.fishing.haul.unlock,baits[kind].name);
    assert.equal(g.fishing.log.total,total);
    g.fishing=structuredClone(g.fishing);
    assert.ok(sea.capacity(kind)>0);
    assert.ok(sea.cast(kind,kind+2));
    haulNets(g,()=>.99);
    assert.equal(g.fishing.haul.unlock,undefined);
    sea.sell(g.fishing.nets[1]);
  }
});

test('all eight species have the advertised bait odds and all grades have stable quotes',()=>{
  for(const kind of baits.keys()){
    const counts=species.map(()=>0);
    for(let i=0;i<10000;i++)counts[rollSpecies(kind,(i+.5)/10000)]++;
    assert.deepEqual(counts,species.map(f=>f.chance[kind]*100));
  }
  for(const fish of species.keys())for(const grade of tiers.keys()){
    const net={fish,grade},prices=fishHistory(net,54);
    assert.equal(prices.at(-1).price,fishValue(net,54));
    assert.deepEqual(prices.slice(1),fishHistory(net,55).slice(0,-1));
    assert.ok(prices.every(p=>p.price>0));
  }
  assert.equal(rollSpecies(2,.995),7);
  assert.notEqual(rollSpecies(1,.9999),7);
});

test('old boats keep the known grades from nets and the latest haul without double counting',()=>{
  const sea={nets:[{id:1,fish:1,grade:1},{bait:0}],haul:{catches:[{fish:1,grade:1},{fish:2,grade:0}]}};
  assert.deepEqual(fishingLog(sea),{total:2,grades:{1:[1],2:[0]}});
});

test('more time for orders before boarding, with no change to the first five levels',()=>{
  const curve=Array.from({length:31},(_,i)=>getXpToNextLevelAction(i+1,n=>n));
  assert.deepEqual(curve.slice(0,5),[30,42,50,56,60]);
  assert.equal(curve.slice(0,15).reduce((n,x)=>n+x,0),1003);
  assert.ok(curve.every((x,i)=>!i || x>curve[i-1]));
  assert.equal(curve[30],Math.round(70*1.085**15));
  const {state,controller,pair}=setup();
  pair();
  const before=controller.view().order;
  state.player.playerLevel=16;
  state.activeFarmId=controller.voyage();
  assert.equal(state.activeFarmId,2);
  assert.deepEqual(controller.view().order,before);
});

test('menu lessons wait for unlocks, persist separately, and highlight the new subpage',()=>{
  const {state,controller,pair}=setup();
  const hints=()=>menuHints(controller.view(),state.secondFarmPurchased);
  assert.deepEqual(hints(),{});
  pair();
  assert.deepEqual(Object.keys(hints()),['ledger']);
  state.player.playerLevel=3;
  assert.equal(hints().book.key,'crops');
  controller.visitMenu('ledger');
  controller.visitMenu('ledger');
  assert.deepEqual(state.player.garden.menuSeen,['ledger']);
  assert.deepEqual(Object.keys(hints()),['book']);
  controller.visitMenu('crops');
  state.player.playerLevel=5;
  assert.equal(hints().paint.key,'shop');
  controller.visitMenu('shop');
  state.player.playerLevel=7;
  Object.assign(state.player.garden,{companion:'cat',pets:{cat:{}}});
  assert.equal(hints().paint.key,'clothes');
  controller.visitMenu('clothes');
  state.player.playerLevel=16;
  state.activeFarmId=controller.voyage();
  assert.equal(hints().paint.key,'pets');
  assert.equal(hints().switch.key,'travel');
  assert.equal(hints().book,undefined);
  state.player.garden.fishing=newFishery();
  state.player.garden.fishing.log.total=1;
  assert.equal(hints().book.key,'fish');
  for(const key of ['fish','pets','travel'])controller.visitMenu(key);
  state.player.garden=structuredClone(state.player.garden);
  assert.deepEqual(hints(),{});
});

test('Lucky Dip prices unlocked crops, and all 1,000 tickets match the posted odds',()=>{
  const ladder=cropLadder(JSON.parse(readFileSync(new URL('../../../data/items.json',import.meta.url))).items);
  const grades=tiers.map(()=>0);
  for(let i=0;i<1000;i++)grades[tiers.indexOf(dipGrade(i/1000))]++;
  assert.deepEqual(grades,[650,250,80,18,2,0]);
  assert.deepEqual(grades.slice(0,-1),dipWeights);
  for(const [level,cost] of [[8,6.6],[17,44.8],[31,275.9]]){
    const seeds=ladder.slice(0,level).map(item=>({item,cost:0}));
    const garden={dip:{count:1}};
    assert.equal(dipOffer({garden,seeds,level}).cost,cost);
    assert.equal(dipOffer({garden,seeds,level,aboard:true}),null);
  }
  assert.deepEqual([0,9,10,50,250,1000].map(crowRank),[0,0,1,2,3,4]);
});

test('Lucky Dip commits the free draw once, guards stale offers and permits a last-G roll',()=>{
  const rolls=[.999,.999,.999,.999];
  const {controller,state,quote}=setup({random:()=>rolls.shift()});
  state.unlockedShopItems[2]=true;
  Object.assign(state.player,{garden:{enabled:true},energy:0,cash:0,playerLevel:7});
  const offer=()=>dipOffer(controller.view());
  state.gridUnlocked[23]=state.gridUnlocked[24]=state.gridUnlocked[25]=true;
  assert.equal(offer(),null);
  assert.equal(controller.dip(24,{}),false);
  state.player.playerLevel=12;
  const free=offer();
  assert.equal(controller.dip(16,free),false);
  state.activeFarmId=2;
  assert.equal(controller.dip(24,free),false);
  state.activeFarmId=1;
  state.runtimeFlags.isSellBatchInFlight=true;
  assert.equal(controller.dip(24,free),false);
  state.runtimeFlags.isSellBatchInFlight=false;
  state.gridWateredDay[24]=state.player.day;
  assert.equal(controller.dip(24,free).cost,0);
  assert.equal(quote(24).item.name,'Tomato');
  assert.equal(quote(24).rarity,'legendary');
  assert.equal(quote(24).farmMultiplier,1);
  assert.equal(controller.dip(23,free),false);
  const paid=offer();
  assert.equal(controller.dip(23,paid),false);
  state.player.cash=paid.cost;
  assert.equal(controller.dip(24,paid),false);
  assert.equal(controller.move(quote(24),25),true);
  assert.equal(controller.dip(23,paid).cost,paid.cost);
  assert.equal(state.player.cash,0);
  assert.equal(state.player.energy,0);
  assert.equal(state.player.playerXp,0);
  assert.equal(state.player.garden.dip.spent,paid.cost);
  assert.deepEqual(state.player.garden.collection[2],['legendary']);
  state.player.garden=JSON.parse(JSON.stringify(state.player.garden));
  assert.equal(offer().count,2);
  assert.equal(controller.merge(quote(23),quote(25)),'mythic');
  assert.equal(quote(25).buyPrice,paid.cost);
  assert.equal(controller.move(quote(25),24),false);
  state.player.day++;
  assert.equal(controller.move(quote(25),24),true);
  assert.equal(quote(24).farmMultiplier,2);
  assert.equal(dipSummary(state).pending,2);
  assert.deepEqual(state.gridPlacedMeta[24].dipPart,{bags:2,cost:paid.cost,share:1});
  assert.deepEqual(rolls,[]);
});

test('a mixed Lucky Dip merge credits half the actual order once without inflating sales',()=>{
  const {state,controller,quote,pair}=setup();
  pair();
  state.player.playerLevel=12;
  ensureSalesLedger(state);
  assert.equal(dipSummary(state),null);
  state.gridUnlocked[17]=true;
  assert.equal(controller.dip(17,dipOffer(controller.view())).cost,0);
  assert.equal(controller.merge(quote(17),quote(23)),'uncommon');
  const order=quote(23);
  assert.equal(controller.deliver(order).price,.065);
  assert.equal(controller.deliver(order),false);
  const result=dipSummary(JSON.parse(JSON.stringify(state)));
  assert.equal(result.pending,0);
  assert.equal(result.net,.0325);
  assert.deepEqual(result.win,{net:.0325,itemId:4,grade:'uncommon',stolen:false});
  assert.equal(result.loss,undefined);
  assert.equal(salesSummary(state.player).earned,.065);
});

test('old bag receipts stay unknown, a new theft records only the price paid',()=>{
  const {state,controller}=setup();
  Object.assign(state.player,{playerLevel:12,garden:{enabled:true,dip:{count:4,spent:3}}});
  state.unlockedShopItems[2]=true;
  state.gridUnlocked[23]=true;
  const {cost}=controller.dip(23,dipOffer(controller.view()));
  assert.ok(cost>0);
  const held=dipSummary({...state,...state.farms[2],activeFarmId:2});
  assert.equal(held.spent,3+cost);
  assert.equal(held.pending,1);
  assert.equal(held.loss,undefined);
  assert.equal(controller.rest(),'dawn');
  assert.equal(controller.rest(),'dawn');
  assert.equal(controller.rest(),'raid');
  const target=controller.raid();
  assert.equal(controller.resolveRaid(target,false).itemId,4);
  assert.equal(controller.resolveRaid(target,false),false);
  const result=dipSummary(state);
  assert.equal(result.net,null);
  assert.equal(result.missing,4);
  assert.equal(result.pending,0);
  assert.equal(result.settled,1);
  assert.equal(result.returned,0);
  assert.deepEqual(result.loss,{net:-cost,itemId:4,grade:'common',stolen:true});
  assert.equal(salesSummary(state.player).sold,0);
});

test('Lucky Dip distinguishes a terrible legendary, a jackpot and a twin',()=>{
  const carrot={grade:'legendary',cost:44.8,item:{name:'Carrot',id:4},count:2,losses:1,spent:44.8};
  assert.equal(dipReaction(carrot,1.333,false,140).face,'blank');
  assert.equal(dipReaction({...carrot,grade:'common'},.02,false,140).face,'rage');
  assert.equal(dipReaction(carrot,1.333,true,140).mood,'awe');
  assert.equal(dipReaction({...carrot,item:{name:'Broccoli'}},3333,false,140).face,'rich');
  const late={...carrot,grade:'common',item:{name:'Mango'},cost:9000,spent:18000};
  assert.notEqual(dipReaction(late,2300,false,140).face,'rich');
  for(const name of ['flap','rustle','charge','burst','dud']){
    const samples=renderFarmCue(name,24000);
    assert.ok(samples.some(v=>v>.04) && samples.every(v=>Math.abs(v)<1));
  }
});

test('every market chapter has playable shots and a distinct title',()=>{
  assert.equal(new Set(Object.values(skills).map(s=>s.level)).size,7);
  assert.equal(new Set(marketStory.map(c=>c.title)).size,50);
  const actors=new Set('hello watering excited wrong ghost squint maniac horror welcome seedling greedy analyst nervous angry awe champion Bea Mina Rowan Mum Crow'.split(' '));
  marketStory.forEach((chapter,i)=>{
    assert.equal(chapter.shots.length,[0,31,49].includes(i)?5:i===7?8:3);
    const frames=[...chapter.shots];
    const skill=skillAt(i+1);
    if(skill) frames.push(['champion',skill.tip]);
    frames.forEach(([actor,text,expression],shot)=>{
      if(expression) assert.ok(actor==='Mum' && (actors.has(expression) || expression==='crab') ||
        actor==='Rowan' && expression==='smug',expression);
      assert.ok(actors.has(actor),actor);
      assert.ok(text.length && text.length<=76,text);
      let pixels=0;
      paintStage({fillRect(...args){
        assert.ok(this.fillStyle && args.every(Number.isFinite));
        pixels++;
      }},chapter,i+1,shot,5);
      assert.ok(pixels>100);
    });
  });
});

test('each crop maps to one story chapter and all garden timings preserve the old carrot',()=>{
  const {items}=JSON.parse(readFileSync(new URL('../../../data/items.json',import.meta.url)));
  const ladder=cropLadder(items);
  assert.equal(ladder.length,marketStory.length);
  assert.deepEqual(ladder.slice(0,8).map(c=>c.name),['Carrot','Tomato','Onion','Potato','Radish','Garlic','Spinach','Corn']);
  assert.deepEqual(ladder.slice(0,5).map(gardenDays),[6,3,4,5,2]);
  const {state}=setup();
  const growth=()=>getPlantGrowthProgressWithFertiliser(state,state.items[1],24).daysLeft;
  state.gridPlacedMeta[24]={gardenSeed:true};
  assert.equal(growth(),6);
  state.gridPlacedMeta[24].gardenDays=3;
  assert.equal(growth(),3);
  state.gridPlacedMeta[24]=JSON.parse(JSON.stringify(state.gridPlacedMeta[24]));
  assert.equal(growth(),3);
  state.gridPlacedMeta[24]={};
  assert.equal(growth(),6);
});

test('a higher grade satisfies an order at the quoted premium, with the cheapest match first',()=>{
  const {controller,state,pair,quote}=setup();
  pair();
  state.gridRarity[23]='rare';
  state.gridRarity[25]='uncommon';
  const matches=controller.view().matches;
  assert.deepEqual(matches.map(p=>p.index),[25,23]);
  assert.equal(matches[0].payout,.065);
  assert.equal(matches[1].payout,.16);
  const q=quote(23);
  assert.equal(controller.deliver(q).price,.16);
  assert.equal(controller.deliver(q),false);
  assert.equal(state.player.cash,.16);
  assert.equal(state.gridItems[25],4);
  assert.equal(controller.view().order.crop,2);
  assert.equal(controller.view().order.price,.144);
});

test('a pending request survives new levels and old farm unlocks stay available',()=>{
  const {state}=setup();
  state.player.garden={tomato:true,potato:true,deliveries:2};
  syncGoalLockedShopUnlocksAction(state,null,null,()=>{});
  assert.equal(state.unlockedShopItems[2],true);
  assert.equal(state.unlockedShopItems[5],true);
  const crops=cropLadder(state.items);
  assert.equal(gardenRequest(state.player.garden,crops).price,3);
  const g={deliveries:2,requestCrop:4};
  assert.deepEqual(gardenRequest(g,crops.slice(0,2)),gardenRequest(g,crops));
});

test('chart preserves precise prior quotes and settles at the displayed value',()=>{
  const {state,quote,pair}=setup();
  pair();
  state.shop[0].price=.91765;
  upsertCurrentMarketHistorySnapshotAction(state,()=>true);
  const last=quote(23);
  state.player.day++;
  state.shop[0].price=1.1345;
  upsertCurrentMarketHistorySnapshotAction(state,()=>true);
  const now=quote(23);
  assert.deepEqual(chartPoints(state.marketHistory,2,now),[{day:1,price:last.sellNow},{day:2,price:now.sellNow}]);
  assert.equal(gardenMoney(now.sellNow),'23 G');
  for (const name of ['merge','crow','crunch','purr','yip']) assert.ok(renderFarmCue(name,24000).every(v=>Math.abs(v)<1));
});

test('Prism needs both the catch milestone and a one-time license',()=>{
  const {state,controller}=setup();
  state.activeFarmId=2;
  const sea=controller.fishing;
  const fishing=newFishery();
  state.player.garden={enabled:true,fishing};
  fishing.log.total=749;
  state.player.cash=630;
  assert.equal(sea.buyLicense(3),false);
  fishing.log.total++;
  assert.equal(sea.capacity(3),0);
  state.player.cash=599;
  assert.equal(sea.buyLicense(3),false);
  state.player.cash=630;
  assert.equal(sea.buyLicense(3),true);
  state.player.garden.fishing=structuredClone(fishing);
  assert.equal(sea.capacity(3),1);
  assert.deepEqual(sea.cast(3,0),[0]);
  assert.equal(state.player.cash,0);
  state.player.cash=3000;
  assert.equal(sea.buyLicense(3),false);
  assert.equal(state.player.cash,3000);
});

test('the story grants exactly one free companion and the shop charges for the other',()=>{
  const {state,controller}=setup();
  const care=controller.careForPet;
  Object.assign(state.player,{cash:0,playerLevel:6});
  assert.equal(care('dog','gift',0),false);
  state.player.playerLevel=7;
  assert.equal(care('dog','gift',0),true);
  // A save from before the unlock moved can still use its companion.
  state.player.playerLevel=2;
  assert.equal(care('dog','meal',1),true);
  state.player.playerLevel=7;
  assert.equal(care('cat','gift',0),false);
  state.player.cash=5000;
  assert.equal(care('cat','adopt',0),false);
  Object.assign(state.player,{playerLevel:16,cash:4999});
  assert.equal(care('cat','adopt',0),false);
  state.player.cash++;
  assert.equal(care('cat','adopt',0),true);
  assert.equal(state.player.cash,0);
  assert.equal(care('dog','switch',1),true);
});

test('pet episodes fit the dialogue box and can play before the rescue',()=>{
  for(const kind of Object.keys(pets)){
    const episodes=[
      ...gifts.map((_,step)=>petChapter(kind,step)),
      ...adventures.map(({level})=>adventure(kind,level))
    ];
    for(const {title,shots} of episodes){
      for(const [speaker,line] of shots){
        assert.notEqual(speaker,'Mum',title+' requires a rescue first');
        assert.ok(line.trim() && line.length<=76,title+' / '+line);
      }
    }
  }
});

test('midnight waits for twins, marks either drag direction and keeps the lunar quote after dawn',()=>{
  for(const [a,b] of [[23,25],[25,23]]){
    const {controller,state,pair,quote}=setup();
    pair();
    Object.assign(state.player,{day:19,playerLevel:9});
    assert.equal(controller.midnight(),false);
    state.player.day++;
    assert.equal(controller.midnight(),true);
    assert.equal(controller.midnight(),false);
    assert.equal(state.player.garden.moonPlot,23);
    assert.equal(controller.merge(quote(a),quote(b)),'uncommon');
    assert.equal(quote(b).sellNow,.2);
    assert.equal(state.player.garden.moonFinds,1);
    state.gridPlacedMeta=structuredClone(state.gridPlacedMeta);
    state.player.day++;
    assert.equal(quote(b).sellNow,.2);
    assert.equal(chartPoints([{day:20,prices:{4:2}}],21,quote(b))[0].price,.4);
    state.player.day+=7;
    assert.equal(controller.midnight(),false);
  }
});

test('each extreme portrait gets one story beat, with no two in the same scene',()=>{
  const special=['horror','squint','maniac','ghost','smug','crab','spit','deadpan'];
  const used=[];
  const stories=[...marketStory,...midnightScenes('Biscuit').map(([title,...shots])=>({title,shots}))];
  for(const kind of Object.keys(pets)){
    stories.push(...gifts.map((_,i)=>petChapter(kind,i)),...adventures.map(a=>adventure(kind,a.level)));
  }
  for(const {title,shots} of stories){
    const faces=shots.flatMap(([actor,line,expression])=>{
      assert.ok(line.length<=76,line);
      return [actor,expression].filter(key=>special.includes(key));
    });
    assert.ok(faces.length<=1,title);
    used.push(...faces);
  }
  assert.deepEqual(used.sort(),special.sort());
});

test('all 50 crops increase in cost and value, and grade-based orders sit between normal and hot markets',()=>{
  const {items}=JSON.parse(readFileSync(new URL('../../../data/items.json',import.meta.url)));
  const ladder=cropLadder(items);
  let previous=-1,previousCost=-1;
  for(const [i,item] of ladder.entries()){
    const common=item.price*gardenScale(item)*mergeRates[0];
    const cost=seedPrice(item,i+1,ladder);
    assert.ok(common>previous && cost>previousCost && cost<common,item.name);
    assert.ok(seedPrice(item,i+2,ladder)<=cost);
    if(i<3)assert.equal(Math.round(common*1000),[20,120,480][i]);
    for(const [rank,grade] of tiers.entries()){
      const normal=common*mergeRates[rank]/mergeRates[0];
      const offer=orderPrice(item,grade);
      assert.ok(Math.abs(offer-normal*1.2)<.00051,item.name+' '+grade);
      assert.ok(offer>normal && offer<normal*1.25);
    }
    previous=common;
    previousCost=cost;
  }
});

test('new and returning gardens show and charge the regular price on the first and next planting',()=>{
  const ladder=cropLadder(JSON.parse(readFileSync(new URL('../../../data/items.json',import.meta.url))).items);
  const noop=()=>{};
  for(const [i,item] of ladder.entries()){
    const {state,controller}=setup();
    state.items=ladder;
    state.shop=ladder.map(({id,price})=>({itemId:id,price}));
    state.unlockedShopItems[item.id]=true;
    state.weather={id:'rain'};
    Object.assign(state.player,{garden:{enabled:true},playerLevel:i+1,cash:100000});
    const regular=seedPrice(item,i+1,ladder);
    if(i<4)assert.equal(Math.round(regular*1000),[0,80,350,720][i]);
    for(const cellIndex of [23,25]){
      if(cellIndex===25)state.player.garden.triedSeeds={[item.id]:true};
      const quoted=controller.view().seeds.find(s=>s.item.id===item.id).cost;
      assert.equal(quoted,regular,item.name);
      const before=state.player.cash;
      state.gridUnlocked[cellIndex]=true;
      purchaseAndPlaceSelectedAction({state,cellIndex,selectedShopItemId:item.id,gardenPlant:true,
        isShopItemUnlocked:()=>true,getFreePurchaseCount:()=>0,consumeEnergy:()=>true,registerDayAction:noop,
        setSelectedGridCellIndex:noop,awardPlayerXp:noop,xpRewards:{plant:2},updateNetWorth:noop,
        evaluateGoals:noop,saveState:noop,addMessage:noop,renderAll:noop,getTileCenter:()=>null,pulseHud:noop,getHudCenters:()=>[]});
      assert.equal(state.player.cash,before-quoted);
      assert.equal(state.gridPurchasePrice[cellIndex],regular);
      assert.equal(state.gridWateredDay[cellIndex],state.player.day);
      assert.equal(state.gridWateredCount[cellIndex],1);
    }
  }
});

test('garden rain shares the field resolution, stops on clear days and stays still in reduced motion',t=>{
  const frames=[];
  const ctx={clearRect(){frames.push([]);},fillRect(...args){frames.at(-1).push(args);}};
  const canvas={hidden:true,height:120,getContext:()=>ctx};
  const rain=createGardenRain(canvas);
  const timers=t.mock.method(globalThis,'setInterval',()=>42);
  const stops=t.mock.method(globalThis,'clearInterval',()=>{});
  rain(true,120,true);
  assert.equal(canvas.hidden,false);
  assert.ok(frames[0].length>20);
  assert.equal(timers.mock.callCount(),0);
  rain(true,132,false);
  rain(true,132,false);
  assert.equal(canvas.height,132);
  assert.deepEqual(frames[1][0],[0,0,160,132]);
  assert.equal(timers.mock.callCount(),1);
  rain(false);
  assert.equal(canvas.hidden,true);
  assert.equal(stops.mock.callCount(),1);
});

test('all garden quotes use the same economy even without placement metadata',()=>{
  const {state,pair}=setup();
  pair();
  const crops=cropLadder(JSON.parse(readFileSync(new URL('../../../data/items.json',import.meta.url))).items);
  assert.equal(crops.length,50);
  for(const item of crops)for(const [rank,grade] of tiers.entries())for(const market of [.65,1,1.45]){
    state.items=[item];
    state.gridItems[23]=item.id;
    state.shop=[{itemId:item.id,price:item.price*market}];
    for(const meta of [null,{gardenSeed:true},{merged:true}]){
      state.gridPlacedMeta[23]=meta;
      const q=getGridCellSellSnapshotAction({state,cellIndex:23,getPlantGrowthState:()=>({isGrown:true}),
        getGridRarity:()=>grade,getActiveFarmSellMultiplier:()=>1});
      const expected=item.price*gardenScale(item)*mergeRates[rank]*market;
      assert.ok(Math.abs(q.sellNow-expected)<1e-8,item.name+' '+grade);
      assert.equal(chartPoints([],1,q)[0].price,q.sellNow);
    }
  }
});

test('old fertilised plots cannot roll a merge-only grade or reroll after saving',()=>{
  const {state,pair}=setup();
  pair();
  let saves=0;
  const growth=createGrowthRuntimeController({state,normalizeRarity:r=>r,saveState:()=>saves++,
    rollRarity:rolls=>{
      assert.deepEqual(rolls.map(r=>r.rarity),tiers.slice(0,3));
      assert.equal(rolls.reduce((sum,r)=>sum+r.weight,0),100);
      assert.equal(rolls[2].weight,7);
      return 'rare';
    }});
  state.gridRarity[23]=null;
  state.gridPlacedMeta[23]={fertiliser:{stacks:{quality:1}}};
  assert.equal(growth.assignGridRarity(23),'rare');
  assert.equal(growth.assignGridRarity(23),'rare');
  assert.equal(saves,1);
});

test('only expansion grants cash, and shop items and bait never credit the buyer',()=>{
  assert.equal(DEFAULT_DATA.player.cash,0);
  assert.deepEqual(DEFAULT_DATA.goals.filter(g=>g.reward?.cashBonus).map(g=>[g.id,g.reward.cashBonus]),[['steady-expander',.04]]);
  for(const item of Object.values(shelves).flat())assert.ok(Number.isFinite(item.price) && item.price>=0,item.id);
  for(const bait of baits)assert.ok(bait.cost>=0 && (bait.license??0)>=0);
  for(const quantity of [-1,0,1.1,NaN,Infinity]){
    buyItemAction({quantity});
    sellItemAction({quantity});
  }
});

test('all fish species and grades pay the chart once, within the tide range',()=>{
  const {state,controller,pair}=setup();
  pair();
  state.activeFarmId=2;
  const sea=state.player.garden.fishing=newFishery();
  for(const [fish,entry] of species.entries())for(const grade of tiers.keys()){
    const net=sea.nets[0]={id:++sea.serial,fish,grade};
    const normal=entry.base*mergeRates[grade];
    for(const {price} of fishHistory(net,365))assert.ok(price>=normal*.64-.00051 && price<=normal*1.36+.00051);
    const expected=fishHistory(net,state.player.day).at(-1).price;
    const before=state.player.cash;
    assert.equal(controller.fishing.sell(net),expected);
    assert.equal(controller.fishing.sell(net),false);
    assert.equal(state.player.cash,before+expected);
  }
});

test('Day 9 onion delivery pays 1440 G and a single 40 G expansion bonus even with stale goals',async t=>{
  const current=JSON.parse(readFileSync(new URL('../../../data/goals.json',import.meta.url)));
  assert.deepEqual(current.goals,DEFAULT_DATA.goals);
  const old=structuredClone(current.goals);
  const obsolete={'diversified-grower':40,'steady-expander':110,'premium-first-harvest':500,
    'unlock-tier2-first-expansion':180,'unlock-tier3-growth':300,'unlock-tier4-elite':750};
  for(const [id,amount] of Object.entries(obsolete))old.find(g=>g.id===id).reward.cashBonus=amount;
  let payload={goals:old};
  t.mock.method(globalThis,'fetch',async path=>({
    ok:path.startsWith('data/goals.json'),json:async()=>payload
  }));
  const fallback=structuredClone(DEFAULT_DATA);
  await loadJSONDataIntoDefaults(fallback);
  assert.deepEqual(fallback.goals,current.goals);
  payload={...current,goals:old};
  await loadJSONDataIntoDefaults(fallback);
  assert.deepEqual(fallback.goals,current.goals);
  payload=current;
  const fresh=structuredClone(DEFAULT_DATA);
  fresh.goals[0].title='test';
  await loadJSONDataIntoDefaults(fresh);
  assert.deepEqual(fresh.goals,current.goals);
  const noop=()=>{};
  const evaluateGoals=()=>evaluateGoalsAction({
    state,getGoalProgress:()=>({percent:100}),addMessage:noop,awardPlayerXp:noop,
    XP_REWARDS:{goal:20},enqueueGoalCelebration:noop,saveState:noop,updateToolButtons:noop,updateCursorForTool:noop,
    applyGoalReward:goal=>applyGoalRewardAction({state,goal,updateNetWorth:noop}),
    doesGoalMeetCondition:goal=>doesGoalMeetConditionAction({goal,getGoalConditions:getGoalConditionsAction,
      doesConditionMeet:condition=>doesConditionMeetAction({condition,getGoalMetricValue:metric=>
        getGoalMetricValueAction({state,metric,getUnlockedTileCountForFarm:()=>state.gridUnlocked.filter(Boolean).length})})})
  });
  const {state,controller,pair,quote}=setup({evaluateGoals});
  pair();
  state.goals=mergeGoalsWithDefaults(old,fallback.goals).goals;
  assert.deepEqual(state.goals,current.goals);
  state.goalsClaimed=Object.fromEntries(old.filter(g=>g.id!=='steady-expander').map(g=>[g.id,true]));
  state.goalFlags={};
  state.items.push({id:6,name:'Onion',type:'produce',price:2,growDays:6});
  state.shop.push({itemId:6,price:2});
  state.unlockedShopItems[6]=true;
  Object.assign(state.player,{cash:.093,day:9,playerLevel:3});
  Object.assign(state.player.garden,{deliveries:2,requestCrop:6});
  state.gridItems[23]=6;
  state.gridRarity[23]='uncommon';
  assert.equal(controller.deliver(quote(23)).price,1.44);
  assert.equal(state.goalsClaimed['steady-expander'],true);
  assert.equal(evaluateGoals(),0);
  assert.equal(gardenMoney(state.player.cash),'1,573 G');
  assert.equal(gardenMoney(salesSummary(state.player).earned),'1,440 G');
});

test('ledger keeps gross sales across days and reloads, ignoring spending and unsold catches',()=>{
  const {state,controller,pair,quote}=setup();
  pair();
  ensureSalesLedger(state);
  const market=createDayEconomyController({state});
  market.registerSaleEvent('Carrot',.01985,1);
  market.registerSaleEvent('Tomato',.25025,2);
  controller.merge(quote(23),quote(25));
  controller.deliver(quote(25));
  state.activeFarmId=2;
  const sea=state.player.garden.fishing=newFishery();
  sea.nets[0]={id:1,fish:0,grade:1};
  sea.nets[1]={id:2,fish:3,grade:0};
  const paid=controller.fishing.sell(sea.nets[0]);
  state.player.cash=0;
  for(let day=1;day<=30;day++)recordDaySummary(state,{day,itemsSold:0,salesTotal:0});
  const loaded=JSON.parse(JSON.stringify(state));
  ensureSalesLedger(loaded);
  const summary=salesSummary(loaded.player);
  assert.equal(summary.incomplete,false);
  assert.equal(summary.sold,5);
  assert.equal(summary.rows.length,3);
  assert.ok(Math.abs(summary.earned-(.01985+.25025+.065+paid))<1e-10);
  assert.equal(summary.rows.find(r=>r.key==='item:4').sold,2);
  assert.equal(loaded.player.cash,0);
  assert.equal(loaded.totalItemsSold,3,'the legacy market counter is unchanged by orders and fish');
});

test('old receipts import once and missing earnings stay unknown',()=>{
  const {state}=setup();
  Object.assign(state,{totalItemsSold:8,daySalesCount:1,daySalesTotal:.13,
    dayTopSale:{itemName:'Tomato',quantity:1,value:.13},daySummaryHistory:[{day:7,itemsSold:3,salesTotal:.06}]});
  // Six catches and two merges leave four fish, one still in a net.
  state.player.garden={deliveries:2,fishing:{serial:8,log:{total:6},nets:[{id:8},{bait:0}]}};
  ensureSalesLedger(state);
  const before=salesSummary(state.player);
  assert.equal(before.sold,8+2+3);
  assert.equal(before.incomplete,true);
  assert.equal(before.earned,.19);
  assert.equal(before.rows.find(r=>r.key==='oldMarket').sold,4);
  assert.equal(before.rows.find(r=>r.key==='oldFish').sold,3);
  assert.equal(before.rows.find(r=>r.key==='oldOrders').sold,2);
  const loaded=JSON.parse(JSON.stringify(state));
  ensureSalesLedger(loaded);
  assert.deepEqual(salesSummary(loaded.player),before);
  createDayEconomyController({state:loaded}).registerSaleEvent('Carrot',.02);
  assert.equal(salesSummary(loaded.player).sold,14);
  assert.equal(gardenMoney(salesSummary(loaded.player).earned),'210 G');
});

test('completing the whole milestone catalogue pays 40 G in total, including after reload',()=>{
  const noop=()=>{};
  const {state,pair}=setup();
  pair();
  Object.assign(state,{goals:structuredClone(DEFAULT_DATA.goals),goalsClaimed:{},goalFlags:{},
    store:structuredClone(DEFAULT_DATA.store),freePurchasesByItem:{}});
  function completeAll(save){
    return evaluateGoalsAction({state:save,getGoalProgress:()=>({percent:100}),doesGoalMeetCondition:()=>true,
      applyGoalReward:goal=>applyGoalRewardAction({state:save,goal,updateNetWorth:noop,TOOL_LIST:['watering'],
        getFreePurchaseCount:id=>save.freePurchasesByItem[id]??0}),
      addMessage:noop,awardPlayerXp:noop,XP_REWARDS:{goal:20},enqueueGoalCelebration:noop,
      saveState:noop,updateToolButtons:noop,updateCursorForTool:noop});
  }
  assert.equal(completeAll(state),state.goals.length);
  assert.equal(state.player.cash,.04);
  assert.deepEqual(state.freePurchasesByItem,{2:4,5:4});
  const loaded=JSON.parse(JSON.stringify(state));
  assert.equal(completeAll(loaded),0);
  assert.equal(loaded.player.cash,.04);
});
