import * as T from 'three'
// The original robe carries two broad facing grids and two narrow crossing strips.
// Recess the upper ends under a continuous, torso-bound collar.
export function collar(mesh,wen){
 const g=mesh.geometry,p=g.attributes.position
 const first=(wen?27834:20498)-(5*106+2*117+2*100)-2*17*46
 if(Math.abs(p.getY(first)-1.555)>.002)throw Error('Unexpected facing layout')
 for(let i=first-2*13*29;i<first+2*17*46;i++){
   const y=p.getY(i),w=T.MathUtils.smoothstep(y,1.493,1.552)
   p.setXYZ(i,p.getX(i)*(1-.44*w),y-.043*w,p.getZ(i)*(1-.43*w))
 }
 // Both embroidered strips use the same crossing pattern as the old facing.
 for(let i=mesh.userData.rigExtras;i<p.count;i++){
   const y=p.getY(i),w=T.MathUtils.smoothstep(y,1.486,1.54)
   if(y<1.582&&p.getZ(i)>.049&&Math.abs(p.getX(i))<.106)
     p.setXYZ(i,p.getX(i)*(1-.44*w),y-.043*w,p.getZ(i)*(1-.43*w))
 }
 const points=[],indices=[],colors=[],n=96
 const trims=[0,.036,.085,.13,.24,.48,.75,1]
 for(const [row,t] of trims.entries())for(let i=0;i<=n;i++){
   const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a),front=Math.max(0,c)
   const w=(wen?.068:.071)+.055*t+.002*Math.sin(t*Math.PI)
   const y=.205-.017*c-.061*front**5-.092*t
   const z=-.002+c*(.081+.055*t+.021*front**3)
   points.push(s*w,y,z)
   const color=new T.Color(row===0?0xf4e1ba:row===1?0xcfad73:row===2?0x845831:wen?0x27605b:0x333843)
   colors.push(...color.multiplyScalar(.91+.06*Math.sin(3*a+6*t)).toArray())
   const k=points.length/3-1
   if(row&&i)indices.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const band=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.72}))
 band.name='Robe binding'
 mesh.getObjectByName('Spine1').add(band)
}
