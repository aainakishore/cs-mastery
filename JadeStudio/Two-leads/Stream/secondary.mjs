import * as T from 'three'
export function secondary(mesh,root,mix,duration){
 const {sleeves,tailStart,tailEnd}=mesh.userData,geo=mesh.geometry
 const {position:pos,skinIndex,skinWeight}=geo.attributes,V=()=>new T.Vector3()
 const base=pos.clone(),frames=[],fps=60,n=18
 const skins=mesh.skeleton.bones.map(()=>new T.Matrix4())
 const matrix=new T.Matrix4(),v=V(),delta=V(),previous=V()
 function skin(i){
   let a=skins[skinIndex.getX(i)],b=skins[skinIndex.getY(i)],w=skinWeight.getX(i)
   for(let k=0;k<16;k++)matrix.elements[k]=a.elements[k]*w+b.elements[k]*(1-w)
   return matrix
 }
 const systems=sleeves.map(({start,rows})=>{
   const p=[],prev=[],links=[],points=[],targets=[]
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
     const index=start+37*j+2*i
     points.push(index);p.push(V().fromBufferAttribute(base,index));prev.push(V());targets.push(V())
   }
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++)for(let [dx,dy,k] of [[1,0,.86],[0,1,.9],[1,1,.32],[-1,1,.32],[2,0,.18],[0,2,.13]]){
     if(j+dy>=rows)continue
     let a=j*n+i,b=(j+dy)*n+(i+n+dx)%n
     links.push([a,b,p[a].distanceTo(p[b]),k])
   }
   return {p,prev,links,points,targets,start,rows}
 })
 const head=root.getObjectByName('Head'),last=V(),velocity=V(),bands=[0,0,0].map(()=>({x:0,v:0}))
 for(let j=-8;j<=Math.ceil(duration*fps);j++){
   mix.setTime(Math.min(duration-.0001,Math.max(0,j/fps)));root.updateMatrixWorld(true)
   skins.forEach((m,i)=>m.multiplyMatrices(mesh.skeleton.bones[i].matrixWorld,mesh.skeleton.boneInverses[i]))
   const record=[]
   for(let {points,p,prev,links,targets} of systems){
     points.forEach((i,k)=>{
       let goal=targets[k].fromBufferAttribute(base,i).applyMatrix4(skin(i))
       if(j===-8||k<3*n){p[k].copy(goal);prev[k].copy(goal);return}
       delta.subVectors(p[k],prev[k]).multiplyScalar(.943)
       prev[k].copy(p[k]);p[k].add(delta);p[k].y-=9.81/fps**2
       p[k].lerp(goal,.035)
     })
     for(let pass=0;pass<4;pass++){
       for(let [a,b,len,k] of links){
         delta.subVectors(p[b],p[a])
         let r=k*(1-len/Math.max(.0001,delta.length()))
         if(a>=3*n)p[a].addScaledVector(delta,r*.5)
         if(b>=3*n)p[b].addScaledVector(delta,-r*.5)
       }
       for(let k=3*n;k<p.length;k++)p[k].copy(delta.subVectors(p[k],targets[k]).clampLength(0,.049)).add(targets[k])
     }
     record.push(points.map((i,k)=>p[k].clone().applyMatrix4(skin(i).invert()).sub(v.fromBufferAttribute(base,i))))
   }
   head.getWorldPosition(v);if(j===-8)last.copy(v)
   previous.subVectors(v,last).multiplyScalar(fps)
   bands.forEach((b,k)=>{
     b.v+=(-b.x*(66+k*19)-b.v*6)/fps-(previous.x-velocity.x)*.82
     b.x+=b.v/fps
   })
   last.copy(v);velocity.copy(previous)
   if(j>=0)frames.push({record,h:bands.map(b=>b.x)})
 }
 mix.setTime(0)
 const count=tailEnd-tailStart,weights=new Float64Array(count),bandsByVertex=new Uint8Array(count)
 for(let k=0;k<count;k++){
   weights[k]=T.MathUtils.smoothstep(1.8-base.getY(tailStart+k),0,.68)
   bandsByVertex[k]=Math.floor((base.getX(tailStart+k)+.6)*9)%3
 }
 const offsets=new Float64Array(3)
 return (t,fast=false)=>{
   let j=Math.floor(t*fps),u=t*fps-j,a=frames[j],b=frames[j+1]
   systems.forEach(({start,rows},s)=>{
     for(let r=0;r<rows+2;r++)for(let k=0;k<=36;k++){
       let i=start+r*37+k,l=Math.min(rows-1,r)*n,m=l+Math.floor(k/2)%n,o=l+(Math.floor(k/2)+1)%n
       delta.lerpVectors(a.record[s][m],b.record[s][m],u)
       if(k%2)delta.lerp(previous.lerpVectors(a.record[s][o],b.record[s][o],u),.5)
       v.fromBufferAttribute(base,i).add(delta);pos.setXYZ(i,v.x,v.y,v.z)
     }
   })
   if(fast){
     const src=base.array,out=pos.array
     for(let k=0;k<3;k++)offsets[k]=T.MathUtils.lerp(a.h[k],b.h[k],u)
     for(let k=0,i=tailStart*3;k<count;k++,i+=3){
       const d=offsets[bandsByVertex[k]]*weights[k]
       out[i]=src[i]+d;out[i+1]=src[i+1];out[i+2]=src[i+2]-Math.abs(d)*.45
     }
     return
   }
   for(let i=tailStart;i<tailEnd;i++){
     v.fromBufferAttribute(base,i)
     const f=T.MathUtils.smoothstep(1.8-v.y,0,.68),k=Math.floor((v.x+.6)*9)%3
     const d=T.MathUtils.lerp(a.h[k],b.h[k],u)*f
     pos.setXYZ(i,v.x+d,v.y,v.z-Math.abs(d)*.45)
   }
 }
}
