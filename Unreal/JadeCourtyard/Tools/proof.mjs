// Offline review of the *exported* flat GLB. No renderer or game dependencies at runtime.
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { decode, encode } from './raster.mjs'

const [, , input, output, mode='dusk', width='960', samples='6'] = process.argv
if(!input || !output || !['dusk','before','relit','gate','table'].includes(mode))
  throw Error('node Tools/proof.mjs Art/Courtyard.glb study.png [dusk|before|relit|gate|table] [width] [samples]')
const w=Number(width),h=Math.round(w*9/16),n=Number(samples)
if(!Number.isInteger(w)||w<128||w>4096||!Number.isInteger(n)||n<1||n>256)throw Error('Check dimensions')
const config=JSON.parse(readFileSync(new URL('../Art/Dusk.json',import.meta.url)))
if(mode==='before')config.bulbs=[-5,-2.3,.4,3.2,5.5].map(z=>[-3.94,2.47,z,.35])
if(mode==='relit')config.bulbs=[...[-5,-2.3,.4,3.2,5.5].map(z=>[-3.94,2.47,z,1]),[5.02,2.06,-2.88,.66]]
if(mode==='gate')Object.assign(config,{eye:[.81,1.56,-4.02],target:[1.53,1.73,-12.01],horizontalFOV:66})
if(mode==='table')Object.assign(config,{eye:[-1.59,1.43,3.54],target:[-3.58,1.46,-.48],horizontalFOV:62})
const file=readFileSync(input),offset=20+file.readUInt32LE(12)
const scene=JSON.parse(file.toString('utf8',20,offset)),blob=file.subarray(offset+8)
const view=i=>{const v=scene.bufferViews[i];return blob.subarray(v.byteOffset,v.byteOffset+v.byteLength)}
function values(id){
  const stream=scene.accessors[id], v=view(stream.bufferView)
  const Type=stream.componentType===5126?Float32Array:Uint32Array
  return new Type(v.buffer,v.byteOffset,v.length/4)
}
function floats(...list){return Buffer.from(new Float32Array(list).buffer)}
const {eye,target,horizontalFOV,keyDirection,keyColor,fillColor,mistColor,bulbs}=config
const bytes=[floats(...eye,...target,horizontalFOV,...keyDirection,...keyColor,...fillColor,...mistColor,bulbs.length,...bulbs.flat(),scene.images.length)]
for(const image of scene.images){
  const {w,h,pixels}=decode(view(image.bufferView))
  bytes.push(floats(w,h),pixels)
}
bytes.push(floats(scene.materials.length))
for(const m of scene.materials){
  const p=m.pbrMetallicRoughness
  const name=Buffer.alloc(32);name.write(m.name.slice(2))
  bytes.push(name,floats(...p.baseColorFactor.slice(0,3),...m.emissiveFactor,p.roughnessFactor,p.metallicFactor,
    p.baseColorTexture?.index??-1,m.normalTexture?.index??-1,m.normalTexture?.scale??1,p.metallicRoughnessTexture?.index??-1))
}
if(scene.nodes.some(n=>n.scale||n.matrix||n.translation||n.rotation))throw Error('Expected common-origin geometry')
const primitives=scene.meshes.flatMap(m=>m.primitives)
bytes.push(floats(primitives.length))
for(const p of primitives){
  const xyz=values(p.attributes.POSITION),st=values(p.attributes.TEXCOORD_0),ix=values(p.indices)
  bytes.push(floats(p.material,xyz.length/3,ix.length/3),...[xyz,st,ix].map(x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength)))
}
const work=mkdtempSync(join(tmpdir(),'jade-model-'))
const packed=join(work,'court.bin'), bin=join(work,'trace'), frame=join(work,'frame.rgb')
writeFileSync(packed,Buffer.concat(bytes))
execFileSync('clang++',['-std=c++20','-O3','-Wall','-Wextra','-Werror',fileURLToPath(new URL('proof.cpp',import.meta.url)),'-o',bin],{stdio:'inherit'})
execFileSync(bin,[packed,frame,String(w),String(h),String(n),mode],{stdio:'inherit'})
writeFileSync(output,encode(w,h,readFileSync(frame)))
for(const p of [packed,bin,frame])unlinkSync(p)
rmdirSync(work)
console.log(output)
