import * as T from 'three'
// Fixed rate position-based dynamics in actor space, pinned to the moving belt.
export function simulate(mesh,root,mixer,duration,outer=false){
 const N=32,M=13,V=()=>new T.Vector3(), at=(i,j)=>j*N+(i+N)%N
 const geo=mesh.geometry,uv=geo.attributes.uv,pos=geo.attributes.position
 const rest=[],links=[],bindings=[],frames=[]
 for(let j=0;j<=M;j++)for(let i=0;i<N;i++){
   let a=i*2*Math.PI/N,w=1-j/M
   const expand=outer?.021:0
   rest.push(V().set((.15+expand+mesh.userData.flare*w)*Math.sin(a),1.1-w*mesh.userData.length,(.117+expand+.173*w)*Math.cos(a)-.056*w-.077*w*Math.max(0,-Math.cos(a))**3))
 }
 for(let j=0;j<=M;j++)for(let i=0;i<N;i++){
   let k=at(i,j)
   for(let [dx,dy,r] of [[1,0,.91],[0,1,.98],[1,1,.46],[-1,1,.46],[2,0,.17],[0,2,.22]]){
     if(j+dy>M)continue
     let h=at(i+dx,j+dy)
     links.push([k,h,rest[k].distanceTo(rest[h]),r])
   }
 }
 for(let i=0;i<pos.count;i++){
   if(uv.getX(i)<2 || (uv.getX(i)>=4)!==outer)continue
   let a=(uv.getX(i)-(outer?4:2))*N,b=Math.min(M-.001,Math.max(0,(1-uv.getY(i))*M)),x=Math.floor(a),y=Math.floor(b),u=a-x,v=b-y
   bindings.push([i,V().fromBufferAttribute(pos,i),[at(x,y),at(x+1,y),at(x,y+1),at(x+1,y+1)],[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v]])
 }
 const p=rest.map(v=>v.clone()),prev=p.map(v=>v.clone()),d=V(),tmp=V(),axis=V(),rel=V(),belt=new T.Matrix4(),inv=belt.clone()
 const legs=['Left','Right'].flatMap(side=>['UpLeg','Leg','Foot'].map(n=>root.getObjectByName(side+n)))
 const J=legs.map(V),fps=60
 for(let frame=-24;frame<=Math.ceil(duration*fps);frame++){
   mixer.setTime(Math.min(duration-.0001,Math.max(0,frame/fps)))
   root.updateMatrixWorld(true)
   belt.copy(root.matrixWorld).multiply(new T.Matrix4().makeTranslation(0,-1.04,0));inv.copy(belt).invert()
   legs.forEach((b,i)=>J[i].setFromMatrixPosition(b.matrixWorld))
   for(let k=0;k<p.length;k++){
     tmp.copy(rest[k]).applyMatrix4(belt)
     if(frame===-24||k>=M*N){prev[k].copy(tmp);p[k].copy(tmp);continue}
     d.subVectors(p[k],prev[k]).multiplyScalar(outer?.985:.975);prev[k].copy(p[k])
     p[k].add(d);p[k].y-=9.81/fps**2
     p[k].lerp(tmp,(outer?.0015:.003)+.015*(k/(N*M))**3)
   }
   for(let pass=0;pass<5;pass++){
     for(const [i,h,len,r] of links){
       d.subVectors(p[h],p[i]);let k=r*(1-len/Math.max(.0001,d.length()))
       if(i<M*N)p[i].addScaledVector(d,h<M*N?k*.5:k)
       if(h<M*N)p[h].addScaledVector(d,-k*.5)
     }
     for(let k=0;k<M*N;k++){
       for(let j of [0,1,3,4]){
         axis.subVectors(J[j+1],J[j])
         rel.subVectors(p[k],J[j]);rel.addScaledVector(axis,-T.MathUtils.clamp(rel.dot(axis)/axis.lengthSq(),0,1))
         let radius=(j%3===0?.115:.105)+(outer?.022:0),l=rel.length()
         if(l<radius)p[k].addScaledVector(rel,radius/Math.max(.0001,l)-1)
       }
       if(outer){
         tmp.copy(p[k]).applyMatrix4(inv)
         const radial=Math.hypot(tmp.x,tmp.z)
         const limit=Math.hypot(rest[k].x,rest[k].z)-.024
         if(radial<limit){
           tmp.x*=limit/Math.max(.001,radial);tmp.z*=limit/Math.max(.001,radial)
           p[k].copy(tmp.applyMatrix4(belt))
         }
       }
       p[k].y=Math.max(.025,p[k].y)
     }
   }
   if(frame>=0){
     const values=new Float64Array(p.length*3)
     for(let i=0;i<p.length;i++)tmp.copy(p[i]).applyMatrix4(inv).sub(rest[i]).toArray(values,i*3)
     frames.push(values)
   }
 }
 mixer.setTime(0)
 const delta=rest.map(V)
 return t=>{
   t=T.MathUtils.clamp(t,0,duration-.0001);const i=Math.floor(t*fps)
   const a=frames[i],b=frames[i+1],u=t*fps-i
   for(let k=0;k<delta.length;k++){
     const j=k*3
     delta[k].set(a[j]+(b[j]-a[j])*u,a[j+1]+(b[j+1]-a[j+1])*u,a[j+2]+(b[j+2]-a[j+2])*u)
   }
   for(const [n,base,ids,w] of bindings){
     tmp.copy(base)
     for(let k=0;k<4;k++)tmp.addScaledVector(delta[ids[k]],w[k])
     pos.setXYZ(n,tmp.x,tmp.y,tmp.z)
   }
   pos.needsUpdate=true
 }
}
