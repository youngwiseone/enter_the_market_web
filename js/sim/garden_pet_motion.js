// Top left of a 17 × 24 hit box. Follow the verge instead of cutting
// through the planting rectangle [17,143) × [12,108), even on sharp turns.
const corner=96, across=143, end=corner*2+across;
const reactionTicks={play:5,eat:27,pat:17,crow:38,plant:4,water:7,merge:6};
export function verge(distance) {
  if(distance<corner) return {x:0,y:12+distance};
  if(distance<corner+across) return {x:distance-corner,y:108};
  return {x:across,y:108-(distance-corner-across)};
}

export function petWalk(kind,random=Math.random) {
  const pup=kind==='dog';
  let position=corner+14,goal=position,facingLeft=false,pose='idle',pause=25;
  let arrival='idle',rounds=0,speed=3,toy;
  function go(to,after,pace) {
    goal=to;
    arrival=after;
    speed=pace;
    pause=0;
  }
  function react(action,slot) {
    toy=null;
    const row=Math.floor(slot/3),col=slot%3;
    const near=slot==null || slot<0?position:row===2 || col===1 ? corner+30+42*col :
      col===0?16+32*row:end-16-32*row;
    if(action==='play'){
      toy={position,bounce:0};
      go(position<end/2?corner+across-14:corner+14,'catch',pup?7:6);
    } else if(action==='water' && !pup){
      go(position<end/2?position+65:position-65,'shake',7);
    } else if(action==='merge') {
      go(position<end/2?end-12:12,'happy',8);
    } else if(action==='plant' || action==='water') {
      go(near,action==='plant'?'sniff':'shake',pup?6:5);
    } else {
      go(position,action,0);
    }
    pose=action;
    pause=reactionTicks[action] ?? 19;
  }
  function step() {
    if(toy && toy.position!==goal){
      toy.position+=Math.sign(goal-toy.position)*Math.min(12,Math.abs(goal-toy.position));
      toy.bounce=toy.position===goal?0:(toy.bounce+1)%6;
    }
    if(pause>0) { pause--;return; }
    if(position===goal) {
      if(pose==='run') {
        toy=null;
        pose=arrival;
        pause=pose==='nap'?275:pose==='idle'?25+Math.floor(random()*30):16;
        return;
      }
      if(pose!=='idle'){
        pose='idle';
        pause=pup?15:26;
        return;
      }
      rounds++;
      const nap=rounds%(pup?6:4)===0;
      // Alternate sides of the garden, with occasional short detours.
      const to=rounds%3===0 ? corner+Math.round(random()*across) :
        position<end/2 ? end-Math.round(random()*100) : Math.round(random()*100);
      go(to,nap?'nap':rounds%2?'sniff':'idle',pup?5:3);
    }
    facingLeft=goal<position;
    position+=Math.sign(goal-position)*Math.min(speed,Math.abs(goal-position));
    pose='run';
  }
  const frame=()=>({...verge(position),pose,dash:pose==='run' && speed>=6,
    facingLeft:position<corner?false:position>corner+across?true:facingLeft,toy:toy && {
    ...verge(toy.position),lift:[0,5,8,9,8,5][toy.bounce]
  }});
  return {react,step,frame};
}
