// Thresholds are displayed gold. Save amounts are in thousands.
export const fortunes=[
  [1e5,'I’M LOADED!!!','First six figures','Bea','Six figures! What are you buying first?','A second pocket. This one’s torn.'],
  [1e6,'A MILLION?!','Seven digits','Mum','Why are you on the floor?','I dropped a coin. It was the one that made me a millionaire.'],
  [1e7,'MUM GET THE CAMERA','The family portrait','Mum','Scoot over. I can’t get everyone in.','Those are bags of money, Mum.'],
  [1e8,'IS THIS LEGAL?!','A small favour','Rowan','Can you break a hundred?','A hundred WHAT?'],
  [1e9,'I’M THE ECONOMY.','Loose change','Mina','The bank’s on the phone.','Tell them I’m watering.'],
  [1e10,'WHY AM I STILL FARMING?!','Day off','Bea','You lasted eleven minutes in retirement.','The radishes looked thirsty.'],
  [1e11,'I COULD BUY THE OCEAN.','Waterfront property','Rowan','Low tide or high tide?','Oh, good point. I’ll wait.'],
  [1e12,'I HAVE BECOME THE MARKET.','A trillion gold','Mum','That’s lovely, sweetheart.','…'],
  [1e15,'DEV. WE NEED TO TALK.','Out of digits','Mum','Did the till just sneeze?','It printed a receipt long enough to reach the moon.']
];
export const fortuneIndex=gold=>fortunes.findLastIndex(([limit])=>gold>=limit);
export const payoutLine=(value,fallback)=>fortunes[fortuneIndex(Math.round(value*1000))]?.[1] ?? fallback;
export function payday(i,waiting){
  const [,line,title,actor,reply,answer]=fortunes[i];
  const shots=[['fortune'+i,i===7?'MUM!! I’M A TRILLIONAIRE!!':line],[actor,reply]];
  if(i===7)shots.push(['Mum',waiting || 'Will you take the bins out before the truck comes?']);
  shots.push([i===7?'wrong':'analyst',answer]);
  return {title,place:'stall',prop:'receipt',shots,extra:'Payday'};
}

export const favours=[
  // level, crop ID, minimum grade, visitor, wardrobe/decor unlock, line
  [32,36,'epic','Bea','berry','HAT FOR THE LITTLE ONE!'],
  [37,41,'legendary','Mina','melon','SUMMER ALL YEAR!'],
  [43,47,'rare','Rowan','harbour','LIGHTS FOR THE PIER!'],
  [45,5,'mythic','Mum','heirloom','THE FAMILY SPUD!'],
  [49,4,'mythic','Crow','topper','CAW. KEEP THE HAT.']
].map(([level,crop,grade,name,gift,line])=>({level,crop,grade,name,gift,line}));

// Choose only after settlement so a level-up never changes a pending request.
export function nextOrder(g,crops,completed){
  const n=g.deliveries, current=crops.findIndex(c=>c.id===completed.crop);
  let i=(current+1)%crops.length;
  delete g.favour;
  delete g.orderGrade;
  if(n>=3 && crops.length>=8){
    const recent=crops.length-5;
    if(n%4===0){
      const eligible=favours.filter(f=>f.level<=crops.length && !g.finishes?.includes(f.gift));
      const special=eligible.find(f=>f.gift!==g.passedGift);
      if(special){
        g.requestCrop=special.crop;
        g.favour=special.gift;
        return;
      }
      delete g.passedGift;
    }
    if(n%6===0){
      i=Math.floor(n/6*7)%recent;
      g.orderGrade='rare';
    }else if(i<recent)i=recent+(n*3)%5;
    if(crops[i].id===completed.crop)i=recent+((i+1)%5);
  }
  g.requestCrop=crops[i].id;
}
