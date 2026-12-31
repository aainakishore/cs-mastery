import {courtyard} from './weather.mjs'
import {gait,span} from './gait.mjs'
import {fitEyes} from './eye.mjs'
import {secondary} from './secondary.mjs'
import {simulate} from './cloth.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const $=s=>document.querySelector(s)
const renderer=new T.WebGLRenderer({antialias:true,canvas:$('canvas')})

renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.03,180)
scene.background=new T.Color(0x8298b4)
scene.fog=new T.FogExp2(0x8395b5,.026)
const sun=new T.DirectionalLight(0xffc489,2.4)
sun.position.set(-5,7,-6);sun.castShadow=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.2,far:30})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.008
scene.add(sun,new T.HemisphereLight(0xfff5f0,0xb19d9b,1.52))
const bounce=new T.DirectionalLight(0xffeee2,.82)
bounce.position.set(3,5,5);scene.add(bounce)
const rim=new T.DirectionalLight(0xffce91,1.42)
rim.position.set(-2,1,-5);scene.add(rim)
const loader=new GLTFLoader()
function load(id){
 const raw=atob(document.getElementById(id).textContent)
 const a=new Uint8Array(raw.length)
 for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i)
 return loader.parseAsync(a.buffer,'')
}
async function show(){
 const [world,...cast]=await Promise.all(['court','oldMan','oldWen','man','wen'].map(load))
 scene.add(world.scene)
 scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.emissiveIntensity=1.7}})
 const face=await new T.TextureLoader().loadAsync("data:image/png;base64,"+document.getElementById("atlas").textContent);face.flipY=false;face.colorSpace=T.SRGBColorSpace
 const actors=cast.map(({scene:actor,animations},index)=>{
   const i=index%2
   actor.rotation.y=Math.PI;actor.scale.setScalar(i?.948:1)
   actor.position.set(i?.648:-.648,0,i?3.29:3.74)
   actor.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false; o.material.roughness=.77}})
   scene.add(actor)
   const mix=new T.AnimationMixer(actor),clip=animations[0],action=mix.clipAction(clip)
   action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
   const root=actor.getObjectByName('Hips'),mesh=root.parent
   const eyes=new T.Vector3()
   mesh.material.onBeforeCompile=s=>{
     s.uniforms.female={value:i};s.uniforms.atlas={value:face};s.uniforms.eyes={value:eyes}
     s.vertexShader='varying vec2 st; varying vec3 bindP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       st=uv;bindP=position;`)
     s.fragmentShader='varying vec2 st;varying vec3 bindP;uniform float female;uniform sampler2D atlas;uniform vec3 eyes;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       if(st.x< -3.){
         bool tail=st.x< -5.5;
         float a=(-st.x-4.5)*6.28318;
         float t=st.y;
         float strand=tail?(-st.x-6.+.007*sin(t*15.+a*2.)):t+.28*abs(a)+.019*sin(a*3.+t*8.);
         float uvx=tail?.24+.12*sin(a):.255+sin(a)*.154;
         vec2 tex=vec2(uvx,.044+.033*sin(strand*4.));
         float fibre=.97+.23*sin(strand*357.)+.14*sin(strand*591.+sin(a*7.));
         float sheen=pow(max(0.,cos((tail?t*5.+a*.17:t*7.-abs(a)*.8)-1.6)),8.);
         diffuseColor.rgb=(texture2D(atlas,tex).rgb*.92+vec3(.017,.015,.016)*sheen)*fibre;
       }else if(st.x>0. && st.x<1.){
         float mask=smoothstep(.004,.055,bindP.z)*smoothstep(1.601,1.618,bindP.y);
         vec2 res=vec2(1774.,887.);
         vec2 px=st*res;
         bool wen=px.x>887.;
         bool right=px.x>(wen?1338.:457.);
         vec2 center=vec2(wen?(right?1469.:1207.):(right?595.:320.),wen?411.:385.);
         vec2 q=px-center;
         float vertical=q.y+(right?1.:-1.)*.13*q.x;
         float within=1.-smoothstep(49.,73.,abs(q.x));
         float arc=pow(max(0.,1.-q.x*q.x/3721.),.8);
         float top=-(wen?20.:17.)*arc;
         float bottom=(wen?19.:16.)*arc;
         float blink=eyes.z;
         float edge=mix(top,bottom*.56,blink);
         float rim=mix(bottom,bottom*.56,blink);
         if(vertical>edge && vertical<rim && arc>0.) discard;
         vec3 skin=texture2D(atlas,st).rgb;
         vec3 upper=texture2D(atlas,(center+vec2(q.x,-30.-.35*abs(vertical)))/res).rgb;
         vec3 lower=texture2D(atlas,(center+vec2(q.x,32.+.25*abs(vertical)))/res).rgb;
         float lidMask=(1.-smoothstep(54.,75.,abs(q.x)))*(1.-smoothstep(19.,32.,abs(vertical)))*mix(.58,1.,smoothstep(.0,.3,blink));
         skin=mix(skin,vertical<=edge?upper*.87:lower,lidMask);
         float lash=exp(-pow(abs(vertical-edge)*.28,2.))*within;
         float crease=exp(-pow(abs(vertical-edge+9.*arc)*.32,2.))*within;
         skin=mix(skin,vec3(.023,.010,.008),lash*.84);
         skin*=1.-.11*crease;
         float lashLen=(wen?9.:5.)*arc;
         float lashTip=clamp((edge-vertical)/max(1.,lashLen),0.,1.);
         float hairs=pow(.5+.5*sin(q.x*1.8+lashTip*(right?-3.:3.)+sin(q.x*.43)),5.);
         skin*=1.-.72*hairs*(1.-lashTip)*within*step(vertical,edge);
         skin+=vec3(.047,.022,.016)*within*exp(-pow(abs(vertical-rim-1.)*.52,2.))*(1.-blink);
         diffuseColor.rgb=mix(diffuseColor.rgb,skin*vec3(1.,.94,.92),mask);
       }else if(st.x< -2.3){
         vec2 patchUV=vec2(.355+.496*female,.606)+vec2(bindP.x,bindP.y-1.6)*vec2(.93,1.6);
         diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(atlas,patchUV,1.25).rgb*.8,.71);
       }else if(bindP.y<1.53){
         vec2 cloth=vec2(bindP.x+bindP.z,bindP.y);
         float weave=fract(sin(dot(floor(cloth*850.),vec2(41.3,17.1)))*43758.);
         float crease=sin(93.*cloth.x+4.*sin(18.*cloth.y));
         diffuseColor.rgb*=.82+.28*weave+.075*crease;
         if(bindP.y>1.21 && bindP.y<1.54 && abs(bindP.x)>.11){
           vec2 cell=fract(cloth*15.)-.5;
           float leaf=length(vec2(cell.x+.48*cell.y,cell.y*.28));
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.59,.36,.14),.55*(1.-smoothstep(.04,.068,leaf)));
         }
       }`)
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       if(st.x>0. && st.x<1. && bindP.z>.03){
         float wrap=smoothstep(.03,.08,bindP.z)*smoothstep(1.598,1.626,bindP.y);
         outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(.86,.84,.85),.53*wrap);
       }else if(st.x< -2.3 && st.x> -3.){
         float jaw=smoothstep(1.565,1.622,bindP.y);
         outgoingLight=mix(outgoingLight,diffuseColor.rgb*.79,.76)*(1.-jaw*.39);
       }
       #include <opaque_fragment>`)
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       if(st.x>0. && st.x<1. && bindP.z>.055){
         vec2 cell=floor(st*vec2(1774.,887.)*1.42);
         vec3 hash=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
         hash+=dot(hash,hash.yzx+33.33);
         vec2 pore=fract((hash.xx+hash.yz)*hash.zy)-.5;
         normal=normalize(normal+vec3(pore,0.)*.11*(1.-smoothstep(.7,3.4,length(fwidth(st)*887.))));
         roughnessFactor=.59;
       }`)
   }
   const look=fitEyes(root.getObjectByName("Head"),i,face)
   const feet=['LeftFoot','RightFoot'].map(n=>root.getObjectByName(n))
   if(index<2){
     const drape=simulate(mesh,root,mix,clip.duration),sway=secondary(mesh,root,mix,clip.duration)
     return {actor,root,feet,eyes,look,update(t){mix.setTime(t);drape(t);sway(t)}}
   }
   // Solve in the original bind frame, then transform into the courtyard.
   function local(){actor.position.setScalar(0);actor.rotation.y=0;actor.scale.setScalar(1);actor.updateMatrixWorld(true)}
   local()
   // Revised motion has its own hair response. Do not upload unused legacy offsets.
   action.stop()
   mesh.geometry.morphAttributes={}
   mesh.morphTargetInfluences=undefined
   const g=gait(actor,clip,i),period=g.stride/1.1
   const adapter={setTime(t){g.pose(t/period)}}
   const drape=simulate(mesh,root,adapter,period*3)
   const outer=simulate(mesh,root,adapter,period*3,true)
   const sway=secondary(mesh,root,adapter,period*3)
   const position=mesh.geometry.attributes.position
   const scratch=new Float32Array(position.array.length)
   function cloth(t){drape(t);outer(t);sway(t)}
   return {actor,root,feet,eyes,look,step:g.stride/2,update(distance,settle){
     local()
     const phase=distance/g.stride+(i?.75:.25)
     g.pose(phase,true,settle)
     const t=(1+phase%1)*period
     cloth(t)
     if(phase%1<.14){
       const w=1-T.MathUtils.smoothstep(phase%1,0,.14)
       scratch.set(position.array);cloth(t+period)
       const data=position.array
       for(let j=0;j<mesh.userData.tailEnd*3;j++)data[j]=scratch[j]+w*(data[j]-scratch[j])
     }
     actor.scale.setScalar(g.scale);actor.rotation.y=Math.PI
     actor.position.set(i?.63:-.63,-.009,(i?2.96:3.32)+g.stride*(i?.75:.25))
     actor.updateMatrixWorld(true)
   }}
 })
 const revised={value:0}
 const centers=Array.from({length:4},()=>new T.Vector3())
 world.scene.getObjectByName('Paving').traverse(o=>{
   if(!o.isMesh)return
   o.material=o.material.clone()
   o.material.onBeforeCompile=shader=>{
     shader.uniforms.revised=revised;shader.uniforms.centers={value:centers}
     shader.vertexShader='varying vec3 pavingPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npavingPos=(modelMatrix*vec4(position,1.)).xyz;')
     shader.fragmentShader='varying vec3 pavingPos; uniform float revised;uniform vec3 centers[4];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       for(int j=0;j<4;j++){
         vec3 d=(pavingPos-centers[j])*vec3(5.6,6.,3.5);
         outgoingLight*=1.-.79*exp(-dot(d,d));
       }
       if(revised>.5){
         for(int j=0;j<4;j+=2){
           vec2 v=pavingPos.xz-(centers[j]+centers[j+1]).xz*.5;
           float u=clamp(dot(v,vec2(.64,-.77)),0.,1.33);
           vec2 d=v-vec2(.64,-.77)*u;
           outgoingLight*=1.-.37*exp(-dot(d,d)*11.)*(1.-.44*u);
         }
       }
       #include <opaque_fragment>
     `)
   }
 })
 const canvas=$('canvas')
 const slider=$('input'),mode=$('#mode'),buttons=[...document.querySelectorAll('[data-lead]')]
 const size=new T.Vector2(),target=new T.Vector3(),follow=new T.Vector3()
 const weather=courtyard(scene,world.scene,sun,scene.background)
 $('#weather').onchange=()=>dirty=true
 let close=false
 let samples=[]
 let time=0,play=true,slow=1,lead=0,angle=0,boots=false,drag=null,dirty=true
 let offsets=[0,0],stopTargets=[0,0],brakeClock=0,baseOffsets=[0,0],releaseAt=0
 let previous=performance.now(),last=0,frames=0,brake=false,rate=1
 const duration=8.4/1.1+.6
 slider.max=duration
 function travel(t){
   const ramp=x=>x*x*x/.36-x**4/.432
   if(t<.6)return 1.1*ramp(t)
   if(t>duration-.6)return span-1.1*ramp(Math.max(0,duration-t))
   return (t-.3)*1.1
 }
 function setPlay(active){
   if(active)samples=[]
   last=0
   play=active;previous=performance.now();dirty=true
   $('#pause').textContent=play?'Pause':time>=duration?'Restart':'Play'
 }
 function stop(b){
   if(b && !brake){
     brakeClock=0
     baseOffsets=offsets.slice()
     stopTargets=actors.slice(2).map((a,i)=>{
       const d=travel(time)+offsets[i]
       return Math.min(span,Math.ceil((d+.32)/a.step)*a.step)
     })
   }else if(!b && brake){
     baseOffsets=offsets.slice()
     releaseAt=travel(time)
   }
   brake=b;$('#halt').textContent=b?'Resume walk':'Ease to stop'
 }
 function clearBrake(){
   stop(false);rate=1;offsets=[0,0];baseOffsets=[0,0];releaseAt=0
 }
 function replay(){samples=[];time=0;clearBrake();setPlay(true)}
 $('#again').onclick=replay
 $('#pause').onclick=()=>time>=duration?replay():setPlay(!play)
 $('#halt').onclick=()=>{if(time>=duration)return replay();if(!brake&&travel(time)>span-.65)return;stop(!brake);setPlay(true)}
 $('#slow').onclick=e=>{slow=slow===1?.5:1;e.target.textContent=slow===1?'1×':'½×'}
 slider.oninput=()=>{time=+slider.value;clearBrake();setPlay(false)}
 buttons.forEach((b,i)=>b.onclick=()=>{
   lead=i;buttons.forEach((k,j)=>k.setAttribute('aria-pressed',String(i===j)));dirty=true
 })
 function lens(low,face){
   boots=low;close=face;angle=0;dirty=true
   $('#boots').setAttribute('aria-pressed',String(boots))
   $('#portrait').setAttribute('aria-pressed',String(close))
 }
 $('#boots').onclick=()=>lens(!boots,false)
 $('#portrait').onclick=()=>lens(false,!close)
 $('#reset').onclick=()=>lens(false,false)
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const limit=mode.value==='both'?390000:590000
   renderer.setPixelRatio(Math.min(1,1180/w,Math.sqrt(limit/(w*h))))
   renderer.setSize(w,h,false)
   dirty=true;last=0
 }
 function layout(){
   resize()
   const split=mode.value==='both'
   $('#line').hidden=!split;$('#before').hidden=mode.value==='new'
   $('#after').hidden=mode.value==='old';$('#after').style.left=split?'calc(50% + 8px)':'10px'
   $('#weather').disabled=mode.value==='old'
   if(mode.value==='old')clearBrake()
   dirty=true;last=0
 }
 mode.onchange=layout
 function choose(){
   const h=location.hash
   buttons[h.includes('wen')?1:0].click()
   mode.value=h.includes('full')?'new':'both';layout()
   lens(h.includes('boots'),h.includes('faces'))
   replay()
 }
 window.onhashchange=choose;choose()
 window.onkeydown=e=>{
   if(e.repeat||e.target.matches('input')||e.target.matches('select')&&e.code!=='KeyW')return
   if(e.code==='Space'&&!(brake&&rate===0)){e.preventDefault();$('#pause').click()}
   if(e.code==='KeyW'&&!$('#halt').disabled)$('#halt').click()
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointermove=e=>{if(drag!==null){angle-=(e.clientX-drag)*.008;drag=e.clientX;dirty=true}}
 new ResizeObserver(resize).observe(canvas)
 renderer.setScissorTest(true)
 const {sin,cos}=Math
 function draw(dt,updated,left,bottom,w,h){
   weather(updated?$("#weather").value:"dusk",updated?time:0)
   const t=updated?time:time%3.37198655
   const group=actors.slice(updated?2:0,updated?4:2)
   actors.forEach(a=>a.actor.visible=group.includes(a))
   revised.value=+updated
   const d=travel(time)
   group.forEach((a,i)=>{
     const position=d+offsets[i]
     const settle=1-T.MathUtils.smoothstep(Math.min(position,span-position,rate*.5),0,.135)
     a.update(updated?position:t,settle)
     a.feet.forEach((f,j)=>f.localToWorld(centers[i*2+j].set(0,-.054,.055)))
     const s=(b,l)=>T.MathUtils.smoothstep(t%3.375,b,b+l),blink=i?2.18:1.14
     const glance=s(i?.68:1.31,.066)-s(i?1.67:2.37,.088)
     a.eyes.set((i?-1:1)*glance*10,glance*2,s(blink,.066)-s(blink+.088,.122));a.look(a.eyes)
   })
   const p=group[lead].root.getWorldPosition(new T.Vector3()),x=lead?.648:-.648
   const mid=group[1-lead].root.getWorldPosition(new T.Vector3()).lerp(p,.5)
   camera.aspect=w/h
   camera.fov=Math.max(updated?49:40,2*Math.atan(.44/camera.aspect)*180/Math.PI)
   if(close){
     const head=group[lead].root.getObjectByName('Head').getWorldPosition(new T.Vector3())
     camera.fov=39
     camera.position.copy(head).add(new T.Vector3(.67*sin(angle+.24),-.015,-.67*cos(angle+.24)))
     camera.lookAt(head.add(new T.Vector3(0,.045,0)))
   }else if(boots){
     camera.position.set(mid.x+2.55*sin(angle),.46,mid.z+2.55*cos(angle))
     camera.lookAt(mid.x,.28,mid.z);camera.fov=Math.max(24,2*Math.atan(.51/camera.aspect)*180/Math.PI)
   }else if(updated){
     // Use travel rather than hip bob. Limit the boom against the courtyard boundaries.
     target.set(x*.7,1.94,3.14-d-(offsets[0]+offsets[1])*.5)
     if(dirty||time>=duration||rate===0)follow.copy(target)
     else follow.lerp(target,1-Math.exp(-dt*8))
     const radius=Math.min(4.55,(7.65-follow.z)/Math.max(.001,cos(angle)),(7.35+follow.z)/Math.max(.001,-cos(angle)),(3.55-Math.abs(follow.x))/Math.max(.001,Math.abs(sin(angle))))
     camera.position.set(follow.x+radius*sin(angle),follow.y,follow.z+radius*cos(angle))
     camera.lookAt(follow.x*.58,1.23,follow.z-.18)
   }else{
     const wide=angle===0&&camera.aspect>=1.45
     const cx=wide?x:angle===0?x*.57:mid.x,z=angle===0?p.z:mid.z
     camera.position.set(cx+3.62*sin(angle),wide?1.485:1.51,z+3.62*cos(angle))
     camera.lookAt(wide?x*.46:angle===0?x*.17:mid.x,1,wide?z-.08:z)
   }
   camera.updateProjectionMatrix()
   renderer.setViewport(left,bottom,w,h);renderer.setScissor(left,bottom,w,h)
   renderer.render(scene,camera)
 }
 $('#loading').hidden=true
 renderer.setAnimationLoop(now=>{
   const dt=Math.max(0,Math.min((now-previous)/1000,.09));previous=now
   if(!dirty&&(!play||rate===0&&brake)){last=0;return}
   if(play){
     if(!brake&&rate>0)samples.push(now)
     if(brake){
       const u=Math.min(1,brakeClock+dt*slow/.94)
       if(brakeClock===0)releaseAt=travel(time)
       brakeClock=u;rate=1-u
       time=Math.min(duration,time+dt*slow*rate*rate*(3-2*rate))
       offsets=stopTargets.map((end,i)=>{
         const start=releaseAt+baseOffsets[i]
         const velocity=Math.min((end-start)*2.6,1.034*T.MathUtils.smoothstep(releaseAt,0,.33))
         return T.MathUtils.lerp(start,end,u*u*(3-2*u))+velocity*u*(1-u)**2-travel(time)
       })
     }else{
       rate=Math.min(1,rate+dt*slow/.58)
       time=Math.min(duration,time+dt*slow*rate*rate*(3-2*rate))
       const d=travel(time)
       offsets=baseOffsets.map(o=>o*(1-T.MathUtils.smoothstep(d-releaseAt,0,Math.min(1.25,span-releaseAt)||1)))
     }
     if(time>=duration)setPlay(false)
   }
   renderer.getSize(size)
   const split=mode.value==='both',stack=split&&innerWidth<=720
   $('main').classList.toggle('stacked',stack)
   const w=split&&!stack?Math.floor(size.x/2):size.x,h=stack?Math.floor(size.y/2):size.y
   if(mode.value!=='new')draw(dt,false,0,stack?h:0,w,h)
   if(mode.value!=='old')draw(dt,true,split&&!stack?w:0,0,w,h)
   dirty=false;slider.value=time
   $('#halt').disabled=mode.value==='old'||(!brake&&travel(time)>span-.65)
   $('#pause').disabled=brake&&rate===0
   $('#pause').hidden=time>=duration
   $('#clock').textContent=time.toFixed(2)+' / '+duration.toFixed(2)+' s'
   if(time>=duration && samples.length>1){
     const mean=(samples.length-1)*1000/(samples.at(-1)-samples[0])
     $('#fps').textContent=mean.toFixed(1)+' fps average · '+renderer.domElement.width+' × '+renderer.domElement.height
   }else if(!last){last=now;frames=0}
   else if(++frames>=45){
     $('#fps').textContent=(frames*1000/(now-last)).toFixed(1)+' fps · '+renderer.domElement.width+' × '+renderer.domElement.height
     frames=0;last=now
   }
 })
}
show().catch(e=>{$('#loading').textContent=String(e);console.error(e)})
