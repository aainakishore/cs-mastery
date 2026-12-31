// Offline checks of the actual GLB. Does not require the Unreal editor.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { decode } from '../Tools/raster.mjs'

const file=readFileSync(new URL('../Art/Courtyard.glb',import.meta.url))
assert.equal(file.toString('ascii',0,4),'glTF')
assert.equal(file.readUInt32LE(4),2)
assert.equal(file.readUInt32LE(8),file.length)
const offset=20+file.readUInt32LE(12)
const scene=JSON.parse(file.toString('utf8',20,offset))
const blob=file.subarray(offset+8)
assert.equal(file.readUInt32LE(offset),blob.length)
assert.equal(scene.buffers[0].byteLength,blob.length)
assert.equal(scene.scenes[0].nodes.length,10)
assert.equal(scene.images.length,8)
assert.equal(scene.materials.length,42)
const dusk=JSON.parse(readFileSync(new URL('../Art/Dusk.json',import.meta.url)))
assert.equal(dusk.bulbs.length,7)
assert(dusk.eye[1]>1.3 && dusk.eye[1]<1.9 && dusk.target[2]<0)
assert(dusk.keyColor[2]>dusk.keyColor[0])
assert(dusk.horizontalFOV>=60 && dusk.horizontalFOV<=90)
const floor=scene.materials.filter(m=>['M_Rain','M_Pool','M_Silver'].includes(m.name))
assert.equal(floor.length,3)
for(const m of floor){
  const p=m.pbrMetallicRoughness
  assert(p.roughnessFactor<.4)
  assert.equal(scene.images[m.normalTexture.index].name,'T_RainNormal')
  assert.equal(scene.images[p.metallicRoughnessTexture.index].name,'T_RainGloss')
  assert.equal(scene.images[p.baseColorTexture.index].name,'T_Bluestone')
}
for(const image of scene.images){
  const view=scene.bufferViews[image.bufferView]
  const png=blob.subarray(view.byteOffset,view.byteOffset+view.byteLength)
  assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a')
  const {w,h,pixels}=decode(png)
  assert(w>=256 && h>=256 && pixels.length===w*h*3)
  if(image.name==='T_RainGloss')assert(pixels.some((v,i)=>i%3===1 && v<100) && pixels.some((v,i)=>i%3===1 && v>215))
}
function read(index){
  const stream=scene.accessors[index]
  const view=scene.bufferViews[stream.bufferView]
  const type=stream.componentType===5126 ? Float32Array : Uint32Array
  const values=new type(blob.buffer,blob.byteOffset+view.byteOffset,view.byteLength/4)
  const width={SCALAR:1,VEC2:2,VEC3:3}[stream.type]
  assert.equal(stream.count*width,values.length)
  assert(values.every(Number.isFinite))
  return values
}

const meshes = new Map()
let count=0
for(const mesh of scene.meshes){
  const triangles=[]
  for(const {attributes,indices,material} of mesh.primitives){
    const p=read(attributes.POSITION),n=read(attributes.NORMAL),uv=read(attributes.TEXCOORD_0),ix=read(indices)
    assert(scene.materials[material])
    assert.equal(p.length,n.length)
    assert.equal(p.length/3,uv.length/2)
    for(let i=0;i<n.length;i+=3)assert(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)<1e-5)
    assert(ix.every(i=>i<p.length/3))
    for(let i=0;i<ix.length;i+=3){
      const points=[ix[i],ix[i+1],ix[i+2]].map(j=>[p[j*3],p[j*3+1],p[j*3+2]])
      const [a,b,c]=points
      const [x,y,z]=b.map((v,j)=>v-a[j])
      const [u,v,w]=c.map((q,j)=>q-a[j])
      assert(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-10,'Degenerate triangle in '+mesh.name)
      triangles.push(points)
      count++
    }
  }
  meshes.set(mesh.name,triangles)
}
// Each practical light must have a real paper shade centred at the same position.
for(const [x,y,z,power] of dusk.bulbs){
  assert(power>0 && power<=1)
  const shade=meshes.get('Lanterns').filter(([a])=>Math.abs(a[1]-y)<.025 &&
    Math.abs(Math.hypot(a[0]-x,a[2]-z)-.19465*Math.sqrt(power))<.012)
  assert(shade.length>=20,'Lamp misses its shade at '+[x,y,z])
}
// Ray against all triangles at a given horizontal coordinate. Check both
// ground underfoot and 2.25 m of clear space along the intended approach.
const near=['Paving','MoonGate','TeaHouse','TeaService','ReedStall','Willow','Landing'].flatMap(key=>meshes.get(key))
function check(x,z){
  const hits=[]
  for(const [a,b,c] of near){
    const u=b[0]-a[0],v=b[2]-a[2],s=c[0]-a[0],t=c[2]-a[2]
    const det=u*t-s*v
    if(Math.abs(det)<1e-9)continue
    const i=((x-a[0])*t-(z-a[2])*s)/det
    const j=(u*(z-a[2])-v*(x-a[0]))/det
    if(i<0||j<0||i+j>1)continue
    hits.push(a[1]+i*(b[1]-a[1])+j*(c[1]-a[1]))
  }
  assert(hits.some(y=>y>-.08 && y<=.02),'No paving at '+[x,z])
  assert(!hits.some(y=>y>.02 && y<2.25),'Obstruction at '+[x,z])
}
for(let i=0;i<=80;i++)for(const dx of [-.38,0,.38])check(1.05+dx,5.3-i*.2)
for(let x=-1.75;x<=1.75;x+=.5)for(let z=-2.5;z<=2.5;z+=.5)check(x,z)
console.log(count+' triangles, '+meshes.size+' meshes, '+scene.images.length+' textures. Passable samples from approach to landing and in the central court.')
