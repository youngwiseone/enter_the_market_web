import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startRaid } from '../../ui/garden_crow.js';

test('the rescue clock pauses in hidden tabs and gives reduced motion players an untimed choice',()=>{
  const globals=['document','requestAnimationFrame','cancelAnimationFrame'];
  const before=globals.map(k=>globalThis[k]);
  let next, outcomes=[];
  const node=()=>({style:{setProperty(){}},focus(){},replaceChildren(){}});
  const elements={'garden-hit':node(),'garden-raid':node(),'garden-yield':node()};
  try {
    globalThis.document=Object.assign(new EventTarget(),{getElementById:id=>elements[id],createElement:node});
    globalThis.requestAnimationFrame=fn=>{next=fn;return 1;};
    globalThis.cancelAnimationFrame=()=>{next=null;};
    const resolve=v=>outcomes.push(v);
    startRaid({reduced:false,resolve});
    for(let i=0;i<20;i++) next(i*100);
    document.hidden=true;
    document.dispatchEvent(new Event('visibilitychange'));
    for(let i=20;i<500;i++) next(i*100);
    document.hidden=false;
    document.dispatchEvent(new Event('visibilitychange'));
    for(let i=500;i<511;i++) next(i*100);
    assert.deepEqual(outcomes,[]);
    next(51100);
    assert.deepEqual(outcomes,[false]);
    startRaid({reduced:true,resolve});
    assert.equal(next,null);
    assert.equal(elements['garden-yield'].hidden,false);
    const hit=elements['garden-hit'].onclick;
    hit();
    hit();
    assert.deepEqual(outcomes,[false,true]);
  } finally {
    globals.forEach((k,i)=>{if(before[i]===undefined) delete globalThis[k];else globalThis[k]=before[i];});
  }
});
