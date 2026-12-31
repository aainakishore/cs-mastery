import fs from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
globalThis.ProgressEvent ??= class extends Event {constructor(type,data){super(type);Object.assign(this,data)}}
import {resident,round} from './rounds.mjs'
const dir=process.argv[2]
for(const [i,key] of ['Swordsman','Sui-Wen'].entries()){
 const bytes=fs.readFileSync(dir+'/'+key+'-rig.glb')
 assert.equal(bytes.readUInt32LE(8),bytes.length)
 const len=bytes.readUInt32LE(12),doc=JSON.parse(bytes.toString('utf8',20,20+len))
 const data=bytes.subarray(28+len)
 for(const v of doc.bufferViews)assert(v.byteOffset+v.byteLength<=data.length)
 const view=doc.bufferViews[doc.images[0].bufferView]
 assert(data.subarray(view.byteOffset,view.byteOffset+view.byteLength).equals(fs.readFileSync(dir+'/faces.png')))
 // Verify exported joint bindings independently from texture decoding.
 for(const m of doc.materials)delete m.pbrMetallicRoughness.baseColorTexture
 doc.buffers[0].uri='data:application/octet-stream;base64,'+data.toString('base64')
 const {scene}=await new GLTFLoader().parseAsync(JSON.stringify(doc),'')
 const m=scene.getObjectByProperty('isSkinnedMesh',true)
 const a=m.geometry.attributes,weights=new Set()
 for(let k=0;k<a.skinWeight.array.length;k++)if(a.skinWeight.array[k]>.001)weights.add(a.skinIndex.array[k])
 for(const [k,b] of m.skeleton.bones.entries())assert(weights.has(k)||b.children.length>0||b.name.endsWith("ToeBase"),b.name)
 assert.equal(weights.size,60);assert.equal(m.skeleton.bones.length,66)
 for(const side of ["Left","Right"])assert(scene.getObjectByName(side+"Globe").parent.name===side+"Eye")
 const p=resident(i);p.visit=true
 for(let k=0;k<2000;k++)round(p,i,1/90,'dusk')
 assert(p.inside&&p.rounds>=2)
 console.log(key,weights.size,'weighted joints, both globes attached, completed',p.rounds,'indoor crossings')
}
