import { cropLadder,gardenDays } from './garden_board.js?v=161';

const headlines={
  4:'Mayor promises every rabbit a lunch',
  6:'Onion shortage shuts down tearjerker studio',
  12:'Vampire convention books wrong hotel',
  13:'Rowan finally gets his lunch break',
  36:'Local man orders 40,000 strawberries',
  41:'Watermelon bowling sweeps the harbour',
  48:'Durian banned on ferry. Sales soar',
  52:'Fire brigade enters chilli cook-off',
  54:'Landlord declares gold edible'
};
const news=['Mum’s recipe hits the front page','Wedding party doubles guest list',
  'Chef drops entire stock in sea','New soup opens to a three-mile queue','Pet café wins its first star'];

export function currentFrenzy(player){
  const event=player?.garden?.rushes?.at(-1);
  return event && event.from<=player.day && player.day<=event.to?event:null;
}

// Choose once at dawn. The original market and seed prices remain unchanged.
// Leave enough dawns to plant, water and harvest even a six-day crop.
export function rollFrenzy({player,items,activeFarmId,unlockedShopItems},random=Math.random){
  const g=player.garden;
  if(!g || g.enabled===false || player.playerLevel<34 || activeFarmId!==1)return;
  const last=g.rushes?.at(-1);
  if(last && player.day<last.next)return;
  const crops=cropLadder(items).filter(c=>unlockedShopItems?.[c.id] && c.id!==last?.id);
  if(!crops.length)return;
  const featured=crops.find(c=>c.id===36);
  const pool=random()<.45?crops.slice(-10):crops;
  const item=!last && featured?featured:pool[Math.floor(random()*pool.length)];
  const index=crops.indexOf(item);
  const factor=item.id===36?8:index<15?12:index<crops.length-8?8:4;
  const from=player.day,to=from+Math.max(2,gardenDays(item));
  const headline=headlines[item.id] || news[Math.floor(random()*news.length)];
  const event={id:item.id,name:item.name,factor,from,to,headline,next:to+5+Math.floor(random()*4)};
  g.rushes=[...(g.rushes||[]).slice(-2),event];
  return event;
}
