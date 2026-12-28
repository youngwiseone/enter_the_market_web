export const shopLevel=5;
export const finishes=[
  {id:'classic',name:'Original',price:0,trim:'#000584',wood:'#b9613d',light:'#ffce79',grass:'#94c93e',bloom:'#fffbe7'},
  {id:'sakura',name:'Cherry blossom',price:1,trim:'#942957',wood:'#a24a65',light:'#ffb1c9',grass:'#c5dc76',bloom:'#ff92b8'},
  {id:'lagoon',name:'Sea glass',price:15,trim:'#006468',wood:'#257579',light:'#80f6df',grass:'#62c999',bloom:'#8efbff'},
  {id:'maple',name:'Maple festival',price:90,trim:'#952d19',wood:'#aa412c',light:'#ff9933',grass:'#e9a844',bloom:'#ff5e28'},
  {id:'moon',name:'Midnight arcade',price:450,trim:'#492382',wood:'#453368',light:'#bf99ff',grass:'#626bb5',bloom:'#ff8cfc'},
  {id:'ice',name:'First snow',price:3000,trim:'#2556a1',wood:'#5778aa',light:'#c2faff',grass:'#bfdce4',bloom:'#ffffff'},
  {id:'gold',name:'Solid gold',price:30000,trim:'#734113',wood:'#c38221',light:'#fff382',grass:'#e9c343',bloom:'#fffa9c'}
];
export function petStats(pet){
  const xp=pet?.xp || 0;
  return {level:1+Math.floor(xp/12),progress:xp%12};
}
export const adventures=[
  {level:2,cat:['Pull Here',
    ['Bea','What’s that little green pineapple in Mochi’s paws?'],
    ['nervous','Hang on. She’s got a pin in her teeth.'],
    ['horror','MOCHI, DROP THE GRENADE!! …Over THERE!!'],
    ['Crow','Why is the pineapple ticking?'],
    ['excited','OMG YOU SAVED MY BROCCOLI!! Thank you, Mochi!']],
  dog:['Fetch This',
    ['Rowan','Biscuit, I said fetch the BALL launcher.'],
    ['awe','Biscuit, where did you get a BAZOOKA?!'],
    ['Crow','Caw? …Oh, come ON.'],
    ['Crow','I WAS ONLY GOING TO TAKE ONE BITE—'],
    ['excited','OMG YOU SAVED MY BROCCOLI!! Thank you, Biscuit!']]},
  {level:3,cat:['Wet Socks',
    ['wrong','Mochi tipped my watering can over. Again.'],
    ['Bea','Look closer. Every drop went down that little trench.'],
    ['awe','You dug that?! We just watered an extra plant with one pour!']],
  dog:['A Leaky Bucket',
    ['Rowan','Your dog’s put teeth marks in my good bucket.'],
    ['nervous','Sorry! Biscuit, bring it back! Watch out, it’s leaking!'],
    ['excited','He watered the next plant! Rowan, can we keep the bucket?']]},
  {level:5,cat:['The Night Shift',
    ['nervous','Who keeps ringing the till at three in the morning?'],
    ['Bea','Mochi’s selling tickets. The crows pay to see her smash mugs.'],
    ['greedy','Double the price. That was my favourite mug.']],
  dog:['Lost Property',
    ['Bea','Biscuit dug up a left boot on the beach. Is it yours?'],
    ['analyst','Too small. There’s a name stitched inside the heel…'],
    ['awe','“Tiny Boss.” That’s mine from when I was six!']]},
  {level:8,cat:['One Last Ticket',
    ['Crow','One ticket for the mug show. Front row, please.'],
    ['nervous','Mochi, that’s no mug. Is that your GRENADE?!'],
    ['Crow','REFUND. REFUND. REFUND.']],
  dog:['The Right Boot',
    ['Bea','He found the matching boot! There’s something tucked inside.'],
    ['awe','My old treasure map! I buried a tin of biscuits by the pier.'],
    ['Bea','Judging by the crumbs on his nose, he can read a map.']]}
];
export function adventure(kind,level){
  const entry=adventures.find(a=>a.level===level);
  if(!entry)return null;
  const [title,...shots]=entry[kind];
  return {title,shots,place:'farm'};
}
