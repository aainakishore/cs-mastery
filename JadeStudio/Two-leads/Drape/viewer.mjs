import {simulate} from './cloth.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const $=s=>document.querySelector(s)
const renderer=new T.WebGLRenderer({antialias:true,canvas:$('canvas')})
renderer.setPixelRatio(Math.min(1.45,devicePixelRatio))
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.03,180)
scene.background=new T.Color(0x8298b4)
scene.fog=new T.FogExp2(0x8395b5,.026)
const sun=new T.DirectionalLight(0xffc489,2.4)
sun.position.set(-5,7,-6);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.2,far:30})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.008
scene.add(sun,new T.HemisphereLight(0xfff2ed,0xba9791,1.35))
for(let [x,z] of [[-3.47,-5.55],[-3.47,-2.72],[-3.57,-.54],[-3.88,4.26],[-3.47,5.55],[5,-2.88],[5,-6.24]]){
 let b=new T.PointLight(0xff9f53,17,6,2);b.position.set(x,2.65,z);scene.add(b)
}
const bounce=new T.DirectionalLight(0xffe5ca,1.03)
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
 const [world,...cast]=await Promise.all(['court','man','wen'].map(load))
 scene.add(world.scene)
 scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.emissiveIntensity=1.7}})
 const face=await new T.TextureLoader().loadAsync("data:image/png;base64,"+document.getElementById("atlas").textContent);face.flipY=false;face.colorSpace=T.SRGBColorSpace
 const actors=cast.map(({scene:actor,animations},i)=>{
   actor.rotation.y=Math.PI;actor.scale.setScalar(i?.948:1)
   actor.position.set(i?.648:-.648,0,i?3.29:3.74)
   actor.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false; o.material.roughness=.57}})
   scene.add(actor)
   const mix=new T.AnimationMixer(actor),clip=animations[0],action=mix.clipAction(clip)
   action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
   const root=actor.getObjectByName('Hips'),mesh=root.parent
   mesh.material.onBeforeCompile=s=>{
     s.uniforms.atlas={value:face}
     s.vertexShader='varying vec2 st; varying vec3 bindP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       st=uv;bindP=position;`)
     s.fragmentShader='varying vec2 st;varying vec3 bindP;uniform sampler2D atlas;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       if(st.x>0. && st.x<1.){
         float mask=smoothstep(.004,.055,bindP.z)*smoothstep(1.601,1.618,bindP.y);
         vec3 skin=texture2D(atlas,st).rgb;
         diffuseColor.rgb=mix(diffuseColor.rgb,skin*1.06,mask);
       }`)
   }
   const drape=simulate(mesh,root,mix,clip.duration)
   return {drape,mix,action,d:clip.duration,root:actor.getObjectByName('Hips')}
 })
 // Project soft contact occlusion from the captured foot transforms.
 const feet=actors.flatMap(a=>['LeftFoot','RightFoot'].map(n=>a.root.getObjectByName(n)))
 const centers=feet.map(()=>new T.Vector3())
 world.scene.getObjectByName('Paving').traverse(o=>{
   if(!o.isMesh)return
   o.material=o.material.clone()
   o.material.onBeforeCompile=shader=>{
     shader.uniforms.centers={value:centers}
     shader.vertexShader='varying vec3 pavingPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npavingPos=(modelMatrix*vec4(position,1.)).xyz;')
     shader.fragmentShader='varying vec3 pavingPos; uniform vec3 centers[4];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       for(int j=0;j<4;j++){
         vec3 d=(pavingPos-centers[j])*vec3(5.6,6.,3.5);
         outgoingLight*=1.-.79*exp(-dot(d,d));
       }
       #include <opaque_fragment>
     `)
   }
 })
 let time=0,play=true,view=0,angle=0,last=performance.now(),speed=1
 const buttons=[...document.querySelectorAll('[data-view]')]
 const duration=Math.min(...actors.map(a=>a.d))-.003
 const slider=$('input')
 slider.max=duration
 function pause(value){play=!value;$('#pause').textContent=play?'Pause':'Play'}
 slider.oninput=()=>{time=+slider.value;pause(true)}
 $('#pause').onclick=()=>pause(play)
 $('#slow').onclick=e=>{speed=speed===1?.5:1;e.target.textContent=speed===1?'1×':'½×'}
 $('#again').onclick=()=>{time=0;pause(false)}
 buttons.forEach((b,i)=>b.onclick=()=>{view=i;angle=0;buttons.forEach(k=>k.setAttribute('aria-pressed',String(k===b)))})
 let portrait=false
 $('#face').onclick=()=>{portrait=!portrait;angle=0;$('#face').setAttribute('aria-pressed',String(portrait))}
 let drag=null
 $('canvas').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);drag=e.clientX}
 $('canvas').onlostpointercapture=()=>drag=null
 $('canvas').onpointermove=e=>{if(drag!==null){angle-=(e.clientX-drag)*.008;drag=e.clientX}}
 const observer=new ResizeObserver(()=>{
   const w=$('canvas').clientWidth,h=$('canvas').clientHeight
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
 })
 observer.observe($('canvas'))
 $('#loading').hidden=true
 function frame(now){
   if(play)time=(time+Math.max(0,Math.min((now-last)*.001,.09))*speed)%duration
   last=now
   for(let a of actors){a.mix.setTime(time);a.drape(time)}
   feet.forEach((foot,i)=>foot.localToWorld(centers[i].set(0,-.054,.055)))
   const p=actors[view].root.getWorldPosition(new T.Vector3())
   const x=view?.648:-.648,z=p.z
   const distance=3.62
   camera.fov=portrait?36:Math.max(40,2*Math.atan(.44/camera.aspect)*180/Math.PI)
   camera.updateProjectionMatrix()
   camera.position.set(x+distance*sin(angle),1.485,z+distance*cos(angle))
   camera.lookAt(x*.46,1,z-.08)
   // Keep both projected silhouettes inside a portrait or orbit view.
   const bounds=actors.map(a=>a.root.getWorldPosition(new T.Vector3()))
   const mid=bounds[0].clone().lerp(bounds[1],.5)
   if(angle!==0 || camera.aspect<1.45){
     const px=angle===0?x*.57:mid.x
     const pz=angle===0?z:mid.z
     camera.position.set(px+distance*sin(angle),1.51,pz+distance*cos(angle))
     camera.lookAt(angle===0?x*.17:mid.x,1,pz)
   }
   if(portrait){
     const target=actors[view].root.getObjectByName('Head').getWorldPosition(new T.Vector3())
     camera.position.copy(target).add(new T.Vector3(.89*sin(angle+.53),.011,-.89*cos(angle+.53)))
     camera.lookAt(target)
   }
   slider.value=time
   $('#clock').textContent=time.toFixed(2)+' / '+duration.toFixed(2)+' s'
   renderer.render(scene,camera)
 }
 const {sin,cos}=Math
 renderer.setAnimationLoop(frame)
}
show().catch(e=>{$('#loading').textContent=String(e);console.error(e)})
