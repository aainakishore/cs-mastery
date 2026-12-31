import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gait} from './gait.mjs'
for(const [i,n] of ['Swordsman','Sui-Wen'].entries()){
 const b=fs.readFileSync(process.argv[2]+'/'+n+'.glb'),{scene,animations:[clip]}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')

 const g=gait(scene,clip,i)
 for(const phase of [.25,.75,1.25]){
   g.pose(phase,true,1)
   for(const l of g.legs){
     assert.equal(l.w,1)
     assert(l.foot.getWorldPosition(new T.Vector3()).distanceTo(l.target)<.00001)
   }
 }
 for(const lock of [false,true]){
 g.legs.forEach(l=>l.anchor=null)
 let drift=0,min=1,max=0,prev=null,jump=0
 for(let k=0;k<=480;k++){
   const u=k/240
   g.pose(u,lock)
   for(const l of g.legs){
     const p=l.foot.getWorldPosition(new T.Vector3()),q=l.foot.getWorldQuaternion(new T.Quaternion())
     const d=Math.abs(u-l.i*.5-Math.round(u-l.i*.5))
     if(d>.175)l.anchor=null
     else{l.anchor??=p;drift=Math.max(drift,p.distanceTo(l.anchor)*g.scale)}
     let low=Math.min(...l.sole.map(pt=>pt.clone().applyQuaternion(q).y+p.y))
     min=Math.min(min,low);max=Math.max(max,d<.175?low:0)
   }
   const y=scene.getObjectByName('Hips').position.y
   if(prev!==null)jump=Math.max(jump,Math.abs(y-prev))
   prev=y
 }
 console.log(n,lock?'locked':'unlocked',{drift,min,max,jump})
 if(lock)assert(drift<.001&&min>=0&&max<.004&&jump<.01)
 }
}
