import { el,say } from './garden_display.js?v=161';
import { gardenMoney as money } from './garden_money.js';
import { duration } from '../state/garden_records.js?v=161';
import { fortunes,fortuneIndex } from '../content/garden_fortune.js?v=161';
import { salesSummary,dipSummary } from '../state/sales_ledger.js?v=161';
import { pets } from '../content/garden_pets.js';
import { petStats } from '../content/garden_extras.js';
import { getHarvestImagePath } from '../content/resource_paths.js';
import { plantSprite } from './garden_landscape.js?v=161';
import { netSprite } from './garden_fishing_art.js';
import { species } from '../sim/garden_fishing.js?v=161';
import { tiers } from '../sim/garden_board.js?v=161';
import { crowRank } from '../sim/garden_dip.js?v=161';
import { traderIcon } from './garden_dip_art.js?v=161';
import { paintPetFrame } from './garden_pet_art.js?v=161';

const title=s=>s?s[0].toUpperCase()+s.slice(1):'';
const amount=gold=>money(gold/1000);
const url='https://youngwiseone.github.io/enter_the_market_web/';
const image=async src=>{
  const img=new Image();
  img.src=src;
  await img.decode();
  return img;
};

// Card contents are an explicit allowlist. The preview, PNG and post describe
// the same frozen moment, even if the player takes a while choosing a format.
export function postcards(state,times,aboard){
  const p=state.player,g=p.garden,w=g.wallet||{},cards=[];
  const count=salesSummary(p).sold;
  const add=(name,label,headline,detail,quip,art)=>cards.push({name,label,headline,detail,quip,art});
  function trade(q){
    if(!q)return '';
    if(q.fish!=null)return title(tiers[q.grade])+' '+species[q.fish].name;
    const item=state.items.find(it=>it.id===q.itemId);
    return item?[title(q.grade),item.name].filter(Boolean).join(' '):'';
  }
  if(g.best)add('Record payout','PERSONAL BEST','+'+amount(g.best),
    trade(g.receipt) || 'Best payout',g.receipt?.order?'Delivered to '+g.receipt.order:'Beat that.',{face:4,trade:g.receipt});
  add(aboard?'Boat report':'Farm report','DAY '+p.day+'  /  LV '+p.playerLevel,money(p.cash),
    count.toLocaleString('en-US')+' sold  ·  '+duration(times.run),'I was just going to water one carrot.',{farm:true});
  const dip=dipSummary(state);
  if(dip){
    const rich=dip.net>0;
    add('Lucky Dip',dip.net==null?'PAID THE CROW':rich?'I BEAT THE BIRD':dip.net<0?'FINANCIAL DISASTER':'BREAK EVEN',
      (dip.net==null?'':rich?'+':dip.net<0?'−':'')+money(Math.abs(dip.net??dip.spent)),
      dip.bags+(dip.bags===1?' bag':' bags')+'  ·  '+money(dip.spent)+' spent',
      rich?'He asked for a rematch.':dip.spent?'I paid for that hat.':'First one’s free, he said.',{face:rich?2:5,bird:true});
  }
  const rank=fortuneIndex(w.peak??p.cash*1000);
  if(rank>=0)add('Wealth club','PEAK BALANCE',amount(w.peak??p.cash*1000),fortunes[rank][1],'Member since Day '+(w.peakDay||p.day),{face:rank});
  const log=g.fishing?.log;
  if(log?.total){
    const fish=species.findLastIndex((_,id)=>log.grades[id]?.length);
    if(fish>=0){
      const prize={fish,grade:Math.max(...log.grades[fish])};
      add('Fishing report','RAREST SPECIES',trade(prize),log.total+' fish caught','The one that didn’t get away.',{fish:prize});
    }
  }
  for(const [kind,pet] of Object.entries(g.pets||{})){
    if(!pets[kind])continue;
    add(pets[kind].name+' ID','FARM SECURITY  /  LV '+petStats(pet).level,pets[kind].name,
      (pet.pats||0)+' pats  ·  '+(pet.saves||0)+' rescues',kind==='cat'?'Paid in fish. Sleeps on duty.':'Employee of the month. Again.',{kind,pet});
  }
  if(g.biggestLoss)add('Crow theft','STOLEN BY A CROW','−'+amount(g.biggestLoss),trade(g.theft)||'Crop value lost',
    'I looked away for ONE second.',{face:3,bird:true,trade:g.theft});
  return cards;
}

function farmPrint(){
  const land=el('land'),out=land.cloneNode(),ctx=out.getContext('2d');
  ctx.drawImage(land,0,0);
  ctx.imageSmoothingEnabled=false;
  const field=land.getBoundingClientRect();
  for(const sprite of [...el('beds').querySelectorAll('canvas.g-plant'),el('buddy').querySelector('canvas')]){
    const box=sprite?.getBoundingClientRect();
    if(!box?.width)continue;
    const k=out.width/field.width;
    ctx.drawImage(sprite,Math.round((box.x-field.x)*k),Math.round((box.y-field.y)*k),Math.round(box.width*k),Math.round(box.height*k));
  }
  return out;
}

