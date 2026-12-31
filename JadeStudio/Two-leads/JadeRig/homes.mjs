import * as T from 'three'
import {doors} from './rounds.mjs'
export function hearth(scene){
 const street=new T.Group(),rooms=[new T.Group(),new T.Group()]
 scene.add(street,...rooms)
 const timber=0x663724,ink=0x271d20,gold=0xbc8442,jade=0x568e82
 const mats=new Map()
 function part(parent,shape,color,x,y,z){
   if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.74}))
   const o=new T.Mesh(shape,mats.get(color));o.position.set(x,y,z);parent.add(o);return o
 }
 const box=(o,c,x,y,z,w,h,d)=>part(o,new T.BoxGeometry(w,h,d),c,x,y,z)
 const pot=(o,c,x,y,z,r,h,b=r)=>part(o,new T.CylinderGeometry(r,b,h,20),c,x,y,z)
 // Directional timber grain and mottled plaster on the interior surfaces.
 function finish(color,wood){
   const c=document.createElement('canvas');c.width=c.height=256
   const ctx=c.getContext('2d'),data=ctx.createImageData(256,256)
   for(let k=0;k<65536;k++){
     const x=k%256,y=k>>8,t=y+.9*Math.sin(x*.06+y*.1)+2*Math.sin(x*.022)
     const v=wood?181+23*Math.sin(t*2.3)+16*Math.cos(t*.33)+13*Math.sin(k*314.6):190+14*Math.sin(x*.053+y*.08)+21*Math.sin(k*12.95)
     data.data.set([v,v,v,255],4*k)
   }
   ctx.putImageData(data,0,0)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   mats.set(color,new T.MeshStandardMaterial({color,map,roughness:.8}))
 }
 for(const color of [0x855138,0x76442c,timber,ink])finish(color,true)
 for(const color of [0xd7a568,0xc48858,jade,0xa74028])finish(color,false)
 const lights=[],steam=[],workLamps=[]
 function lamp(o,x,y,z){
   const shade=pot(o,0xff993f,x,y,z,.165,.39,.165)
   shade.material=shade.material.clone()
   shade.material.emissive.set(0xff6918)
   lights.push(shade.material);if(o===rooms[0])workLamps.push(shade.material)
   for(let k=-3;k<=3;k++)pot(o,Math.abs(k)===3?ink:gold,x,y+k*.065,z,.17,.013)
   pot(o,ink,x,y+.27,z,.23,.13,.30)
   pot(o,0x97271d,x,y-.31,z,.018,.22)
 }
 function service(o,x,y,z){
   pot(o,ink,x,y,z,.31,.035)
   pot(o,jade,x,y+.10,z,.105,.18,.135)
   pot(o,gold,x,y+.205,z,.03,.035)
   for(const s of [-1,1])pot(o,0xffefd3,x+s*.21,y+.052,z+.08,.059,.075,.033)
   const puff=Array.from({length:16},()=>{const m=new T.Sprite(new T.SpriteMaterial({map:haze,transparent:true,depthWrite:false}));o.add(m);return m})
   steam.push({puff,x,y,z})
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 const haze=new T.CanvasTexture(canvas)
 for(const [x,z] of [[2.25,-2.95],[2.45,-5.7]]){
   pot(street,timber,x,.68,z,.056,1.36)
   pot(street,ink,x,.13,z,.19,.26,.23)
   lamp(street,x,1.53,z)
 }
 service(street,-2.58,.86,-3.65)
 pot(street,timber,-2.58,.80,-3.65,.39,.1)
 pot(street,timber,-2.58,.39,-3.65,.075,.78,.16)
 doors.forEach(([x,z],i)=>{
   const post=x*1.43
   box(street,timber,post,1.18,z,.12,2.36,.12)
   lamp(street,post,2.37,z)
   const sign=document.createElement('canvas');sign.width=512;sign.height=128
   const c=sign.getContext('2d');c.fillStyle='#301e19';c.fillRect(0,0,512,128)
   c.strokeStyle='#d8aa62';c.lineWidth=6;c.strokeRect(8,8,496,112);c.fillStyle='#ffdf9e';c.textAlign='center';c.font='58px Georgia';c.fillText(i?'Tea house':'Lantern house',256,84)
   const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace
   const label=new T.Sprite(new T.SpriteMaterial({map}));label.position.set(post,1.86,z);label.scale.set(1.45,.36,1);street.add(label)

 })
 rooms.forEach((o,i)=>{
   const silk=i?jade:0xa74028
   for(const side of [-1,1]){
     for(let k=0;k<5;k++)box(o,ink,side*3.5,1.86,k*1.5-3,.15,3.72,.17)
     for(const h of [.18,1.03,3.2])box(o,timber,side*3.44,h,0,.14,.14,7.6)
     if(i){
       for(let k=0;k<6;k++){
         const z=k*.54-2.65
         box(o,timber,side*3.15,2,z,.64,.09,.55)
         pot(o,jade,side*3.12,2.22,z,.12,.33,.16)
         pot(o,ink,side*3.12,2.41,z,.15,.055)
       }
     }else{
       for(let k=0;k<4;k++){
         const z=k*.84-2.5
         pot(o,ink,side*2.98,3.12,z,.014,1.63)
         lamp(o,side*2.98,2.28+.22*(k%2),z)
       }
     }
   }
   for(const x of [-1,1])for(const z of [-1,1]){
     const trim=box(o,gold,x*1.4,.015,z*2.23,.35,.005,.35)
     trim.rotation.y=Math.PI/4
     const insert=box(o,silk,x*1.4,.019,z*2.23,.29,.005,.29)
     insert.rotation.y=Math.PI/4
   }
   for(let j=0;j<33;j++)box(o,j%3?0x855138:0x76442c,0,-.06,(j-16)*.24,7.4,.1,.237)
   box(o,0xd7a568,0,1.98,-3.8,7.4,4,.14)
   box(o,ink,0,4,0,7.4,.12,7.8)
   for(let k=-3;k<=3;k++){
     box(o,timber,k,1.98,-3.66,.12,4,.15)
     box(o,timber,k,3.77,0,.16,.26,7.7)
   }
   for(const s of [-1,1]){
     box(o,0xc48858,s*3.66,2,0,.12,4,7.8)
     box(o,timber,s*3.48,1.83,0,.16,3.66,.16)
     const win=box(o,0xffd7a1,s*1.53,2.13,-3.57,1.83,1.92,.06)
     win.material.emissive.set(0x85542a)
     for(let k=-4;k<=4;k++){
       box(o,ink,s*1.53+k*.22,2.13,-3.51,.034,1.94,.045)
       box(o,ink,s*1.53,2.13+k*.23,-3.50,1.9,.036,.05)
     }
     box(o,silk,s*3,2.13,-3.45,.82,2.9,.13)
     lamp(o,s*2.57,2.68,-1.75)
     box(o,timber,s*2.98,.47,-1.32,.88,.94,3.4)
     box(o,ink,s*2.98,.97,-1.32,.96,.08,3.46)
     for(let k=0;k<6;k++){
       if(!i){
         box(o,k%2?0xb13721:gold,s*2.96,1.08,k*.49-2.58,.46,.18,.35)
         continue
       }
       pot(o,k%2?jade:0xe2cea5,s*2.96,1.22,k*.49-2.58,.12,.42,.2)
       pot(o,gold,s*2.96,1.45,k*.49-2.58,.155,.04)
     }
   }
   box(o,silk,0,.001,0,3.54,.014,5.26)
   for(const s of [-1,1])for(const k of [0,.06])box(o,gold,s*(1.69-k),.011,0,.017,.006,5.21)
   box(o,timber,0,.74,-1.56,4.22,.14,.83)
   for(const s of [-1,1])box(o,ink,s*1.76,.36,-1.56,.15,.72,.62)
   if(i)service(o,0,.83,-1.56)
   else for(let j=-1;j<=1;j++)lamp(o,j*.65,1.2,-1.56)
   for(const s of [-1,1]){
     const warm=new T.PointLight(0xffa145,5,4)
     warm.position.set(s*2.5,2.4,-1.6);o.add(warm)
   }
   const glow=new T.PointLight(0xffad62,9,7);glow.position.set(1,2.36,-1);o.add(glow)
 })
 return (j,room,t,people,weather)=>{
   street.visible=!!j&&room<0
   rooms.forEach((r,i)=>r.visible=!!j&&i===room)
   lights.forEach((m,k)=>m.emissiveIntensity=(k<2&&!people[0].active&&['day','dusk'].includes(weather)?.03:1.6)+.12*Math.sin(t*5+k))
   workLamps.forEach((m,k)=>m.emissiveIntensity=people[0].served?3.8:k%2===(people[0].work?1:0)?2.1:.2)
   for(const {puff,x,y,z} of steam)puff.forEach((m,k)=>{
     m.visible=room>=0||people[1].active
     const u=(t*.57+k/16)%1
     m.position.set(x+.065*Math.sin(t*2+u*4),y+.22+u*.76,z)
     m.scale.setScalar(.14+.28*u);m.material.opacity=(room===1&&people[1].served?.43:.16)*(1-u)
   })
 }
}
