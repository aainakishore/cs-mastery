import assert from 'node:assert/strict'
import {setup,input,safe} from './companion.mjs'
for(const hz of [30,60,90,120])for(const lead of [0,1]){
 const walk=setup(lead), old=setup(lead,true)
 let lowest=99,highest=0,close=0,yielded=false
 for(let k=0;k<hz*12;k++){
   const command=input(k/hz,lead)
   const [a,b]=[walk.state.pair[lead],walk.state.pair[1-lead]],yaw=b.yaw
   walk.step(1/hz,...command);old.step(1/hz,...command)
   assert(safe(a)&&safe(b))
   assert(Math.abs(b.yaw-yaw)<2/hz)
   const gap=Math.hypot(a.x-b.x,a.z-b.z)
   lowest=Math.min(gap,lowest);highest=Math.max(gap,highest)
   if(!safe(old.state.pair[1-lead]))close++
   if(walk.state.mode==='Falling in behind')yielded=true
 }
 assert(yielded&&close>0&&lowest>.70&&highest<2.4)
 assert.equal(walk.state.mode,'Settled')
 console.log(hz,lead,lowest.toFixed(2),highest.toFixed(2),close)
}
for(const lead of [0,1]){
 const w=setup(lead,false,false)
 let stuck=0,largest=0
 for(let k=0;k<12000;k++){
   w.step(1/60,k%490<410?1.1:0,Math.cos(k*.012)>.35?1:Math.sin(k*.017)>.4?-1:0)
   const [a,b]=w.state.pair
   assert(safe(a)&&safe(b))
   const d=Math.hypot(a.x-b.x,a.z-b.z)
   assert(d>=.71-1e-6)
   if(w.state.blocked)stuck++
   largest=Math.max(d,largest)
 }
 console.log('stress',lead,w.state.metres.toFixed(2),stuck,largest)
}
