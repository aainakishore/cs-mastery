export const bounds={x:1.68,z:6.35}
export function createWalk(){
 const pair=[-1,1].map(side=>({side,x:side*.56,z:3.1,yaw:0,d:0}))
 const state={x:0,z:3.1,yaw:0,speed:0,metres:0,pair,blocked:false}
 function step(dt,forward,turn){
   const s=state
   s.speed+=Math.sign(forward-s.speed)*Math.min(Math.abs(forward-s.speed),dt*(forward?2.05:2.8))
   s.yaw+=turn*dt*1.14
   const dz=-Math.cos(s.yaw)*s.speed*dt,dx=-Math.sin(s.yaw)*s.speed*dt
   s.blocked=Math.abs(s.x+dx)>bounds.x||Math.abs(s.z+dz)>bounds.z
   if(!s.blocked){s.x+=dx;s.z+=dz;s.metres+=Math.hypot(dx,dz)}
   for(const a of pair){
     const x=s.x+a.side*.56*Math.cos(s.yaw),z=s.z-a.side*.56*Math.sin(s.yaw)
     a.d+=Math.hypot(x-a.x,z-a.z)
     a.x=x;a.z=z;a.yaw=s.yaw
   }
 }
 return {state,step}
}