async function paint(card,height,state){
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=height*3;
  const c=canvas.getContext('2d'),art=card.art;
  c.scale(3,3);
  const green='#86ff80',paper='#fffce0',ink='#131323',night='#000';
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const type=(text,size,y,color=green,x=180,width=294)=>{
    c.textAlign='center';
    c.fillStyle=color;
    c.font='bold '+size+'px "Courier New",monospace';
    if(c.measureText(text).width>width)c.font='bold '+Math.floor(size*width/c.measureText(text).width)+'px "Courier New",monospace';
    c.fillText(text,x,y,width);
  };
  const h=Math.min(500,height-24),y=Math.round((height-h)/2);
  rect(art.kind?'#783d78':art.bird?'#7a2547':'#007c7c',0,0,360,height);
  for(let j=0;j<height;j+=18)for(let i=j%36?3:12;i<360;i+=18)rect('#fffffe38',i,j,2,2);
  c.translate(0,y);
  rect('#03102299',20,6,332,h);rect('#10101b',14,0,332,h);
  rect('white',14,0,330,h-2);rect('#c9c9bf',16,2,327,h-6);
  rect('#000982',20,6,319,24);type('Enter the Market',16,23,'white',109);
  rect('#cdcdc6',317,9,18,18);type('×',18,24,ink,326);
  rect(art.kind?'#25183c':night,20,35,319,h-80);
  const base=h-143,size=Math.min(282,base-44);
  const blit=(tile,x,top,w)=>{
    c.imageSmoothingEnabled=false;
    c.drawImage(tile,Math.round(x-w/2),Math.round(top),Math.round(w),Math.round(w*tile.height/tile.width));
  };
  if(art.farm){
    const farm=farmPrint(),width=Math.min(303,(base-46)*farm.width/farm.height);
    blit(farm,180,44+(base-45-width*farm.height/farm.width)/2,width);
  }else if(art.kind || art.fish){
    for(let j=0;j<6;j++)rect(art.kind?'#553060':'#00405b',20,base-12-j*13,319,5);
    if(art.kind){
      const pet=document.createElement('canvas');
      pet.width=20;pet.height=26;
      paintPetFrame(pet,art.kind,art.pet.stage,4,{wear:art.pet,happy:true});
      blit(pet,180,43,(base-42)*20/26);
    }else blit(netSprite(art.fish,true),180,43,Math.min(305,(base-42)*42/36));
  }else{
    const sheet=await image('resources/profiles/garden_wealth.png');
    const unit=sheet.naturalWidth/3;
    const offset=(art.trade || art.bird)?-Math.min(32,(306-size)/2):0;
    c.drawImage(sheet,unit*(art.face%3),unit*Math.floor(art.face/3),unit,unit,
      180-size/2+offset,base-size,size,size);
    const badge=art.bird && art.trade ? Math.min(112,Math.floor((base-44)/2)):120;
    if(art.trade?.itemId){
      const item=state.items.find(it=>it.id===art.trade.itemId);
      if(item)blit(plantSprite(await image(getHarvestImagePath(item)),art.trade.grade,item.id),269,base-badge*36/42,badge);
    }else if(art.trade?.fish!=null)blit(netSprite(art.trade,true),269,base-103,120);
    if(art.bird)blit(traderIcon(crowRank(state.player.garden.dip?.spent||0)),269,base-badge*(art.trade?1.87:1),badge);
  }
  for(let i=38;i<h-45;i+=3)rect('#00000018',20,i,319,1);
  type(card.label,16,base+21,art.kind?'#ffbbdc':green);
  type(card.headline,36,base+57,art.bird?'#ffac94':paper);
  type(card.detail,16,base+83,green);
  type(card.quip,15,h-25,ink);
  type('youngwiseone.github.io/enter_the_market_web',10,h-11,'#303683');
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG unavailable')),'image/png'));
}

export function installPostcards(deps,view){
  const dialog=el('preview'),picture=el('picture'),pick=el('subject'),aspect=el('aspect');
  const send=el('send'),clip=el('clip'),download=el('download');
  let cards,version=0,handle,caption,file;
  const note=text=>say('result',text);
  function clear(){
    version++;
    if(handle)URL.revokeObjectURL(handle);
    file=handle=null;
    picture.alt='';
    picture.removeAttribute('src');
    download.removeAttribute('href');
    send.disabled=clip.disabled=true;
  }
  async function refresh(){
    clear();
    const id=version,card=cards[pick.selectedIndex];
    caption=[card.label,card.headline,card.detail,card.quip,'Enter the Market'].join(' · ');
    el('post').href='https://twitter.com/intent/tweet?'+new URLSearchParams({text:caption,url});
    note('Printing…');
    try{
      const blob=await paint(card,Number(aspect.value),deps.state);
      if(id!==version)return;
      file=new File([blob],'enter-the-market.png',{type:'image/png'});
      handle=URL.createObjectURL(blob);
      download.href=picture.src=handle;
      picture.alt=caption;
      send.hidden=!navigator.share || !navigator.canShare?.({files:[file]});
      clip.hidden=!navigator.clipboard?.write || !window.ClipboardItem;
      send.disabled=clip.disabled=false;
      note('Post to X opens text & link. Attach the image separately.');
    }catch{if(id===version)note('Picture unavailable. You can still copy the text.');}
  }
  el('card').onclick=()=>{
    el('menu').open=false;
    cards=postcards(deps.state,deps.playTimes(),view().aboard);
    pick.replaceChildren(...cards.map(c=>new Option(c.name)));
    dialog.showModal();
    refresh();
  };
  pick.onchange=aspect.onchange=refresh;
  dialog.onclose=clear;
  send.onclick=async()=>{
    try{await navigator.share({files:[file]});}
    catch(e){if(e.name!=='AbortError')note('Sharing unavailable here. Try Save PNG.');}
  };
  clip.onclick=async()=>{
    try{await navigator.clipboard.write([new ClipboardItem({'image/png':file})]);note('Image copied!');}
    catch{note('Clipboard unavailable. Try Save PNG.');}
  };
  el('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(caption+' '+url);note('Text and link copied!');}
    catch{window.prompt('Copy your post',caption+' '+url);}
  };
}
