import { el, icon, say } from './garden_display.js?v=130';
import { plantSprite } from './garden_landscape.js?v=130';
import { marketStory } from '../content/garden_story.js?v=130';
import { getHarvestImagePath } from '../content/resource_paths.js';
import { tiers, mergeRates } from '../sim/garden_board.js?v=130';
import { skillAt } from '../sim/garden_unlocks.js';
import { playChapter } from './garden_cinema.js?v=130';

export function installCollection(view,chosenSeed,deps) {
  let page=0;
  const album=el('album'), index=el('index');
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  function select(i) {
    const model=view(), length=model.ladder.length;
    page=(i+length)%length;
    const level=page+1;
    const item=model.ladder[page];
    const unlocked=model.seeds.some(s=>s.item.id===item.id);
    const grades=model.garden.collection?.[item.id] || [];
    [...index.children].forEach((node,j)=>node.setAttribute('aria-pressed',String(j===page)));
    say('book-title','Lv '+level+' · '+(unlocked ? item.name+'  '+grades.length+'/6' : '???'));
    const story=level<=model.level && marketStory[page];
    const skill=skillAt(level);
    say('replay',story ? '▶  '+story.title+(skill?'  ★':'') :
      skill ? '★ '+(skill.preview || skill.name)+' at Lv '+level : 'Story unlocks at Lv '+level);
    el('replay').title=story && skill ? skill.tip : '';
    el('replay').disabled=!story;
    const cards=tiers.map((grade,rank)=>{
      const card=document.createElement('div');
      card.dataset.grade=grade;
      const acquired=unlocked && grades.includes(grade);
      card.classList.toggle('g-mystery',!acquired);
      const name=document.createElement('b');
      name.textContent=cap(grade);
      const rate=document.createElement('span');
      rate.textContent=(acquired ? '★ ' : '')+'×'+mergeRates[rank];
      card.setAttribute('aria-label',cap(grade)+(unlocked?' '+item.name:'')+(acquired?' collected':' undiscovered'));
      card.append(name,plantSprite(icon(getHarvestImagePath(item)),grade),rate);
      return card;
    });
    el('stamps').replaceChildren(...cards);
  }
  el('replay').onclick=()=>playChapter(page+1,deps);
  el('book-prev').onclick=()=>select(page-1);
  el('book-next').onclick=()=>select(page+1);
  el('book').onclick=()=>{
    el('menu').open=false;
    const {seeds,ladder,level}=view();
    const unlocked=new Set(seeds.map(s=>s.item.id));
    say('count','Night market  ·  '+seeds.length+'/'+ladder.length+' crops');
    index.replaceChildren(...ladder.map((item,i)=>{
      const b=document.createElement('button');
      b.type='button';
      const known=unlocked.has(item.id);
      const label='Lv '+(i+1)+' · '+(known?item.name:'Mystery crop');
      b.classList.toggle('g-mystery',!known);
      const skill=skillAt(i+1);
      b.classList.toggle('g-teaches',!!skill);
      b.title=label+(skill?' · '+(i+1>level && skill.preview || skill.name):'');
      b.setAttribute('aria-label',b.title);
      b.append(icon(getHarvestImagePath(item)),String(i+1));
      b.onclick=()=>select(i);
      return b;
    }));
    const focus=chosenSeed() || ladder[Math.min(ladder.length,level)-1]?.id;
    select(Math.max(0,ladder.findIndex(item=>item.id===focus)));
    album.showModal();
    album.scrollTop=0;
  };
}
