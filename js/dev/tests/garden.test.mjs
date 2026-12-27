import { createGoalCelebrationController } from '../../ui/goal_celebration_controller.js';
import { skills, skillAt, lanternRate, beside } from '../../sim/garden_unlocks.js';
import { paintStage } from '../../ui/garden_stage.js';
import { cultivars, drawGrowingCrop } from '../../ui/garden_growth_art.js';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gardenRequest, marketStory } from '../../content/garden_story.js';
import { awardPlayerXpAction, getXpToNextLevelAction } from '../../controllers/player_progress_controller.js';
import { syncGoalLockedShopUnlocksAction } from '../../controllers/shop_market_controller.js';
import { chartPoints, upgrade, tiers, mergeRates, seedPrice, holdRisk, cropLadder, gardenDays } from '../../sim/garden_board.js';
import { recordGardenSale, gardenProgress } from '../../state/garden_bonus.js';
import { createGardenController } from '../../controllers/garden_controller.js';
import { createEmptyFarmStateForGrid } from '../../state/farm_state.js';
import { beginOpening, takeIntroCropMeta } from '../../state/opening_state.js';
import { getPlantGrowthProgressWithFertiliser } from '../../controllers/fertiliser_controller.js';
import { getGridCellSellSnapshotAction } from '../../controllers/grid_interaction_controller.js';
import { upsertCurrentMarketHistorySnapshotAction } from '../../state/market_history_state.js';
import { gardenMoney } from '../../ui/garden_money.js';
import { renderFarmCue } from '../../fx/farm_sound.js';
import { tryApplyGrowthAccelerationBonus } from '../../controllers/watering_infrastructure.js';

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

function setup({waterXp=0,onExhausted}={}) {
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
    registerDayAction:()=>{},evaluateGoals:()=>{},updateNetWorth:()=>{},soundWater:()=>{},
    plant:(id,i)=>{state.player.energy--;state.gridItems[i]=id;state.gridPlacedMeta[i]={gardenSeed:true};},
    water:i=>{watered.push(i);state.player.energy--;state.gridWateredDay[i]=state.player.day;state.gridWateredCount[i]++;if (waterXp) awardPlayerXp(waterXp);},
    onExhausted,canRest:()=>true,nextDay:()=>{state.player.day++;state.player.energy=state.player.energyMax;},random:()=>0
  });
  const quote = i=>controller.view().plots.find(p=>p.index===i)?.quote;
  function pair() {
    beginOpening(state,farm);
    recordGardenSale(state,{itemId:4,sellNow:1.2});
    assert.equal(state.unlockedShopItems[2],undefined);
    awardPlayerXp(30);
  }
  return {state,controller,watered,quote,pair};
}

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
  assert.deepEqual(controller.view().seeds.map(s=>s.cost),[0,.8]);
  assert.equal(seedPrice(state.items[2]),1.2);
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
  assert.equal(quote(25).sellNow,3);
  assert.notEqual(quote(25).instanceId,b.instanceId);
  assert.equal(controller.merge(a,b),false);
  assert.equal(state.gridItems[23],null);
  assert.equal(controller.deliver(b),false);
  const reward=quote(25);
  assert.equal(controller.deliver(reward).name,'Bea');
  assert.equal(controller.deliver(reward),false);
  assert.equal(state.player.cash,4.5);
  assert.equal(state.unlockedShopItems[5],undefined);
  assert.equal(state.player.playerXp,21);
  assert.equal(controller.view().xpLeft,14);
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
    assert.equal(quote(25).sellNow,mergeRates[i]);
  }
  assert.equal(state.gridUnlocked.filter(Boolean).length,5);
  assert.equal(state.player.garden.trophy,true);
  assert.equal(upgrade(quote(25),{...quote(25),instanceId:'another'}),null);
  state.player.cash=10;
  gardenProgress(state);
  assert.equal(state.gridUnlocked.filter(Boolean).length,9);
  state.player.cash=1000;
  gardenProgress(state);
  assert.equal(state.secondFarmPurchased,true);
  assert.equal(state.farms[2].gridUnlocked.filter(Boolean).length,9);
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
  assert.equal(state.player.garden.biggestLoss,1200);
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
  assert.equal(controller.view().matches[0].payout,4.5);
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

test('every market chapter has three playable shots and a distinct title',()=>{
  assert.equal(new Set(Object.values(skills).map(s=>s.level)).size,7);
  assert.equal(new Set(marketStory.map(c=>c.title)).size,31);
  const actors=new Set('hello watering excited wrong welcome seedling greedy analyst nervous angry awe champion Bea Mina Rowan Mum Crow'.split(' '));
  marketStory.forEach((chapter,i)=>{
    assert.equal(chapter.shots.length,3);
    const frames=[...chapter.shots];
    const skill=skillAt(i+1);
    if(skill) frames.push(['champion',skill.tip]);
    frames.forEach(([actor,text,expression],shot)=>{
      if(expression) assert.ok(actor==='Mum' && actors.has(expression),expression);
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
  assert.equal(matches[0].payout,4.5);
  assert.equal(matches[1].payout,12);
  const q=quote(23);
  assert.equal(controller.deliver(q).price,12);
  assert.equal(controller.deliver(q),false);
  assert.equal(state.player.cash,12);
  assert.equal(state.gridItems[25],4);
  assert.equal(controller.view().order.crop,2);
});

test('a pending request survives new levels and old farm unlocks stay available',()=>{
  const {state}=setup();
  state.player.garden={tomato:true,potato:true,deliveries:2};
  syncGoalLockedShopUnlocksAction(state,null,null,()=>{});
  assert.equal(state.unlockedShopItems[2],true);
  assert.equal(state.unlockedShopItems[5],true);
  const crops=cropLadder(state.items);
  assert.equal(gardenRequest(state.player.garden,crops).price,13);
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
  assert.equal(gardenMoney(now.sellNow),'1,361 G');
  for (const name of ['merge','crow']) assert.ok(renderFarmCue(name,24000).every(v=>Math.abs(v)<1));
});
