// Offline review only. Inputs are CMU cgspeed BVHs, unmodified.
import * as T from 'three'
import {BVHLoader} from 'three/addons/loaders/BVHLoader.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import fs from 'node:fs'
globalThis.FileReader=class { async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()} }
const V=(...p)=>new T.Vector3(...p), Q=()=>new T.Quaternion(), {sin,cos,PI,abs,pow}=Math
const dir=process.argv[2]||'/tmp'
for(const f of [false,true]){
 const id=f?'37_01':'35_02', name=f?'Sui-Wen':'Swordsman'
 const src=new BVHLoader().parse(fs.readFileSync(dir+'/'+id+'.bvh','utf8'))
 const orig=Object.fromEntries(src.skeleton.bones.map(b=>[b.name,b]))
 const bones=[],idx={},rest={},fix={},local={}
 function joint(n,parent,x,y,z=0){
   const b=new T.Bone();b.name=n;rest[n]=V(x,y,z);b.position.copy(rest[n])
   if(parent){b.position.sub(rest[parent]);bones[idx[parent]].add(b)}
   idx[n]=bones.length;bones.push(b);fix[n]=Q()
   if(/(UpLeg|Leg)$/.test(n))fix[n].setFromUnitVectors(V(0,-1,0),orig[n].children[0].position.clone().normalize())
 }
 const span=f?.174:.196
 joint('Hips',null,0,1.04);joint('Spine','Hips',0,1.19);joint('Spine1','Spine',0,1.4)
 joint('Neck1','Spine1',0,1.56);joint('Head','Neck1',0,1.654)
 for(let s of [-1,1]){
   let l=s===1?'Left':'Right'
   joint(l+'UpLeg','Hips',s*.089,.957)
   joint(l+'Leg',l+'UpLeg',s*.089,.512)
   joint(l+'Foot',l+'Leg',s*.089,.088)
   joint(l+'ToeBase',l+'Foot',s*.089,.043,.146)
   joint(l+'Shoulder','Spine1',s*.045,1.474)
   joint(l+'Arm',l+'Shoulder',s*span,1.504)
   joint(l+'ForeArm',l+'Arm',s*(span+.316),1.504)
   joint(l+'Hand',l+'ForeArm',s*(span+.577),1.504)
 }
 const captured=bones.length
 joint('Jaw','Head',0,1.686,.017)

 joint('LipUpper','Head',0,1.65,.099)
 joint('LipLower','Jaw',0,1.644,.099)
 for(const sign of [-1,1]){
   const side=sign>0?'Left':'Right',cx=sign*(f?.031:.0325)
   joint(side+'Eye','Head',cx,1.7062,.070)
   joint(side+'Brow','Head',cx,1.722,.094)
   joint(side+'Cheek','Head',cx,1.682,.098)
   joint(side+'Mouth','Jaw',sign*.021,1.647,.095)
   for(const lid of ['Upper','Lower'])joint(side+lid+'Lid','Head',cx,1.705,.070)
 }
 const sleeves=[]
 const pos=[],col=[],si=[],sw=[],indices=[]
 function pt(p,c,b,k=1){
   pos.push(...p);col.push(...new T.Color(c).multiplyScalar(k).toArray())
   const w=typeof b==='string'?{[b]:1}:b
   let pairs=Object.entries(w),sum=pairs.reduce((a,x)=>a+x[1],0)
   for(let i=0;i<4;i++){si.push(i<pairs.length?idx[pairs[i][0]]:0);sw.push(i<pairs.length?pairs[i][1]/sum:0)}
 }
 function grid(n,m,emit){
   let o=pos.length/3
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     emit(i/n,j/m,j,i)
     if(i*j){let a=o+j*(n+1)+i;indices.push(a-n-2,a-n-1,a,a-n-2,a,a-1)}
   }
 }
 // Horizontal cross sections ordered from sole to crown.
 function loft(rows,c,b,n=32,edit=()=>{}){
   grid(n,rows.length-1,(u,v,j)=>{
     let [y,w,d,z=0,x=0]=rows[j],a=u*2*PI
     let p=[x+w*sin(a),y,z+d*cos(a)]
     let details=edit(p,a,j,v)||{}
     pt(p,details.c||c,details.b||b,details.k??1)
   })
 }
 let combing=false
 function strand(points,r,c,b,n=6,m=points.length*2,flat=1){
   const path=new T.CatmullRomCurve3(points.map(p=>V(...p))),frame=path.computeFrenetFrames(m,false)
   grid(n,m,(u,t,j)=>{
     let a=u*2*PI,q=typeof r==='number'?r:r(t)
     let p=path.getPointAt(t).addScaledVector(frame.normals[j],q*cos(a)*flat).addScaledVector(frame.binormals[j],q*sin(a))
     if(combing)mappings.push([pos.length/3,-6-u,t])
     pt(p.toArray(),c,typeof b==='function'?b(t):b,.8+.2*cos(a))
   })
 }
 function gem(x,y,z,w,h,d,c,b,n=12){
   loft(Array.from({length:9},(_,i)=>[y-h*cos(i*PI/8),w*sin(i*PI/8),d*sin(i*PI/8),z,x]),c,b,n)
 }
 const hair=0x21191d,skin=f?0xf2bba0:0xdea485,boot=0x302528,gold=0xd9a656,bronze=0x95643d,
 silk=f?0xc47a5f:0x202f40,edge=f?0xffc887:0xb38e51,inner=f?0x254849:0x172231,jade=0x4aa9a3
 const belt='Hips',head='Head',torso='Spine1'
 const blend=(a,b,v)=>({[a]:1-v,[b]:v})
 function trunk(y){return y<1.2?blend('Hips','Spine',T.MathUtils.clamp((y-1.07)/.13,0,1)):blend('Spine',torso,Math.min(1,(y-1.2)/.19))}
 for(let s of [-1,1]){
   let l=s===1?'Left':'Right',x=s*.089,th=l+'UpLeg',sh=l+'Leg',foot=l+'Foot'
   loft([[.36,.049,.053,0,x],[.43,.069,.068,0,x],[.47,.085,.078,0,x],[.506,.08,.08,0,x],[.57,.09,.087,0,x],[.76,.096,.101,0,x],[.97,.092,.103,0,x],[1.035,.088,.095,0,x]],inner,th,30,(p,a)=>({b:blend(sh,th,T.MathUtils.clamp((p[1]-.44)/.14,0,1)),k:.88+.1*cos(9*a+p[1]*12)}))
   loft([[.061,.052,.057,-.005,x],[.12,.058,.059,0,x],[.162,.054,.056,0,x],[.18,.06,.062,0,x],[.192,.055,.056,0,x],[.32,.071,.074,-.01,x],[.4,.072,.07,0,x],[.415,.076,.074,0,x],[.43,.074,.071,0,x]],boot,sh,24,(p,a,j)=>({c:j===7?bronze:boot}))
   loft([[.006,.001,.001,.065,x],[.009,.059,.136,.063,x],[.031,.06,.137,.063,x],[.039,.061,.138,.063,x],[.063,.058,.129,.058,x],[.085,.054,.088,.023,x],[.126,.05,.054,0,x],[.137,.04,.04,0,x]],boot,foot,32,(p,a,j)=>({c:j<3?0x19181d:j===3?0x765437:boot}))
   let arm=l+'Arm',fore=l+'ForeArm',hand=l+'Hand'
   function sleeve(rows,c){
     grid(36,rows.length-1,(u,v,j)=>{
       let [d,r,depth=r]=rows[j],a=2*PI*u,rad=r*(1+(f?.078:.052)*cos(a*7+8*d)+.019*sin(13*a-d*14))
       let point=[s*(span+d),1.504+rad*cos(a),depth*sin(a)]
       pt(point,c,d<.04?blend(torso,arm,Math.max(0,(d+.08)/.12)):blend(arm,fore,T.MathUtils.clamp((d-.25)/.12,0,1)),.87+.105*cos(7*a+d*8))
     })
   }
   sleeve([[-.11,.038],[-.055,.072],[0,.077],[.1,.071],[.264,.072],[.29,.08],[.313,.068],[.34,.075],[.4,.051],[.568,.036]],silk)
   sleeves.push({start:pos.length/3,rows:f?10:6})
   sleeve([[-.095,.052],[-.04,.082],[.02,.087],[.14,.096],[.2,.098],[.22,.106],...(f?[[.295,.114],[.37,.105],[.487,.102],[.5,.113]]:[])],silk)
   let end=f?.5:.22
   sleeve([[end-.009,f?.112:.105],[end,f?.115:.108]],edge)
   sleeve([[.366,.061],[.395,.056],[.54,.038],[.581,.039]],f?inner:boot)
   for(let i=0;i<5;i++)sleeve([[.38+i*.046,.061-i*.005],[.384+i*.046,.061-i*.005]],i%2?bronze:edge)
   const hx=d=>s*(span+.577+d)
   strand([[hx(-.018),1.504,0],[hx(.03),1.504,0],[hx(.082),1.5,0]],t=>.031+.013*sin(PI*t),skin,hand,16,8,.63)
   function digit(name,pts,width){
     let path=new T.CatmullRomCurve3(pts.map(a=>V(...a)))
     const controls=[]
     for(let j=0;j<3;j++){
       const n=l+name+(j+1)
       joint(n,j?controls[j-1]:hand,...path.getPointAt(j*.34).toArray())
       controls.push(n)
     }
     strand(pts,t=>width*(1-.31*t+.06*cos(t*18))*Math.sqrt(Math.min(1,(1-t)*7)),skin,t=>{
       const j=Math.min(2,Math.floor(t*3))
       return blend(j?controls[j-1]:hand,controls[j],T.MathUtils.smoothstep(t-j/3,0,.16))
     },name==='Thumb'?10:9,6)
   }
   for(let k=0;k<4;k++){
     let z=(k-1.5)*.018,len=[.141,.16,.173,.164][k]
     digit(['Little','Ring','Middle','Index'][k],[[hx(.062),1.5,z],[hx(.111),1.49,z],[hx(len),1.472,z+.002]],f?.0093:.0106)
   }
   digit('Thumb',[[hx(.022),1.5,.022],[hx(.052),1.475,.049],[hx(.095),1.46,.046]],.014)
 }


 const mappings=[]
 const clothStart=pos.length
 const hem=f?.166:.303
 function skirt(a,t,offset=0){
   mappings.push([pos.length/3,2+(a/(2*PI)+1)%1,1-t])
   let y=hem+(1.1-hem)*t,fall=1-t
   let fold=(.019*cos(16*a+fall*.6)+.008*cos(29*a-2*t))*fall
   let r=offset+fold
   let p=[(.15+(f?.196:.15)*fall+r)*sin(a),y+fall**4*(.021*cos(5*a)+.016*sin(3*a)),(.117+.173*fall+r)*cos(a)-.056*fall]
   let l=sin(a)>0?'Left':'Right',mix=Math.min(1,fall*1.8),shin=Math.max(0,(.54-y)*1.72)
   let across=T.MathUtils.smoothstep(abs(sin(a)),0,.52)
   let own=.5+across*.5,other=l==='Left'?'Right':'Left'
   if(cos(a)<0)p[2]-=.077*fall*pow(-cos(a),3)
   return [p,{Hips:1-mix,[l+'UpLeg']:mix*own*(1-shin),[l+'Leg']:mix*own*shin,[other+'UpLeg']:mix*(1-own)}]
 }
 for(let side of [-1,1]){
   grid(88,32,(u,t)=>{
     let a=side*(u*PI),[p,b]=skirt(a,t)
     let under=u<.082*(1-t)+.014||u>.987
     if(under)p[2]*=.93
     let c=t<.033||abs(u-(.082*(1-t)+.014))<.005?edge:under?0xf1d9b8:silk
     pt(p,c,b,.84+.1*cos(16*a-t)+.05*sin(43*a))
   })
   // Branches and individual embroidered leaves on the lower panels.
   function leaf(a,t,da,dt,w,c){
     grid(3,7,(u,v)=>{
       let [p,b]=skirt(side*(a+da*v+(u-.5)*w*sin(v*PI)),t+dt*v,.003)
       pt(p,c,b,.79+u*.36)
     })
   }
   for(let patch of [0,1]){
     let base=patch?2.34:.55
     if(!f&&side===(patch?1:-1))continue
     for(let j=0;j<(f?3:2);j++){
       let t0=.075+j*.23
       for(let k=0;k<12;k++){
         let v=k/12,a=base+.17*sin((j+v)*4)
         leaf(a,t0+v*.23,.17*(sin((j+v+1/12)*4)-sin((j+v)*4)),.021,.021,edge)
         if(k%3===0)for(let d of [-1,1])leaf(a,t0+v*.23,.18*d,.045+.018*d,.052,edge)
         if(f&&k===6)for(let h=0;h<5;h++)leaf(a,t0+v*.23,.125*sin(h*1.257),.042*cos(h*1.257),.095,0xffcc96)
       }
     }
   }
 }
 // Two overlapping outer robe panels. Leave the original lining intact.
 for(const side of [-1,1]){
   grid(54,24,(u,t)=>{
     const a=side*(.89+u*1.49-.16*t)
     const [p,b]=skirt(a,.18+.82*t,.014+.009*sin(PI*u))
     mappings[mappings.length-1][1]+=2
     pt(p,t<.035||u<.019?edge:silk,b,.87+.105*cos(16*a-t))
   })
 }
 const clothEnd=pos.length
 const chest=f?.155:.185
 loft([[1.02,.149,.113],[1.09,.15,.113],[1.16,.132,.101],[1.24,.145,.116],[1.347,chest,.127],[1.41,chest+.006,.132],[1.47,chest+.018,.11],[1.51,chest+.006,.086],[1.55,.098,.069],[1.56,.076,.063]],silk,torso,64,(p,a,j)=>{
   const k=.9+.074*sin(a*13-j*.67)
   return {b:trunk(p[1]),k,c:cos(a)>.79?(f?(p[1]>1.477?0xd19d84:inner):(p[1]>1.48?0xc8b39b:inner)):silk}
 })
 const neckStart=pos.length/3
 loft([[1.498,.072,.067],[1.54,.062,.055],[1.563,.052,.05],[1.58,.047,.047],[1.596,.046,.045],[1.613,.048,.048],[1.636,.054,.052],[1.66,.057,.052]],skin,'Neck1',64,(p,a)=>{
   const h=p[1],u=T.MathUtils.smoothstep(h,1.548,1.64)
   p[0]*=f?.91:1
   p[2]+=.003*cos(2*a)*sin(u*PI)-.006
   return {b:blend('Neck1',head,u),k:(.67+.14*cos(a)-.31*u)*(1-.07*cos(6*a+u*3))}
 })
 for(let n=neckStart;n<pos.length/3;n++)mappings.push([n,-2.5,0])
 for(let side of [-1,1]){
   grid(12,28,(u,t)=>{
     let y=1.572-.138*t+.017*(u-.5),x=side*(.043-.123*t+.044*(u-.5))
     let z=.051+.105*Math.pow(t,.6)+.003*sin(PI*u)+(side>0?.006:0)
     pt([x,y,z],u<.1||u>.96?edge:f?0x32605a:0xb3a593,trunk(y),.75+.18*sin(PI*u))
   })
 }
 for(let s of [-1,1]){
   let path=[[s*.061,1.57,-.057],[s*.078,1.557,.042],[s*.066,1.502,.116],[s*(f?.042:.009),1.413,.143],[-s*.051,1.318,.14],[-s*.104,1.144,.089]]
   let at=t=>trunk(1.58-.43*t)
   const seam=new T.CatmullRomCurve3(path.map(p=>V(...p)))
   grid(16,45,(u,t)=>{
     const p=seam.getPoint(t),w=(u-.5)*.066
     p.x+=s*w;p.y+=w*.45;p.z+=.012+.008*sin(PI*u)
     pt(p.toArray(),u===0||u===1?edge:u<.33?f?0xd2ae86:0xc4b69e:inner,trunk(p.y),.8+.15*sin(PI*u))
   })
 }
 for(let j=0;j<5;j++){
   let y=1.072+j*.022
   loft([[y,.164,.126],[y+.023,.163,.126]],j===2?0x774333:f?inner:boot,belt,52,(p,a)=>{p[1]+=.016*sin(a+j*.62)})
 }
 gem(0,1.13,.127,.038,.032,.011,gold,belt)
 gem(0,1.13,.139,.022,.021,.007,jade,belt)
 for(let s of [-1,1]){
   let a=s*.15
   grid(4,19,(u,v)=>{
     let [p,b]=skirt(a+(u-.5)*.1,.99-v*.49,.015);pt(p,u===0?edge:f?inner:0x792e24,b)
   })
 }
 // Straight jian, grip, throat, guard and chape on the left hip.
 const sword=t=>[.187+t*.096,1.06-t*.84,-.035-t*.57]
 function part(a,b,r,c){strand([sword(a),sword((a+b)/2),sword(b)],r,c,belt,14,5,.77)}
 part(-.22,0,.016,0x383227);part(0,.865,.024,0x192728)
 for(let j=0;j<9;j++)part(-.21+j*.022,-.206+j*.022,.017,bronze)
 for(let [a,b] of [[-.235,-.209],[-.03,.015],[.02,.083],[.125,.141],[.82,.87]])part(a,b,.027,gold)
 gem(...sword(-.225),.021,.022,.023,gold,belt)
 strand([[.187,1.103,-.099],[.187,1.06,-.035],[.187,1.024,.034]],.015,gold,belt)
 // Millimetre sections: height above 1.6 m, half width, face, occiput, portrait row.
 const sections=f?
 [[0,2,71,65,870],[7,20,86,33,847],[21,40,90,-13,789],[42,54,92,-47,716],[62,65,92,-73,626],[84,73,91,-91,514],[105,76,91,-99,411],[123,76,97,-101,338],[151,75,96,-97,225],[177,69,83,-83,120],[203,47,51,-59,15],[218,1,-6,-8,0]]:
 [[0,3,71,68,866],[5,24,88,29,844],[19,44,92,-17,791],[40,64,93,-55,733],[65,70,94,-81,597],[86,76,92,-97,488],[105,78,92,-104,386],[120,79,99,-105,323],[148,79,98,-99,212],[176,73,86,-89,105],[204,51,54,-61,12],[221,1,-4,-6,0]]
 function sample(t,k){
   const n=sections.length-1,j=Math.min(n-1,Math.floor(t*n)),u=t*n-j
   const at=i=>sections[Math.max(0,Math.min(n,j+i))][k]
   return at(0)+(at(1)-at(0))*u+u*(1-u)*((1-u)*(at(1)-at(-1))*.5-u*(at(2)-at(0))*.5+(2*u-1)*(at(1)-at(0)))
 }
 const faceStart=pos.length/3
 grid(256,192,(u,t)=>{
   const a=(u-.5)*2*PI,h=sample(t,0),x=sample(t,1)*sin(a),r=abs(x),c=cos(a),front=sample(t,2),back=sample(t,3)
   const G=(cx,cy,w,d)=>Math.exp(-(((r-cx)/w)**2+((h-cy)/d)**2))
   const e=f?31:32.5,side=x>0?'Left':'Right'
   let z=(front+back)/2+(front-back)/2*c,bone=head
   if(c>0){
     z+=(1-c)*c*39
     z+=G(43,86,25,19)*(f?6:7)-G(50,53,17,22)*(f?2:5)
       +G(30,120,24,7)*(f?2:4)-G(e,106,21,11)*5
       +G(0,89,10,27)*(f?14:18)+G(0,73,10,8)*12
       +G(11,68,5,5)*6-G(9,66,3,1.8)*3-G(0,58,2,5)
       +G(0,46,23,12)*4+G(5,49,12,2.8)*2+G(0,43,15,3)*3
       -G(0,36,17,3)*2+G(0,20,21,10)*3-G(22,48,5,5)*2
     const dx=r-e,dy=h-105,orb=Math.hypot(dx,dy*1.65)
     z=T.MathUtils.lerp(z,70+Math.sqrt(Math.max(32,342.25-dx*dx-dy*dy))+1.05,1-T.MathUtils.smoothstep(orb,10,20))
     const weights=[['Jaw',.92*(1-T.MathUtils.smoothstep(h,26,62))],[side+'Brow',G(e,121,24,7)],[side+'Cheek',.8*G(43,81,23,18)],[side+'Mouth',G(21,47,7,6)],[h>47?'LipUpper':'LipLower',G(0,47,18,5)]]
     const [id,w]=weights.sort((a,b)=>b[1]-a[1])[0]
     bone=blend(head,id,w)
     mappings.push([pos.length/3,((f?1338:457)+x*4.225)/1774,Math.max(2,sample(t,4))/887])
   }
   pt([x/1000,1.6+h/1000,z/1000],skin,bone,(.88+.12*c)*(.57+.43*T.MathUtils.smoothstep(h,1,12)))
 })
 for(const s of [-1,1]){
   const X=s*(f?.075:.078)
   grid(36,18,(u,v)=>{
     const a=u*2*PI,k=sin(v*1.57),fold=sin(v*PI*2.5)
     pt([X+s*.013*k*cos(a)+s*.005*k*sin(a),1.689+.027*k*sin(a),.011+.009*k+.004*fold],skin,head,.45+.43*k)
   })
   if(f){strand([[s*.082,1.666,.014],[s*.082,1.62,.014]],.00072,gold,head);gem(s*.082,1.621,.014,.0036,.008,.0036,jade,head)}
 }
 const shades=[0x211b1c,0x2b2323,0x161417,0x393033,0x201919]
 // Comb each side from the part to the tie, varying the rise and temple sweep.
 function crown(a,t){
   const c=cos(a),s=sin(a),front=Math.max(0,c),v=t*PI/2,
     lift=.006*sin(5*a+3*t)+.002*sin(13*a-t*4),
     h=1.659+.119*front**1.12+.026*sin(a*3)**2*(1-front)-.005*Math.exp(-((a+(f?.22:0))**2)/.027),
     radius=cos(v)*(1+.095*sin(PI*t)),twist=a+(a<0?-1:1)*t*(f?.87:.53)
   return [(.094+lift)*sin(twist)*radius+(f?-.014:.004)*sin(v),
     h+(1.865-h)*sin(v)+lift*sin(PI*t),
     (.110*cos(twist)-.012)*radius-.073*t-.020*front*(1-t)**22]
 }
 grid(192,54,(u,v)=>{
   mappings.push([pos.length/3,-4-u,v])
   pt(crown((u-.5)*2*PI,v),hair,head)
 })
 for(let j=0;j<570;j++){
   const a=(j/570-.5)*2*PI,q=sin(j*72.73),b=cos(j*4.72)
   const path=Array.from({length:15},(_,i)=>{
     const t=i/15,p=crown(a+.016*q*sin(t*8),t)
     const lift=.0006+(.003+.002*b)*sin(t*PI)
     p[0]+=lift*sin(a);p[2]+=lift*cos(a);p[1]+=lift*t-.003*q*(1-t)**8
     return p
   })
   strand(path,t=>(.00023+.00012*q)*(.09+sin(PI*t)**.55),shades[j%5],head,3,18)
 }
 for(const s of [-1,1])for(let j=0;j<65;j++){
   const u=j/65,q=sin(j*12.27+s),k=(f?-.016:.002)+q*.006
   strand([[k,1.782,.087],[k+s*(.024+.023*u),1.788+.014*u,.106-.009*u],
    [s*(.052+.018*u),1.754+.027*u,.093-.014*u],[s*(.058+.021*u+.004*q),1.705+.022*u,.077-.029*u],
    [s*(.067+.017*u+.005*q),1.65+.045*u,.058-.025*u],[s*(.053+.035*u+.007*q),1.622+.048*u+.023*q,.056-.032*u]],
    t=>(.00011+.00018*u)*(1-t**1.4),shades[j%5],head,4,22)
 }
 // Short roots at the part follow the curvature of the forehead.
 for(let j=0;j<215;j++){
   const x=(j/214-.5)*.128,k=x/.064,q=sin(j*24.2)
   const y=1.772-.030*k*k+.002*sin(k*5)+.0015*q
   const z=.097-.035*k*k
   strand([[x,y-.003,z-.004],[x,y+.006,z+.002],[x+.009*k,y+.022,z+.007],[x+.021*k,y+.038,z-.004]],t=>.00010*sin(t*PI),shades[j%5],head,3,8)
 }
 function fall(j,count,fine){
   const u=2*j/(count-1)-1,q=sin(j*41.77),b=cos(j*13.8),w=f?.085:.072
   const path=Array.from({length:16},(_,i)=>{
     const t=i/15,r=1-Math.exp(-t*6),wave=sin(10*t+u*2.7)
     return [u*w*(.18+r*(.43+.5*t))+r*(.013*wave+.01*q+.018*sin(t*5)),
       1.831+.066*sin(Math.min(1,t*2.85)*PI)-t*t*.684+.083*t*t*(q+u*u)+(f?.013:0)*sin(PI*t),
       -.071-r*(.132+.013*b+.012*wave+(fine?.013:0))-.029*sin(PI*t)]
   })
   strand(path,t=>(fine?.0011+.00078*q:.012+.002*q)*(.05+1-t**2),shades[j%5],t=>blend(head,torso,T.MathUtils.smoothstep(t,.23,.76)),fine?5:9,fine?34:46)
 }
 combing=true
 const tailStart=pos.length
 for(let j=0;j<41;j++)fall(j,41,false)
 combing=false
 if(f){
   for(let s of [-1,1]){
     for(let i=0;i<3;i++){
       let x=s*(.067-.022*i),y=1.827+.018*i,z=-.008-.017*i
       for(let k=0;k<6;k++)gem(x+.009*cos(k*PI/3),y+.009*sin(k*PI/3),z,.004,.005,.002,k%2?0x287676:0x438583,head,9)
       gem(x,y,z+.003,.004,.004,.004,gold,head)
     }
     for(let j=0;j<2;j++)strand([[s*.064,1.844,-.085],[s*.105,1.71,-.142],[s*.151,1.55,-.203],[s*(.13+j*.017),1.087+j*.099,-.258]],.011,0xaf4326,t=>blend(head,torso,t),8,14,.34)
   }
 }else strand([[-.047,1.841,-.113],[-.016,1.829,-.142],[.031,1.85,-.139],[.054,1.842,-.105]],.012,0xb9c3a0,head,10)
 combing=true
 for(let j=0;j<58;j++)fall(j,58,true)
 combing=false
 const tailEnd=pos.length
 // Back comb, bamboo pin or blossom cluster.
 for(let s of [-1,1]){
   strand([[s*(f?.109:.075),1.852,-.162],[s*.067,1.854,-.196],[0,1.832,-.238]],t=>.003+.003*t,gold,head)
   if(f){
     for(let j=0;j<3;j++){
       let x=s*(.03*j+.027),y=1.84+j*.011,z=-.268+.021*j
       for(let k=0;k<5;k++)gem(x+.015*cos(k*1.257),y+.015*sin(k*1.257),z,.01,.012,.008,jade,head,8)
       gem(x,y,z-.009,.007,.007,.005,gold,head)
     }
     for(let j=0;j<2;j++){
       let x=s*(.097+.008*j),y=1.694-j*.049
       strand([[x,1.854,-.191],[x,y,-.215]],.0018,gold,head)
       gem(x,y,-.215,.006,.014,.006,jade,head)
     }
   }else gem(s*.051,1.855,-.141,.012,.007,.009,0xa5c9b7,head)
 }
 const rigExtras=pos.length/3
 // Separate skinned lid margins, lash beds and swept flyaways.
 for(const s of [-1,1]){
   const side=s>0?'Left':'Right',cx=f?.031:.0325
   for(const upper of [true,false]){
     const lid=side+(upper?'Upper':'Lower')+'Lid'
     grid(48,5,(u,t)=>{
       const d=u*2-1,arc=Math.pow(1-d*d,.8)
       const dx=.01445*d,dy=.00115*d+(upper?1:-1)*arc*((upper?(f?.00545:.00455):(f?.00425:.00355))+.0027*t)
       const z=.070+Math.sqrt(Math.max(.00004,.0185**2-dx*dx-dy*dy))+.00135-.0017*t
       pt([s*(cx+dx),1.705+dy,z],upper&&t===0?0x371c18:upper?0xbd7b64:0xdc9983,blend(lid,head,t*.32))
     })
   }
   // Fitted silk binding along each lapel. Use the same pattern coordinates as the base layer.
   const lapel=(t,u)=>{
     const y=1.572-.138*t+.017*(u-.5),x=s*(.043-.123*t+.044*(u-.5))
     return [x,y,.052+.105*t**.6+.003*sin(PI*u)+(s>0?.006:0)]
   }
   grid(28,72,(u,t)=>{
     const p=lapel(t,u)
     const stitch=Math.abs(u-.5-.23*sin(t*42))<.028
     pt(p,u<.045||u>.955||stitch?gold:f?0x2e635e:0x333537,trunk(p[1]),.84+.09*sin(t*87+u*4))
   })
   // Asymmetric sprays of blossom pins or a curved pale jade clasp.
   if(f){
     for(let j=0;j<3;j++){
       const x=s*(.041+.019*j),y=1.858-.014*j,z=.014+j*.006
       for(let k=0;k<5;k++){
         const a=k*PI*.4+j
         gem(x+.009*sin(a),y+.008*cos(a),z,.0056,.006,.003,k%2?0x307b80:0x68a6a0,head,8)
         gem(x+.014*sin(a),y+.013*cos(a),z,.0017,.0017,.002,gold,head,6)
       }
       gem(x,y,z+.004,.004,.004,.003,gold,head,8)
     }
     for(let k=0;k<8;k++)gem(s*.084,1.667-k*.005,.014,.0019,.0021,.002,k%2?jade:gold,head,6)
   }else{
     strand([[0,1.866,.008],[s*.022,1.863,.013],[s*.04,1.871,.01],[s*.046,1.878,.001]],t=>.006*sin(PI*t)+.001,0x9caa91,head,12,14)
   }
 }
 const uv=new Float32Array(pos.length/3*2).fill(-1)
 for(const [i,x,y] of mappings){
   if(i>=clothEnd/3&&i<faceStart&&x!==-2.5)continue
   uv[2*i]=x;uv[2*i+1]=y
   if(i<clothEnd/3){si[i*4]=0;sw.splice(i*4,4,1,0,0,0)}
 }
 const geo=new T.BufferGeometry()
 for(let [key,data,size] of [['position',pos,3],['color',col,3],['skinWeight',sw,4]])geo.setAttribute(key,new T.Float32BufferAttribute(data,size))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geo.setIndex(indices);geo.computeVertexNormals()
 if(!pos.every(Number.isFinite)||!si.every(x=>x!==undefined)||!sw.every(Number.isFinite)) throw Error('invalid mesh')
 const mesh=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68}))
 mesh.userData={rigExtras,faceStart,faceCount:257*193,sleeves,tailStart:tailStart/3,tailEnd:tailEnd/3,flare:f?.196:.15,length:1.1-hem};mesh.name=name;mesh.add(bones[0]);mesh.bind(new T.Skeleton(bones))
 const mix=new T.AnimationMixer(orig.Hips),action=mix.clipAction(src.clip)
 action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
 const times=[],hips=[],rot=bones.map(()=>[]),qWorld={},start=src.clip.tracks[0].values
 // Preserve measured heading, pitch and roll. Align the studio track to courtyard north.
 const delta=V(start.at(-3)-start[0],0,start.at(-1)-start[2])
 const heading=Q().setFromAxisAngle(V(0,1,0),-Math.atan2(delta.x,delta.z))
 let root0,travel
 const soles=[]
 for(let i=0;i<pos.length/3;i++)if(pos[i*3+1]<.065)soles.push(i)
 const contact=V()
 // Both cgspeed files start with a calibration frame.
 for(let i=1;i<src.clip.tracks[0].times.length;i++){
   const t=src.clip.tracks[0].times[i];mix.setTime(t);orig.Hips.updateMatrixWorld(true);times.push(t-src.clip.tracks[0].times[1])
   if(!root0)root0=orig.Hips.position.clone()
   let hip=orig.Hips.position.clone().sub(root0).applyQuaternion(heading).multiplyScalar(f?.065:.059)
   for(let [j,b] of bones.slice(0,captured).entries()){
     const q=heading.clone().multiply(orig[b.name].getWorldQuaternion(Q())).multiply(fix[b.name])
     qWorld[b.name]=q
     let l=b.parent===mesh?q.clone():qWorld[b.parent.name].clone().invert().multiply(q)
     if(local[b.name]?.dot(l)<0)l.set(-l.x,-l.y,-l.z,-l.w)
     local[b.name]=l;rot[j].push(...l.toArray());b.quaternion.copy(l)
   }
   bones[0].position.set(hip.x,0,hip.z);mesh.updateMatrixWorld(true)
   let sole=Infinity
   for(const i of soles)sole=Math.min(sole,mesh.getVertexPosition(i,contact).y)
   hip.y=-sole+.002
   hips.push(...hip.toArray());travel=hip.z
 }
 const tracks=bones.slice(0,captured).map((b,i)=>new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,rot[i]))
 tracks.push(new T.VectorKeyframeTrack('Hips.position',times,hips))
 // Capture channels remain untouched. New joints use their neutral bind poses.
 for(const sign of [-1,1]){
   const b=bones[idx[(sign>0?'Left':'Right')+'Eye']]
   const eye=new T.Mesh(new T.SphereGeometry(.0185,48,32),new T.MeshStandardMaterial({color:0xdecaba,roughness:.26}))
   eye.name=(sign>0?'Left':'Right')+'Globe'
   b.add(eye)
 }
 const clip=new T.AnimationClip('CMU_'+id,-1,tracks)
 mesh.pose()
 let file=await new GLTFExporter().parseAsync(mesh,{binary:true,animations:[clip],onlyVisible:false})
 fs.writeFileSync(dir+'/'+name+'.glb',Buffer.from(file))
 console.log(name,indices.length/3,travel,times.at(-1),hips.slice(0,3),file.byteLength)
}
