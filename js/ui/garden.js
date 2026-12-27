import { getHarvestImagePath } from '../content/resource_paths.js';
import { playGardenRoll } from './garden_roll.js?v=130';
import { goldAmount, gardenMoney as money } from './garden_money.js?v=131';
import { drawLandscape,plantSprite } from './garden_landscape.js?v=130';
import { playOpening } from './market_opening.js';
import { startRaid, explodeCrow } from './garden_crow.js?v=130';
import { growthSprite } from './garden_growth_art.js?v=130';
import { gardenBurst } from './garden_particles.js?v=130';
import { crowIcon,moonIcon } from './garden_pixels.js?v=130';
import { makeGardenRecord } from './garden_record.js?v=130';
import { skills, skillAt } from '../sim/garden_unlocks.js';
import { marketStory } from '../content/garden_story.js?v=130';
import { patch, tiers, upgrade, gardenDays } from '../sim/garden_board.js?v=130';
import { el,say,icon,portrait,drawChart,scene,demonstrate,guestPosition } from './garden_display.js?v=130';
import { playChapter } from './garden_cinema.js?v=130';
import { installCollection } from './garden_collection.js?v=130';
import { bindGardenDrag } from './garden_drag.js?v=131';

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
  let installed = false, model, owner, selected, seed, reaction, selling = false, page = 0;
  const active = () => installed && controller.enabled();
  const plot = i => model.plots.find(p=>p.index === i);
  const selectedPlot = () => plot(selected);
  const visiblePlots = () => model.plots.filter(p=>bed(p.index)).map(p=>p.index);
  // Selection also drives charts and selling. Only an explicit tap arms a merge.
  let tapSource=null, finishRoll=null, pendingLevel=null, raidDelay=0, morningScene=null, displayedEnergy;
  function marketRoll(roll,done) {
    finishRoll?.();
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
      const sceneAtDawn=morningScene;
      morningScene=null;
      if (pendingLevel) {
        const level=pendingLevel;
        pendingLevel=null;
        reveal(level);
      } else if (sceneAtDawn) showScene(sceneAtDawn);
      if (!active() || reduced) return;
      const changed=before.filter(p=>plot(p.index)?.growth?.daysLeft<p.growth.daysLeft);
      for (const p of changed) {
        const tile=bed(p.index);
        const crop=tile?.querySelector('.g-plant');
        crop?.animate([{transform:'scale(.65)'},{transform:'scale(1.1)',offset:.62},{transform:'none'}],
          {duration:310,easing:'steps(7)'});
        if (plot(p.index)?.quote) burst(tile,'star',8);
      }
    };
    const timer=setTimeout(()=>{
      finishRoll=playGardenRoll(el('roll'),roll,{
        day:state.player.day, seeds:model.seeds, reduced, sound:deps.sound, finish
      });
    },delay);
    finishRoll=()=>{clearTimeout(timer);finish();};
  }
  const blocked = () => selling || model.busy || !active();
  const burst = (node,kind,count) => {
    if (!deps.reduced()) gardenBurst(node,kind,count,el('cash'));
  };
  const showScene = args => scene({...args,reduced:deps.reduced()});
  let noticeTimer;
  const delivery=()=>model.matches.find(p=>p.index===selected) || model.matches[0];
  function celebrate(queue) {
    if (!controller.enabled()) return false;
    const notice=el('notice');
    const bonus=queue.reduce((sum,entry)=>sum+(state.goals?.find(goal=>goal.id===entry.id)?.reward?.cashBonus || 0),0);
    notice.textContent='★ ' + queue[0].title + (bonus ? '  +' + money(bonus) : '');
    notice.hidden=false;
    burst(notice,'star',10);
    clearTimeout(noticeTimer);
    function dismiss() {
      if (el('film').open || finishRoll || !el('event').hidden) {
        noticeTimer=setTimeout(dismiss,2600);
      } else notice.hidden=true;
    }
    noticeTimer=setTimeout(dismiss,2600);
    return true;
  }
  const clear = () => { tapSource = selected = seed = reaction = null; el('event').hidden = true; };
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
      return result;
    }
    catch (error) { console.error(error); react('wrong','Action stopped','Check your save.'); }
  };

  function reveal(level) {
    if (finishRoll) { pendingLevel=level; return; }
    const item=model.ladder[level-1];
    if (!item || !marketStory[level-1]) return;
    el('menu').open=false;
    clear();
    render();
    focusSeed(item.id);
    playChapter(level,deps,()=>{
      if (level<model.level && marketStory[level]) return reveal(level+1);
      const skill=skillAt(level);
      if (skill) react('champion',skill.name,skill.cue);
      focusSeed(item.id);
      burst(el('seeds').querySelector('[data-seed="'+item.id+'"]'),'star',14);
      deps.pop(el('girl'),'fx-pop');
      showScene({title:item.name.toUpperCase()+' SEEDS!',mood:'champion',item,packet:true});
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
    deps.pop(bed(i),'fx-pop');
    burst(bed(i),'soil',9);
  }
  function water(indices) {
    const before = model.growing;
    const watched = selectedPlot()?.quote;
    const visible = visiblePlots();
    const resting = model.needsRest;
    const morning=model.player.day;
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
    if (!result || deps.reduced()) return;
    if (!resting) for (const p of before) {
      if (p.dry && indices.includes(p.index) && !skipped.includes(p)) {
        bed(p.index)?.classList.add('g-splash');
        burst(bed(p.index),'water',before.length>3 ? 4 : 8);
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
    const faster=growing.filter(p=>plot(p.index)?.growth?.daysLeft<p.growth.daysLeft);
    const title = cap(grade) + ' ' + b.item.name;
    react('awe',title,faster.length ? 'Compost! −1 day on '+faster.length+(faster.length===1?' plant.':' plants.') : model.plots.length > size ? 'More soil unlocked!' : model.matches.some(p=>p.index===selected)
      ? 'Drag it to ' + model.order.name + '.' : 'Tap to check the market.',money(plot(selected).quote.sellNow));
    deps.sound.play('merge');
    showScene({title:mergeLines[grade] || title,mood:grade === 'mythic' ? 'champion' : 'excited',item:b.item,grade});
    for (const p of faster) burst(bed(p.index),'heart',6);
    deps.pop(bed(selected),'fx-pop');
    burst(bed(selected),'prism',8+tiers.indexOf(grade)*3);
  }
  async function sell(q) {
    if (!q || blocked() || plot(q.cellIndex)?.quote?.instanceId !== q.instanceId) return;
    const first = model.garden.firstSale, previousBest = model.garden.best || 0;
    const oldSize = model.plots.length, hadFarm = state.secondFarmPurchased;
    const other = model.plots.find(p=>p.quote?.isProduce && p.index!==q.cellIndex);
    selling = true;
    try {
      await deps.sell(q.cellIndex,el('cash'));
      if (state.gridItems[q.cellIndex]) return;
      clear();
      const unlock = first && !state.player.garden.firstSale;
      const loss = q.profitNow < 0;
      const record = Math.round(q.sellNow * 1000) > previousBest;
      const milestone = !hadFarm && state.secondFarmPurchased ? 'Farm 2 unlocked!' :
        model.plots.length > oldSize ? 'New plots unlocked!' : '';
      react(loss ? 'wrong' : unlock ? 'welcome' : record ? 'greedy' : 'excited', unlock ? 'Tomato unlocked!' : loss ? 'I PAID THEM?!' : record ? 'New record!' : 'Sold!',
        unlock ? 'Drag a carrot onto its twin.' : milestone || (q.quote.historicalCostUnknown ? 'Sale complete.' :
          (loss ? 'Loss ' : 'Profit ') + money(Math.abs(q.profitNow))), '+' + money(q.sellNow));
      if (record && !unlock) showScene({title:'I’M LOADED!!!',mood:'champion',rarity:q.rarity,item:q.item});
      burst(bed(q.cellIndex) || el('sell'),'coin',record ? 22 : 14);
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
    explodeCrow(deps.reduced());
  }
  function defend() {
    const target=controller.raid();
    if (!target) return;
    el('menu').open=false;
    deps.sound.play('crow');
    react('angry','HEY. THAT’S MINE!','Tap the crow!');
    startRaid({reduced:deps.reduced(),resolve(saved){
      raidDelay=saved ? (deps.reduced()?250:1200) : 1500;
      let crop;
      try { crop=controller.resolveRaid(target,saved); }
      finally { raidDelay=0; }
      if (!crop) return render();
      if (saved) return kaboom(crop);
      clear();
      react('angry','HE TOOK MY '+crop.item.name.toUpperCase()+'!', 'Your cash is safe.', '−' + money(crop.sellNow));
      showScene({title:'STOLEN!',mood:'wrong',item:crop.item,theft:true,rarity:crop.rarity});
    }});
  }
  function deliver(q) {
    const guest = controller.deliver(q);
    if (!guest) {
      const {order,seeds}=model;
      const index=seeds.findIndex(s=>s.item.id===order.crop);
      if (index<0) return;
      const item=seeds[index].item;
      const hint=order.grade==='common' ? 'Any grade will do.' : 'Merge two or grow Uncommon.';
      clear();
      if (seeds[index].cost<=model.player.cash && model.player.energy>=1) seed=item.id;
      react('hello',order.name+' needs '+item.name,hint);
      focusSeed(item.id);
      return;
    }
    clear();
    deps.refresh();
    deps.sound.play('sale');
    react('excited',guest.name + ' ♥',guest.energyGained ? 'Soup! +'+deps.formatEnergyValue(guest.energyGained)+' energy' : 'Two growth boosts!', '+' + money(guest.price));
    burst(el('order'),'coin',14);
    const round=Math.floor((model.garden.deliveries-1)/3);
    showScene({title:guestLines[guest.name][round%3],guest:guest.name,item:q.item,rarity:q.rarity});
  }
  function moveCrop(q,dest) {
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
    deps.pop(bed(dest.index),'fx-pop');
    burst(bed(dest.index),moved.light>1?'star':'soil',10);
  }
  function tapPlot(p) {
    if (!p) return;
    if (!p.item) {
      if (model.player.energy<1 && !(model.canMove && tapSource?.isProduce))
        return react('nervous','Out of energy','Rest to refill energy.');
      return seed ? plant(seed,p.index) : chooseCrop(p);
    }
    if (upgrade(tapSource,p.quote)) { merge(tapSource,p.quote); return; }
    if (p.dry && !model.needsRest) { water([p.index]); return; }
    if (!p.growth && !p.quote) return react('hello',p.item.name,'Already placed here.');
    if (selected === p.index && !reaction) { clear(); render(); return; }
    inspect(p,true);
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
          b.append(img,plantSprite(img,quote?.isProduce ? quote.rarity : null));
        }
        b.dataset.kind = quote ? 'ripe' : p.dry ? 'dry' : 'wet';
        const mark = document.createElement('span');
        if (quote) {
          b.dataset.grade = quote.rarity;
          mark.textContent = quote.isProduce ? cap(quote.rarity) : 'Meal';
          if (p.risk && !controller.raid()) {
            const bird = icon(crowIcon);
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
    drawLandscape(el('land'),pages[page].map(plot),model.level);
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
    if (id!==model.seeds[0]?.item.id) shortcut=id;
    drawTray();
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
    options.replaceChildren(...model.seeds.map(({item,cost})=>{
      const b=btn('');
      const price=document.createElement('b'), time=document.createElement('small');
      const days=daysFor(item);
      price.textContent=cost ? money(cost) : 'Free';
      time.textContent=days+(days===1?' day':' days');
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
      b.lastChild.textContent=cost ? money(cost) : 'Free';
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
      el('food').title=crop.item.name+' · '+model.garden.food+' boosts left';
    }
    el('book').hidden = !model.seeds.length;
    say('book',model.garden.trophy ? '★ Story & crops' : 'Story & crops');

    el('actions').hidden = [...el('actions').children].every(n=>n.hidden);
    const guest = model.order;
    el('order').hidden = !!model.garden.firstSale || !guest;
    if (guest) {
      const item = state.items.find(i=>i.id===guest.crop);
      el('visitor').style.backgroundPosition = guestPosition(guest.name,false);
      const match=delivery();
      const grade=match ? cap(match.quote.rarity)+' ' : guest.grade==='common' ? '' : 'Uncommon+ ';
      say('request',guest.name+' · '+grade+item.name);
      say('reward',(match ? 'Deliver ' : '') + '+' + money(match?.payout ?? guest.price));
      el('order').classList.toggle('g-ready',!!model.matches.length);
    }
  }
  function display() {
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
      amount = money(q.sellNow);
      const delta = chart ? drawChart(state,p) : 0;
      mood = p.risk ? 'nervous' : delta < 0 ? 'wrong' : p.holds ? 'greedy' : 'analyst';
      const change = Math.abs(delta) < .0005 ? '' : (delta>0?'▲ ':'▼ ') + money(Math.abs(delta)) + '  ';
      cue = q.isProduce ? change + 'Sell or wait?' : 'Ready to sell.';
      if (p.light>1 && q.isProduce) cue='Lantern sale ×'+p.light+'!';
      else if (q.isProduce && model.canMove && plots.some(t=>!t.item && bed(t.index))) cue='Move to empty soil or sell.';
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
    if (model.target && bed(model.target.index) && !controller.raid() && !seed) {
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
    root.classList.toggle('g-first',!!first && plots.length === 1);
    demonstrate(from,to,deps.reduced());
    portrait(el('girl'),mood);
    say('label',label);
    say('pot',amount);
    say('cue',cue);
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
    const image=getHarvestImagePath(next || model.ladder[level-1] || model.ladder[0]);
    if (badge.getAttribute('src')!==image) badge.src=image;
    root.classList.toggle('g-lost',mood==='angry' || mood==='wrong');
  }

  function render() {
    if (!installed) return;
    const on = active();
    document.body.classList.toggle('garden-mode',on);
    root.hidden = !on;
    if (!on) return;
    model=controller.view();
    if (finishRoll && !raidDelay) return;
    for (const id of ['menu','actions','order']) el(id).inert=!!controller.raid();
    const {player,garden:g}=model;
    if (owner!==player) { owner=player; page=0; shortcut=null; clear(); }
    say('record','Best payout ' + money((g.best || 0)/1000) + ' · Lost ' + money((g.biggestLoss || 0)/1000));
    el('card').disabled = el('copy').disabled = !g.best && !g.biggestLoss;
    el('switch').hidden = !state.secondFarmPurchased;
    say('switch','Go to Farm ' + (state.activeFarmId===1 ? 2 : 1));
    const goal=!g.expanded ? 'More plots at 10,000 G' : !state.secondFarmPurchased ? 'Second field at 1,000,000 G' : '';
    say('milestone',goal);
    el('milestone').hidden=!goal;
    el('sound').hidden=document.getElementById('farm-sounds').hidden;
    el('sound').setAttribute('aria-pressed',String(deps.sound.isEnabled()));
    drawField();
    drawTray();
    display();
  }

  function install(fresh) {
    if (!controller.enabled() || !state.player.garden) controller.setEnabled(true);
    installed=true;
    el('event').onclick=()=>{ el('event').hidden=true; };
    window.addEventListener('resize',()=>{ if (active() && model && !finishRoll) display(); });
    el('switch').onclick=listen(()=>{clear();page=0;el('menu').open=false;deps.setActiveFarm(state.activeFarmId===1 ? 2 : 1);});
    for (const [id,step] of [['prev',-1],['next',1]]) el(id).onclick=listen(()=>{clear();page+=step;render();});
    el('cancel').onclick=()=>el('picker').close();
    el('picker').onclick=e=>{
      if (e.target!==e.currentTarget) return;
      const r=e.currentTarget.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) e.currentTarget.close();
    };
    el('water').onclick=listen(()=>{
      // Last-watered first, so a short energy bar cannot starve the final row.
      const age=i=>state.gridWateredDay[i] ?? 0;
      water(model.growing.map(p=>p.index).sort((a,b)=>age(a)-age(b)));
    });
    el('sell').onclick=listen(()=>{
      const p=selectedPlot() || model.plots.find(p=>p.quote);
      if (p?.quote && selected===p.index) return sell(p.quote);
      if (p?.quote) inspect(p);
      else react('welcome','Select a crop','Drag a ripe crop to Sell.');
    });

    el('food').onclick=listen(()=>{
      const target=selectedPlot();
      if (!target || !controller.feed(target.index)) return react('seedling','Plant food','Use with 2+ days left.');
      deps.refresh();
      react('seedling','NOM NOM NOM',target.item.name+' · '+plot(target.index).growth.daysLeft+'d left');
      burst(bed(target.index),'heart',7);
    });
    el('order').onclick=listen(()=>{
      deliver(delivery()?.quote);
    });
    installCollection(()=>model,()=>seed,deps);
    bindGardenDrag(root,{
      cancel:()=>{drawTray();display();},
      start(node) {
        if (finishRoll || blocked()) return;
        if (node===el('water')) return model.needsRest ? null : {type:'water'};
        if (node.dataset.seed) return {type:'seed',id:+node.dataset.seed};
        const q=plot(+node.dataset.plot)?.quote;
        if (q) return {type:'crop',q};
      },
      hint(action) {
        el('event').hidden=true;
        tapSource=null;
        const targets = model.plots.filter(p => action.type==='water' ? p.dry :
          action.type==='seed' ? !p.item : upgrade(action.q,p.quote));
        for (const p of targets) bed(p.index)?.classList.add('g-match');
        const cart=action.q?.isProduce && model.canMove && model.plots.some(p=>!p.item && bed(p.index));
        if (cart) for (const p of model.plots) if (!p.item) bed(p.index)?.classList.add('g-match');
        const wanted = action.q && model.matches.some(p=>p.index===action.q.cellIndex);
        if (wanted) {
          el('order').classList.add('g-match');
          const match=model.matches.find(p=>p.index===action.q.cellIndex);
          say('reward','Deliver +'+money(match.payout));
        }
        if (action.q) el('sell').classList.add('g-match');
        say('cue',action.type==='water' ? 'Sweep dry plants.' : action.type==='seed' ? 'Drop on soil.'
          : wanted ? 'Deliver to ' + model.order.name + ' or sell.' : targets.length ? 'Drop on its twin to merge.' : cart ? 'Empty soil to move. Sell for G.' : 'Drop on Sell.');
      },
      drop:listen((action,node,indices)=>{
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
    el('card').onclick=async()=>{
      try {
        const data=await makeGardenRecord(model.garden);
        el('download').href=data;
        el('picture').src=data;
        el('picture').alt=el('record').textContent;
        el('menu').open=false;
        el('preview').showModal();
      } catch {say('card','Picture unavailable');}
    };
    el('copy').onclick=async()=>{
      const {best=0,biggestLoss=0}=model.garden;
      const link=['localhost','127.0.0.1'].includes(location.hostname)?'':' · '+new URL('./',location.href).href;
      const text=(biggestLoss>best?'A crow stole '+money(biggestLoss/1000)+' from me.':'I earned '+money(best/1000)+' in one trade.')+' Enter the Market'+link;
      try {await navigator.clipboard.writeText(text);say('copy','Copied!');}
      catch {window.prompt('Copy your record',text);}
    };
    render();
    if (active() && controller.raid()) defend();
    else playOpening({
      root,first:fresh && active(),reduced:deps.reduced(),
      speak(mood,label,cue) { reaction={mood,label,cue,amount:''}; display(); },
      finish() { reaction=null; display(); },boom:()=>deps.sound.play('boom')
    });
  }
  return {install,render,active,celebrate,marketRoll};
}
