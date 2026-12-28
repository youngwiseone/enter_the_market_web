import assert from 'node:assert/strict';
import { playOpening } from '../../ui/market_opening.js';

for(const reduced of [false,true]){
  let started=0,finished=0,close;
  const deps={reduced:()=>reduced};
  const play=(level,options,onFinish)=>{
    started++;
    assert.equal(level,1);
    assert.equal(options,deps);
    close=onFinish;
  };
  const finish=()=>finished++;
  playOpening(false,play,deps,finish);
  assert.equal(started,0);
  playOpening(true,play,deps,finish);
  assert.equal(started,1);
  assert.equal(finished,0);
  close();
  assert.equal(finished,1);
}
