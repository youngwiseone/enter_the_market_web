import { chartPoints,tiers } from '../sim/garden_board.js?v=161';
import { plantSprite } from './garden_landscape.js?v=161';
import { gardenMoney as money } from './garden_money.js';
import { crowIcon } from './garden_pixels.js?v=112';
import { getHarvestImagePath,getSeedPacketBaseImagePath,getSeedOverlayIconPath } from '../content/resource_paths.js';

export const el = id => document.getElementById('garden-' + id);
export const say = (id,text) => { el(id).textContent = text; };
export const icon = (src,alt = '') => Object.assign(document.createElement('img'), { src,alt });
export const portrait = (node,mood) => {
  delete node.dataset.dip;
  const moods = ['hello','watering','excited','wrong','welcome','seedling','greedy','analyst','nervous','angry','awe','champion'];
  const index = Math.max(0,moods.indexOf(mood));
  node.style.backgroundPosition = (index % 4) * 100/3 + '% ' + Math.floor(index / 4)*50 + '%';
};

export function drawChart(state,plot) {
  return drawPriceChart(chartPoints(state.marketHistory,state.player.day,plot.quote,state.player.garden?.rushes));
}

export function drawPriceChart(points){
  const canvas=el('chart');
  const ctx = canvas.getContext('2d');
  const values = points.map(p => p.price);
  const min = Math.min(...values), max = Math.max(...values);
  const delta = values.at(-1) - (values.at(-2) ?? values.at(-1));
  const rising = delta >= 0;
  const line = rising ? '#6fff69' : '#ff987e';
  const x = i => points.length === 1 ? 374 : 10 + i * 364 / (points.length - 1);
  const y = n => max === min ? 38 : 66 - 56 * (n - min) / (max - min);
  ctx.clearRect(0,0,384,76);
  ctx.fillStyle = '#1d482d';
  for (let i=0; i<384; i+=38) ctx.fillRect(i,0,2,76);
  for (let i=0; i<76; i+=24) ctx.fillRect(0,i,384,2);
  ctx.beginPath();
  values.forEach((n,i) => ctx.lineTo(x(i),y(n)));
  ctx.strokeStyle=line;
  ctx.lineWidth=4;
  ctx.stroke();
  ctx.fillStyle=line;
  values.forEach((n,i) => ctx.fillRect(x(i)-5,y(n)-5,10,10));
  const description = points.map(p=>'Day ' + p.day + ' · ' + money(p.price)).join(', ');
  canvas.setAttribute('aria-label',description);
  canvas.title = description;
  return delta;
}

