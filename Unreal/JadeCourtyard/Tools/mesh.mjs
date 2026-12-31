// Courtyard construction tools. X is east, Y up, -Z toward the landing. Units are metres.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { encode } from './raster.mjs'

const minus = (a,b) => a.map((v,i) => v-b[i])
const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a]
const unit = p => p.map(v => v/Math.hypot(...p))
const groups = new Map()
let name
export function section(id) { name=id; groups.set(id,new Map()) }
export function face(mat,a,b,c,d) {
  const parts=groups.get(name)
  if (!parts.has(mat)) parts.set(mat, {positions:[], normals:[], uv:[], indices:[], ids:new Map()})
  const {positions,normals,uv,indices,ids}=parts.get(mat)
  const normal=unit(cross(minus(b,a),minus(c,a)))
  if(!normal.every(Number.isFinite)) throw new Error('Degenerate face in '+name+' '+mat)
  const [x,y,z]=normal.map(Math.abs)
  const horizontal=y>=x && y>=z
  const dir=horizontal || z>=x ? 0 : 2
  const corners=[]
  for (const p of d ? [a,b,c,d] : [a,b,c]) {
    const key=p.concat(normal).map(v=>v.toFixed(5)).join('/')
    if (!ids.has(key)) {
      ids.set(key,positions.length/3)
      positions.push(...p)
      normals.push(...normal)
      const u=p[dir], v=horizontal?p[2]:-p[1]
      if(mat==='Lime') uv.push(u/6+.48,Math.max(.002,Math.min(.998,1+v/4.45)))
      else if(name==='Paving'||mat==='Canal') uv.push(u/2.42,v/2.42)
      else uv.push(u,v)
    }
    corners.push(ids.get(key))
  }
  indices.push(...corners.slice(0,3))
  if(d) indices.push(corners[0],corners[2],corners[3])
}
export function block(m,x,y,z,w,h,l) {
  const p = Array.from({length:8},(_,i)=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?l:-l)/2])
  for (const f of [[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[2,6,7,3],[0,1,5,4]])
    face(m,...f.map(i=>p[i]))
}
export function pole(mat,a,b,ra,rb=ra,n=8,cap=true) {
  const axis=unit(minus(b,a))
  const u=unit(cross(axis,Math.abs(axis[1])>.95?[0,0,1]:[0,1,0]))
  const v=cross(axis,u)
  function ring(p,r,i) {
    const angle=2*Math.PI*(i%n)/n
    return p.map((x,j)=>x+r*(u[j]*Math.cos(angle)+v[j]*Math.sin(angle)))
  }
  for(let i=0;i<n;i++){
    const p=ring(a,ra,i),q=ring(a,ra,i+1),r=ring(b,rb,i+1),s=ring(b,rb,i)
    face(mat,p,q,r,s)
    if(cap){face(mat,a,q,p);face(mat,b,s,r)}
  }
}
export function profile(m,x,y,z,rings,n=12) {
  for (let i=1;i<rings.length;i++) {
    const [low,r0]=rings[i-1], [high,r1]=rings[i]
    pole(m,[x,y+low,z],[x,y+high,z],r0,r1,n,false)
  }
  for(const end of [0,-1]){
    const [h,r]=rings.at(end)
    const point=i=>[x+r*Math.cos(2*Math.PI*i/n),y+h,z+r*Math.sin(2*Math.PI*i/n)]
    for(let i=0;i<n;i++)face(m,[x,y+h,z],point(i+(end?1:0)),point(i+(end?0:1)))
  }
}

