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
 // Individual swept roots above the temples, with a curved part and irregular growth.
 batch(6200,26,j=>{
   const a=(random()-.5)*PI*2,c=cos(a),part=wen?-.22:.035
   const side=Math.tanh((a-part)*8),front=Math.max(0,c),fly=j%29===0
   const h=1.622+.146*front**.83+.069*Math.exp(-(((Math.abs(a)-1.56)/.47)**2))-.008*Math.exp(-(((a-part)/.19)**2))+.012*random()
   const phase=random()*6,loft=random()*(fly?.014:.006),bias=random()*.04
   return t=>{
     const v=t*PI/2,s=sin(v),angle=a+side*(.68+.14*sin(a*5))*s+bias*sin(t*8+phase)
     const p=sin(PI*t),r=cos(v)*(1+.14*p),wave=.004*sin(a*9+t*4)+loft
     const x=sin(angle)*r*(.076+.014*sin(PI*t)+wave*p)+.004*part
     const y=h+(1.853-h)*s+wave*p
     const z=(cos(angle)*(.109+wave*p)-.013)*r-.084*t-.016*(1-t)**21
     const glint=Math.max(0,cos(t*8-2.7+.94*sin(a*3)+loft*83))**7
     return [x,y-1.654,z,.026*glint+.004*sin(phase),(.57+.35*p)*(fly?.48:1)]
   }
 },head)
 batch(134,21,j=>{
   const s=j%2?1:-1,u=random(),b=random()-.5
   const path=new T.CatmullRomCurve3([[.01,1.79,.078],[.035+.02*u,1.771+.017*b,.094-.013*u],[.056+.018*u,1.74+.03*b,.086-.014*u],[.061+.022*u,1.695+.03*b,.075-.04*u],[.057+.031*u+.012*b,1.637+.068*b,.058-.027*u]].map(([x,y,z])=>new T.Vector3(s*x,y-1.654,z)))
   return t=>[...path.getPoint(t).toArray(),.018*sin(PI*t),.68*(1-t**2)]
 },head)
 // Swept part, temple wisps and nape hairs underneath the pin.
 batch(1700,18,j=>{
   const s=j%2?1:-1,u=random(),b=random()-.5,q=random()-.5
   const part=wen?-.012:.001
   const path=new T.CatmullRomCurve3([
     [part+s*.052*u,1.761+.006*sin(u*5)+b*.009,.083-.018*u*u],
     [part+s*.064*u,1.782+.012*b-.018*u*u,.106-.025*u*u],
     [s*(.024+.054*u),1.812+.012*q-.04*u,.086-.048*u],
     [s*(.032+.036*u),1.844+.012*q-.042*u,.018-.042*u],
     [s*.028,1.851+.007*q,-.052],[0,1.84,-.094]
   ].map(([x,y,z])=>new T.Vector3(x,y-1.654,z)))
   return t=>[...path.getPoint(t).toArray(),.035*Math.max(0,sin(6*t+u*2+b))**5,.72*sin(PI*t)**.32]
 },head)
 batch(1220,18,j=>{
   const s=j%2?1:-1,u=random(),b=random()-.5
   const path=new T.CatmullRomCurve3([
    [.043+.021*u,1.621+.058*u+.035*b,-.047+.028*u],
    [.058+.018*u,1.662+.044*u+.012*b,-.065+.018*u],
    [.063+.017*u,1.714+.031*u,-.087+.026*u+.012*b],
    [.056,1.783,-.115+.021*b],[.019,1.842,-.09]
   ].map(([x,y,z])=>new T.Vector3(s*x,y-1.654,z)))
   return t=>[...path.getPoint(t).toArray(),.019*sin(t*PI),.84*sin(PI*t)**.46]
 },head)
 // Shorter roots follow the arch of the ear and sweep back into the knot.
 batch(1540,19,j=>{
   const s=j%2?1:-1,u=random(),q=random()-.5,b=random()-.5
   const path=new T.CatmullRomCurve3([
     [.066+.008*u,1.659+.067*u+.038*b,.042+.022*u+.012*q],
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
