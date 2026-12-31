export const homes=['Lantern house','Tea house']
export const doors=[[2.42,-4.85],[-2.42,-1.62]]
const stops=[[[1.65,-2.7],[1.32,-5.77]], [[-1.86,1.6],[-1.83,-3.65]]]
export function resident(i){
 const [x,z]=stops[i][0]
 return {x,z,d:0,yaw:0,v:0,spin:0,settle:0,wait:0,stop:1,inside:false,active:false}
}
export function round(p,i,dt,weather){
 const shelter=['rain','snow','night'].includes(weather)||p.visit
 if(p.inside){
   if(shelter)return
   p.inside=false
   ;[p.x,p.z]=doors[i]
   p.wait=0
 }
 const [x,z]=shelter?doors[i]:stops[i][p.stop]
 const gap=Math.hypot(x-p.x,z-p.z)
 const delta=Math.atan2(p.x-x,p.z-z)-p.yaw
 const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
 p.spin=gap<.04||(!shelter&&p.wait>0)?0:Math.max(-2.3,Math.min(2.3,turn*5))
 p.yaw+=dt*p.spin
 const step=Math.min(gap,dt*(i?.91:1.04)*Math.max(0,Math.cos(turn)))
 p.v=0
 if(!shelter&&p.wait>0)p.wait-=dt
 else if(gap<.04){
   if(shelter){
     p.inside=true;p.x=i?-1.54:1.54;p.z=-1.98;p.yaw=i?-2.75:2.75
   }else{p.active=true;p.wait=i?2.7:1.9;p.stop=1-p.stop}
 }else{
   p.d+=step;p.v=step/dt;p.x-=Math.sin(p.yaw)*step;p.z-=Math.cos(p.yaw)*step
 }
 p.settle=Math.max(0,Math.min(1,p.settle+(p.v>.03?-1:1)*dt*4))
}