// Seamless colour variation generated for the material, in texture space.
function texture(type) {
  const size=type.startsWith('Rain')?512:256, row=size*3, raster=Buffer.alloc(row*size)
  let seed=43
  const rand=()=> ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const fields=[4,8,16,32,64,128,256].map(n=>{
    const data=Array.from({length:n*n},()=>rand()-.5)
    const at=(i,j)=>data[(i&(n-1))+n*(j&(n-1))]
    return (x,y)=>{
      const u=x*n,v=y*n,a=Math.floor(u),b=Math.floor(v)
      return (1-v+b)*((1-u+a)*at(a,b)+(u-a)*at(a+1,b))+
        (v-b)*((1-u+a)*at(a,b+1)+(u-a)*at(a+1,b+1))
    }
  })
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i/size,y=j/size
    const grain=fields.reduce((sum,f,n)=>sum+f(x,y)*(.36-.032*n),0)
    let value=212+grain*96+(rand()-.5)*32
    if(type==='Wood')value+=17*Math.sin(2*Math.PI*(x*27+grain*.8))+fields[5](x,0)*53
    if(type==='Cloth') value+=9*((i%2)+(j%2)-1)
    const at=j*row+i*3
    if(type==='RainNormal'||type==='Ripples'){
      const e=1/size
      const f=(x,y)=>type==='RainNormal'?fields[3](x,y)+fields[5](x,y)*.48+fields[6](x,y)*.38:fields[4](x*.25,y)
      const gradient=(a,b)=>Math.max(0,Math.min(255,Math.round(128+(a-b)*(type==='Ripples'?65:36))))
      raster.set([gradient(f(x-e,y),f(x+e,y)),gradient(f(x,y+e),f(x,y-e)),254],at)
    } else if(type==='RainGloss'){
      const wet=Math.min(1,Math.max(0,.55+1.5*fields[0](x,y)+grain*.85))
      raster.set([255,67+wet*185,255],at)
    } else raster.fill(Math.max(10,Math.min(255,value)),at,at+3)
  }
  return encode(size,size,raster)
}

const bytes = n => {const b=Buffer.alloc(4); b.writeUInt32LE(n); return b}
const align = (b,fill=0) => Buffer.concat([b, Buffer.alloc((4-b.length%4)%4,fill)])
const decimal = n => +n.toFixed(5)
function tuples(data,size=3){
  const rows=[]
  for(let i=0;i<data.length;i+=size)rows.push('('+data.slice(i,i+size).map(decimal).join(',')+')')
  return '['+rows.join(',')+']'
}

