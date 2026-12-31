// Damped response per guide. Retain the captured head movement at the roots.
// Substeps keep the response stable at different rendering rates.
export function flow(){
 const last=new Float32Array(41*24*2),speed=last.slice()
 let clock=-1,heading=0,turn=0
 return (points,time,yaw)=>{
   const delta=time-clock,reset=clock<0||delta<0||delta>.16
   const steps=Math.max(1,Math.ceil(delta*120)),dt=delta/steps
   if(reset)turn=0
   else if(delta>0){
     const rate=Math.atan2(Math.sin(yaw-heading),Math.cos(yaw-heading))/delta
     turn+=(Math.max(-3,Math.min(3,rate))-turn)*(1-Math.exp(-delta*12))
   }
   clock=time;heading=yaw
   for(let i=0;i<points.length;i++){
     const p=points[i],j=Math.floor(i/24),t=Math.max(0,(i%24-4)/19)
     const k=i*2,w=1/(.022+t*(.084+.017*Math.cos(j*1.7)))
     const x=p.x+turn*t*t*.026,z=p.z-.007*t*t*Math.abs(turn)
     if(reset||!t){
       last[k]=x;last[k+1]=z;speed[k]=speed[k+1]=0
     }else if(delta>0){
       for(let m=0;m<steps;m++){
         speed[k]+=dt*(w*w*(x-last[k])-1.47*w*speed[k])
         speed[k+1]+=dt*(w*w*(z-last[k+1])-1.62*w*speed[k+1])
         last[k]+=dt*speed[k];last[k+1]+=dt*speed[k+1]
       }
     }
     p.x=last[k];p.z=last[k+1]
   }
   return turn
 }
}
