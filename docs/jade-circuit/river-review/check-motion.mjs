import fs from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {motion} from './motion.mjs'
import {input,setup} from './companion.mjs'
for(const i of [0,1]){
 const {scene}=await new GLTFLoader().parseAsync(fs.readFileSync(process.argv[2]+'/'+(i?'Sui-Wen':'Swordsman')+'.glb').buffer,'')
 const mesh=scene.getObjectByName('Hips').parent,p=mesh.geometry.attributes.position
 const m=motion(mesh,i,8.4/(i?7:6.5)),base=p.array.slice(),s=i?27834:20498
 const length=()=>Math.hypot(...[0,1,2].map(k=>p.array[3*s+k]-p.array[3*(s+165)+k]))
 const initial=length()
 for(const lead of [0,1])for(const weather of ['dusk','rain','snow']){
   m.reset()
   const c=setup(lead),peaks={}
   for(let k=0;k<1080;k++){
     c.step(1/90,...input(k/90,lead))
     m.step(1/90,c.state.pair[i],k/90,weather)
     for(const {kind,nodes} of m.chains){
       const [a,b]=nodes.at(-1)
       peaks[kind]=Math.max(peaks[kind]??0,Math.hypot(a.x,b.x))
     }
     if(k%90===89){
       p.array.set(base);m.apply(false)
       const reference=p.array.slice()
       p.array.set(base);m.apply(true)
       assert.deepEqual(p.array,reference,'Hearth and Stream must produce identical positions')
       const end=(i?29440:22104)*3
       assert.deepEqual(p.array.subarray(end,mesh.userData.tailStart*3),base.subarray(end,mesh.userData.tailStart*3))
       
       assert(p.array.every(Number.isFinite))
       assert(Math.abs(length()-initial)<1e-6)
       assert.equal(p.getX(mesh.userData.tailStart),base[mesh.userData.tailStart*3])
     }
   }
   assert(Object.values(peaks).every(v=>v>.001&&v<.5))
   console.log(i,lead,weather,Object.entries(peaks).map(([k,v])=>k+' '+v.toFixed(3)).join(' '))
 }
}
