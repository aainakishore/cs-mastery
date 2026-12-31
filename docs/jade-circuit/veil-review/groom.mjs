import * as T from 'three'
const {sin,cos,PI}=Math
export function groom(mesh,head,wen){
 const geo=mesh.geometry,{uv,position}=geo.attributes
 const {faceStart,faceCount,tailStart}=mesh.userData
 const scalp=uv.array.findIndex((x,i)=>!(i%2)&&x<=-4)/2
 if(scalp<faceStart+faceCount||scalp>=tailStart)throw Error('Unrecognized groom layout')
 // Retire all visible crown geometry and ponytail strips. Preserve pins and ribbons.
 const ix=geo.index.array,keep=[]
 for(let i=0;i<ix.length;i+=3){
   const k=ix[i]
   if((k>=scalp&&k<tailStart)||uv.getX(k)<-8)continue
   keep.push(k,ix[i+1],ix[i+2])
 }
 geo.setIndex(keep)
 const skin=new Float32Array(position.count)
 skin.fill(1,faceStart,faceStart+faceCount)
 geo.setAttribute('dermis',new T.BufferAttribute(skin,1))
 // Continuous portrait coordinates across jaw and ear. Weight by depth in shader.
 for(let k=faceStart;k<faceStart+faceCount;k++){
   const x=position.getX(k),y=position.getY(k),z=position.getZ(k)
   if(uv.getX(k)<0)uv.setXY(k,((wen?1338:457)+4220*x)/1774,T.MathUtils.clamp(((wen?411:386)+(1.705-y)*4410)/887,.005,.99))
   const dx=Math.abs(x)-(wen?.031:.0325),dy=y-1.705
   if(z>.065&&Math.abs(dx)<.023&&Math.abs(dy)<.014){
     const w=Math.exp(-((dx/.018)**4+(dy/.009)**2))
     position.setY(k,y-.0012*w)
   }
 }
 geo.computeVertexNormals()
 let seed=wen?6141:937
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function batch(count,n,sample,parent){
   const g=new T.BufferGeometry(),size=count*(n+1)
   const xyz=new Float32Array(size*3),shade=new Float32Array(size*4),index=new Uint32Array(count*n*2)
   for(let j=0;j<count;j++){
     const tone=.55+.8*random(),phase=random()*6.28,fn=sample(j)
     for(let k=0;k<=n;k++){
       const i=j*(n+1)+k,t=k/n
       if(k)index.set([i-1,i],(j*n+k-1)*2)
       const [x,y,z,light,opacity]=fn(t,k,i)
       xyz.set([x,y,z],i*3)
       const b=tone*(.014+light*(.7+.3*sin(phase+t*7)))
       shade.set([b,b*.84,b*.82,opacity],i*4)
     }
   }
   g.setAttribute('position',new T.BufferAttribute(xyz,3))
   g.setAttribute('color',new T.BufferAttribute(shade,4))
   g.setIndex(new T.BufferAttribute(index,1))
   const obj=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:true}))
   obj.frustumCulled=false;obj.renderOrder=2;parent.add(obj)
   return g.attributes.position
 }
 // Give the silk ties a curved rest shape, preserving their spring weights.
 if(wen){
   let cursor=tailStart+41*470
   for(const side of [-1,1]){
     cursor+=3*(6*90+117)
     for(let strip=0;strip<2;strip++)for(let row=0;row<15;row++){
       const t=row/14
       for(let k=0;k<9;k++){
         const i=cursor++,d=sin(t*PI)
         position.setX(i,position.getX(i)+side*d*(.019*sin(11*t+strip)-.018))
         position.setZ(i,position.getZ(i)+d*(.036*sin(9*t+strip)-.022))
         geo.attributes.color.setXYZ(i,.246,.034,.022)
       }
     }
   }
   geo.computeVertexNormals()
 }
 // Individual swept roots above the temples, with a curved part and irregular growth.
 batch(6200,26,j=>{
   const a=(random()-.5)*PI*2,c=cos(a),part=wen?-.22:.035
   const side=Math.tanh((a-part)*8),front=Math.max(0,c),fly=j%29===0
   const h=1.661+.107*front**1.6+.038*Math.exp(-(((Math.abs(a)-1.56)/.47)**2))-.008*Math.exp(-(((a-part)/.19)**2))+.012*random()
   const phase=random()*6,loft=random()*(fly?.014:.006),bias=random()*.04
   return t=>{
     const v=t*PI/2,s=sin(v),angle=a+side*(.68+.14*sin(a*5))*s+bias*sin(t*8+phase)
     const p=sin(PI*t),r=cos(v)*(1+.14*p),wave=.004*sin(a*9+t*4)+loft
     const back=T.MathUtils.smoothstep(-c,0,.65)*(1-t)**5
     const x=(1-.5*back)*sin(angle)*r*(.076+.014*sin(PI*t)+wave*p)+.004*part
     const y=h+(1.857-h)*s+wave*p
     const z=back*.087+(cos(angle)*(.109+wave*p)-.013)*r-.084*t-.016*(1-t)**21
     const glint=Math.max(0,cos(t*8-2.7+.94*sin(a*3)+loft*83))**7
     return [x,y-1.654,z,.048*glint+.004*sin(phase),(.57+.35*p)*(fly?.48:1)*(.18+.82*T.MathUtils.smoothstep(t,0,.094))]
   }
 },head)
 // Paired tapered S locks with secondary short breaks. Each bundle
 // shares a guide, with varying strand lengths and spread towards the tip.
 batch(216,32,j=>{
   const s=j%2?1:-1,k=Math.floor(j/2)%6,b=random()-.5,q=random()-.5
   const curl=wen?.012:.006, p=k%3, shift=.006*p+.003*s
   const path=new T.CatmullRomCurve3([
     [.018,1.791,.083],[.042+shift,1.769,.098-shift],
     [.055+shift,1.742+.004*s,.087-.7*shift],
     [.066+shift,1.713,.063-shift+.008*b],[.065+shift-curl,1.687+.012*q,.073-2*shift],
     [.064+shift,1.657,.06-shift],[.07+shift+curl,1.625,.052],
     [.066+shift,1.59,.064]
   ].map(([x,y,z])=>new T.Vector3(s*x,y-1.654,z)))
   const length=[.86,.57,.43,.96,.74,.32][k]+q*.08+s*.028
   return t=>{
     const v=path.getPoint(t*length),w=(k>2?.009:.004)*(.5+t)
     return [v.x+b*w,v.y+q*.004,v.z+q*w,.023*sin(t*PI),.74*(1-t**1.9)]
   }
 },head)
 // Swept part, temple wisps and nape hairs underneath the pin.
 batch(1700,18,j=>{
   const s=j%2?1:-1,u=random(),b=random()-.5,q=random()-.5
   const part=wen?-.012:.001
   const path=new T.CatmullRomCurve3([
     [part+s*.052*u,1.765+.007*sin(u*5)-.027*u*u+b*.012,.083-.018*u*u],
     [part+s*.064*u,1.788+.012*b-.041*u*u,.106-.025*u*u],
     [s*(.024+.054*u),1.816+.012*q-.069*u,.086-.048*u],
     [s*(.032+.036*u),1.844+.012*q-.056*u,.018-.042*u],
     [s*.028,1.851+.007*q,-.052],[0,1.84,-.094]
   ].map(([x,y,z])=>new T.Vector3(x,y-1.654,z)))
   return t=>[...path.getPoint(t).toArray(),.035*Math.max(0,sin(6*t+u*2+b))**5,.72*sin(PI*t)**.32]
 },head)
 batch(1220,18,j=>{
   const s=j%2?1:-1,u=random(),b=random()-.5
   const path=new T.CatmullRomCurve3([
    [.021+.021*u,1.659+.044*u+.035*b,-.023+.016*u],
    [.042+.018*u,1.684+.028*u+.022*b,-.056+.018*u],
    [.063+.017*u,1.714+.031*u,-.087+.026*u+.012*b],
    [.056,1.783,-.115+.021*b],[.019,1.842,-.09]
   ].map(([x,y,z])=>new T.Vector3(s*x,y-1.654,z)))
   return t=>[...path.getPoint(t).toArray(),.019*sin(t*PI),.84*sin(PI*t)**.46]
 },head)
 // Shorter roots follow the arch of the ear and sweep back into the knot.
 batch(1540,19,j=>{
   const s=j%2?1:-1,u=random(),q=random()-.5,b=random()-.5
   const path=new T.CatmullRomCurve3([
     [.066+.008*u,1.699+.034*u+.034*b,.042+.022*u+.012*q],
     [.077+.005*u,1.706+.039*u+.013*b,.025+.024*u],
     [.085+.009*q,1.729+.039*u+.012*b,-.008+.018*u],
     [.078+.006*q,1.758+.038*u,-.066],
     [.044+.018*b,1.816+.022*u,-.092],[.008,1.841,-.099]
   ].map(([x,y,z])=>new T.Vector3(s*x,y-1.654,z)))
   return t=>[...path.getPoint(t).toArray(),.018*Math.max(0,sin(8*t+q))**5,.8*sin(PI*t)**.48]
 },head)
 // Skin only guide samples, then carry independent strand offsets along them.
 const n=23,count=1760,links=new Uint16Array(count*(n+1))
 const guides=Array.from({length:41*(n+1)},()=>new T.Vector3())
 const attr=batch(count,n,j=>{
   const guide=j%41,phase=random()*PI*2,spread=random()*(j%37?.012:.026)
   const x=spread*cos(phase),z=spread*sin(phase),end=random()*.068
   return (t,k,i)=>{
     links[i]=guide*(n+1)+k
     const w=.41+.64*t
     return [w*x+.004*sin(t*8+phase),end*t**4,w*z+.003*sin(t*10+phase),.031*Math.max(0,cos(15*t+phase*.24))**6,.87*(1-t**7)]
   }
 },mesh)
 const offsets=attr.array.slice()
 return ()=>{
   for(let i=0;i<guides.length;i++)mesh.getVertexPosition(tailStart+Math.floor(i/24)*470+(i%24)*20+5,guides[i])
   for(let i=0;i<links.length;i++){
     const p=guides[links[i]],k=i*3
     attr.array[k]=p.x+offsets[k];attr.array[k+1]=p.y+offsets[k+1];attr.array[k+2]=p.z+offsets[k+2]
   }
   attr.needsUpdate=true
 }
}
