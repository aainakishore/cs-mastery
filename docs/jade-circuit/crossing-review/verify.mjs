import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const dir=process.argv[2]
let html=fs.readFileSync(dir+'/Review.html','utf8')
for(const [key,path] of Object.entries({oldMan:dir+'/PearlMan.glb',oldWen:dir+'/PearlWen.glb',court:'public/jade/court/Revised.glb',man:dir+'/Swordsman.glb',wen:dir+'/Sui-Wen.glb'})){
 const data=fs.readFileSync(path)
 assert(data.equals(Buffer.from(html.split('id="'+key+'">')[1].split('<')[0],'base64')))
 if(key==='court')continue
 const {scene,animations}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 let mesh;scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o})
 const a=mesh.geometry.attributes,feet=[]
 for(let i=0;i<a.position.count;i++){
   const w=new T.Vector4().fromBufferAttribute(a.skinWeight,i)
   assert(Math.abs(w.x+w.y+w.z+w.w-1)<1e-5)
   if(a.position.getY(i)<.065)feet.push(i)
 }
 const mix=new T.AnimationMixer(scene),clip=animations[0],action=mix.clipAction(clip)
 action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
 const min=[],v=new T.Vector3()
 for(const t of clip.tracks[0].times){
   mix.setTime(t);scene.updateMatrixWorld(true)
   let low=Infinity
   for(const i of feet)low=Math.min(low,mesh.getVertexPosition(i,v).y)
   min.push(low)
 }
 console.log(key,mesh.skeleton.bones.length,clip.name,min.length,Math.min(...min),Math.max(...min))
}
