import * as T from 'three'
// Resident variants retain the compatible walk skeleton and clothing weights.
// A tied bun replaces the long roaming hair. Bind the new strands to the head.
export function keeper(mesh,head,f){
 const {tailStart}=mesh.userData,{position:p,color:c,uv}=mesh.geometry.attributes
 const sword=f?27834:20498
 const keep=[]
 const a=mesh.geometry.index.array
 for(let k=0;k<a.length;k+=3){
   const n=a[k]
   if(n>=tailStart||n>=sword&&n<sword+1606)continue
   keep.push(n,a[k+1],a[k+2])
 }
 mesh.geometry.setIndex(keep)
 for(let n=0;n<tailStart;n++){
   const x=p.getX(n),y=p.getY(n),z=p.getZ(n),u=uv.getX(n)
   if(u>0&&u<1){
     const lower=Math.exp(-(((y-1.648)/.034)**2))
     p.setXYZ(n,x*(1+lower*(f?.13:.18)),y-.003*lower,z+.002*lower)
   }
   if(y<.15||y>1.55||u===-2.5)continue
   if(Math.abs(x)>.64)continue
   const r=c.getX(n),b=c.getZ(n)
   if(f?r>b*1.4:b>r)c.setXYZ(n,...(f?[r*.64,r*.26,r*.108]:[b*2.5,b*.53,b*.35]))
 }
 const points=[],colors=[]
 function lock(curve,tone){
   const path=new T.CatmullRomCurve3(curve.map(v=>new T.Vector3(...v))).getPoints(14)
   for(let k=1;k<path.length;k++){
     points.push(...path[k-1].toArray(),...path[k].toArray())
     colors.push(...tone,...tone)
   }
 }
 for(let k=0;k<1050;k++){
   const a=k*2.39996,r=.051+.004*Math.sin(k*31),s=Math.sin(a),c=Math.cos(a)
   const h=f?.024:.149,d=f?-.111:-.065
   const grey=k%8===0?[.17,.15,.14]:[.023,.014,.012]
   lock([[.072*s,.086,-.056],[r*s,h+r*c,d],[r*c*.83,h+r*s*.9,d-.048],[.013*s,h+.012*c,d-.057]],grey)
   if(!f&&k<380){
     const u=k/190-1
     lock([[u*.025,-.031,.09],[u*.021,-.045,.095],[u*.014,-.071+.012*u*u,.089]],grey)
     lock([[u*.01,.006,.106],[u*.022,.003,.102],[u*.029,-.009,.094]],grey)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 head.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true})))
 mesh.geometry.computeVertexNormals()
}