let sceneTimer;
export function scene({ title, mood, item, theft, guest, reduced, grade, rarity, packet, lunar, payout, origin }) {
  clearTimeout(sceneTimer);
  const area = el('event');
  area.getAnimations().forEach(animation=>animation.cancel());
  area.replaceChildren();
  area.hidden = false;
  area.className = theft ? 'g-theft' : '';
  area.dataset.grade = grade || '';
  area.classList.toggle('g-lunar',!!lunar);
  const face = document.createElement('div');
  face.className = guest ? 'g-guest' : 'g-face';
  if(guest)face.dataset.guest=guest;
  if (guest) face.style.backgroundPosition = guestPosition(guest,true);
  else portrait(face,mood);
  const label = document.createElement('strong');
  label.textContent = title;
  if (title.length>18) label.className='g-long';
  const sprite = rank => plantSprite(icon(getHarvestImagePath(item)),rank,item.id);
  const crop = packet ? document.createElement('div') : sprite(grade || rarity);
  if (packet) {
    crop.className='g-seed-prize';
    crop.append(icon(getSeedPacketBaseImagePath()),icon(getSeedOverlayIconPath(item)));
  } else crop.className='g-prize';
  area.append(face, crop, label);
  if(guest && payout){
    const slip=document.createElement('b');
    slip.textContent=guest+' +'+money(payout);
    slip.className='g-payment';
    area.append(slip);
  }
  if (theft) {
    const bird = icon(crowIcon);
    bird.className = 'g-bandit';
    area.append(bird);
  }
  if (!reduced) {
    area.animate([{ opacity:0 },{ opacity:1,offset:.1 },{ opacity:1,offset:.8 },{ opacity:0 }],{ duration:1500 });
    // Line up the recoil with the twins colliding, or reach for a delivery.
    const poses=theft ? ['none','translateX(12%) rotate(9deg)','translateX(-18%) rotate(-14deg)','none']
      : guest ? ['translateX(-65%)','translateX(14%) rotate(12deg)','translateX(-4%) rotate(-5deg)','none']
      : grade ? ['translateX(-50%)','translate(7%,8%) rotate(8deg)','translateX(-9%) rotate(-9deg) scale(1.23)','none']
      : ['translateY(80%)','translateY(-6%) rotate(-7deg)','scale(1.08,.94)','none'];
    face.style.transformOrigin='50% 90%';
    face.animate(poses.map(transform=>({transform})),{duration:480,easing:'steps(14)'});
    if (theft) {
      const fly = [{transform:'translate(120%,-80%)'}, {transform:'translate(0,0)',offset:.45}, {transform:'translate(-340%,-120%)'}];
      area.lastChild.animate(fly,{duration:1200,fill:'forwards'});
      crop.animate([{transform:'translate(0,0)'},{transform:'translate(-400%,-150%)'}],{duration:660,delay:540,fill:'forwards'});
    } else if (guest && origin?.width) {
      const end=crop.getBoundingClientRect();
      const x=Math.round(origin.left-end.left+(origin.width-end.width)/2);
      const y=Math.round(origin.top-end.top+(origin.height-end.height)/2);
      crop.animate([{transform:'translate('+x+'px,'+y+'px) scale(.6)'},
        {transform:'translate('+Math.round(x*.6)+'px,-22%) rotate(-23deg) scale(.89)'},
        {transform:'scale(1.18,.87) rotate(11deg)'},{transform:'none'}],{duration:420,easing:'steps(12)'});
    } else if (packet) {
      crop.animate([{transform:'translateY(-110%) rotate(-18deg)'},{transform:'scale(1.12) rotate(6deg)',offset:.68},{transform:'none'}],
        {duration:450,easing:'ease-out'});
      crop.lastChild.animate([{scale:1},{scale:1.18,offset:.52},{scale:1}],{delay:200,duration:260});
    } else if (grade) {
      const rank=tiers.indexOf(grade);
      for (const sign of [-1,1]) {
        const twin=sprite(tiers[rank-1]);
        twin.className='g-prize';
        area.insertBefore(twin,label);
        twin.animate([{transform:'translate(' + sign*25 + '%,' + -sign*23 + '%) scale(.58)'},
          {transform:'translate('+sign*39+'%,'+-sign*40+'%) scale(.73,.52) rotate('+sign*30+'deg)',offset:.48},
          {transform:'scale(.58,.87)',offset:.92},{transform:'scale(0)'}],{duration:265,fill:'forwards'});
      }
      crop.animate([{transform:'scale(.1)'},{transform:'scale(1.32,.7) rotate(-10deg)',offset:.19},
        {transform:'scale(.98,1.32) rotate(9deg)',offset:.46},{transform:'scale(1.09,.94)'},{transform:'none'}],
        {duration:365,delay:245,fill:'backwards',easing:'steps(12)'});
      for (let i=0;i<6+rank*2;i++) {
        const ray=document.createElement('i');
        const a=i*2*Math.PI/(6+rank*2);
        area.append(ray);
        ray.animate([{transform:'scale(0)'},{opacity:1,offset:.25},
          {transform:'translate('+Math.cos(a)*29+'cqw,'+Math.sin(a)*25+'cqw) scale(.5)',opacity:0}],
          {duration:360+rank*55,delay:225,fill:'both',easing:'ease-out'});
      }
      label.animate([{transform:'translateX(105%) rotate(-4deg)'},{transform:'rotate(-4deg)'}],
        {duration:160,delay:180,fill:'backwards',easing:'steps(5)'});
    } else crop.animate([{transform:'translateY(-120px) rotate(-25deg)'},{transform:'translateY(0) rotate(0)'}],{duration:320,easing:'ease-out'});
  }
  sceneTimer = setTimeout(()=>{ area.hidden=true; },1500);
}

export function guestPosition(name,happy) {
  if(name==='Mum')return happy?'100% 100%':'0% 0%';
  if(name==='Crow')return 'center';
  return ({Bea:'0%',Mina:'50%',Rowan:'100%'})[name] + (happy ? ' 100%' : ' 0%');
}

// A short ghost gesture, anchored to the actual controls at any screen size.
let demo;
export function demonstrate(from,to,reduced) {
  demo?.cancel();
  const hand = el('help');
  hand.hidden = true;
  if (!from || !to || reduced) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), field = el('field').getBoundingClientRect();
  if (!field.width) return;
  const crop=from.querySelector('canvas.g-plant');
  hand.replaceChildren(crop ? plantSprite(icon(from.querySelector('img').src),from.dataset.grade,+from.dataset.crop) : icon(from.querySelector('img').src));
  hand.hidden=false;
  const travel = r => 'translate(' + (r.left + r.width / 2 - field.left - 20) + 'px,' + (r.top + r.height / 2 - field.top - 20) + 'px)';
  demo = hand.animate([{transform:travel(a),opacity:0},{transform:travel(a),opacity:.95,offset:.15},
    {transform:travel(b),opacity:.95,offset:.55},{transform:travel(b),opacity:0,offset:.7},{transform:travel(b),opacity:0}],
    {duration:2300, iterations:Infinity, easing:'ease-in-out'});
}
