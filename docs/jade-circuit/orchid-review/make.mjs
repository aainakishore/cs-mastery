import {anatomy} from './head.mjs'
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
 const neckIndex=indices.length
 const neckStart=pos.length/3
 loft([[1.498,.072,.067],[1.54,.062,.055],[1.563,.052,.05],[1.58,.047,.047],[1.596,.046,.045],[1.613,.048,.048],[1.636,.054,.052],[1.66,.057,.052]],skin,'Neck1',64,(p,a)=>{
   const h=p[1],u=T.MathUtils.smoothstep(h,1.548,1.64)
   p[0]*=f?.91:1
   p[2]+=.003*cos(2*a)*sin(u*PI)-.006
   return {b:blend('Neck1',head,u),k:(.67+.14*cos(a)-.31*u)*(1-.07*cos(6*a+u*3))}
 })
 indices.length=neckIndex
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
 const faceStart=pos.length/3
 const [points,quads]=anatomy(dir)
 const smooth=T.MathUtils.smoothstep
 for(const [X,Y,Z] of points){
   const r=abs(X),s=X>0?'Left':'Right',G=(x,y,w,d)=>Math.exp(-(((r-x)/w)**2+((Y-y)/d)**2))
   const front=smooth(Z,.54,1.15),eye=G(.315,7.285,.226,.145)*front
   const jaw=G(.43,6.53,.41,.36),neck=1-smooth(Y,5.81,6.52)
   let x=X*((f?.098:.103)+(f?-.005:.006)*jaw-.008*neck)
   let y=1.705+(Y-7.285)*(Y<7.285?.092:.095)
   y+=front*((f?.003:.001)*G(.21,6.61,.11,.09)+.012*(r-.31)*eye)
   y-=.018*neck
   x*=1+(f?.068:.024)*G(.12,6.61,.3,.14)*front
   let z=(Z-.53)*.106-.012*neck
   z+=front*((f?.002:.004)*G(0,7.09,.10,.27)+.004*G(.42,7.02,.22,.19)
     -(f?.002:.005)*G(.46,6.69,.21,.24)-(f?.004:.001)*G(0,6.95,.14,.12)
     +.003*G(.29,7.45,.21,.09)-.004*G(0,6.65,.23,.15))
   const dx=abs(x)-(f?.031:.0325),dy=y-1.705
   const rim=1-smooth(Math.hypot(dx,dy*1.65),.012,.021)
   if(Z>1.3)z=T.MathUtils.lerp(z,.070+Math.sqrt(Math.max(.000034,.0185**2-dx*dx-dy*dy))+.00045+(Z-1.40)*.036,rim)
   const controls=[['Neck1',1-smooth(Y,5.84,6.49)],['Jaw',.87*(1-smooth(Y,6.36,6.68))*front],
    [s+'Brow',G(.31,7.44,.24,.073)*front],[s+'Cheek',G(.45,7,.22,.17)*front*.65],
    [s+'Mouth',G(.21,6.61,.08,.059)*front],[Y>6.61?'LipUpper':'LipLower',G(0,6.61,.18,.055)*front],
    [s+(dy>0?'Upper':'Lower')+'Lid',rim*smooth(Z,1.29,1.37)*(1-smooth(abs(dy),.004,.011))]]
   const [joint,w]=controls.sort((a,b)=>b[1]-a[1])[0]
   const row=Y>7.285?(f?411:386)-(Y-7.285)*414:Y>6.82?(f?411:386)+(7.285-Y)*(f?434:453):Y>6.61?(f?613:597)+(6.82-Y)*(f?405:467): (f?698:695)+(6.61-Y)*365
   if(Z>.59&&Y>6.19)mappings.push([pos.length/3,((f?1338:457)+X*(f?414:436))/1774,Math.max(2,Math.min(884,row))/887])
   else if(Y<6.55)mappings.push([pos.length/3,-2.5,0])
   pt([x,y,z],skin,blend(head,joint,w),.63+.31*front)
 }
 for(const [a,b,c,d] of quads)indices.push(faceStart+a,faceStart+b,faceStart+c,faceStart+a,faceStart+c,faceStart+d)
 if(f)for(const s of [-1,1]){
   strand([[s*.078,1.673,-.009],[s*.082,1.622,.01]],.00068,gold,head)
   gem(s*.082,1.622,.01,.0036,.008,.0036,jade,head)
 }
 const shades=[0x201c1e,0x302629,0x241f21,0x151418,0x342e2f]
 // A curved cross section over each groom guide. The fibre shader splits the edges.
 function card(path,width,phase,n=4,m=22,dynamic=false){
   const curve=new T.CatmullRomCurve3(path.map(p=>V(...p))),axis=V(1,0,0)
   grid(n,m,(u,t)=>{
     const p=curve.getPointAt(t),v=curve.getTangentAt(t)
     if(!dynamic)axis.set(-v.y,v.x,.27*Math.sin(phase)).normalize()
     else axis.set(1,.08,.58*sin(phase+t*4)).normalize()
     const b=V().crossVectors(v,axis).normalize(),w=width*(.05+Math.pow(1-t,.55))
     p.addScaledVector(axis,w*(2*u-1)).addScaledVector(b,w*.22*sin(PI*u))
     mappings.push([pos.length/3,-9-u,t])
     pt(p.toArray(),shades[phase%5],dynamic?blend(head,torso,smooth(t,.23,.76)):head)
   })
 }
 // Conform each ribbon to the same scalp manifold all the way to the tie.
 function scalp(a,t,offset){
   const c=cos(a),v=t*PI/2,part=f?-.19:.025
   const h=1.659+.117*Math.max(0,c)**1.29-.007*Math.exp(-(((a-part)/.19)**2))
   const theta=a+Math.tanh((a-part)*10)*(.57+.12*sin(a*4))*sin(v)
   const swell=sin(t*PI)*(.007+.003*sin(a*8+3*t))
   const r=cos(v)*(1+.11*sin(PI*t))
   return [sin(theta)*r*(.09+swell+offset)+.009*part,
      h+(1.854-h)*sin(v)+swell+offset*sin(v),
      (.111*cos(theta)-.012+cos(theta)*(swell+offset))*r-.082*t-.013*(1-t)**18]
 }
 grid(176,45,(u,t)=>{
   const a=(u-.5)*PI*2
   mappings.push([pos.length/3,-4-u,t])
   pt(scalp(a,t,-.001),hair,head)
 })
 for(let j=0;j<172;j++){
   const a=(j/172-.5)*2.47,q=sin(j*19.61)
   const path=Array.from({length:10},(_,i)=>{
     const t=i/14,p=scalp(a+.052*q*sin(t*6),t,.001+.003*sin(t*PI))
     p[1]-=.006*q*(1-t)**13
     return p
   })
   strand(path,t=>.00014*sin(PI*t)**.45,shades[j%5],head,3,13)
 }
 for(let j=0;j<298;j++){
   const a=(j/298-.5)*PI*2,q=sin(j*78.77),b=cos(j*23.6)
   grid(4,28,(u,v)=>{
     const t=v*.98,ang=a+(u-.5)*.084+.018*q*sin(t*8)
     const p=scalp(ang,t,.0005+.001*q+.001*sin(u*PI)+.002*b*sin(t*PI))
     p[1]-=.003*(1-t)**18*b
     mappings.push([pos.length/3,-9-u,t])
     pt(p,shades[j%5],head)
   })
 }
 for(const s of [-1,1]){
   for(let j=0;j<64;j++){
     const u=j/64,q=sin(j*31.7),r=cos(j*8.79)
     card([[s*(.024+.018*u),1.799,.084],[s*(.045+.021*u),1.763+.01*r,.098-.014*u],
       [s*(.057+.021*u+.006*q),1.715+.008*r,.08-.023*u],
       [s*(.066+.016*u+.006*r),1.676+.016*q,.059-.022*u],
       [s*(.055+.026*u+.011*q),1.612+.049*u+.032*r,.071-.036*u]],j%9?.00025:.0013,j,2,21)
   }
 }
 function fall(j,count,fine){
   const u=2*j/(count-1)-1,q=sin(j*41.77),b=cos(j*13.8),w=f?.098:.088
   const path=Array.from({length:16},(_,i)=>{
     const t=i/15,r=1-Math.exp(-t*6),wave=sin(10*t+u*2.7)
     return [u*w*(.14+r*(.48+.54*t))+r*(.014*wave+.012*q+.018*sin(t*5)),
       1.831+.073*sin(Math.min(1,t*2.85)*PI)-t*t*.684+.096*t*t*(q+u*u)+(f?.015:0)*sin(PI*t),
       -.071-r*(.132+.021*b+.018*wave+(fine?.016:0))-.029*sin(PI*t)]
   })
   card(path,fine?.003+.002*q:.018+.004*q,j,fine?5:9,fine?34:46,true)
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
 mesh.userData={rigExtras,faceStart,faceCount:points.length,sleeves,tailStart:tailStart/3,tailEnd:tailEnd/3,flare:f?.196:.15,length:1.1-hem};mesh.name=name;mesh.add(bones[0]);mesh.bind(new T.Skeleton(bones))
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
