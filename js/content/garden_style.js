import { finishes } from './garden_extras.js?v=151';
const list=rows=>rows.map(([id,name,price])=>({id,name,price}));
const decor=list([
  ['empty','Clear',0],['toads','Toadstools',.25],['pot','Sunflowers',2.5],
  ['lamp','Fox lantern',25],['mill','Windmill',250],['shrine','Moon shrine',2400]
]);
export const shelves={
  finish:finishes,
  hat:list([['defaultHat','Gift look',0],['bare','No hat',0],['straw','Straw hat',.5],
    ['bow','Berry bow',4],['sailor','Captain',45],['mage','Star mage',650]]),
  suit:list([['defaultSuit','Gift look',0],['plain','No outfit',0],['jeans','Dungarees',1.2],
    ['frog','Frog coat',12],['navy','Sailor suit',120],['cloak','Star cape',1200]]),
  left:decor,right:decor
};
export const clothing=slot=>slot==='hat'||slot==='suit';
export function equipped(g,slot){
  const owner=clothing(slot)?g.pets?.[g.companion]:g;
  return owner?.[slot] || shelves[slot][0].id;
}
