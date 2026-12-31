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
 function strand(points,r,c,b,n=6,m=points.length*2,flat=1){
   const path=new T.CatmullRomCurve3(points.map(p=>V(...p))),frame=path.computeFrenetFrames(m,false)
   grid(n,m,(u,t,j)=>{
     let a=u*2*PI,q=typeof r==='number'?r:r(t)
     let p=path.getPointAt(t).addScaledVector(frame.normals[j],q*cos(a)*flat).addScaledVector(frame.binormals[j],q*sin(a))
     pt(p.toArray(),c,typeof b==='function'?b(t):b,.8+.2*cos(a))
   })
 }
 function gem(x,y,z,w,h,d,c,b,n=12){
   loft(Array.from({length:9},(_,i)=>[y-h*cos(i*PI/8),w*sin(i*PI/8),d*sin(i*PI/8),z,x]),c,b,n)
 }
 const hair=0x21191d,skin=f?0xf2bba0:0xdea485,boot=0x302528,gold=0xd9a656,bronze=0x95643d,
 silk=f?0xcb7759:0x293546,edge=f?0xffc887:0xb38e51,inner=f?0x206064:0x172231,jade=0x4aa9a3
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
       let [d,r,depth=r]=rows[j],a=2*PI*u,rad=r*(1+.053*cos(a*7+8*d))
       let point=[s*(span+d),1.504+rad*cos(a),depth*sin(a)]
       pt(point,c,d<.04?blend(torso,arm,Math.max(0,(d+.08)/.12)):blend(arm,fore,T.MathUtils.clamp((d-.25)/.12,0,1)),.87+.105*cos(7*a+d*8))
     })
   }
   sleeve([[-.11,.038],[-.055,.072],[0,.077],[.1,.071],[.264,.072],[.29,.08],[.313,.068],[.34,.075],[.4,.051],[.568,.036]],silk)
   sleeve([[-.095,.052],[-.04,.082],[.02,.087],[.14,.096],[.2,.098],[.22,.106],...(f?[[.295,.114],[.37,.105],[.487,.102],[.5,.113]]:[])],silk)
   let end=f?.5:.22
   sleeve([[end-.009,f?.112:.105],[end,f?.115:.108]],edge)
   sleeve([[.366,.061],[.395,.056],[.54,.038],[.581,.039]],f?inner:boot)
   for(let i=0;i<5;i++)sleeve([[.38+i*.046,.061-i*.005],[.384+i*.046,.061-i*.005]],i%2?bronze:edge)
   const hx=d=>s*(span+.577+d)
   strand([[hx(-.018),1.504,0],[hx(.03),1.504,0],[hx(.082),1.5,0]],t=>.031+.013*sin(PI*t),skin,hand,16,8,.63)
   for(let k=0;k<4;k++){
     let z=(k-1.5)*.018,len=[.141,.16,.173,.164][k]
     strand([[hx(.062),1.5,z],[hx(.111),1.49,z],[hx(len),1.472,z+.002]],t=>.0105*(1-.32*t)*Math.min(1,(1-t)*9),skin,hand,9)
   }
   strand([[hx(.022),1.5,.022],[hx(.052),1.475,.049],[hx(.095),1.46,.046]],t=>.017*(1-t*.78),skin,hand,10)
 }


 const hem=f?.166:.303
 function skirt(a,t,offset=0){
   let y=hem+(1.1-hem)*t,fall=1-t
   let fold=(.014*cos(16*a+fall*.6)+.008*cos(29*a-2*t))*fall
   let r=offset+fold
   let p=[(.15+(f?.196:.15)*fall+r)*sin(a),y+fall**4*(.021*cos(5*a)+.016*sin(3*a)),(.117+.173*fall+r)*cos(a)-.025*fall]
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
 const chest=f?.166:.193
 loft([[1.02,.149,.113],[1.09,.15,.113],[1.16,.132,.101],[1.24,.145,.116],[1.347,chest,.127],[1.41,chest+.006,.132],[1.47,chest+.018,.11],[1.51,chest+.006,.086],[1.55,.098,.069],[1.56,.076,.063]],silk,torso,64,(p,a,j)=>{
   const k=.9+.074*sin(a*13-j*.67)
   return {b:trunk(p[1]),k,c:f&&cos(a)>.84?inner:silk}
 })
 loft([[1.495,.071,.068],[1.58,.053,.055],[1.68,.059,.053]],skin,'Neck1')
 for(let s of [-1,1]){
   let path=[[s*.061,1.57,-.057],[s*.078,1.557,.042],[s*.078,1.502,.094],[s*.046,1.413,.138],[-s*.014,1.318,.14],[-s*.104,1.144,.089]]
   let at=t=>trunk(1.58-.43*t)
   strand(path,.023,f?inner:s===1?0xdac6ad:inner,at,12,22)
   strand(path.map(([x,y,z])=>[x+s*.02,y,z+.011]),.004,edge,at)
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
 // Shaped jaw, brow, bridge and lips. Neutral expression only.
 loft([[1.603,.012,.021,.063],[1.614,.034,.045,.043],[1.636,f?.049:.064,.067,.026],[1.675,.073,.087,.01],[1.701,.078,.091,.006],[1.724,.079,.09,.005],[1.745,.079,.095,.004],[1.781,.081,.092,0],[1.815,.067,.074,-.007],[1.84,.035,.034,0],[1.846,0,0]],skin,head,54,(p,a,j)=>{
   if(j===5)p[2]-=.005*cos(4*a)**2
 })
 for(let s of [-1,1]){
   gem(s*.077,1.685,.001,.015,.03,.015,skin,head)
   let eye=(d,y,z)=>[s*d,y,z]
   gem(...eye(.031,1.706,.091),.015,.0048,.003,0xffe1c4,head)
   gem(...eye(.031,1.706,.094),.0048,.005,.002,0x412116,head)
   strand([eye(.013,1.705,.097),eye(.031,1.712,.095),eye(.054,1.714,.079)],t=>.002*sin(PI*t),hair,head)
   strand([eye(.013,1.722,.098),eye(.036,1.729,.091),eye(.057,1.727,.073)],t=>(f?.0028:.004)*sin(PI*t)**.5,hair,head)
   if(f){strand([eye(.084,1.67,.01),eye(.084,1.62,.012)],.0012,gold,head);gem(s*.084,1.621,.012,.006,.013,.006,jade,head)}
 }
 loft([[1.665,.008,.006,.096],[1.673,.012,.011,.1],[1.683,.009,.01,.098],[1.72,.006,.006,.091]],skin,head,20)
 for(let j=0;j<2;j++)strand([[-.024,1.649,.09],[0,1.646+j*.004,.098],[.024,1.65,.09]],t=>.003*sin(PI*t),f?0xad4133:0x9a5b4c,head)


 // Crown, individual tapered locks, hair ornaments and silk ties.
 loft([[1.626,.063,.058,-.051],[1.72,.091,.096,-.018],[1.8,.095,.1,-.012],[1.848,.079,.086,-.013],[1.875,.022,.031,-.033]],hair,head,56,(p,a,j)=>{
   p[1]+=Math.max(0,cos(a))**2*[.157,.075,.015,0,0][j]
 })
 const shades=[0x2a222a,0x3d2e2b,0x251f24,0x4e3c35,0x191519]
 for(let s of [-1,1]){
   for(let j=0;j<15;j++){
     let u=j/14
     strand([[s*.006,1.776+.079*u,.092-.066*u],[s*.063,1.798+.052*u,.078-.067*u],[s*(.086-.024*u),1.74+.098*u,.004],[s*.049,1.771+.067*u,-.091],[0,1.845,-.111]],t=>.003+.013*sin(t*PI),shades[j%5],head,7,13)
   }
   for(let j=0;j<4;j++)strand([[s*.019,1.791,.092],[s*(.064+j*.006),1.741,.079],[s*.076,1.69,.055],[s*(.058+j*.008),1.62-j*.012,.04]],t=>(.005-j*.0009)*(1-t),hair,head)
 }
 for(let j=0;j<41;j++){
   const u=(j-20)/20,d=sin(j*13.3),x=u*.077,y=1.136+.105*abs(u)+.073*cos(j*8)
   strand([[0,1.839,-.088],[x*.53,1.938-.065*u*u,-.152],[x,1.823,-.219+d*.031],[x*1.13,1.612,-.195+d*.03],[x*1.32+.038,1.406,-.2+d*.026],[x*.97-.019,y+.088,-.166+d*.018],[x*1.18-.04,y,-.18+d*.029]],t=>.001+.017*(1-t**2),shades[j%5],t=>blend(head,torso,T.MathUtils.smoothstep(t,.23,.76)),7,20)
 }
 if(f){
   for(let s of [-1,1]){
     for(let i=0;i<3;i++){
       let x=s*(.084-.024*i),y=1.792+.028*i,z=-.05-.022*i
       for(let k=0;k<6;k++)gem(x+.014*cos(k*PI/3),y+.015*sin(k*PI/3),z,.009,.01,.01,jade,head,9)
       gem(x,y,z-.01,.008,.008,.007,gold,head)
     }
     for(let j=0;j<2;j++)strand([[s*.064,1.844,-.085],[s*.105,1.71,-.142],[s*.126,1.55,-.167],[s*(.13+j*.017),1.32+j*.076,-.185]],.011,0xaf4326,t=>blend(head,torso,t),8,14,.34)
   }
 }else strand([[-.047,1.841,-.113],[-.016,1.829,-.142],[.031,1.85,-.139],[.054,1.842,-.105]],.012,0xb9c3a0,head,10)
 // Back comb, bamboo pin or blossom cluster.
 for(let s of [-1,1]){
   strand([[s*.16,1.867,-.162],[s*.097,1.854,-.196],[0,1.832,-.238]],t=>.003+.003*t,gold,head)
   if(f){
     for(let j=0;j<3;j++){
       let x=s*(.03*j+.027),y=1.84+j*.011,z=-.246+.021*j
       for(let k=0;k<5;k++)gem(x+.015*cos(k*1.257),y+.015*sin(k*1.257),z,.01,.012,.008,jade,head,8)
       gem(x,y,z-.009,.007,.007,.005,gold,head)
     }
     for(let j=0;j<2;j++){
       let x=s*(.104+.013*j),y=1.694-j*.049
       strand([[x,1.854,-.191],[x,y,-.215]],.0018,gold,head)
       gem(x,y,-.215,.006,.014,.006,jade,head)
     }
   }else gem(s*.097,1.854,-.196,.017,.011,.011,0xa5c9b7,head)
 }
 const geo=new T.BufferGeometry()
 for(let [key,data,size] of [['position',pos,3],['color',col,3],['skinWeight',sw,4]])geo.setAttribute(key,new T.Float32BufferAttribute(data,size))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geo.setIndex(indices);geo.computeVertexNormals()
 if(!pos.every(Number.isFinite)||!si.every(x=>x!==undefined)||!sw.every(Number.isFinite)) throw Error('invalid mesh')
 const mesh=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68}))
 mesh.name=name;mesh.add(bones[0]);mesh.bind(new T.Skeleton(bones))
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
   for(let [j,b] of bones.entries()){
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
 const tracks=bones.map((b,i)=>new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,rot[i]))
 tracks.push(new T.VectorKeyframeTrack('Hips.position',times,hips))
 const clip=new T.AnimationClip('CMU_'+id,-1,tracks)
 mesh.pose()
 let file=await new GLTFExporter().parseAsync(mesh,{binary:true,animations:[clip],onlyVisible:false})
 fs.writeFileSync(dir+'/'+name+'.glb',Buffer.from(file))
 console.log(name,indices.length/3,travel,times.at(-1),hips.slice(0,3),file.byteLength)
}
