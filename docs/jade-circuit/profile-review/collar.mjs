import * as T from 'three'
// Stand collar in neck-local coordinates, high at the nape and crossed below the throat.
export function collar(neck,wen){
 const points=[],indices=[],colors=[]
 const n=80
 for(let row=0;row<9;row++)for(let i=0;i<=n;i++){
   const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a),t=row/8
   const r=.064+.056*t+.004*Math.sin(t*Math.PI)
   points.push(s*r,.032-.022*c-.052*Math.pow(Math.max(0,c),5)-.061*t,-.006+c*(r+.005))
   const color=new T.Color(row===0?0xd6b984:row<2?0x94714b:wen?0x23534f:0x31363e)
   colors.push(...color.toArray())
   const k=points.length/3-1
   if(row&&i)indices.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 neck.add(new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.79})))
}
