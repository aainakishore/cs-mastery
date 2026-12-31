import * as T from 'three'
const v=()=>new T.Vector3(),q=()=>new T.Quaternion(), smooth=T.MathUtils.smoothstep
export const span=8.4
// Fit contacts to the existing capture. Coordinates here are in unscaled actor space.
export function gait(actor,clip,wen){
 const root=actor.getObjectByName('Hips'), mesh=root.parent
 const scale=wen?.948:1, stride=span/(wen?7:6.5),length=stride/scale
 const start=wen?1.65:.76, period=wen?1.28:1.14
 const bones=mesh.skeleton.bones.filter(b=>clip.tracks.some(t=>t.name===b.name+".quaternion")), legs=['Left','Right'].map((side,i)=>{
   const foot=root.getObjectByName(side+'Foot'),shin=foot.parent,thigh=shin.parent
   const sole=[],pos=mesh.geometry.attributes.position
   for(let n=0;n<pos.count;n++)if(pos.getY(n)<.065 && pos.getX(n)*(i?-1:1)>0)
     sole.push(v().fromBufferAttribute(pos,n).sub(new T.Vector3(i?-.089:.089,.088,0)))
   return {foot,shin,thigh,sole,i}
 })
 const tracks=new Map(clip.tracks.map(t=>[t.name,t.createInterpolant()]))
 const rotations=bones.map(b=>tracks.get(b.name+'.quaternion'))
 function capture(u){
   const time=start+u*period
   return {p:v().fromArray(tracks.get('Hips.position').evaluate(time)),r:rotations.map(track=>q().fromArray(track.evaluate(time)))}
 }
 const base=capture(0),end=capture(1)
 function sample(u){
   const pose=capture(u)
   pose.p.x-=T.MathUtils.lerp(base.p.x,end.p.x,u)
   pose.p.z-=T.MathUtils.lerp(base.p.z,end.p.z,u)
   return pose
 }
 // Cross-fade overlapping cycles, including the root residual, at the splice.
 function cycle(phase){
   let u=phase-Math.floor(phase)
   if(u>.9)u--
   const a=sample(u)
   if(u<.1){
     const b=sample(u+1),w=1-smooth(u,-.1,.1)
     a.p.lerp(b.p,w)
     a.r.forEach((r,j)=>r.slerp(b.r[j],w))
   }
   root.position.copy(a.p);root.position.z+=phase*length
   bones.forEach((b,j)=>b.quaternion.copy(a.r[j]))
   root.updateMatrixWorld(true)
 }
 for(const l of legs){
   cycle(l.i*.5)
   const p=l.foot.getWorldPosition(v()),dir=v().set(0,0,1).applyQuaternion(l.foot.getWorldQuaternion(q()))
   l.lock=q().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(dir.x,dir.z))
   l.x=p.x
 }
 function aim(joint,child,target){
   const a=joint.getWorldPosition(v())
   const correction=q().setFromUnitVectors(child.getWorldPosition(v()).sub(a).normalize(),target.clone().sub(a).normalize())
   joint.quaternion.copy(joint.parent.getWorldQuaternion(q()).invert().multiply(correction).multiply(joint.getWorldQuaternion(q())))
   joint.updateMatrixWorld(true)
 }
 function pose(phase,enabled=true,settle=0,person=null){
   cycle(phase)
   let drop=0
   for(const l of legs){
     const k=Math.round(phase-l.i*.5)+l.i*.5,d=Math.abs(phase-k)
     const w=enabled?1-smooth(d,.175+.078*settle,.29+.028*settle):0
     const rot=l.foot.getWorldQuaternion(q()).slerp(l.lock,w)
     const target=l.foot.getWorldPosition(v())
     target.x=T.MathUtils.lerp(target.x,l.x,w)
     target.z=T.MathUtils.lerp(target.z,k*length,w)
     // Keep a planted sole in world coordinates while the controller steers.
     if(person){
       const rotation=q().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI+person.yaw)
       const origin=new T.Vector3(person.x,0,person.z)
       const travel=phase*length
       if(w<.01||person.pivot)l.world=null
       else if(w>.98&&!l.world){
         const point=target.clone()
         point.z-=travel;point.y=0
         l.world=point.multiplyScalar(scale).applyQuaternion(rotation).add(origin)
         l.facing=rotation.clone().multiply(rot)
       }
       if(l.world){
         const offset=l.world.clone().sub(origin).applyQuaternion(rotation.invert()).divideScalar(scale)
         const strength=w*(1-smooth(Math.hypot(offset.x-target.x,offset.z+travel-target.z),.085,.17))
         target.x=T.MathUtils.lerp(target.x,offset.x,strength)
         target.z=T.MathUtils.lerp(target.z,offset.z+travel,strength)
         rot.slerp(rotation.multiply(l.facing),strength)
       }
     }
     let floor=Infinity
     const tmp=v()
     for(const pt of l.sole)floor=Math.min(floor,tmp.copy(pt).applyQuaternion(rot).y)
     target.y=Math.max(.002-floor,T.MathUtils.lerp(target.y,.002-floor,w))
     if(person&&settle>0){
       rot.slerp(l.lock,settle)
       floor=Infinity
       for(const pt of l.sole)floor=Math.min(floor,tmp.copy(pt).applyQuaternion(rot).y)
       target.y=Math.max(.002-floor,T.MathUtils.lerp(target.y,.002-floor,settle))
     }
     const h=l.thigh.getWorldPosition(v()),reach=.867
     const limit=Math.sqrt(Math.max(0,reach**2-(h.x-target.x)**2-(h.z-target.z)**2))
     drop=Math.max(drop,h.y-target.y-limit)
     Object.assign(l,{target,rot,w})
   }
   root.position.y-=drop;root.updateMatrixWorld(true)
   for(const {thigh,shin,foot,target,rot} of legs){
     const h=thigh.getWorldPosition(v()),axis=target.clone().sub(h),d=axis.length()
     axis.normalize()
     const pole=shin.getWorldPosition(v()).sub(h).projectOnPlane(axis)
     if(pole.z<.028)pole.lerp(v().set(0,0,.055).projectOnPlane(axis),smooth(.028-pole.z,0,.04))
     const along=(.445**2-.424**2+d*d)/(2*d)
     const knee=h.addScaledVector(axis,along).addScaledVector(pole.normalize(),Math.sqrt(Math.max(0,.445**2-along**2)))
     aim(thigh,shin,knee);aim(shin,foot,target)
     foot.quaternion.copy(shin.getWorldQuaternion(q()).invert().multiply(rot))
     foot.updateMatrixWorld(true)
   }
 }
 return {pose,legs,stride,length,scale,period}
}
