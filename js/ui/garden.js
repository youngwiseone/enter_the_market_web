import { currentFrenzy } from '../sim/garden_frenzy.js?v=161';
import { payoutLine,payday } from '../content/garden_fortune.js?v=161';
import { shelves } from '../content/garden_style.js?v=161';
import { installFishing } from './garden_fishing.js?v=161';
import { installBoutique,previewReward } from './garden_shop.js?v=161';
import { getHarvestImagePath } from '../content/resource_paths.js';
import { playGardenRoll } from './garden_roll.js?v=161';
import { goldAmount, gardenMoney as money } from './garden_money.js?v=131';
import { drawLandscape,plantSprite } from './garden_landscape.js?v=161';
import { shopLevel,petStats } from '../content/garden_extras.js?v=151';
import { launch } from './garden_pet_defense.js?v=161';
import { playOpening } from './market_opening.js?v=146';
import { startRaid } from './garden_crow.js?v=161';
import { pixelBlast } from './garden_blast.js?v=161';
import { growthSprite } from './garden_growth_art.js?v=161';
import { gardenBurst } from './garden_particles.js?v=130';
import { pose,pour,flight } from './garden_motion.js?v=153';
import { createGardenRain } from './garden_rain.js?v=154';
import { showLedger } from './garden_ledger.js?v=161';
import { createMenuGuide } from './garden_menu.js?v=161';
import { crowIcon,moonIcon } from './garden_pixels.js?v=134';
import { installPostcards } from './garden_record.js?v=161';
import { skills, skillAt } from '../sim/garden_unlocks.js?v=157';
import { marketStory } from '../content/garden_story.js?v=161';
import { patch, tiers, upgrade, gardenDays } from '../sim/garden_board.js?v=161';
import { el,say,icon,portrait,drawChart,scene,demonstrate,guestPosition } from './garden_display.js?v=161';
import { playScene,playChapter,chooseCompanion,playMidnight } from './garden_cinema.js?v=161';
import { pets,petLevel } from '../content/garden_pets.js?v=153';
import { installPets } from './garden_pets.js?v=161';
import { paintBay } from './garden_ferry.js';
import { installCollection } from './garden_collection.js?v=161';
import { bindGardenDrag,markDrop } from './garden_drag.js?v=153';
import { dipLevel,crowRank } from '../sim/garden_dip.js?v=161';
import { offerDip,dipReaction } from './garden_dip.js?v=161';
import { playDip } from './garden_dip_show.js?v=161';
import { raidIcon } from './garden_dip_art.js?v=161';

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const bed = i => el('beds').querySelector('[data-plot="' + i + '"]');
const btn = text => Object.assign(document.createElement('button'), { type:'button',textContent:text });
const mergeLines = {
  rare:'IT’S GLOWING?!', epic:'BEA. GET THE CAMERA.', legendary:'I CAN RETIRE!', mythic:'I HAVE CREATED GOD.'
};
const guestLines = {
  Bea:['LUNCH IS SAVED!', 'I OWE YOU A SOUP.', 'I SAVED YOU HALF!'],
  Mina:['SOUP TIME!!!','I’VE GOT A RECIPE!', 'IT’S FOR MY PASTA.'],
  Rowan:['MY PRECIOUS.', 'FERRY SNACKS!', 'HANDS OFF, BIRD.']
};

