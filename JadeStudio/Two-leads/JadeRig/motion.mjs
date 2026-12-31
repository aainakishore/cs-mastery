// Live secondary displacement over the existing walk-conditioned cloth solves.
const {sin,cos,min,max}=Math
function spring(rate,drag){
 return {x:0,v:0,step(dt,target){
   this.v+=dt*((target-this.x)*rate-this.v*drag)
   this.x+=dt*this.v
 }}
}
export function motion(mesh,wen,stride){
 const {position:p,uv}=mesh.geometry.attributes,base=p.array.slice()
 const {tailStart,tailEnd,sleeves}=mesh.userData
 // Indexed ranges from crossing-review/make.mjs. Refuse a mismatched asset.
 const sword=wen?27834:20498
 if((!mesh.userData.rigExtras&&p.count!==(wen?138286:122757))||Math.abs(p.getY(sword)-1.244)>.01)throw Error('Unexpected character mesh')
 const chains=[],bindings=[]
 function chain(kind,side,rate,drag,gain,lag=3){
   const nodes=Array.from({length:lag},(_,i)=>[spring(rate-i*5,drag),spring(rate+9-i*4,drag+1)])
   chains.push({kind,side,nodes,gain})
   return nodes
 }
 function bind(i,nodes,u,w,absolute=false){
   const t=min(.99999,max(0,u))*nodes.length,k=Math.floor(t)
   bindings.push({i,a:nodes[max(0,k-1)],b:nodes[k],f:k?t-k:1,w,absolute})
 }
 // Keep each lock's cross-section intact and vary the response across locks.
 let cursor=tailStart
 function locks(count,width,rows){
   for(let j=0;j<count;j++){
     const c=chain('hair',sin(13*j),84+16*cos(j*8),10,.92+.14*sin(j*5))
     for(let r=0;r<rows;r++){
       const u=max(0,(r/(rows-1)-.26)/.74)
       for(let k=0;k<width;k++)bind(cursor++,c,u,u*u)
     }
   }
 }
 locks(41,10,47)
 if(wen)for(const side of [-1,1]){
   cursor+=3*(6*90+117)
   for(let j=0;j<2;j++){
     const c=chain('ribbon',side,60+j*11,8,1.15)
     for(let r=0;r<15;r++)for(let k=0;k<9;k++)bind(cursor++,c,r/14,(r/14)**1.5)
   }
 }
 else cursor+=99
 locks(58,6,35)
 if(cursor!==tailEnd)throw Error('Hair layout changed')
 if(wen)for(const side of [-1,1]){
   cursor+=49+3*(5*81+117)
   for(let j=0;j<2;j++){
     const c=chain('jade',side,65-j*15,4,.31,1)
     for(let k=0;k<152;k++)bind(cursor++,c,1,min(1,Math.floor(k/7)/4),true)
   }
 }
 const blade=chain('blade',1,105,13,.38,1)[0]
 sleeves.forEach(({start,rows},j)=>{
   const c=chain('silk',j?1:-1,wen?90:139,11,wen?.48:.29)
   for(let r=3;r<rows+2;r++){
     const u=min(1,(r-2)/(rows-3))
     for(let k=0;k<37;k++)bind(start+37*r+k,c,u,u*u)
   }
 })
 const layers=[-1,1].map(s=>[chain('lining',s,135,15,.42),chain('panel',s,80,10,.94)])
 for(let i=0;i<p.count;i++)if(uv.getX(i)>=2){
   const u=min(1,max(0,uv.getY(i))),outer=uv.getX(i)>=4
   const side=outer&&p.getX(i)>0?1:0
   bind(i,layers[side][+outer],u,u*u*(outer?1:.68+.32*Math.abs(sin(uv.getX(i)*6.283))))
 }
 let lastD=0,lastV=0
 function reset(){
   lastD=lastV=0
   for(const c of chains)for(const pair of c.nodes)for(const s of pair)s.x=s.v=0
 }
 function step(dt,a,time,weather){
   const speed=(a.d-lastD)/dt,acc=max(-4,min(4,(speed-lastV)/dt))
   lastD=a.d;lastV=speed
   const phase=6.283*(a.d/stride+(wen?.75:.25))
   const gust=(weather==='rain'?1.6:weather==='snow'?1.25:1)*
     (.028+.035*sin(1.7*time+a.x+2*a.z)+.017*sin(3.4*time+a.z))
   for(const {kind,side,nodes,gain} of chains){
     const swing=sin(phase+side*.45)*min(speed,1.3)
     const air=kind==='blade'?0:gust
     let x=-air*cos(a.yaw)+.047*a.spin+.029*swing
     let z=-air*sin(a.yaw)-.031*speed-.012*acc+.01*side*swing
     if(kind==='silk')z+=.044*side*swing
     if(kind==='panel')x+=side*.032*speed
     if(kind==='ribbon')x+=side*.023*speed
     for(const [sx,sz] of nodes){
       sx.step(dt,x*gain);sz.step(dt,z*gain)
       x=sx.x/gain;z=sz.x/gain
     }
   }
 }
 // Contiguous data avoids traversing 40,000 object graphs per character per frame.
 const nodes=chains.flatMap(c=>c.nodes)
 const ids=new Map(nodes.map((p,k)=>[p,k*2]))
 const state=new Float64Array(nodes.length*2)
 const data=new Float64Array(bindings.length*6)
 bindings.forEach(({i,a,b,f,w,absolute},k)=>data.set([i*3,ids.get(a),ids.get(b),f,w,+absolute],6*k))
 function packed(){
   const out=p.array
   for(let k=0;k<nodes.length;k++){
     state[k*2]=nodes[k][0].x;state[k*2+1]=nodes[k][1].x
   }
   for(let k=0;k<data.length;k+=6){
     const j=data[k],a=data[k+1],b=data[k+2],f=data[k+3],w=data[k+4],abs=data[k+5]
     const src=abs?base:out
     const x=w*(state[a]+(state[b]-state[a])*f)
     const z=w*(state[a+1]+(state[b+1]-state[a+1])*f)
     out[j]=src[j]+x;out[j+1]=src[j+1]+(x*x+z*z)*(abs?2.6:.68);out[j+2]=src[j+2]+z
   }
 }
 function apply(fast=true){
   if(fast)packed()
   else
   for(const {i,a,b,f,w,absolute} of bindings){
     const j=i*3,src=absolute?base:p.array
     const x=w*(a[0].x+(b[0].x-a[0].x)*f),z=w*(a[1].x+(b[1].x-a[1].x)*f)
     p.setXYZ(i,src[j]+x,src[j+1]+(x*x+z*z)*(absolute?2.6:.68),src[j+2]+z)
   }
   // Rotate the entire sheathed sword about one belt anchor.
   const u=blade[0].x,v=blade[1].x
   for(let i=sword;i<sword+1606;i++){
     const j=i*3,x=base[j]-.187,y=base[j+1]-1.06,z=base[j+2]+.035
     const h=y*cos(u)+x*sin(u)
     p.setXYZ(i,.187+x*cos(u)-y*sin(u),1.06+h*cos(v)+z*sin(v),-.035+z*cos(v)-h*sin(v))
   }
   p.needsUpdate=true
 }
 return {reset,step,apply,chains}
}
