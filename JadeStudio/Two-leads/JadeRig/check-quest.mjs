import assert from 'node:assert/strict'
import {festival} from './quest.mjs'
import {setup} from './companion.mjs'
for(const lead of [0,1]){
 const c=setup(lead,false,false),q=festival(),p=c.state.pair[lead]
 q.speak(0);assert.equal(q.stage,0)
 q.speak(1);q.speak(1);assert.equal(q.stage,1)
 q.speak(0);q.release(p);assert.equal(q.stage,2)
 for(let k=0;k<1000;k++)c.step(1/90,1.1,0)
 assert(q.atGate(p));q.release(p);assert.equal(q.stage,3)
 console.log('Gate reached',lead,p.x,p.z,q.task)
}
