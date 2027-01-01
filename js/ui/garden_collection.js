import { el,icon,say } from './garden_display.js?v=157';
import { plantSprite } from './garden_landscape.js?v=138';
import { marketStory } from '../content/garden_story.js?v=157';
import { getHarvestImagePath } from '../content/resource_paths.js';
import { tiers,mergeRates } from '../sim/garden_board.js?v=151';
import { species,baits,fishingLog } from '../sim/garden_fishing.js?v=156';
import { seaIcon,netSprite } from './garden_fishing_art.js?v=141';
import { skillAt } from '../sim/garden_unlocks.js?v=157';
import { playChapter } from './garden_cinema.js?v=157';

export function installCollection(view,chosenSeed,deps,guide) {
  let page=0,fishing=false,log;
  const album=el('album'),index=el('index');
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  function select(i) {
    const model=view(),items=fishing?species:model.ladder;
    page=(i+items.length)%items.length;
    const level=page+1,item=items[page];
    const grades=fishing?log.grades[page] || []:model.garden.collection?.[item.id] || [];
    const unlocked=fishing?grades.length>0:model.seeds.some(s=>s.item.id===item.id);
    [...index.children].forEach((node,j)=>node.setAttribute('aria-pressed',String(j===page)));
    const number=fishing?'No. '+String(level).padStart(2,'0'):'Lv '+level;
    say('book-title',number+' · '+(unlocked?item.name+'  '+grades.length+'/6':'???'));
    if(fishing){
      const odds=Math.max(...item.chance);
      const kind=item.chance.indexOf(odds);
      const rate=odds<1?'1 in '+100/odds+' catches':odds+'% of catches';
      say('fish-hint',baits[kind].name+' · '+rate+(item.gift?' · '+(unlocked?'★ ':'')+item.gift:''));
    }else{
      const story=level<=model.level && marketStory[page];
      const skill=skillAt(level);
      say('replay',story?'▶  '+story.title+(skill?'  ★':''):
        skill?'★ '+(skill.preview || skill.name)+' at Lv '+level:'Story unlocks at Lv '+level);
      el('replay').title=story && skill?skill.tip:'';
      el('replay').disabled=!story;
    }
    const cards=tiers.map((grade,rank)=>{
      const card=document.createElement('div');
      card.dataset.grade=grade;
      const acquired=unlocked && grades.includes(fishing?rank:grade);
      card.classList.toggle('g-mystery',!acquired);
      const name=document.createElement('b');
      name.textContent=cap(grade);
      const rate=document.createElement('span');
      rate.textContent=(acquired?'★ ':'')+'×'+mergeRates[rank];
      card.setAttribute('aria-label',cap(grade)+(unlocked?' '+item.name:'')+(acquired?' collected':' undiscovered'));
      const art=fishing?netSprite({fish:page,grade:rank},true):plantSprite(icon(getHarvestImagePath(item)),grade,item.id);
      card.append(name,art,rate);
      return card;
    });
    el('stamps').replaceChildren(...cards);
  }
  function section(showFish){
    fishing=showFish;
    const {seeds,ladder,level,garden}=view();
    log=fishingLog(garden.fishing);
    const unlocked=new Set(seeds.map(s=>s.item.id));
    const found=species.filter((_,i)=>log.grades[i]?.length).length;
    say('count',fishing?'Lucky Minnow · '+found+'/'+species.length+' fish':'Night market · '+seeds.length+'/'+ladder.length+' crops');
    el('crops-tab').setAttribute('aria-pressed',String(!fishing));
    el('fish-tab').setAttribute('aria-pressed',String(fishing));
    el('book-prev').ariaLabel=fishing?'Previous fish':'Previous crop';
    el('book-next').ariaLabel=fishing?'Next fish':'Next crop';
    el('replay').hidden=fishing;
    el('fish-hint').hidden=!fishing;
    index.classList.toggle('g-fish-index',fishing);
    index.replaceChildren(...(fishing?species:ladder).map((item,i)=>{
      const b=document.createElement('button');
      b.type='button';
      const known=fishing?log.grades[i]?.length:unlocked.has(item.id);
      const label=fishing?'Fish '+(i+1)+' · '+(known?item.name:'Undiscovered'):
        'Lv '+(i+1)+' · '+(known?item.name:'Mystery crop');
      b.classList.toggle('g-mystery',!known);
      const skill=!fishing && skillAt(i+1);
      b.classList.toggle('g-teaches',!!skill);
      b.title=label+(skill?' · '+(i+1>level && skill.preview || skill.name):'');
      b.setAttribute('aria-label',b.title);
      b.append(icon(fishing?seaIcon({fish:i,grade:0}):getHarvestImagePath(item)),String(i+1));
      b.onclick=()=>select(i);
      return b;
    }));
    const focus=chosenSeed() || ladder[Math.min(ladder.length,level)-1]?.id;
    const latest=garden.fishing?.haul?.catches.findLast(n=>n.first);
    select(fishing?latest?.fish ?? Math.max(0,species.findIndex((_,i)=>log.grades[i]?.length)):
      Math.max(0,ladder.findIndex(item=>item.id===focus)));
    album.scrollTop=0;
  }
  el('replay').onclick=()=>playChapter(page+1,deps);
  el('book-prev').onclick=()=>select(page-1);
  el('book-next').onclick=()=>select(page+1);
  el('crops-tab').onclick=()=>section(false);
  el('fish-tab').onclick=()=>section(true);
  el('book').onclick=()=>{
    el('menu').open=false;
    section(guide.key('book')==='fish' || view().aboard);
    album.showModal();
    guide.visit('book');
  };
}
