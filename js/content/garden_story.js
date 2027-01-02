import { afterHours } from './after_hours.js?v=161';
import { favours } from './garden_fortune.js?v=161';
import { orderPrice } from '../sim/garden_board.js?v=161';
import { baits } from '../sim/garden_fishing.js?v=161';

// The first chapter doubles as the playable introduction.
function chapter(title,place,prop,...shots) {
  return {title,place,prop,shots};
}
export const marketStory = [
  chapter('A Farm of My Own','farm','seed',
    ['wrong','In the beginning, I had nothing.'],
    ['nervous','Okay, I had one carrot seed. And nowhere to plant it.'],
    ['awe','BAM!!!'],
    ['excited','OMG MY OWN FARM! TY RANDOM DEV!'],
    ['hello','Right, little carrot. Let’s get you in the ground.']),
  chapter('One Carrot, Twelve Years','farm','receipt',
    ['greedy','First sale! Where do I write it down?'],
    ['Bea','In your mum’s ledger. Look what she wrote on the last page.'],
    ['nervous','“Back by supper.” I was six. That was twelve years ago.']),
  chapter('The Thief With a Key','farm','key',
    ['angry','HEY! Give me back Mum’s note, you little thief!'],
    ['Bea','He dropped it by the onions. There’s a key tucked in the fold.'],
    ['awe','I know that key! Come on, Bea. Let’s open Mum’s stall.']),
  chapter('Bea’s Secret Ingredient','stall','compost',
    ['Bea','Give the door a shove on three. One, two… HEAVE!'],
    ['awe','That smell… Mum used to save our carrot tops for compost.'],
    ['Bea','She called it rocket fuel. Let’s see if it still works.']),
  chapter('Tiny Boss','stall','apron',
    ['excited','My apron! Mum called me Tiny Boss. I ran the till from a crate.'],
    ['Bea','I’ve got a shop next door now. Need a bigger apron?'],
    ['greedy','Depends. How big are the pockets?']),
  chapter('Come and Get Me','stall','lamp',
    ['Mina','I fixed the harbour lantern! First light since the storm twelve years ago.'],
    ['analyst','Two flashes. That’s how Mum and I used to say “Where are you?”'],
    ['nervous','She’d flash twice for “I’m here.” Think she’d still know the code?']),
  chapter('Two Flashes','shore','lamp',
    ['nervous','Where are you, Mum? Click. Click.'],
    ['Mina','Look past the breakwater! One flash… two!'],
    ['excited','SHE’S OUT THERE!! Mina, keep that lantern lit!']),
  chapter('A Legitimate Business','stall','dip',
    ['angry','HEY! Get out of my apron! That’s my tomato!'],
    ['Crow','Caw.'],
    ['wrong','You put it in a bag and now you’re SELLING IT BACK TO ME?!'],
    ['Bea','He used to sell those lucky dips to your mum.'],
    ['nervous','…Did she buy one?'],
    ['Bea','Forty-three. He bought the hat with the change.'],
    ['greedy','Fine. ONE. It says the first bag’s free.'],
    ['awe','He’s got my apron! Hang on… he keeps looking back. Where’s he taking me?']),
  chapter('Pier Zero','shore','ticket',
    ['ghost','Both boots stuck in the mud. This had better be worth it, bird.'],
    ['Crow','Caw! Caw!'],
    ['awe','Steps under the reeds… Pier Zero! Mum caught the ferry here.']),
  chapter('A Return Ticket','shore','ticket',
    ['analyst','What have you got there? A ticket for the Night Market?'],
    ['nervous','That’s Mum’s little drawing of me. Look at the size of my apron.'],
    ['awe','The return half’s still attached. She never got on the ferry home.']),
  chapter('Last Boat Home','shore','ticket',
    ['Bea','Read the warning on the back. It’s in tiny print.'],
    ['analyst','“When the harbour lantern goes dark, time stops at the market.”'],
    ['awe','Mina fixed the lantern. That’s why Mum can finally answer!']),
  chapter('One Bad Wheel','farm','cart',
    ['Rowan','Help me haul the old ferry up the beach. I brought my cart.'],
    ['angry','You want to put a FERRY on that thing?!'],
    ['Rowan','Just the engine. Then the cart’s yours. Mind the left wheel.']),
  chapter('Good Drainage','dock','boat',
    ['nervous','Rowan? I can see the beach through the bottom of the ferry.'],
    ['Rowan','Lovely clean cut, isn’t it? Took me three days.','smug'],
    ['angry','YOU CUT A HOLE IN MY BOAT?!']),
  chapter('The Name on the Bow','dock','boat',
    ['watering','Bea, hold the light. There’s gold paint under these barnacles.'],
    ['Bea','“The Lucky Minnow.” I watched your mum sail out on her.'],
    ['excited','Then I’m taking her back out to bring Mum home.']),
  chapter('Stowaway','dock','crow',
    ['analyst','Nine nets, one bucket of worms… Who packed a crow?'],
    ['Crow','Caw.'],
    ['angry','All right, you can come. But keep your beak out of the bait.']),
  chapter('Cast Off!','dock','nets',
    ['awe','We’re afloat! The sides of that hole come up past the waterline.'],
    ['excited','IT’S A FISHING WELL!! Rowan, how do I use the nets?'],
    ['Rowan','Tap a net to bait it. Rest, check the catch, then bait it again.']),
  chapter('The One That Got Away','sea','catch',
    ['wrong','The big one got away! How do I get a better catch?'],
    ['analyst','Mum’s fishing log! “Drag two fish of the same kind and grade together.”'],
    ['excited',`Shrimp at ${baits[1].unlock} catches. Squid at ${baits[2].unlock}?! Rowan, get another bucket!`]),
  chapter('Captain Crow','sea','crow',
    ['nervous','I can’t see the bow in this fog. Who’s got the lantern?'],
    ['awe','There! He’s flying just ahead of us, lighting the way.'],
    ['champion','Good work, Captain Crow! Now show me the way to the market.']),
  chapter('A Familiar Smell','sea','soup',
    ['nervous','Captain, why are we turning? Can you see something?'],
    ['Crow','KOFF! KOFF!'],
    ['awe','Oh, I smell it too. Burnt garlic. Mum’s making soup!']),
  chapter('Midnight, Still','market','clock',
    ['awe','The Night Market! Look at the waves hitting the pier!'],
    ['analyst','The clock’s ticking. The storm’s picked up where it left off!'],
    ['nervous','Wait. That voice under the red awning…']),
  chapter('Last Orders','market','soup',
    ['Mum','Get back from the edge! The pier’s coming apart!'],
    ['awe','MUM! I saw your two flashes! I’ve come to get you out!'],
    ['Mum','Tiny Boss?! You were six when I put the soup on!','awe']),
  chapter('Twelve Minutes','market','ticket',
    ['Mum','But the soup’s only been on for twelve minutes!'],
    ['nervous','It’s been twelve years at home. I’ll explain on the ferry.'],
    ['angry','EVERYONE TO THE RED AWNING! I CAN GET US OUT!!']),
  chapter('All Aboard','market','soup',
    ['Mum','Six cooks, nine fishmongers and one boy looking for his crab.'],
    ['analyst','I’ve got room for everyone. Mum, bring the soup. They’re freezing.'],
    ['Mum','Hot soup on the ferry! Single file! MOVE!!','angry']),
  chapter('Mind the Railing','market','boat',
    ['nervous','Mum, the pier’s giving way! Why are you still out there?!'],
    ['Mum','Found the crab! He’s got my sleeve!','crab'],
    ['angry','GRAB THE ROPE WITH YOUR OTHER HAND! I’LL PULL YOU IN!!']),
  chapter('Special Delivery','sea','seed',
    ['Mum','I sent the crow home with carrot seeds before the storm. Did he make it?'],
    ['awe','Those were yours?! I planted them the day I got the farm.'],
    ['Mum','Good. So you’ve read the note about getting home in the fog?']),
  chapter('Open Your Beak','sea','receipt',
    ['angry','What note? Captain. Open. Your. Beak.'],
    ['Crow','PTOO.'],
    ['analyst','“In fog, line up the two harbour lights. That’s the safe channel.”']),
  chapter('Our Turn','shore','lamp',
    ['Mum','I see the harbour lantern. Where’s the second light?','angry'],
    ['analyst','There! Mina’s lit the pier! Turn till the lights line up…'],
    ['excited','WE’RE THROUGH!! That’s our stall! Mum, we’re home!']),
  chapter('Rent Due','farm','potato',
    ['Mum','Well, Captain. What do I owe you for the rescue?','hello'],
    ['greedy','Rescue’s free. Twelve years’ stall rent? Four thousand potatoes.'],
    ['Mum','Put me down for two today. I’ll bring the rest on Tuesday.']),
  chapter('The First Passenger','dock','passenger',
    ['Rowan','The market pier’s fixed. First ferry leaves at six.'],
    ['squint','Is that a bean plant in the front row?'],
    ['Rowan','Paid for a window seat. Needs the sun.']),
  chapter('Five Minutes to Open','stall','crate',
    ['Mina','We open in five minutes! Who’s running the till?'],
    ['Mum','Tiny Boss, shall I fetch your old crate?'],
    ['maniac','I can reach the till now. Get the crate for the money.']),
  chapter('Opening Night','stall','open',
    ['Mum','Ready for your first opening night, Tiny Boss?','hello'],
    ['hello','I hauled you and a crab off a sinking pier. I can handle a queue.'],
    ['champion','WELCOME TO THE NIGHT MARKET!!']),
  ...afterHours
];

