import * as T from 'three'
import {BVHLoader} from 'three/addons/loaders/BVHLoader.js'
import fs from 'node:fs'
for(let id of ['35_02','37_01']){
let {skeleton,clip}=new BVHLoader().parse(fs.readFileSync('/tmp/'+id+'.bvh','utf8'))
let root=skeleton.bones[0],mix=new T.AnimationMixer(root)
mix.clipAction(clip).setLoop(T.LoopOnce,1).play()
for(let t of [0,.5,clip.duration-.001]){
mix.setTime(t);root.updateMatrixWorld(true)
console.log(id,t,root.position.toArray().map(x=>+x.toFixed(2)))
if(t===.5)for(let b of skeleton.bones.filter(b=>/^(Left|Head|Spine|Neck)/.test(b.name))) console.log(b.name,b.getWorldPosition(new T.Vector3()).sub(root.position).toArray().map(x=>+x.toFixed(2)),new T.Vector3(0,0,1).applyQuaternion(b.getWorldQuaternion(new T.Quaternion())).toArray().map(x=>+x.toFixed(2)))
}
}