export function exportCourt(materials, output, usdDir, dusk) {
  mkdirSync(output,{recursive:true})
  if(usdDir)mkdirSync(usdDir,{recursive:true})
  const file={asset:{version:'2.0',generator:'Jade Circuit · Court'},scene:0,
    scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[],textures:[],images:[]}
  const blob=[]
  let offset=0, triangles=0
  const view=(b,target)=>{
    const idx=file.bufferViews.push({buffer:0,byteOffset:offset,byteLength:b.length,target})-1
    const block=align(b)
    offset+=block.length
    blob.push(block)
    return idx
  }
  const textures={}
  for(const t of ['Stone','Wood','Cloth','Lime','Bluestone','RainNormal','RainGloss','Ripples']){
    const png=['Lime','Bluestone'].includes(t)?readFileSync(join(output,'Surface',t+'.png')):texture(t)
    const bufferView=view(png)
    if(usdDir) writeFileSync(join(usdDir,t+'.png'),png)
    const source=file.images.push({bufferView,mimeType:'image/png',name:'T_'+t})-1
    textures[t]=file.textures.push({source})-1
  }
  function accessor(data,width,position=false) {
    const index=width===1
    const array=index?new Uint32Array(data):new Float32Array(data)
    const bufferView=view(Buffer.from(array.buffer),index?34963:34962)
    const entry={type:index?'SCALAR':'VEC'+width,componentType:index?5125:5126,count:data.length/width,bufferView}
    if(position) {
      entry.min=[Infinity,Infinity,Infinity];entry.max=[-Infinity,-Infinity,-Infinity]
      array.forEach((v,i)=>{entry.min[i%3]=Math.min(entry.min[i%3],v);entry.max[i%3]=Math.max(entry.max[i%3],v)})
    }
    return file.accessors.push(entry)-1
  }
  const usd=['#usda 1.0\n(\n defaultPrim = "Court"\n metersPerUnit = 1\n upAxis = "Y"\n)\ndef Xform "Court" {']
  const palette={}
  for(const [id,[hex,roughness,metallic=0,tex,glow=0]] of Object.entries(materials)) {
    const rgb=hex.match(/../g).map(s=>decimal((parseInt(s,16)/255)**2.2))
    const light=rgb.map(v=>decimal(v*glow))
    const pbr={baseColorFactor:rgb.concat(1),metallicFactor:metallic,roughnessFactor:roughness}
    if(tex && tex!=='Ripples')pbr.baseColorTexture={index:textures[tex]}
    if(tex==='Bluestone')pbr.metallicRoughnessTexture={index:textures.RainGloss}
    const normalTexture=tex==='Bluestone'?{index:textures.RainNormal,scale:.36}:
      tex==='Ripples'?{index:textures.Ripples,scale:.55}:undefined
    palette[id]=file.materials.push({name:'M_'+id,pbrMetallicRoughness:pbr,emissiveFactor:light,doubleSided:true,normalTexture})-1
    if(usdDir)usd.push(`def Material "${id}" {
      token outputs:surface.connect = </Court/${id}/P.outputs:surface>
      def Shader "P" {
        uniform token info:id = "UsdPreviewSurface"
        ${pbr.baseColorTexture?'color3f inputs:diffuseColor.connect = </Court/'+id+'/Albedo.outputs:rgb>':'color3f inputs:diffuseColor = ('+rgb+')'}
        color3f inputs:emissiveColor = (${light})
        float inputs:metallic = ${metallic}
        float inputs:roughness = ${roughness}
        token outputs:surface
      }
      ${pbr.baseColorTexture?`def Shader "UV" {
        uniform token info:id = "UsdPrimvarReader_float2"
        string inputs:varname = "st"
        float2 outputs:result
      }
      def Shader "Albedo" {
        uniform token info:id = "UsdUVTexture"
        asset inputs:file = @${tex}.png@
        token inputs:sourceColorSpace = "sRGB"
        float2 inputs:st.connect = </Court/${id}/UV.outputs:result>
        token inputs:wrapS = "repeat"
        token inputs:wrapT = "repeat"
        float4 inputs:scale = (${rgb},1)
        float3 outputs:rgb
      }`:''}
    }`)
  }
  for(const [id,parts] of groups){
    const mesh={name:id,primitives:[]}
    if(usdDir)usd.push('def Xform "' +id+ '" {')
    for (const [mat,{positions,normals,uv,indices}] of parts) {
      triangles+=indices.length/3
      if(!(mat in palette)|| !positions.every(Number.isFinite)) throw Error(id+' '+mat)
      mesh.primitives.push({attributes:{POSITION:accessor(positions,3,true), NORMAL:accessor(normals,3),TEXCOORD_0:accessor(uv,2)},
        indices:accessor(indices,1),material:palette[mat]})
      if(usdDir)usd.push(`def Mesh "${mat}" (prepend apiSchemas = ["MaterialBindingAPI"]) {
        rel material:binding = </Court/${mat}>
        bool doubleSided = true
        uniform token subdivisionScheme = "none"
        int[] faceVertexCounts = [${Array(indices.length/3).fill(3)}]
        int[] faceVertexIndices = [${indices}]
        point3f[] points = ${tuples(positions)}
        texCoord2f[] primvars:st = ${tuples(uv.map((v,i)=>i%2?1-v:v),2)} (interpolation = "vertex")
        normal3f[] normals = ${tuples(normals)} (interpolation = "vertex")
      }`)
    }
    if(usdDir)usd.push('}')
    const index=file.meshes.push(mesh)-1
    file.scenes[0].nodes.push(file.nodes.push({name:id,mesh:index})-1)
  }
  file.buffers.push({byteLength:offset})
  const json=align(Buffer.from(JSON.stringify(file)),32)
  writeFileSync(join(output,'Courtyard.glb'),Buffer.concat([Buffer.from('glTF'),bytes(2),bytes(28+json.length+offset),
    bytes(json.length),Buffer.from('JSON'),json,bytes(offset),Buffer.from('BIN\0'),...blob]))
  if(usdDir){
    const [dx,dy,dz]=dusk.target.map((v,i)=>v-dusk.eye[i])
    const degrees=180/Math.PI
    const sky=Buffer.alloc(512*256*3)
    for(let j=0;j<256;j++)for(let i=0;i<512;i++){
      const horizon=Math.exp(-(((j-121)/48)**2)), u=i*Math.PI/256
      const cloud=Math.min(1,Math.max(0,.48+.17*Math.sin(23*u+j*.21)+.15*Math.cos(j*.43+Math.sin(u*17))+.15*Math.cos(49*u+j*.51)))
      const v=horizon*(.6+.4*cloud)
      sky.set([38+105*v,57+113*v,91+120*v],(512*j+i)*3)
    }
    writeFileSync(join(usdDir,'Dome.png'),encode(512,256,sky))
    usd.push('}')
    writeFileSync(join(usdDir,'Court.usda'),usd.join('\n'))
    writeFileSync(join(usdDir,'Review.usda'),`#usda 1.0
(
  defaultPrim = "Court"
  metersPerUnit = 1
  upAxis = "Y"
)
${usd.join('\n').slice(usd[0].indexOf('def Xform'))}
def Camera "Entry" {
  float focalLength = ${11.75/Math.tan(dusk.horizontalFOV/(2*degrees))}
  float horizontalAperture = 23.5
  float verticalAperture = 13.22
  double3 xformOp:translate = (${dusk.eye})
  float3 xformOp:rotateXYZ = (${degrees*Math.atan2(dy,Math.hypot(dx,dz))},${degrees*Math.atan2(-dx,-dz)},0)
  uniform token[] xformOpOrder = ["xformOp:translate","xformOp:rotateXYZ"]
}
def DistantLight "Key" {
  float inputs:intensity = 1.55
  color3f inputs:color = (${dusk.keyColor})
  float3 xformOp:rotateXYZ = (-32,126,0)
  uniform token[] xformOpOrder = ["xformOp:rotateXYZ"]
}
def DomeLight "Fill" {
  float inputs:intensity = 1.1
  color3f inputs:color = (${dusk.fillColor})
  asset inputs:texture:file = @Dome.png@
  token inputs:texture:format = "latlong"
}
${dusk.bulbs.map(([x,y,z,strength],i)=>`def SphereLight "Lantern${i}" {
  float inputs:intensity = ${strength*26}
  float inputs:radius = 0.15
  color3f inputs:color = (1,0.36,0.085)
  double3 xformOp:translate = (${x},${y},${z})
  uniform token[] xformOpOrder = ["xformOp:translate"]
}`).join('\n')}
def Mesh "Sky" (prepend apiSchemas = ["MaterialBindingAPI"]) {
  rel material:binding = </Sky/Clouds>
  bool doubleSided = true
  uniform token subdivisionScheme = "none"
  int[] faceVertexCounts = [4]
  int[] faceVertexIndices = [0,1,2,3]
  point3f[] points = [(-185,-5,-172),(185,-5,-172),(185,162,-172),(-185,162,-172)]
  texCoord2f[] primvars:st = [(0.14,0.49),(0.81,0.49),(0.81,0.94),(0.14,0.94)] (interpolation = "vertex")
  def Material "Clouds" {
    token outputs:surface.connect = </Sky/Clouds/P.outputs:surface>
    def Shader "P" {
      uniform token info:id = "UsdPreviewSurface"
      color3f inputs:emissiveColor.connect = </Sky/Clouds/Dome.outputs:rgb>
      color3f inputs:diffuseColor = (0,0,0)
      token outputs:surface
    }
    def Shader "UV" {
      uniform token info:id = "UsdPrimvarReader_float2"
      string inputs:varname = "st"
      float2 outputs:result
    }
    def Shader "Dome" {
      uniform token info:id = "UsdUVTexture"
      asset inputs:file = @Dome.png@
      token inputs:sourceColorSpace = "sRGB"
      float2 inputs:st.connect = </Sky/Clouds/UV.outputs:result>
      float3 outputs:rgb
    }
  }
}
`)
  }
  console.log(file.meshes.length+' meshes, '+triangles+' triangles, '+file.materials.length+' materials, '+offset+' bytes of binary data')
}