const visitors = [
  {name:'Bea', gift:'Daisy'},
  {name:'Mina', gift:'Bow'},
  {name:'Rowan', gift:'Star'}
];

// A request stays put even if the next seed unlocks while it grows.
export function gardenRequest(garden, crops) {
  if (!crops.length) return null;
  const n=garden.deliveries || 0;
  const special=favours.find(f=>f.gift===garden.favour);
  const crop=special && crops.find(c=>c.id===special.crop);
  if(crop)return {...special,price:orderPrice(crop,special.grade)};
  const visitor=visitors[n%visitors.length];
  // Grandfather the active order in saves from the three-visitor loop.
  const legacy=garden.potato ? [4,2,5][n%3] : null;
  const item=crops.find(it=>it.id===(garden.requestCrop ?? legacy)) || crops[n%crops.length];
  const oldOrder=legacy && !garden.requestCrop;
  const merge=oldOrder ? n%3!==1 : n%2===0;
  const grade=garden.orderGrade || (merge ? 'uncommon' : 'common');
  // A small cushion on the tutorial pair covers a soft opening market.
  const price=n===0 && item.id===4 ? .065 : orderPrice(item,grade);
  return {...visitor,crop:item.id,grade,price};
}

export function midnightScenes(name){
  return [
    ['Kitchen Light',
      ['nervous',name+' woke me up at midnight. Why is it bright in here?'],
      ['wrong','WHY IS MY BROCCOLI GLOWING?!'],
      ['Bea','Wait… what colour?'],
      ['nervous','GREEN?!'],
      ['Bea','It’s broccoli.','deadpan'],
      ['angry','IT’S LIGHTING UP THE HOUSE, BEA!!'],
      ['Bea','It’s a Midnight Harvest! Merge the crop under the crescent with its twin.']],
    ['Invisible Ink',
      ['analyst','Bea, look! There’s writing on my apron under this light.'],
      ['Bea','That’s your mum’s stitching. What does it say?'],
      ['awe','“Follow the smell of burnt garlic.” Mum, that’s every meal you cook.']],
    ['The Other Side',
      ['Bea','Turn your apron inside out. There’s a map in the lining!'],
      ['awe','Two dots. One by the stall, one on the pier. They’re the lights!'],
      ['nervous','She must’ve drawn this in case I ever had to come and get her.']]
  ];
}
