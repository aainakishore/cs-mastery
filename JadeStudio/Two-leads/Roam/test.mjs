import assert from 'node:assert/strict'
import {createWalk,bounds} from './controller.mjs'
for(const fps of [30,60,120]){
 const {step,state:s}=createWalk()
 function run(seconds,speed,turn=0){
   for(let i=0;i<seconds*fps;i++){
     const before=s.metres
     step(1/fps,speed,turn)
     assert(s.metres>=before&&s.metres-before<=1.101/fps)
     assert(Math.abs(s.x)<=bounds.x&&Math.abs(s.z)<=bounds.z)
     const [a,b]=s.pair
     assert(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-1.12)<1e-6)
   }
 }
 run(5,1.1);assert(s.metres>5);run(1,0)
 const z=s.z;run(2,0);assert.equal(s.z,z)
 run(1,1.1);assert(s.z<z)
 run(12,1.1);assert(s.blocked)
 run(3,0,1);run(4,1.1);assert(!s.blocked&&s.metres>12)
 run(60,1.1,-1)
 console.log(fps,'Hz · distance',s.metres.toFixed(2),'m · stop, resume, turn, limits, spacing passed')
}
