import {collar} from './collar.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {groom} from './groom.mjs'
for(const [i,id] of ['Swordsman','Sui-Wen'].entries()){
 const {scene}=await new GLTFLoader().parseAsync(fs.readFileSync(process.argv[2]+'/'+id+'.glb').buffer,'')
 const mesh=scene.getObjectByName('Hips').parent
 collar(mesh,i)
 const step=groom(mesh,scene.getObjectByName('Head'),i)
 scene.updateMatrixWorld(true)
 step()
 for(let k=1;k<=90;k++)step(k/30,Math.min(1,k/25))
 const g=mesh.geometry
 assert(g.index.array.every(k=>g.attributes.uv.getX(k)>-4))
 let vertices=0,edges=0
 mesh.traverse(o=>{
   if(!o.isLineSegments)return
   const p=o.geometry.attributes.position
   assert(p.array.every(Number.isFinite))
   vertices+=p.count;edges+=o.geometry.index.count/2
 })
 assert.equal(vertices-edges,9706)
 console.log(id,vertices-edges,'curves',edges,'segments')
}
