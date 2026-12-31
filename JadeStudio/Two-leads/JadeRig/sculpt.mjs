import * as T from 'three'
const {abs,sin,cos,exp,PI}=Math
const G=(x,y)=>exp(-x*x-y*y)
export function sculpt(mesh,head,f){
 const geo=mesh.geometry,{position:p,uv,color}=geo.attributes
 const face=Array.from(uv.array).findIndex((v,i)=>!(i%2)&&v>0&&v<1)/2-49
 const ear=mesh.userData.rigExtras?mesh.userData.faceStart+mesh.userData.faceCount:face+197*146
 const eyeX=f?.031:.0325
 for(let i=0;i<p.count;i++){
   let x=p.getX(i),r=abs(x),y=p.getY(i),z=p.getZ(i),u=uv.getX(i)
   if(u>0&&u<1&&z>.008){
     const d=(r-eyeX)/.015,h=(y-1.705)/.006
     // Brow, orbital rim, malar fat, alar wings, philtrum and chin.
     z+=.0023*G(d*.85,(y-1.719)/.009)+.0024*G((r-.042)/.021,(y-1.685)/.017)
       -.0017*G((r-.051)/.016,(y-1.658)/.019)+.0019*G((r-.011)/.005,(y-1.666)/.004)
       -.0016*G((r-.008)/.003,(y-1.663)/.002)-.001*G(r/.003,(y-1.656)/.005)
       +.0014*G(r/.022,(y-1.621)/.011)-.001*G(r/.018,(y-1.636)/.003)
     const lid=h-.25*d
     z+=.0014*G(d,lid+.94)+.0011*G(d,lid-.85)-.0011*G(d,lid-1.47)
     const weight=1-T.MathUtils.smoothstep(Math.hypot(d,lid*.63),.81,1.4)
     const round=.070+Math.sqrt(Math.max(.00003,.0185**2-(r-eyeX)**2-(y-1.705)**2))
     z=T.MathUtils.lerp(z,round+.0007,weight)
     x*=1+(f?.025:.067)*G((y-1.638)/.025,(r-.043)/.039)
     p.setXYZ(i,x,y,z)
   }else if(u===-2.5){
     const muscle=G((r-.029-(y-1.58)*.29)/.007,(y-1.585)/.047)
     p.setXYZ(i,x*(f?.94:1.035),y,z+.0022*muscle+.0019*G(x/.012,(y-1.58)/.014))
   }
 }
 for(let j=0;j<2;j++){
   const start=ear+j*(117+7*63+(f?152:0))
   for(let i=start;i<start+117;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     const bowl=G((abs(x)-.081)/.006,(y-1.689)/.015)
     p.setXYZ(i,x*.971+(y-1.68)*.09*Math.sign(x),y,z-.006*bowl)
     color.setXYZ(i,.56-.26*bowl,.255-.16*bowl,.166-.1*bowl)
   }
 }
 geo.computeVertexNormals()
 // Head-local tapered wisps following the part, temples and the swept hairline.
 const paths=[],tones=[]
 for(let i=0;i<540;i++){
   const s=i%2?1:-1,a=(i/540)*1.24,b=sin(17.73*i),c=sin(93.17*i)
   const long=i<64
   function at(t){
     if(long){
       const k=.048+.022*i/64
       return [s*(k+.019*sin(t*2.7)+.003*b*t),.107-t*(.081+.048*c),.097-.029*t-.009*i/64+.004*b]
     }
     const angle=a+.27*t+.019*c,phi=.72*t
     const h=.012+.111*Math.max(0,cos(angle))**1.34-.005*exp(-a*a/.018)
     return [s*.097*sin(angle)*cos(phi),h+(.207-h)*sin(phi)-(.004+.004*b)*(1-t),(.114*cos(angle)-.006)*cos(phi)-.021*t+.001*c]
   }
   for(let j=0;j<14;j++){
     paths.push(...at(j/14),...at((j+1)/14))
     for(let k=0;k<2;k++)tones.push(.022+.012*b,.013+.007*b,.012+.006*b)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(paths,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 const fibres=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.21,depthWrite:false}))
 head.add(fibres)
 // Fine lash fans travel along the same arc as the preview blink.
 const lashes=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(2*57*6),3)
 lashes.setAttribute('position',points)
 const fringe=new T.LineSegments(lashes,new T.LineBasicMaterial({color:0x271918,transparent:true,opacity:f?.69:.49}))
 fringe.frustumCulled=false
 head.add(fringe)
 return blink=>{
   let n=0
   for(const side of [-1,1])for(let j=0;j<57;j++){
     const t=(j+.5)/57,q=(t*2-1)*60,arc=(1-q*q/3721)**.8
     const px=(-(f?22:18)*(1-blink)+(f?22:19)*.56*blink)*arc-.085*q
     const dy=-px/(px<0?3930:f?5025:5275)
     const dx=q/4222,x=side*(eyeX+dx),y=.051+dy
     const z=.0713+Math.sqrt(Math.max(0,.0185**2-dx*dx-dy*dy))
     const len=(f?.0042:.0024)*(.76+.2*sin(j*17))*arc*(.45+t)
     points.setXYZ(n++,x,y,z)
     points.setXYZ(n++,x+side*len*.49,y+len*(.72-1.37*blink),z+len)
   }
   points.needsUpdate=true
 }
}
