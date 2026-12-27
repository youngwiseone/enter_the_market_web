import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bindGardenDrag } from '../../ui/garden_drag.js';

test('crop drag drops on the release plot only, consumes the touch click and resets after cancel',t=>{
  const classList={add(){},remove(){}};
  const plots=[1,2,3].map(plot=>({dataset:{plot:String(plot)},classList,closest(){return this;}}));
  const root=Object.assign(new EventTarget(),{
    classList, setPointerCapture(){},querySelectorAll:()=>[],
    closest:selector=>selector==='.g-bird' ? null : plots[0]
  });
  plots[0].querySelector=()=>({cloneNode:()=>({style:{},setAttribute(){},remove(){}})});
  const prior={window:globalThis.window,document:globalThis.document};
  t.after(()=>{
    for(const [key,value] of Object.entries(prior)) {
      if (value===undefined) delete globalThis[key];
      else globalThis[key]=value;
    }
  });
  globalThis.window=new EventTarget();
  globalThis.document={body:{append(){}},elementFromPoint:x=>plots[x/10-1]};
  const drops=[];
  let clicks=0;
  bindGardenDrag(root,{
    start:from=>({type:'crop',from}),hint(){},cancel(){},
    drop:(action,dest)=>drops.push([action.from.dataset.plot,dest.dataset.plot])
  });
  root.addEventListener('click',()=>clicks++);
  const send=(type,x)=> {
    const e=Object.assign(new Event(type,{cancelable:true}),{
      clientX:x,clientY:15,button:0,pointerId:1,isPrimary:true,pointerType:'touch',detail:0
    });
    (type==='pointerup'||type==='pointercancel' ? window : root).dispatchEvent(e);
  };
  send('pointerdown',10);
  send('pointermove',20);
  send('pointermove',30);
  send('pointermove',20);
  send('pointerup',30);
  send('click',30);
  assert.deepEqual(drops,[['1','3']]);
  assert.equal(clicks,0);
  send('pointerdown',10);
  send('pointermove',20);
  send('pointercancel',20);
  send('pointerup',20);
  assert.equal(drops.length,1);
  send('pointerdown',10);
  send('pointerup',10);
  send('click',10);
  assert.equal(clicks,1);
});
