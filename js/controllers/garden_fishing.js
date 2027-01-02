import { newFishery,baits,fishValue,twins,recordFish,fishingLog } from '../sim/garden_fishing.js?v=161';
import { recordPayout } from '../state/garden_records.js?v=161';
import { recordLedgerSale } from '../state/sales_ledger.js?v=161';

export function createFishingController(deps,blocked,settle){
  const {state,commit,canRest,nextDay}=deps;
  const current=()=>state.player.garden?.fishing;
  const available=()=>state.activeFarmId===2 && !blocked();
  const view=()=>current() || newFishery();
  function buyLicense(kind){
    const bait=baits[kind],sea=current();
    if(!available() || !bait?.license || !sea || sea.prism || fishingLog(sea).total<bait.unlock || state.player.cash<bait.license)return false;
    commit(()=>{
      state.player.cash-=bait.license;
      sea.prism=true;
      deps.updateNetWorth();
    });
    return true;
  }
  function capacity(kind){
    const {cash,energy}=state.player;
    if(!Number.isInteger(kind) || !baits[kind] || fishingLog(current()).total<baits[kind].unlock)return 0;
    if(baits[kind].license && !current()?.prism)return 0;
    const price=baits[kind].cost;
    return Math.min(view().nets.filter(n=>!n).length,Math.floor(energy),price?Math.floor(cash/price):9);
  }
  function cast(kind,index){
    if(!available() || !canRest() || !Number.isInteger(kind) || !baits[kind])return false;
    const sea=view();
    const slots=sea.nets.map((_,i)=>i).filter(i=>!sea.nets[i] && (index===undefined || i===index))
      .slice(0,capacity(kind));
    if(!slots.length)return false;
    commit(()=>{
      if(!deps.consumeEnergy(slots.length))return;
      state.player.garden.fishing=sea;
      state.player.cash-=baits[kind].cost*slots.length;
      for(const i of slots)sea.nets[i]={bait:kind};
      deps.registerDayAction();
      deps.updateNetWorth();
    });
    if(!sea.nets[slots[0]])return false;
    if(state.player.energy<1){
      deps.onExhausted?.();
      nextDay();
    }
    return slots;
  }
  function rest(){
    if(!available() || !canRest() || (state.player.energy>=1 && !view().nets.some(Boolean)))return false;
    nextDay();
    return true;
  }
  function sell(net){
    if(!available() || !net?.id)return false;
    const sea=view(),{nets}=sea,i=nets.indexOf(net);
    if(i<0)return false;
    const value=fishValue(net,state.player.day);
    settle(()=>{
      sea.log??=fishingLog(sea);
      recordLedgerSale(state,'fish:'+net.fish,value);
      nets[i]=null;
      state.player.cash+=value;
      recordPayout(state,value,{fish:net.fish,grade:net.grade});
    },2);
    return value;
  }
  function merge(a,b){
    if(!available() || !twins(a,b))return false;
    const sea=view(),i=sea.nets.indexOf(a),j=sea.nets.indexOf(b);
    if(i<0 || j<0)return false;
    settle(()=>{
      sea.log??=fishingLog(sea);
      sea.nets[i]=null;
      sea.nets[j]={fish:b.fish,grade:b.grade+1,id:++sea.serial};
      recordFish(sea.log,sea.nets[j]);
    },9);
    return sea.nets[j];
  }
  return {view,buyLicense,capacity,cast,rest,merge,sell};
}
