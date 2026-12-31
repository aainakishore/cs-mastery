// Add a portable base-colour material to the skinned faces. No browser shader required.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]
for(const [f,name] of ['Swordsman','Sui-Wen'].entries()){
 const file=fs.readFileSync(dir+'/'+name+'.glb'),start=file.readUInt32LE(12)+20
 const doc=JSON.parse(file.toString('utf8',20,start))
 let bin=file.subarray(start+8)
 const align=(b,fill=0)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,fill)])
 function add(data){
   const view=doc.bufferViews.push({buffer:0,byteOffset:bin.length,byteLength:data.length})-1
   bin=Buffer.concat([bin,align(data)])
   return view
 }
 function accessor(index){
   const a=doc.accessors[index],v=doc.bufferViews[a.bufferView]
   const off=bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0)
   assert(!v.byteStride||v.byteStride===({SCALAR:1,VEC2:2,VEC3:3}[a.type])*4)
   return new (a.componentType===5126?Float32Array:Uint32Array)(bin.buffer,off,a.count*({SCALAR:1,VEC2:2,VEC3:3}[a.type]))
 }
 const mesh=doc.meshes[0],p=mesh.primitives[0],uv=accessor(p.attributes.TEXCOORD_0)
 const indices=accessor(p.indices),body=[],face=[]
 for(let i=0;i<indices.length;i+=3){
   const tri=[indices[i],indices[i+1],indices[i+2]]
   const isFace=tri.every(k=>uv[2*k]>0&&uv[2*k]<1)
   if(isFace){
     const x=tri.reduce((a,k)=>a+uv[2*k]*1774/3,0)
     const y=tri.reduce((a,k)=>a+uv[2*k+1]*887/3,0)
     const q=Math.abs(x-(f?1338:457))-(f?131:137)
     if((q/59)**2+((y-(f?411:386)+.085*q)/(f?21:18))**2<1)continue
   }
   ;(isFace?face:body).push(...tri)
 }
 function index(values){
   const bufferView=add(Buffer.from(new Uint32Array(values).buffer))
   return doc.accessors.push({bufferView,type:'SCALAR',componentType:5125,count:values.length})-1
 }
 p.indices=index(body)
 const attributes={...p.attributes}
 delete attributes.COLOR_0
 mesh.primitives.push({...p,attributes,indices:index(face),material:3})
 doc.images=[{bufferView:add(fs.readFileSync(dir+'/faces.png')),mimeType:'image/png'}]
 doc.textures=[{source:0}]
 doc.materials.push({name:'Portrait skin',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.59,baseColorTexture:{index:0}}})
 for(let j=1;j<=2;j++){
   const a=doc.meshes[j].primitives[0].attributes,n=accessor(a.NORMAL),eye=accessor(a.TEXCOORD_0)
   for(let k=0;k<n.length/3;k++){
     eye[2*k]=((f?1338:457)+(j===1?-1:1)*(f?131:137)+n[k*3]*72)/1774
     eye[2*k+1]=((f?409:385)-n[k*3+1]*58)/887
   }
   const mat=doc.materials[j].pbrMetallicRoughness
   delete mat.baseColorFactor
   mat.baseColorTexture={index:0}
 }
 doc.buffers[0].byteLength=bin.length
 const json=align(Buffer.from(JSON.stringify(doc)),32)
 const header=Buffer.alloc(20),bh=Buffer.alloc(8)
 header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(json.length+bin.length+28,8)
 header.writeUInt32LE(json.length,12);header.write('JSON',16);bh.writeUInt32LE(bin.length);bh.write('BIN',4)
 fs.writeFileSync(dir+'/'+name+'-rig.glb',Buffer.concat([header,json,bh,bin]))
 console.log(name,doc.skins[0].joints.length,face.length/3,'textured triangles')
}
