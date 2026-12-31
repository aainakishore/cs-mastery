import assert from 'node:assert/strict'
import {resident,round} from './rounds.mjs'
import {setup} from './companion.mjs'
for(const i of [0,1]){
 for(const weather of ['rain','snow','night']){
  const p=resident(i)
  for(const sky of ['dusk',weather,'day']){
   for(let k=0;k<1080;k++)round(p,i,1/90,sky)
   assert.equal(p.inside,sky===weather)
   assert(p.active)
  }
 }
 const c=setup(i,false,false,true)
 for(let j=0;j<600;j++)c.step(1/90,1.1,0)
 const a=c.state.pair[i]
 assert(a.z< -2.3&&a.z>=-2.36)
 for(const x of [-1.54,1.54])assert(Math.hypot(a.x-x,a.z+1.98)<2.37)
 console.log('lead',i,'shelter, return, indoor approach and talk range passed')
}
