// Prices are in save units. Each companion keeps its own progress and snack.
export const petLevel=7;
export const secondPetLevel=16, secondPetPrice=5000;
export const snackPrice=.3;
export const pets={
  cat:{name:'Mochi',species:'Cat',sound:'Mrrp!',snack:'Tuna'},
  dog:{name:'Biscuit',species:'Dog',sound:'Arf!',snack:'Jerky'}
};

// Order doubles as the saved episode count. New gifts go at the end.
export const gifts=[
  {name:'Adopt',price:0,cat:['Finders Keepers',
    ['Bea','Mochi’s picked her bed. That nice pillow of yours.'],
    ['nervous','ONE night, Mochi. And that’s MY pillow.'],
    ['seedling','Okay, Mochi. Move over. We can share.']],
  dog:['Special Delivery',
    ['Rowan','Biscuit’s got a present for you. Go on, boy. Fetch!'],
    ['awe','Is that my missing boot?! I’ve been looking all week!'],
    ['hello','Keep the boot, Biscuit. I’m keeping you.']]},
  {name:'Silk scarf',price:3,cat:['A Fair Trade',
    ['hello','Red silk. Hand stitched. Just your size.'],
    ['Bea','What did she give you in return?'],
    ['wrong','Half a mouse. On the nice pillow.']],
  dog:['Full Speed',
    ['excited','Look at that scarf fly! Faster, Biscuit!'],
    ['Mina','Wait. Is the other end tied to your wrist?!','spit'],
    ['wrong','YES! AND NOW WE’RE BOTH GOING OVER THE FENCE!!']]},
  {name:'Golden bell',price:60,cat:['Silent Mode',
    ['analyst','With this bell, I’ll hear you sneaking into the pantry.'],
    ['Bea','She’s holding it still with her paw.'],
    ['nervous','She’s looking me in the eye while she does it.']],
  dog:['Dinner Bell',
    ['hello','One ring for breakfast. Two for dinner. Got it?'],
    ['Rowan','He’s been shaking his head for an hour.'],
    ['angry','BISCUIT! YOU’VE HAD SIX DINNERS!!']]},
  {name:'Velvet cushion',price:500,cat:['The Nice Pillow',
    ['greedy','Half a million gold. Finest cushion in the whole harbour.'],
    ['Mina','Then why’s she sleeping in the box it came in?'],
    ['seedling','She dragged the cushion over to my side of the bed.']],
  dog:['Night Shift',
    ['Bea','Why’d you put his bed by the door?'],
    ['nervous','He waits there every night till I come in from the farm.'],
    ['seedling','Tonight I finished early. He fell asleep on my foot.']]},
  {name:'Royal crown',price:2500,cat:['Her Majesty',
    ['champion','ALL HAIL QUEEN MOCHI, FIRST OF HER NAME!!'],
    ['Rowan','Has Her Majesty got any orders for us?'],
    ['nervous','Open the door. Close the door. Open the door again.']],
  dog:['Good Boy, By Royal Decree',
    ['champion','I HEREBY CROWN YOU KING OF THE FARM!!'],
    ['Bea','He’s buried the crown.'],
    ['hello','That’s where he keeps his favourite things. Right by my boot.']]},
  {name:'Wishing star',price:10000,cat:['One More Night',
    ['Mina','That’s a real shooting star. You get one wish.'],
    ['nervous','I told Mochi she could stay for one night.'],
    ['seedling','Every morning she asks for one more. I wish she always would.']],
  dog:['The Road Home',
    ['Rowan','If you could go anywhere, Biscuit, where would you go?'],
    ['awe','He’s off down the road! …Wait. He’s coming straight back.'],
    ['seedling','Oh, Biscuit. You picked home.']]}
];

export function petChapter(kind,step) {
  const [title,...shots]=gifts[step][kind];
  return {title,shots,place:'farm'};
}
