import {createWalk} from './controller.mjs'
const {hypot,sin,cos,atan2,min,max,abs}=Math
const clamp=(x,a,b)=>max(a,min(b,x))
const angle=x=>atan2(sin(x),cos(x))
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
// Conservative XZ footprints, including room for the sleeves.
const blocks=[
 [-4.4,-2.05,-5.42,-2.65],[-4.4,-2.05,-.48,2.68],
 [-4.4,-2.48,2.5,4.25],[1.98,4.5,-2.15,2.05],
 [2.55,4.5,-4.4,-2.14],[3.45,5,-6.6,-4.39],
 [-4,-2.36,-7,-5.4],[2.52,4,-7,-5.75]
]
export function safe(p){
 return abs(p.x)<=3.32&&abs(p.z)<=6.35&&!blocks.some(([l,r,n,s])=>p.x>=l&&p.x<=r&&p.z>=n&&p.z<=s)
}
function shift(p,x,z){return {x:p.x+x*cos(p.yaw)+z*sin(p.yaw),z:p.z-x*sin(p.yaw)+z*cos(p.yaw)}}
function clear(a,b){
 if(!safe(b))return false
 const n=Math.ceil(dist(a,b)/.065)
 for(let i=1;i<n;i++)if(!safe({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}))return false
 return true
}
// Corners give a short visibility graph for the two furniture runs and planter.
const corners=blocks.flatMap(([l,r,n,s])=>[l-.13,r+.13].flatMap(x=>[n-.13,s+.13].map(z=>({x,z})))).filter(safe)
const links=corners.map(a=>corners.map(b=>clear(a,b)?dist(a,b):Infinity))
function route(a,b){
 if(clear(a,b))return b
 const cost=corners.map(c=>clear(c,b)?dist(c,b):Infinity)
 const done=new Set()
 for(;;){
   let k=-1
   for(let i=0;i<cost.length;i++)if(!done.has(i)&&cost[i]<(cost[k]??Infinity))k=i
   if(k<0)break
   done.add(k)
   for(let j=0;j<cost.length;j++)cost[j]=min(cost[j],cost[k]+links[k][j])
 }
 let best=Infinity,next=a
 corners.forEach((c,i)=>{const d=dist(a,c);if(d>.055&&cost[i]+d<best&&clear(a,c)){next=c;best=cost[i]+d}})
 return next
}
export function setup(lead,old=false,demo=true,room=false){
 const walk=createWalk(),s=walk.state,side=lead?-1:1
 const allowed=room?p=>abs(p.x)<1.95&&abs(p.z)<2.36&&!(abs(p.x)>1.06&&p.z< -1.35): safe
 s.x=demo?side*1.36:0;s.z=room?2.23:demo?5.85:3.1
 for(const p of s.pair)Object.assign(p,{x:s.x+p.side*.56,z:s.z,v:0,spin:0,settle:1})
 if(old)return walk
 const a=s.pair[lead],b=s.pair[1-lead]
 let tucked=false,open=0
 function step(dt,forward,turn){
   const approach=(v,t,k)=>v+clamp(t-v,-k*dt,k*dt)
   a.spin=approach(a.spin,turn*1.14,5)
   a.yaw+=a.spin*dt
   a.v=approach(a.v,forward,forward?2.05:2.8)
   const next=shift(a,0,-a.v*dt)
   s.blocked=!allowed(next)||dist(next,b)<.71
   if(!s.blocked){Object.assign(a,next);a.d+=a.v*dt}
   const shoulder=shift(a,side*1.12,min(.42,a.d*.25))
   const ahead=shift(a,side*1.12,-1.05)
   const hazard=!clear(shoulder,ahead)||!safe(shoulder)
   open=hazard?0:open+dt
   if(hazard)tucked=true
   if(open>.48)tucked=false
   const options=[...(tucked?[]:[shoulder]),shift(a,side*.33,1.18),shift(a,0,1.25),shift(a,-side*.91,.75),shift(a,side*.92,-.55)]
   const goal=options.find(t=>allowed(t)&&clear(a,t))||a
   const waypoint=route(b,goal)
   const gap=dist(b,goal),remaining=dist(b,waypoint)
   const resting=gap<.18&&a.v<.1
   const aim=waypoint===goal?shift({...goal,yaw:a.yaw},0,-min(.49,a.v*.45)):waypoint
   const bearing=resting||dist(b,aim)<.18||goal===shoulder&&gap<.55?a.yaw:atan2(b.x-aim.x,b.z-aim.z)
   const delta=angle(bearing-b.yaw)
   b.spin=approach(b.spin,clamp(delta*3,-1.95,1.95),6.2)
   b.yaw+=b.spin*dt
   let speed=resting?0:min(1.52,max(0,gap-.075)*2.75)*max(0,cos(delta))
   if(remaining<.01)speed=0
   b.v=approach(b.v,speed,3.1)
   let move=shift(b,0,-b.v*dt)
   if(!allowed(move)||dist(move,a)<.71){
     b.v=0
     // Yield away from the leader if their route crosses ours.
     if(dist(a,b)<.83){
       const away=atan2(a.x-b.x,a.z-b.z)
       const divert=shift({ ...b,yaw:away },0,-dt*.75)
       if(allowed(divert)){b.d+=dist(b,divert);Object.assign(b,divert)}
     }
   }else{b.d+=dist(b,move);Object.assign(b,move)}
   s.mode=resting?'Settled':tucked?'Falling in behind':waypoint!==goal?'Rounding obstacle':gap>1?'Catching up':'Following'
   s.speed=a.v;s.yaw=a.yaw;s.metres=a.d;s.x=(a.x+b.x)/2;s.z=(a.z+b.z)/2
 }
 return {state:s,step}
}
export function input(t,lead){
 const sign=lead?1:-1
 return [t<10.1&&!(t>=6.3&&t<7.45)?1.1:0,
   t>=.85&&t<1.10?sign:t>=1.75&&t<2.0?-sign:t>=5.1&&t<5.85?-sign:t>=7.5&&t<8.25?sign:0]
}