export function createGardenUi(deps) {
  const { state,controller } = deps;
  const root = document.getElementById('garden');
  const rain = createGardenRain(el('rain'));
  let installed = false, model, owner, selected, seed, reaction, petUi, sea, selling = false, page = 0;
  const active = () => installed && controller.enabled();
  const plot = i => model.plots.find(p=>p.index === i);
  const selectedPlot = () => plot(selected);
  const visiblePlots = () => model.plots.filter(p=>bed(p.index)).map(p=>p.index);
  const slotOf = i => [...el('beds').children].indexOf(bed(i));
  // Selection also drives charts and selling. Only an explicit tap arms a merge.
  let tapSource=null, finishRoll=null, pendingLevel=null, raidDelay=0, morningScene=null, displayedEnergy;
  function marketRoll(roll,done) {
    finishRoll?.();
    sea.dismissShark();
    // Save the new day synchronously, but leave the last wet field on screen
    // until the roll ends. A skipped animation never replays the day's work.
    const before=model.growing;
    const reduced=deps.reduced();
    const exhausted=displayedEnergy<=0;
    const delay=raidDelay || (reduced ? 0 : exhausted ? 420 : 120);
    el('help').hidden=true;
    if (!raidDelay) {
      say('cue',exhausted ? 'Out of energy. Zzz…' : 'Goodnight!');
      portrait(el('girl'),'seedling');
    }
    const finish=()=>{
      finishRoll=null;
      done();
      render();
      if(model.aboard && active())sea.visit();
      const night=active() && controller.midnight();
      if(night)render();
      const sceneAtDawn=morningScene;
      morningScene=null;
      if (pendingLevel) {
        const level=pendingLevel;
        pendingLevel=null;
        reveal(level);
      } else if(night) wakeUp();
      else if (sceneAtDawn) showScene(sceneAtDawn);
      if(night && el('film').open && !el('film').classList.contains('g-midnight')){
        el('film').addEventListener('close',()=>setTimeout(wakeUp,0),{once:true});
      }
      if (!active() || reduced) return;
      const changed=before.filter(p=>plot(p.index)?.growth?.daysLeft<p.growth.daysLeft);
      for (const p of changed) {
        const tile=bed(p.index);
        pose(tile,'grow');
        if (plot(p.index)?.quote) burst(tile,'star',8);
      }
    };
    const timer=setTimeout(()=>{
      finishRoll=model.aboard?sea.playRoll(finish):playGardenRoll(el('roll'),roll,{
        day:state.player.day, rush:currentFrenzy(state.player), seeds:model.seeds, reduced, sound:deps.sound, finish
      });
    },delay);
    finishRoll=()=>{clearTimeout(timer);finish();};
  }
  function wakeUp(){
    if(model.aboard || model.garden.moonDay!==model.player.day)return;
    if(el('film').open){
      el('film').addEventListener('close',()=>setTimeout(wakeUp,0),{once:true});
      return;
    }
    const point=()=>{
      const i=model.garden.moonPlot;
      petUi.respond('plant',slotOf(i));
      burst(bed(i),'star',14);
      react('awe','Midnight Harvest','Merge the ☾ with its twin!');
    };
    if(model.garden.moonEpisode!=null)playMidnight(deps,point);
    else point();
  }
  let dipping=false;
  const blocked = () => selling || dipping || model.busy || !active();
  const burst = (node,kind,count) => {
    if (!deps.reduced()) gardenBurst(node,kind,count,el('cash'));
  };
  const showScene = args => scene({...args,reduced:deps.reduced()});
  let noticeTimer;
  const guide=createMenuGuide(controller,showNotice,()=>blocked() || finishRoll ||
    root.querySelector('dialog[open]') || !el('event').hidden || !el('notice').hidden);
  const delivery=()=>model.matches.find(p=>p.index===selected) || model.matches[0];
  function celebrate(queue) {
    if (!controller.enabled()) return false;
    const goals=queue.map(entry=>state.goals?.find(goal=>goal.id===entry.id));
    const prize=goals.find(g=>g?.reward?.cashBonus) || goals.find(g=>g?.reward?.gardenPrize || g?.reward?.freePurchases);
    showNotice('★ '+(prize?.message?.replace('Goal complete: ','') || queue[0].title));
    return true;
  }
  function showBonus(wasClaimed,source,price){
    // A chapter reveal can immediately replace the delivery or sale scene.
    if(wasClaimed || !state.goalsClaimed?.['steady-expander'])return;
    const extra=state.goals.find(g=>g.id==='steady-expander')?.reward?.cashBonus;
    if(extra)showNotice(source+' +'+money(price)+' · Expansion +'+money(extra));
  }
  function showNotice(text){
    const notice=el('notice');
    notice.textContent=text;
    notice.hidden=false;
    burst(notice,'star',10);
    clearTimeout(noticeTimer);
    function dismiss() {
      if (el('film').open || finishRoll || !el('event').hidden) {
        noticeTimer=setTimeout(dismiss,2600);
      } else notice.hidden=true;
    }
    noticeTimer=setTimeout(dismiss,2600);
  }
  const clear = () => { tapSource = selected = seed = reaction = null; el('event').hidden = true; };
  function checkFortune(){
    const w=model.garden.wallet;
    if(w?.pending==null || finishRoll || controller.raid() || selling || dipping)return;
    const dialog=root.querySelector('dialog[open]');
    if(dialog){
      dialog.addEventListener('close',()=>setTimeout(checkFortune,0),{once:true});
      return;
    }
    const {order,ladder}=model;
    const wait=order && order.name!=='Mum' && order.name+' is still waiting for that '+ladder.find(c=>c.id===order.crop).name.toLowerCase()+'.';
    const chapter=payday(w.pending,wait);
    w.seen=w.pending;
    delete w.pending;
    deps.saveState();
    playScene(chapter,0,deps);
  }
  const listen = fn => async (...args) => {
    if (finishRoll) return finishRoll();
    if (blocked()) return;
    const previous=model.level;
    try {
      const result=await fn(...args);
      if (model.level>previous) {
        // A large XP reward can cross several levels in one transaction.
        if (controller.raid()) pendingLevel=previous+1;
        else reveal(previous+1);
      }
      checkFortune();
      return result;
    }
    catch (error) { console.error(error); react('wrong','Action stopped','Check your save.'); }
  };

  function crossBay(){
    const destination=controller.voyage();
    if(!destination) return;
    clear();
    page=0;
    sea.reset();
    if(state.activeFarmId!==destination)deps.setActiveFarm(destination);
    return destination;
  }
  function reveal(level) {
    if (finishRoll) { pendingLevel=level; return; }
    const item=model.ladder[level-1];
    if (!item || !marketStory[level-1]) return;
    el('menu').open=false;
    clear();
    render();
    focusSeed(item.id);
    const reward=()=>{
      if(level===16 || level===27)crossBay();
      if (level<model.level && marketStory[level]) return reveal(level+1);
      const skill=skillAt(level);
      if (skill) react('champion',skill.name,skill.cue);
      if(level===dipLevel)react('greedy','Free Lucky Dip!','Tap + on empty soil.');
      focusSeed(item.id);
      if(!model.aboard)burst(el('seeds').querySelector('[data-seed="'+item.id+'"]'),'star',14);
      deps.pop(el('girl'),'fx-pop');
      showScene({title:item.name.toUpperCase()+' SEEDS!',mood:'champion',item,packet:true});
    };
    if(level>=32 && !model.garden.afterHours){
      model.garden.afterHours=true;
      deps.saveState();
    }
    playChapter(level,deps,()=>{
      if(level===petLevel && !model.garden.companion)return chooseCompanion(deps,()=>{render();reward();});
      reward();
    });
  }

  function react(mood,label,cue,amount = '') {
    reaction = {mood,label,cue,amount};
    render();
    deps.pop(el('girl'),mood === 'wrong' ? 'fx-shake' : 'fx-pop');
    if (amount) deps.pop(el('pot'),'fx-pop');
  }
  function inspect(p,arm=false) {
    seed = reaction = null;
    selected = p.index;
    tapSource=arm ? p.quote : null;
    render();
    if(!deps.reduced())pose(bed(p.index),'pick');
  }
  function plant(id,i) {
    const result=controller.plant(id,i,visiblePlots());
    if (!result) {
      react('nervous','It’s taken!',model.player.energy < 1 ? 'Rest to refill energy.' : 'One seed per plot.');
      return;
    }
    clear();
    if (id!==model.seeds[0]?.item.id) shortcut=id;
    if (result==='raid') return defend();
    selected = i;
    deps.sound.play('plant');
    render();
    petUi.respond('plant',slotOf(i));
    if(!deps.reduced())pose(bed(i),'plant');
    burst(bed(i),'soil',9);
  }
  function water(indices) {
    const before = model.growing;
    const watched = selectedPlot()?.quote;
    const visible = visiblePlots();
    const resting = model.needsRest;
    const morning=model.player.day;
    const helped=model.garden.helpDay===morning;
    clear();
    const result = resting ? controller.rest(visible) : controller.water(indices,visible);
    if (result==='raid') return defend();
    if (watched) selected=watched.cellIndex;
    else if (!resting && indices.length===1 && result===true) selected=indices[0];
    render();
    const ready = before.map(p=>plot(p.index)).filter(p=>p?.quote);
    if (ready.length && !watched) {
      const label = ready.length>1 ? ready.length + ' crops ready!' : model.garden.firstSale ? 'I GREW A CARROT!!' : ready[0].item.name + ' ready!';
      react('excited',label,'Tap to see the price.');
    } else if (result==='dawn' && watched && selectedPlot()?.quote?.sellNow < watched.sellNow*.88) {
      morningScene={title:'WHY DID I WAIT?!',mood:'wrong',item:watched.item,rarity:watched.rarity};
    } else if (!result && model.growing.some(p=>p.dry) && !model.needsRest) {
      react('nervous','Water the sprouts','Sweep across dry soil.');
    }
    const skipped=before.filter(p=>p.dry && state.gridWateredDay[p.index]!==morning && plot(p.index)?.growth?.daysLeft===p.growth.daysLeft);
    if (result==='dawn' && !resting && skipped.length && !watched && !ready.length) {
      react('nervous','Ran out of energy',skipped.length+' missed water. They go first today.');
    }
    if (!resting && result===true) {
      if(!helped && model.garden.helpDay===morning){
        react('excited',pets[model.garden.companion].name+' helped!',model.garden.helped+' extra watered!');
      }
      const wet=before.find(p=>p.dry && state.gridWateredDay[p.index]===morning);
      if(wet)petUi.respond('water',slotOf(wet.index));
    }
    if (!result || deps.reduced()) return;
    let poured=false;
    if (!resting) for (const p of before) {
      if (p.dry && state.gridWateredDay[p.index]===morning && !skipped.includes(p)) {
        const tile=bed(p.index);
        if(!tile)continue;
        if(!poured)pour(tile);
        poured=true;
        pose(tile,'water',125);
        tile.classList.add('g-splash');
        burst(tile,'water',before.length>3 ? 4 : 8);
      }
    }

  }
  function merge(a,b) {
    const size = model.plots.length;
    const growing=model.growing;
    const grade = controller.merge(a,b);
    if (!grade) {
      react('nervous','Those aren’t twins.','Same crop, same grade.');
      return;
    }
    clear();
    deps.refresh();
    selected = b.cellIndex;
    if(plot(selected).lunar){
      const name='Lunar '+b.item.name;
      react('greedy',name,'Moonlight! ×4 sale',money(plot(selected).quote.sellNow));
      deps.sound.play('merge');
      petUi.respond('merge');
      showScene({title:name+' ×4!',mood:'champion',item:b.item,grade,lunar:true});
      burst(bed(selected),'prism',34);
      return;
    }
    const faster=growing.filter(p=>plot(p.index)?.growth?.daysLeft<p.growth.daysLeft);
    const title = cap(grade) + ' ' + b.item.name;
    react('awe',title,faster.length ? 'Compost! −1 day on '+faster.length+(faster.length===1?' plant.':' plants.') : model.plots.length > size ? 'More soil unlocked!' : model.matches.some(p=>p.index===selected)
      ? 'Drag it to ' + model.order.name + '.' : 'Tap to check the market.',money(plot(selected).quote.sellNow));
    deps.sound.play('merge');
    petUi.respond('merge');
    showScene({title:mergeLines[grade] || title,mood:grade === 'mythic' ? 'champion' : 'excited',item:b.item,grade});
    for (const p of faster) burst(bed(p.index),'heart',6);
    deps.pop(bed(selected),'fx-pop');
    burst(bed(selected),'prism',8+tiers.indexOf(grade)*3);
  }
  async function sell(q) {
    if (!q || blocked() || plot(q.cellIndex)?.quote?.instanceId !== q.instanceId) return;
    const first = model.garden.firstSale, previousBest = model.garden.best || 0;
    const expanded=state.goalsClaimed?.['steady-expander'];
    const oldSize = model.plots.length, hadFarm = state.secondFarmPurchased;
    const other = model.plots.find(p=>p.quote?.isProduce && p.index!==q.cellIndex);
    selling = true;
    try {
      await deps.sell(q.cellIndex,el('cash'));
      if (state.gridItems[q.cellIndex]) return;
      showBonus(expanded,'Sale',q.sellNow);
      clear();
      const unlock = first && !state.player.garden.firstSale;
      const loss = q.profitNow < 0;
      const record = Math.round(q.sellNow * 1000) > previousBest;
      const milestone = !hadFarm && state.secondFarmPurchased ? 'Lucky Minnow unlocked!' :
        model.plots.length > oldSize ? 'New plots unlocked!' : '';
      react(loss ? 'wrong' : unlock ? 'welcome' : record ? 'greedy' : 'excited', unlock ? 'Tomato unlocked!' : loss ? 'I PAID THEM?!' : record ? 'New record!' : 'Sold!',
        unlock ? 'Drag a carrot onto its twin.' : milestone || (q.quote.historicalCostUnknown ? 'Sale complete.' :
          (loss ? 'Loss ' : 'Profit ') + money(Math.abs(q.profitNow))), '+' + money(q.sellNow));
      if (record && !unlock) {
        const title=payoutLine(q.sellNow,'NEW RECORD!');
        showScene({title,mood:'champion',rarity:q.rarity,item:q.item});
      }
      burst(bed(q.cellIndex) || el('sell'),'coin',record ? 22 : 14);
      petUi.respond('sale');
      if (other && !unlock && !model.growing.length) deps.pop(bed(other.index),'fx-pop');
    } finally { selling=false; render(); }
  }

  function kaboom(q) {
    clear();
    selected=q.cellIndex;
    deps.sound.play('boom');
    const lines=['WHAT CROW?', 'CAW CAW THIS.', 'BIRD.EXE HAS STOPPED'];
    const guarded=model.garden.protectedThrough>=state.player.day;
    react('champion',guarded ? 'Aye, Captain!' : lines[(model.garden.crows-1)%lines.length],
      guarded ? 'Safe through Day '+model.garden.protectedThrough : q.item.name + ' saved!');
    pixelBlast(deps.reduced());
  }
  function inReach(index){
    const g=model.garden;
    if(petStats(g.pets?.[g.companion]).level<2)return false;
    const tile=bed(index)?.getBoundingClientRect(),a=el('buddy').getBoundingClientRect();
    return tile && Math.hypot(a.x+a.width/2-tile.x-tile.width/2,a.y+a.height/2-tile.y-tile.height/2)<tile.width*1.14;
  }
  function patrol(){
    if(blocked() || finishRoll || controller.raid() || !model.target || !inReach(model.target.index))return;
    const {index,quote}=model.target,kind=model.garden.companion;
    const bird=bed(index)?.querySelector('.g-bird');
    if(!bird || !controller.scare(quote,true))return;
    petUi.respond('happy');
    if(!deps.reduced())launch(kind,bird.getBoundingClientRect());
    const farm=state.activeFarmId,day=model.player.day;
    setTimeout(()=>{
      if(!active() || day!==state.player.day || farm!==state.activeFarmId || finishRoll)return;
      deps.sound.play('boom');
      burst(bed(index),'star',16);
      if(!blocked())react('champion',kind==='dog'?'FETCH THIS!!':'FIRE IN THE HOLE!!',pets[kind].name+' scared the crow away!');
    },deps.reduced()?0:700);
  }
  function defend() {
    const target=controller.raid();
    if (!target) return;
    el('menu').open=false;
    deps.sound.play('crow');
    petUi.respond('crow');
    react('angry','HEY. THAT’S MINE!','Tap the crow!');
    const kind=model.garden.companion;
    const intercept=()=>inReach(target.cellIndex);
    startRaid({reduced:deps.reduced(),bird:fieldCrow(),intercept,resolve(saved){
      if(!saved && intercept())saved='pet';
      const armed=saved==='pet' || (!saved && model.garden.pets?.[kind]?.ready && petStats(model.garden.pets[kind]).level>=2);
      raidDelay=saved ? (deps.reduced()?250:1200) : 1500;
      if(armed && !deps.reduced())raidDelay=2000;
      let crop;
      try { crop=controller.resolveRaid(target,saved); }
      finally { raidDelay=0; }
      if (!crop) return render();
      if(armed){
        clear();
        petUi.respond('happy');
        react('champion','OMG!!','You saved my '+crop.item.name+'! Thank you, '+pets[kind].name+'!');
        if(!deps.reduced()){
          launch(kind);
          setTimeout(()=>{deps.sound.play('boom');pixelBlast(false);},700);
        }
        return;
      }
      if (crop.rescuer) {
        const pet=pets[crop.rescuer];
        clear();
        petUi.rescue(bed(crop.cellIndex));
        burst(bed(crop.cellIndex) || el('buddy'),'heart',12);
        deps.sound.play('merge');
        return react('excited',pet.sound+' '+pet.name+' saved it!',crop.item.name+' is safe!');
      }
      if (saved) return kaboom(crop);
      clear();
      react('angry','HE TOOK MY '+crop.item.name.toUpperCase()+'!', 'Your cash is safe.', '−' + money(crop.sellNow));
      showScene({title:'STOLEN!',mood:'wrong',item:crop.item,theft:true,rarity:crop.rarity});
    }});
  }
  function deliver(q) {
    const origin=q && bed(q.cellIndex)?.getBoundingClientRect();
    const expanded=state.goalsClaimed?.['steady-expander'];
    const guest = controller.deliver(q);
    if (!guest) {
      const {order,seeds}=model;
      const index=seeds.findIndex(s=>s.item.id===order.crop);
      if (index<0) return;
      const item=seeds[index].item;
      const hint=order.grade==='common' ? 'Any grade will do.' : 'Merge twins for '+cap(order.grade)+' or better.';
      const focus=()=>{
        clear();
        if (seeds[index].cost<=model.player.cash && model.player.energy>=1) seed=item.id;
        react('hello',order.name+' needs '+item.name,hint);
        focusSeed(item.id);
      };
      if(!order.line)return focus();
      const prize=Object.values(shelves).flat().find(s=>s.id===order.gift);
      const panel=el('favour');
      say('patron','★ '+order.name+'’s order');
      say('wanted',cap(order.grade)+(order.grade==='mythic'?' ':'+ ')+item.name);
      say('prize',prize.name+' + '+money(order.price));
      previewReward(panel.querySelector('canvas'),model.garden,order.gift);
      panel.returnValue='';
      panel.onclose=()=>{
        if(panel.returnValue==='focus')focus();
        if(panel.returnValue==='pass' && controller.passOrder(order.gift)){
          clear();render();
          showNotice('Passed · This order can return.');
        }
      };
      panel.showModal();
      return;
    }
    clear();
    deps.refresh();
    deps.sound.play('sale');
    const reward=guest.line && Object.values(shelves).flat().find(s=>s.id===guest.gift);
    react('excited',guest.name + ' ♥',reward ? reward.name+' in Bea’s shop!' :
      guest.energyGained ? 'Soup! +'+deps.formatEnergyValue(guest.energyGained)+' energy' : 'Two growth boosts!', '+' + money(guest.price));
    burst(el('order'),'coin',14);
    petUi.respond('sale');
    const round=Math.floor((model.garden.deliveries-1)/3);
    showScene({title:guest.line || guestLines[guest.name][round%3],guest:guest.name,item:q.item,rarity:q.rarity,payout:guest.price,origin});
    showBonus(expanded,guest.name,guest.price);
  }
  function moveCrop(q,dest) {
    const send=deps.reduced()?null:flight(bed(q.cellIndex));
    if (!controller.move(q,dest.index)) {
      const cue=model.level<skills.cart.level ? 'Handcart at Lv '+skills.cart.level : 'One ride per day.';
      return react('nervous','Need a lift?',cue);
    }
    clear();
    selected=dest.index;
    deps.refresh();
    const moved=plot(dest.index);
    react('excited','Special delivery!',moved.light>1 ? 'Lantern price ×'+moved.light : 'Cart back tomorrow.',money(moved.quote.sellNow));
    deps.sound.play('plant');
    send?.(bed(dest.index));
    if(!deps.reduced())pose(bed(dest.index),'merge',335);
    burst(bed(dest.index),moved.light>1?'star':'soil',10);
  }
  function tapPlot(p) {
    if (!p) return;
    if (!p.item) {
      if (model.level<dipLevel && model.player.energy<1 && !(model.canMove && tapSource?.isProduce))
        return react('nervous','Out of energy','Rest to refill energy.');
      return seed ? plant(seed,p.index) : chooseCrop(p);
    }
    if (upgrade(tapSource,p.quote)) { merge(tapSource,p.quote); return; }
    if (p.dry && !model.needsRest) { water([p.index]); return; }
    if (!p.growth && !p.quote) return react('hello',p.item.name,'Already placed here.');
    if (selected === p.index && !reaction) { clear(); render(); return; }
    inspect(p,true);
  }
  function landscape(cells){
    const finish=shelves.finish.find(f=>f.id===model.garden.finish);
    drawLandscape(el('land'),cells,model.level,model.aboard,!!model.garden.companion,finish,model.garden);
    const bar=el('progress').parentElement;
    bar.style.background=finish && finish.price?'linear-gradient(90deg,'+finish.trim+','+finish.wood+')':'';
    el('paint').hidden=model.level<shopLevel;
  }
  function fieldCrow(){
    const dip=model.garden.dip;
    return dip?raidIcon(crowRank(dip.spent)):icon(crowIcon);
  }
  function drawField() {
    const beds = el('beds');
    const focus = beds.contains(document.activeElement) ? document.activeElement.dataset.plot : null;
    const extra = model.plots.filter(p=>!patch.includes(p.index)).map(p=>p.index);
    const pages = [patch];
    for (let i=0; i<extra.length; i+=9) pages.push(extra.slice(i,i+9));
    if (!model.plots.some(p=>patch.includes(p.index)) && extra.length) pages.shift();
    page = Math.min(page,pages.length-1);
    el('prev').hidden = el('next').hidden = pages.length === 1;
    el('prev').disabled = page === 0;
    el('next').disabled = page === pages.length-1;
    const nodes = pages[page].map(index=>{
      const p = plot(index);
      if (!p) return document.createElement('span');
      const { item, growth, quote } = p;
      const b = btn('');
      b.dataset.plot = index;
      const lucky=model.garden.moonDay===model.player.day && model.garden.moonPlot===index && !!quote && !p.lunar;
      b.classList.toggle('g-moon-spot',lucky);
      b.classList.toggle('g-lunar',p.lunar);
      b.disabled = model.busy;
      b.setAttribute('aria-pressed',String(selected===index));
      if (item) {
        if (growth && !growth.isGrown) {
          const intro = state.gridPlacedMeta[index]?.introductoryGrowDays === 2;
          const days = state.gridPlacedMeta[index]?.gardenDays || 6;
          const stage = intro ? (growth.daysLeft===2 ? 0 : 4) : Math.round(5*(days-growth.daysLeft)/Math.max(1,days-1));
          b.append(growthSprite(item.id,stage));
        } else {
          const img = icon(getHarvestImagePath(item));
          b.dataset.crop=item.id;
          b.append(img,plantSprite(img,quote?.isProduce ? quote.rarity : null,item.id));
        }
        b.dataset.kind = quote ? 'ripe' : p.dry ? 'dry' : 'wet';
        const mark = document.createElement('span');
        if (quote) {
          b.dataset.grade = quote.rarity;
          mark.textContent = (lucky?'☾ ':p.lunar?'☾ ×4 ':'')+(quote.isProduce ? cap(quote.rarity) : 'Meal');
          if (p.risk && !controller.raid()) {
            const bird = fieldCrow();
            bird.className = 'g-bird';
            bird.title = p.risk + '% raid tomorrow. Tap to scare it off!';
            b.append(bird);
          }
          if (upgrade(tapSource,quote)) b.classList.add('g-target');
        } else mark.textContent = growth ? growth.daysLeft + 'd' + (p.dry ? ' · Dry' : ' · Wet') : item.name;
        b.append(mark);
        b.setAttribute('aria-label',item.name + ' · ' + mark.textContent + ' · plot ' + (index+1));
      } else {
        b.textContent = '+';
        b.classList.add('g-soil');
        b.setAttribute('aria-label','Plant on plot ' + (index+1));
        if (!seed) b.setAttribute('aria-haspopup','dialog');
        if (seed || model.garden.firstSale) b.classList.add('g-target');
      }
      if (p.light>1 && (!item || item.type==='produce')) {
        const lamp=document.createElement('i');
        lamp.className='g-lamp';
        lamp.textContent='×'+p.light;
        b.append(lamp);
        b.title='Lantern · sell for ×'+p.light;
        b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+b.title);
      }
      b.onclick = listen(e=>{
        if (e.target.classList.contains('g-bird') && controller.scare(quote)) return kaboom(quote);
        tapPlot(p);
      });
      return b;
    });
    landscape(pages[page].map(plot));
    if (!model.plots.length) {
      const b = btn('Open plot · ' + money(deps.slotCost()));
      b.onclick = listen(()=>deps.buyPlot(24));
      nodes[4] = b;
    }
    beds.replaceChildren(...nodes);
    if (focus) bed(+focus)?.focus({preventScroll:true});
  }
  const daysFor=item=>item.id===4 && state.player.openingTrade?.carrotAvailable ? 2 : gardenDays(item);
  // Shortcuts stay put when the farm redraws. The plot picker always has the full list.
  let shortcut;
  function focusSeed(id) {
    if(model.aboard)return;
    if (id!==model.seeds[0]?.item.id) shortcut=id;
    drawTray();
  }
  function openBag(index,offer){
    const picker=el('picker');
    if(!picker.open)return;
    const result=controller.dip(index,offer);
    picker.close();
    if(!result)return render();
    clear();
    model=controller.view();
    const prize=plot(index).quote;
    const twin=model.plots.find(p=>upgrade(prize,p.quote));
    const outcome=dipReaction(result,prize.sellNow,twin,model.player.cash);
    reaction={mood:'excited',face:'hope',label:'Crow’s Lucky Dip',cue:'Tap to skip',amount:result.cost?'−'+money(result.cost):'FREE!'};
    dipping=true;
    display();
    playDip(result,bed(index),deps,()=>{
      reaction=outcome;
      display();
      if(!deps.reduced())deps.pop(el('girl'),outcome.face==='rage'?'fx-shake':'fx-pop');
      if(outcome.face!=='blank')deps.sound.play(twin?'merge':prize.sellNow<result.cost?'dud':'sale');
    },()=>{
      dipping=false;
      selected=index;
      deps.refresh();
      const tile=bed(index);
      tile?.focus({preventScroll:true});
      if(!deps.reduced() && tile){
        pose(tile,'merge',0);
        burst(tile,tiers.indexOf(result.grade)>1?'prism':'soil',12);
        if(twin){
          for(const i of [index,twin.index]){
            const target=bed(i);
            if(target)burst(target,'star',9);
          }
        }
      }
      petUi.respond(outcome.face==='rich'?'happy':'plant',slotOf(index));
    });
  }
  function chooseCrop(p) {
    const picker=el('picker'), options=el('options'), move=el('move');
    const source=tapSource;
    move.hidden=!(model.canMove && source?.isProduce);
    if (!move.hidden) {
      move.textContent='Move '+source.item.name+' here · Free';
      move.onclick=listen(()=>{picker.close(); moveCrop(source,p);});
    }
    say('picker-title',p.light>1 ? 'Plant seeds · ×'+p.light+' sale' : 'Plant seeds');
    say('budget',money(model.player.cash));
    offerDip(model,p.light,listen(offer=>openBag(p.index,offer)));
    options.replaceChildren(...model.seeds.map(({item,cost})=>{
      const b=btn('');
      const price=document.createElement('b'), time=document.createElement('small');
      const days=daysFor(item);
      price.textContent=seedLabel(item,cost);
      if(item.id===model.rush?.id && model.player.day+days<=model.rush.to){
        b.classList.add('g-hot');
        time.textContent=days+'d · Sell ×'+model.rush.factor;
      }
      time.textContent ||=days+(days===1?' day':' days');
      b.disabled=cost>model.player.cash || model.player.energy<1;
      b.append(item.name,icon(getHarvestImagePath(item)),price,time);
      b.onclick=listen(()=>{
        if (!picker.open) return;
        picker.close();
        plant(item.id,p.index);
      });
      return b;
    }));
    picker.showModal();
    options.scrollTop=0;
  }
  function seedLabel(item,cost){
    return cost || (item.id===4 && !firstCarrot()) ? money(cost) : 'Free';
  }
  function firstCarrot(){
    return !!model.garden.firstSale && model.plots.length===1 && !model.plots[0].item;
  }
  function drawTray() {
    const tray = el('seeds');
    const other=model.seeds.find(s=>s.item.id===shortcut) || model.seeds.at(-1);
    const quick=model.seeds.length>1 ? [model.seeds[0],other] : model.seeds;
    const rebuild=tray.children.length!==quick.length ||
      quick.some(({item},i)=>+tray.children[i].dataset.seed!==item.id);
    if (rebuild) {
      const packets=quick.map(({item})=>{
        const b=btn('');
        b.dataset.seed=item.id;
        const name=document.createElement('span');
        name.textContent=item.name;
        b.append(name,icon(getHarvestImagePath(item)),document.createElement('b'));
        b.onclick=listen(()=>{
          const prev=seed;
          clear();
          if (prev!==item.id) seed=item.id;
          render();
          b.focus({preventScroll:true});
        });
        return b;
      });
      tray.replaceChildren(...packets);
    }
    quick.forEach(({item,cost},i)=>{
      const b=tray.children[i];
      b.title=item.name+' · '+daysFor(item)+' days';
      b.setAttribute('aria-pressed',String(seed===item.id));
      b.disabled=model.busy || cost>model.player.cash || model.player.energy<1;
      b.lastChild.textContent=seedLabel(item,cost);
    });
    el('water').disabled = (!model.growing.length && !model.needsRest) || model.busy;
    el('water').classList.toggle('g-resting',model.needsRest);
    el('water').querySelector('span').textContent = model.needsRest ? 'Rest' : model.waterCount>1 ? 'Water ×'+model.waterCount : 'Water';
    el('water').title=model.needsRest ? 'Sleep until Day '+(model.player.day+1)
      : 'Water dry plants, oldest first. Drag to pick which ones.';
    el('water').querySelector('img').src = model.needsRest ? moonIcon : 'resources/tools/watering_can.png';
    el('sell').disabled = !model.plots.some(p=>p.quote) || model.busy;
    const crop=selectedPlot();
    el('food').hidden=!crop?.canFeed || model.busy || !!seed;
    if (!el('food').hidden) {
      say('food','Grow 1 day faster');
      el('food').title=crop.item.name+' · '+model.garden.food+(model.garden.food===1?' boost left':' boosts left');
    }
    el('book').hidden = !model.seeds.length;

    el('actions').hidden = [...el('actions').children].every(n=>n.hidden);
    el('order').disabled=false;
    const guest = model.order;
    el('order').hidden = !!model.garden.firstSale || !guest;
    if (guest) {
      const item = state.items.find(i=>i.id===guest.crop);
      el('visitor').dataset.guest=guest.name;
      el('visitor').style.backgroundPosition = guestPosition(guest.name,false);
      const match=delivery();
      const grade=match ? cap(match.quote.rarity)+' ' : guest.grade==='common' ? '' : cap(guest.grade)+(guest.grade==='mythic'?' ':'+ ');
      say('request',guest.name+' · '+grade+item.name+(guest.line?' ★':''));
      el('order').title=guest.line?'Win '+Object.values(shelves).flat().find(s=>s.id===guest.gift).name+' · '+(match?'Deliver':'Tap to plant or pass'):'';
      say('reward',(match ? 'Deliver ' : '') + '+' + money(match?.payout ?? guest.price));
      el('order').classList.toggle('g-ready',!!model.matches.length);
    }
  }
  function display() {
    if(model.aboard){
      root.classList.remove('g-first','g-ready-crop');
      return stats(sea.display());
    }
    const {garden:g,player,plots,growing} = model;
    const p = selectedPlot();
    const q = p?.quote;
    const first = g.firstSale;
    const lesson = g.lesson && plots.filter(p=>p.gift).length === 2;
    const ripe = plots.find(p=>p.quote);
    let mood='hello',label='My garden',amount='',cue='Tap + to pick a seed.';
    let from,to;
    const chart = !!q?.isProduce && !reaction;
    el('chart').hidden = !chart;
    root.classList.toggle('g-chart',chart);
    if (reaction) ({mood,label,cue,amount}=reaction);
    else if (seed) {
      const target = plots.find(p=>!p.item && bed(p.index));
      const item=state.items.find(it=>it.id===seed);
      mood='welcome'; label=item.name;
      cue=target ? daysFor(item)+' days · Tap soil.' : 'No open soil here.';
    } else if (q) {
      label = (q.isProduce ? cap(q.rarity)+' ' : '') + p.item.name;
      if(p.lunar)label='☾ '+label;
      amount = money(q.sellNow);
      const delta = chart ? drawChart(state,p) : 0;
      mood = p.risk ? 'nervous' : delta < 0 ? 'wrong' : delta>q.sellNow*.2 ? 'awe' : p.holds ? 'greedy' : 'analyst';
      const change = Math.abs(delta) < .0005 ? '' : (delta>0?'▲ ':'▼ ') + money(Math.abs(delta)) + '  ';
      cue = q.isProduce ? change + 'Sell or wait?' : 'Ready to sell.';
      if (p.light>1 && q.isProduce) cue='Lantern sale ×'+p.light+'!';
      else if (q.isProduce && model.canMove && plots.some(t=>!t.item && bed(t.index))) cue='Move to empty soil or sell.';
      if(q.isProduce && q.buyPrice>0 && !q.quote.historicalCostUnknown)
        cue=change+(q.profitNow<0?'Loss ':'Profit ')+money(Math.abs(q.profitNow));
      if (plots.some(other=>upgrade(q,other.quote))) cue=tapSource ? 'Tap its twin to merge.' : 'Drag onto its twin.';
    } else if (lesson && !growing.length) {
      mood='welcome'; label='Bea’s gift'; cue='Drag one carrot onto the other.';
    } else if (growing.length) {
      const dry = growing.find(p=>p.dry);
      mood=dry?'watering':'seedling';
      const soon=p?.growth ? p : growing.reduce((a,b)=>a.growth.daysLeft<=b.growth.daysLeft ? a : b);
      const days=soon.growth.daysLeft;
      label=first && days===1 ? 'IT’S ALIVE! 1 DAY LEFT' : soon.item.name+' · '+days+(days===1 ? ' day' : ' days');
      if (!dry) {
        const open=plots.some(tile=>!tile.item) && player.energy>=1;
        label=state.weather?.id==='rain' ? 'Rain watered the farm!' : 'All watered!';
        cue=open ? 'Plant more or rest.' : days===1 ? 'Rest to harvest tomorrow.' : 'Rest to grow overnight.';
      } else if (model.needsRest) cue='Out of energy. Tap Rest.';
      else if (first) cue=days===1 ? 'One more watering!' : 'Tap the sprout or drag the can.';
      else {
        const count=growing.filter(tile=>tile.dry).length;
        cue=count>model.waterCount ? 'Tap which to water first.' : count>1 ? 'Water all or tap one plant.' : 'Tap the dry plant to water.';
      }
    } else if (ripe) {
      mood='excited';label=ripe.item.name + ' ready!';cue='Tap it to see the price.';
    } else if (first) {
      mood='welcome';label='First carrot';cue='Tap + or drag the free seed.';
    } else if (player.energy < 1) {
      mood='nervous';label='My arms are jelly.';cue='Rest for a day.';
    }
    if(!reaction && !seed && model.garden.moonDay===player.day){
      const lucky=plot(model.garden.moonPlot);
      if(lucky?.quote && !lucky.lunar && plots.some(t=>upgrade(t.quote,lucky.quote)) && (!q || q===lucky.quote || upgrade(q,lucky.quote))){
        if(!q)label='Midnight Harvest';
        cue='Merge the ☾ with its twin!';
      }
    }
    if(p?.lunar && q && !reaction)cue='Lunar ×4 · '+(p.light>1?'Lantern ×'+p.light:'Sell or wait?');
    if(!reaction && !q && !seed && model.level>=dipLevel && !g.dip?.count &&
       plots.some(p=>!p.item) && !growing.length && !ripe){
      mood='greedy';label='Free Lucky Dip!';cue='Tap + on empty soil.';
    }
    if(model.rush && !seed && !reaction && (!q || q.itemId===model.rush.id)){
      const rush=model.rush,left=rush.to-player.day+1;
      if(!q && !p?.growth)label='Frenzy · '+rush.name+' ×'+rush.factor;
      if(q || (!growing.length && !p))cue='Sell ×'+rush.factor+' · '+(left===1?'Last day!':left+' days left');
    }
    if (model.target && bed(model.target.index) && !controller.raid() && !seed && !reaction?.face) {
      cue = model.target.risk + '% raid · Tap the crow!';
    }

    if (lesson && !q && !seed && !growing.length) [from,to]=plots.filter(p=>p.gift).map(p=>bed(p.index));
    else if (first && !ripe && !seed && (!growing.length || growing.some(p=>p.dry))) {
      from=growing.length ? el('water') : el('seeds').querySelector('[data-seed="4"]');
      to=bed(growing[0]?.index ?? 24);
    } else if (first && q && !p.risk && !reaction) { from=bed(p.index); to=el('sell'); }
    else if (!g.deliveries && reaction?.mood==='awe' && model.matches.some(m=>m.index===p?.index)) {
      from=bed(p.index); to=el('order');
    }
    root.classList.toggle('g-ready-crop',!!first && !!ripe && !q);
    root.classList.toggle('g-first',firstCarrot());
    demonstrate(from,to,deps.reduced());
    portrait(el('girl'),mood);
    if(reaction?.face)el('girl').dataset.dip=reaction.face;
    say('label',label);
    say('pot',amount);
    say('cue',cue);
    stats(mood);
  }
  function stats(mood){
    const {player}=model;
    el('pot').style.setProperty('--digits',Math.max(1,el('pot').textContent.length));
    const balance=goldAmount(player.cash);
    say('gold',balance);
    el('cash').style.setProperty('--chars',balance.length+2);
    say('day','Day ' + player.day);
    const {level,next,xpLeft,xpGoal}=model;
    const rewardLevel=model.ladder.indexOf(next)+1;
    say('progress',next ? 'Lv '+rewardLevel+' unlocks '+next.name : 'Night Market');
    const upcoming=skillAt(rewardLevel);
    el('progress').title=next ? xpLeft+' XP to unlock '+next.name+(upcoming ? ' + '+(upcoming.preview || upcoming.name) : '') : 'All seeds unlocked';
    say('level','Lv '+level);
    say('xp','XP '+player.playerXp+'/'+xpGoal);
    say('energy','Energy '+deps.formatEnergyValue(player.energy)+'/'+player.energyMax);
    displayedEnergy=player.energy;
    el('energy').style.setProperty('--fill',100*player.energy/player.energyMax+'%');
    el('energy').classList.toggle('low',player.energy<=1);
    const badge=el('progress').previousElementSibling;
    const image=getHarvestImagePath(next || model.ladder.at(-1));
    if (badge.getAttribute('src')!==image) badge.src=image;
    root.classList.toggle('g-lost',mood==='angry' || mood==='wrong');
  }

  function render() {
    if (!installed || dipping) return;
    const on = active();
    document.body.classList.toggle('garden-mode',on);
    el('bay').hidden=!on || state.activeFarmId!==2;
    if (!el('bay').hidden && el('bay').width!==400)paintBay(el('bay'));
    root.hidden = !on;
    if (!on) return rain(false);
    model=controller.view();
    if (finishRoll && !raidDelay) return;
    for (const id of ['menu','actions','order']) el(id).inert=!!controller.raid();
    const {player,garden:g}=model;
    if (owner!==player) { owner=player; page=0; shortcut=null; clear(); }
    el('switch').hidden = !state.secondFarmPurchased;
    say('switch',model.aboard?'Return to the garden':'Board the Lucky Minnow');
    const order=model.order;
    const requested=order && model.ladder.find(item=>item.id===order.crop);
    const goal=model.aboard && requested ? order.name+' wants '+(order.grade==='common'?'':cap(order.grade)+'+ ')+requested.name+' back home.' :
      !g.expanded ? 'More plots at 150 G' : !state.secondFarmPurchased ? 'Fishing at Lv 16' :
      model.aboard?'Bait nets daily. Rest to haul. Merge matching fish.':'Garden · Switch anytime. Crops wait for you.';
    say('milestone',goal);
    el('milestone').hidden=!goal;
    el('sound').hidden=document.getElementById('farm-sounds').hidden;
    el('sound').setAttribute('aria-pressed',String(deps.sound.isEnabled()));
    say('book',(g.trophy?'★ ':'')+'Story & collection');
    guide.update(model,state.secondFarmPurchased);
    root.classList.toggle('g-midnight',!model.aboard && g.moonDay===player.day);
    root.classList.toggle('g-fishing',model.aboard);
    el('beds').ariaLabel=model.aboard?'Fishing nets':'Farm plots';
    el('seeds').ariaLabel=model.aboard?'Bait':'Quick planting';
    if(model.aboard){landscape([]);sea.draw(model);}
    else {drawField();drawTray();}
    rain(state.weather?.id==='rain',el('land').height,deps.reduced());
    petUi.render(model);
    display();
  }

  function install(fresh) {
    if (!controller.enabled() || !state.player.garden) controller.setEnabled(true);
    installed=true;
    root.style.setProperty('--bird','url("'+raidIcon(4).src+'")');
    petUi=installPets(deps,listen,(kind,action)=>{
      clear();
      const pet=pets[kind];
      react('excited',pet.sound,action==='snack' ? pet.name+' is on watch!' : pet.name+' joined you!');
      petUi.respond(action==='snack'?'eat':'happy');
      burst(el('buddy'),'heart',10);
    },burst,patrol);
    sea=installFishing(deps,listen,render,burst,petUi);
    el('event').onclick=()=>{ el('event').hidden=true; };
    window.addEventListener('resize',()=>{ if (active() && model && !finishRoll) display(); });
    el('ledger').onclick=listen(()=>{
      el('menu').open=false;
      showLedger(state,deps.playTimes());
      guide.visit('ledger');
    });
    el('reset').onclick=listen(()=>{
      el('menu').open=false;
      deps.restartGarden();
    });
    el('switch').onclick=listen(()=>{
      clear();sea.reset();page=0;el('menu').open=false;
      deps.setActiveFarm(state.activeFarmId===1 ? 2 : 1);
      guide.visit('switch');
      if(!model.aboard)react('hello','Back on land!','Your nets can wait.');
    });
    for (const [id,step] of [['prev',-1],['next',1]]) el(id).onclick=listen(()=>{clear();page+=step;render();});
    el('cancel').onclick=()=>el('picker').close();
    el('picker').onclick=e=>{
      if (e.target!==e.currentTarget) return;
      const r=e.currentTarget.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) e.currentTarget.close();
    };
    el('water').onclick=listen(()=>{
      if(model.aboard)return sea.rest();
      // Last-watered first, so a short energy bar cannot starve the final row.
      const age=i=>state.gridWateredDay[i] ?? 0;
      water(model.growing.map(p=>p.index).sort((a,b)=>age(a)-age(b)));
    });
    el('sell').onclick=listen(()=>{
      if(model.aboard)return sea.sell();
      const p=selectedPlot() || model.plots.find(p=>p.quote);
      if (p?.quote && selected===p.index) return sell(p.quote);
      if (p?.quote) inspect(p);
      else react('welcome','Select a crop','Drag a ripe crop to Sell.');
    });

    el('food').onclick=listen(()=>{
      const target=selectedPlot();
      if (!target || !controller.feed(target.index)) return react('seedling','Plant food','Use with 2+ days left.');
      deps.refresh();
      const days=plot(target.index).growth.daysLeft;
      react('seedling','GROWTH BOOST!',target.item.name+' · '+days+(days===1?' day left':' days left'));
      if(!deps.reduced())pose(bed(target.index),'grow');
      burst(bed(target.index),'heart',7);
    });
    el('order').onclick=listen(()=>{
      if(model.aboard)return sea.fill();
      deliver(delivery()?.quote);
    });
    installCollection(()=>model,()=>seed,deps,guide);
    installBoutique(deps,listen,()=>model,render,guide);
    bindGardenDrag(root,{
      cancel:render,
      start(node) {
        if (finishRoll || blocked()) return;
        if(model.aboard)return sea.start(node);
        if (node===el('water')) return model.needsRest ? null : {type:'water',limit:model.waterCount};
        if (node.dataset.seed) return {type:'seed',id:+node.dataset.seed};
        const q=plot(+node.dataset.plot)?.quote;
        if (q) return {type:'crop',q};
      },
      hint(action) {
        if(model.aboard)return sea.hint(action);
        el('event').hidden=true;
        tapSource=null;
        const targets = model.plots.filter(p => action.type==='water' ? p.dry :
          action.type==='seed' ? !p.item : upgrade(action.q,p.quote));
        for (const p of targets) {
          if (action.q) markDrop(bed(p.index),'merge','↑ '+cap(upgrade(action.q,p.quote)));
          else if (action.type==='water') markDrop(bed(p.index),'water','Water');
          else markDrop(bed(p.index),'plant','Plant');
        }
        const cart=action.q?.isProduce && model.canMove && model.plots.some(p=>!p.item && bed(p.index));
        if (cart) for (const p of model.plots) if (!p.item) markDrop(bed(p.index),'move','Move');
        const wanted = action.q && model.matches.some(p=>p.index===action.q.cellIndex);
        if (wanted) {
          markDrop(el('order'),'give','Deliver');
          const match=model.matches.find(p=>p.index===action.q.cellIndex);
          say('reward','Deliver +'+money(match.payout));
        }
        if (action.q) markDrop(el('sell'),'sell','+'+money(action.q.sellNow));
        say('cue',action.type==='water' ? 'Sweep dry plants.' : action.type==='seed' ? 'Drop on soil.'
          : wanted ? 'Deliver to ' + model.order.name + ' or sell.' : targets.length ? 'Drop on its twin to merge.' : cart ? 'Empty soil to move. Sell for G.' : 'Drop on Sell.');
      },
      drop:listen((action,node,indices)=>{
        if(model.aboard)return sea.drop(action,node);
        if (action.type==='water' && indices.length) return water(indices);
        if (node?.dataset.plot) {
          const dest=plot(+node.dataset.plot);
          if (action.type==='seed') return plant(action.id,dest.index);
          if (action.q?.isProduce && !dest.item) return moveCrop(action.q,dest);
          if (action.q && dest.index!==action.q.cellIndex) return merge(action.q,dest.quote);
        }
        if (action.q && node===el('sell')) return sell(action.q);
        if (action.q && node===el('order')) return deliver(action.q);
        drawTray();
        display();
      })
    });
    document.addEventListener('pointerdown',e=>{if (!el('menu').contains(e.target)) el('menu').open=false;});
    el('sound').onclick=()=>{document.getElementById('farm-sounds').click();render();};
    installPostcards(deps,()=>model);
    render();
    if (active() && controller.raid()) defend();
    else if(active() && crossBay()===2)render();
    else if(active() && model.level>=petLevel && !model.garden.companion)chooseCompanion(deps,render);
    else if(active() && controller.midnight()){render();wakeUp();}
    else playOpening(fresh && active(),playChapter,deps,()=>{clear();render();});
    if(!fresh && model.level>=32 && !model.garden.afterHours && !controller.raid()){
      const catchUp=()=>{
        if(el('film').open)return el('film').addEventListener('close',()=>setTimeout(catchUp,0),{once:true});
        model.garden.afterHours=true;
        deps.saveState();
        playChapter(32,deps,()=>showNotice('Story & collection · Episodes 32–'+Math.min(model.level,50)));
      };
      catchUp();
    }
    if(!fresh && model.garden.wallet?.pending!=null)checkFortune();
  }
  return {install,render,active,celebrate,marketRoll};
}
