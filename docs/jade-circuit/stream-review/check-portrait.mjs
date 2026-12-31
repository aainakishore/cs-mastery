import fs from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {sculpt} from './sculpt.mjs'
for(const [i,name] of ['Swordsman','Sui-Wen'].entries()){
 const {scene}=await new GLTFLoader().parseAsync(fs.readFileSync(process.argv[2]+'/'+name+'.glb').buffer,'')
 const mesh=scene.getObjectByName('Hips').parent,head=scene.getObjectByName('Head')
 const {position:p,uv}=mesh.geometry.attributes,base=p.array.slice()
 const blink=sculpt(mesh,head,i)
 let changed=0
 for(let k=0;k<p.count;k++)if(p.getZ(k)!==base[3*k+2]){
   changed++
   assert(p.getY(k)>1.49 && k<mesh.userData.tailStart)
 }
 assert(changed>5000)
 for(const b of [0,.25,.5,.75,1]){
   blink(b)
   scene.traverse(o=>{
     if(o.geometry)for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite))
   })
 }
 console.log(name,changed,'depth edits, finite geometry at five eyelid positions')
}
