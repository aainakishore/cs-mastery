import {fitEyes} from './eye.mjs'
import {secondary} from './secondary.mjs'
import {simulate} from './cloth.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const $=s=>document.querySelector(s)
const renderer=new T.WebGLRenderer({antialias:true,canvas:$('canvas')})
renderer.setPixelRatio(Math.min(1,1152/innerWidth))
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14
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
 const [world,...cast]=await Promise.all(['court','man','wen'].map(load))
 scene.add(world.scene)
 scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.emissiveIntensity=1.7}})
 const face=await new T.TextureLoader().loadAsync("data:image/png;base64,"+document.getElementById("atlas").textContent);face.flipY=false;face.colorSpace=T.SRGBColorSpace
 const actors=cast.map(({scene:actor,animations},i)=>{
   actor.rotation.y=Math.PI;actor.scale.setScalar(i?.948:1)
   actor.position.set(i?.648:-.648,0,i?3.29:3.74)
   actor.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false; o.material.roughness=.77}})
   scene.add(actor)
   const mix=new T.AnimationMixer(actor),clip=animations[0],action=mix.clipAction(clip)
   action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
   const root=actor.getObjectByName('Hips'),mesh=root.parent
   const eyes=new T.Vector3()
   mesh.material.onBeforeCompile=s=>{
     s.uniforms.atlas={value:face};s.uniforms.eyes={value:eyes}
     s.vertexShader='varying vec2 st; varying vec3 bindP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       st=uv;bindP=position;`)
     s.fragmentShader='varying vec2 st;varying vec3 bindP;uniform sampler2D atlas;uniform vec3 eyes;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       if(st.x< -3.){
         float a=(-st.x-4.5)*6.28318;
         float strand=st.y+abs(a)*.31+.023*sin(a*3.+st.y*7.);
         vec2 tex=vec2(.254+sin(a)*.17, .042+.038*sin(strand*5.));
         diffuseColor.rgb=texture2D(atlas,tex).rgb*(.84+.12*sin(strand*412.)+.09*sin(strand*753.));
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
         float arc=pow(max(0.,1.-q.x*q.x/3481.),.69);
         float top=-(wen?17.:15.)*arc;
         float bottom=(wen?17.:15.)*arc;
         float blink=eyes.z;
         float edge=mix(top,bottom*.56,blink);
         float rim=mix(bottom,bottom*.56,blink);
         if(vertical>edge && vertical<rim && arc>0.) discard;
         vec3 skin=texture2D(atlas,st).rgb;
         vec3 upper=texture2D(atlas,(center+vec2(q.x,-30.-.35*abs(vertical)))/res).rgb;
         vec3 lower=texture2D(atlas,(center+vec2(q.x,32.+.25*abs(vertical)))/res).rgb;
         float lidMask=(1.-smoothstep(54.,75.,abs(q.x)))*(1.-smoothstep(22.,34.,abs(vertical)));
         skin=mix(skin,vertical<=edge?upper*.87:lower,lidMask);
         float lash=exp(-pow(abs(vertical-edge)*.28,2.))*within;
         float crease=exp(-pow(abs(vertical-edge+9.*arc)*.32,2.))*within;
         skin=mix(skin,vec3(.023,.010,.008),lash*.91);
         skin*=1.-.17*crease;
         diffuseColor.rgb=mix(diffuseColor.rgb,skin*.97,mask);
       }else if(st.x< -2.3){
         vec2 patchUV=vec2(.307,.58)+bindP.xy*.47-vec2(0.,.74);
         diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(atlas,patchUV).rgb*.73,.36);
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
   const drape=simulate(mesh,root,mix,clip.duration)
   const sway=secondary(mesh,root,mix,clip.duration)
   return {actor,look:fitEyes(root.getObjectByName("Head"),i),sway,eyes,drape,mix,action,d:clip.duration,root:actor.getObjectByName('Hips')}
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
 for(let id of ['blink','glance'])$('#'+id).onclick=()=>{
    pause(true);angle=0;portrait=true;$('#face').setAttribute('aria-pressed','true')
    time=id==='blink'?(view?2.255:1.215):(view?1.1:1.9)
 }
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
 let start=0,count=0,prior=''
 const bench=location.search.includes('bench')
 let stage=0,warmup=45
 function choose(){buttons[location.hash.includes("wen")?1:0].click();if(portrait!==location.hash.includes("portrait"))$("#face").click()}
 window.addEventListener("hashchange",choose);choose()
 const results=document.createElement('p')
 $('footer').after(results)

 function frame(now){
   const key=[time,angle,view,portrait,camera.aspect].join('/')
   if(!play&&prior===key)return
   prior=key
   if(!start||!play||warmup-- > 0){start=now;count=0}
   if(play&&++count>=(bench?151:31)){
     $('#fps').textContent=((count-1)*1000/(now-start)).toFixed(1)+' fps · '+renderer.domElement.width+' × '+renderer.domElement.height
     if(bench&&stage<4){
       results.textContent+=(view?'Sui Wen':'Swordsman')+(portrait?' portrait ':' follow ')+$('#fps').textContent+' • '
       stage++
       buttons[stage%2].click()
       if(stage===2||stage===4)$('#face').click()
     }
     start=now;count=1
   }
   if(play)time=(time+Math.max(0,Math.min((now-last)*.001,.09))*speed)%duration
   last=now
   actors.forEach((a,i)=>{
     a.actor.visible=!portrait||i===view
     if(!a.actor.visible)return
     a.mix.setTime(time);a.sway(time);a.drape(time)
     const smooth=(t,d)=>T.MathUtils.smoothstep(time,t,t+d)
     const blink=i?2.18:1.14
     const glance=smooth(i?.68:1.31,.066)-smooth(i?1.67:2.37,.088)
     a.eyes.set((i?-1:1)*glance*10,glance*2,smooth(blink,.066)-smooth(blink+.088,.122))
     a.look(a.eyes)
   })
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
     camera.position.copy(target).add(new T.Vector3(.59*sin(angle+.18),.012,-.59*cos(angle+.18)))
     camera.lookAt(target.add(new T.Vector3(0,.048,0)))
   }
   slider.value=time
   $('#clock').textContent=time.toFixed(2)+' / '+duration.toFixed(2)+' s'
   renderer.render(scene,camera)
 }
 const {sin,cos}=Math
 renderer.setAnimationLoop(frame)
}
show().catch(e=>{$('#loading').textContent=String(e);console.error(e)})
