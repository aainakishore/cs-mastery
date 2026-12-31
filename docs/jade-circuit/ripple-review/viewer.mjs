import {collar as profileCollar} from '../profile-review/collar.mjs'
import {collar} from './collar.mjs'
import {lashes as addLashes} from "../profile-review/skin.mjs"
import {groom as previous} from '../profile-review/groom.mjs'
import {lashes as oldLashes,skin as priorSkin,soften as priorEyes} from '../profile-review/skin.mjs'
import {groom} from './groom.mjs'
import {skin,soften} from '../profile-review/skin.mjs'
import {keeper} from '../jade-rig-review/keepers.mjs'
import {valley} from '../jade-rig-review/valley.mjs'
import {festival} from '../jade-rig-review/quest.mjs'
import {hearth} from '../jade-rig-review/homes.mjs'
import {resident,round,doors,homes} from '../jade-rig-review/rounds.mjs'
import {sculpt} from '../jade-rig-review/sculpt.mjs'
import {motion} from '../jade-rig-review/motion.mjs'
import {setup,input} from '../jade-rig-review/companion.mjs'
import {courtyard} from '../jade-rig-review/weather.mjs'
import {gait} from '../jade-rig-review/gait.mjs'
import {fitEyes} from '../jade-rig-review/eye.mjs'
import {secondary} from '../jade-rig-review/secondary.mjs'
import {simulate} from '../jade-rig-review/cloth.mjs'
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
const models=new Map()
function load(id){
 if(window.courtyardAssets){
   if(!models.has(id))models.set(id,fetch(window.courtyardAssets[id]).then(response=>{
     if(!response.ok)throw Error('Could not load '+id+' ('+response.status+')')
     return response.arrayBuffer()
   }))
   return models.get(id).then(buffer=>loader.parseAsync(buffer,''))
 }
 const raw=atob(document.getElementById(id).textContent)
 const a=new Uint8Array(raw.length)
 for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i)
 return loader.parseAsync(a.buffer,'')
}
async function show(){
 const [world,...cast]=await Promise.all(['court','man','wen','man','wen','keeperM','keeperW'].map(load))
 models.clear()
 scene.add(world.scene)
 scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.emissiveIntensity=1.7}})
 const face=await new T.TextureLoader().loadAsync(window.courtyardAssets?.atlas ?? "data:image/png;base64,"+document.getElementById("atlas").textContent);face.flipY=false;face.colorSpace=T.SRGBColorSpace
 const actors=cast.map(({scene:actor,animations},index)=>{
   const i=index%2
   actor.rotation.y=Math.PI;actor.scale.setScalar(i?.948:1)
   actor.position.set(i?.648:-.648,0,i?3.29:3.74)
   actor.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false; o.material.roughness=.77}})
   scene.add(actor)
   const clip=animations[0]

   const root=actor.getObjectByName('Hips'),mesh=root.parent
   const rebuilt=!!mesh.userData.rigExtras
   const revisedFace=true
   if(index>=4)keeper(mesh,root.getObjectByName('Head'),i)
   const lotus=index<4,orchid=index<4,sable=index===2||index===3
   if(sable)collar(mesh,i)
   else if(index<2)profileCollar(root.getObjectByName("Neck1"),i)
   const follow=index<4?(sable?groom:previous)(mesh,root.getObjectByName("Head"),i):null
   const lashes=!lotus?sculpt(mesh,root.getObjectByName('Head'),i):null
   mesh.material.customProgramCacheKey=()=>sable?'profile':index<2?'veil':orchid?'orchid':lotus?'lotus':index>=4?'keeper':rebuilt?'jade':'portrait'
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
     if(revisedFace)s.fragmentShader=s.fragmentShader
       .replace('wen?20.:17.', 'wen?22.:18.').replace('wen?19.:16.', 'wen?22.:19.')
       .replace('*.13*q.x','*.085*q.x').replace('mix(.58,1.', 'mix(.86,1.')
       .replace('lash*.84','lash*.66').replace('skin*=1.-.11*crease;',`
          skin*=1.-.16*crease;
          skin*=1.-.16*within*exp(-pow(abs(vertical-rim-6.)*.24,2.));
          float brow=exp(-pow(abs(vertical+68.)*.033,2.))*within;
          skin+=vec3(.022,.012,.009)*brow;
          skin*=1.-.16*smoothstep(1.744,1.776,bindP.y);
       `)
       .replace('skin*vec3(1.,.94,.92)','skin*vec3(1.08,1.035,1.01)')
       .replace('vec3(.86,.84,.85),.53*wrap','vec3(.96,.91,.91),.61*wrap')
       .replace('roughnessFactor=.59;',`
         float tzone=1.-smoothstep(.01,.033,abs(bindP.x));
         roughnessFactor=.65-.16*tzone+.055*pore.x;
         diffuseColor.rgb*=1.+.054*pore.y*(1.-smoothstep(.8,2.5,length(fwidth(st)*887.)));
       `)
       .replace('diffuseColor.rgb*.79,.76)*(1.-jaw*.39)', 'vec3(.51,.262,.187)*(.81+.19*abs(bindP.x)/.05),.45)*(1.-jaw*.48)')
       .replace(')*fibre;',`)*mix(1.,fibre,.52);
          if(!tail){
            float comb=a*117.+t*34.+6.*sin(a*4.+t*2.);
            float glint=pow(max(0.,cos(t*5.-abs(a)*1.72-.81)),6.);
            diffuseColor.rgb+=vec3(.042,.034,.031)*glint*(.68+.22*sin(comb)+.1*sin(comb*2.78));
          }
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.012,.014),.28);
       `)
       .replace('#include <opaque_fragment>',`
         if(st.x< -3. || (bindP.y>1.67 && st.x==-1. && diffuseColor.r<.066)){
            outgoingLight=mix(outgoingLight, diffuseColor.rgb*vec3(.82,.91,1.08),.59);
         }
         #include <opaque_fragment>`)
     if(lotus)s.fragmentShader=s.fragmentShader
       .replace('smoothstep(1.601,1.618','smoothstep(1.600,1.611')
       .replace('vec3(.94,.90,.91),.49','vec3(.90,.93,.99),.71')
       .replace('skin*vec3(1.01,.965,.955)','skin*vec3(1.07,1.055,1.045)')
       .replace('wen?22.:18.', 'wen?20.:16.').replace('wen?22.:19.', 'wen?19.:16.')
       .replace('lash*.66','lash*.48')
       .replace('mix(.86,1.', 'mix(.41,1.')
       .replace('vec3(.016,.012,.014),.28','vec3(.022,.019,.021),.32')
     if(orchid)s.fragmentShader=s.fragmentShader
       .replace('if(st.x< -3.){',`
        if(st.x< -8.){
          float u=-st.x-9.,t=st.y;
          float f=u+.018*sin(16.*t+u*7.)+.011*cos(t*29.+u*6.);
          float line=.5+.27*sin(96.*f)+.15*sin(183.*f)+.08*sin(317.*f);
          float coverage=smoothstep(.0,.27,min(u,1.-u))*(1.-smoothstep(.62,1.,t));
          if(line*.66+coverage<.51)discard;
          float shine=pow(.5+.5*cos(9.*t+1.1*sin(f*4.)+bindP.x*27.),5.);
          float wave=sin(59.*(bindP.y-1.78)+29.*abs(bindP.x)+4.*bindP.z);
          float gloss=pow(max(0.,wave),6.);
          diffuseColor.rgb=vec3(.018,.014,.015)*(.6+.76*line)+vec3(.048,.041,.038)*(.78*gloss+.41*shine)*(.34+.66*line);
        }else if(st.x< -3.){`)
       .replace('if(vertical>edge && vertical<rim && arc>0.) discard;', '')
       .replace('skin=mix(skin,vertical<=edge?upper*.87:lower,lidMask);','skin=mix(skin,vertical<=edge?upper:lower,lidMask*.97);')
       .replace('vec3(.90,.93,.99),.71','vec3(.93,.94,.98),.59')
       .replace('smoothstep(.004,.055,bindP.z)','smoothstep(.012,.052,bindP.z)')
       .replace('lash*.48','lash*.28')
       .replace('#include <opaque_fragment>',`
          if(st.x < -8.) outgoingLight=mix(outgoingLight,diffuseColor.rgb,.59);
          if(bindP.y<1.624 && bindP.y>1.56 && abs(bindP.x)<.061 && (st.x>0. || (st.x< -1.1 && st.x> -3.))){
            float fade=1.-smoothstep(1.607,1.624,bindP.y);
            outgoingLight=mix(outgoingLight,vec3(.23,.106,.072)*(.96+.2*sin(bindP.x*51.)),fade*.67);
          }
          #include <opaque_fragment>`)
       .replace('vec3(.46,.231,.162)*(.81+.19*abs(bindP.x)/.05),.45)*(1.-jaw*.48)', 'vec3(.45,.244,.184),.88)*(1.-jaw*.34)')
       .replace('smoothstep(1.600,1.611','smoothstep(1.606,1.626')
       .replace('skin*vec3(1.07,1.055,1.045)','skin*vec3(1.025,1.02,1.035)')

     if(index>=4)s.fragmentShader=s.fragmentShader.replace('vec3 skin=texture2D(atlas,st).rgb;',`
       vec3 skin=texture2D(atlas,st).rgb*vec3(.78,.66,.56);
       float age=abs(bindP.x);
       float creaseY=bindP.y-1.695-.15*(age-.041);
       skin*=1.-.22*exp(-abs(creaseY)*870.)*smoothstep(.036,.048,age);
       skin*=1.-.19*exp(-abs(age-.018+.41*(bindP.y-1.666))*870.)*smoothstep(1.636,1.65,bindP.y)*(1.-smoothstep(1.664,1.67,bindP.y));`)
     if(rebuilt)s.fragmentShader=s.fragmentShader
       .replace('skin*vec3(1.08,1.035,1.01)','skin*vec3(1.01,.965,.955)')
       .replace('vec3(.96,.91,.91),.61','vec3(.94,.90,.91),.49')
       .replace('vec3(.51,.262,.187)','vec3(.46,.231,.162)')
       
       .replace('skin+=vec3(.022,.012,.009)*brow;', 'skin+=vec3(.033,.021,.016)*brow;')
       
     if(index<4)(sable?skin:priorSkin)(s)
   }
   const look=fitEyes(root.getObjectByName("Head"),i,face,revisedFace)
   if(index<4)(sable?soften:priorEyes)(root.getObjectByName('Head'))
   if(index<4)(sable?addLashes:oldLashes)(root.getObjectByName("Head"),i)
   const feet=['LeftFoot','RightFoot'].map(n=>root.getObjectByName(n))
   // Solve in the original bind frame, then transform into the courtyard.
   function local(){actor.position.setScalar(0);actor.rotation.y=0;actor.scale.setScalar(1);actor.updateMatrixWorld(true)}
   local()
   // Revised motion has its own hair response. Do not upload unused legacy offsets.

   mesh.geometry.morphAttributes={}
   mesh.morphTargetInfluences=undefined
   const g=gait(actor,clip,i),period=g.stride/1.1
   const adapter={setTime(t){g.pose(t/period)}}
   const drape=simulate(mesh,root,adapter,period*3)
   const outer=simulate(mesh,root,adapter,period*3,true)
   const sway=secondary(mesh,root,adapter,period*3)
   const position=mesh.geometry.attributes.position
   const live=motion(mesh,i,g.stride)
   const scratch=new Float32Array(position.array.length)
   function cloth(t,fast){drape(t);outer(t);sway(t,fast)}
   return {actor,head:root.getObjectByName("Head"),root,feet,eyes,look,lashes,live,reset(){live?.reset();g.legs.forEach(l=>l.world=null)},update(person,settle,fast){
     local()
     const phase=person.d/g.stride%1+(i?.75:.25)
     g.pose(phase,true,settle,person)
     const t=(1+phase%1)*period
     cloth(t,fast)
     if(phase%1<.14){
       const w=1-T.MathUtils.smoothstep(phase%1,0,.14)
       scratch.set(position.array);cloth(t+period,fast)
       const data=position.array
       for(let j=0;j<mesh.userData.tailEnd*3;j++)data[j]=scratch[j]+w*(data[j]-scratch[j])
     }
     live.apply(fast)
     position.clearUpdateRanges()
     if(fast){
       position.addUpdateRange(0,3*(i?29440:22104))
       const offset=mesh.userData.tailStart
       position.addUpdateRange(3*offset,3*(position.count-offset))
     }
     actor.scale.setScalar(g.scale);actor.rotation.y=Math.PI+person.yaw
     actor.position.set(person.x+Math.sin(person.yaw)*phase*g.stride,-.009,person.z+Math.cos(person.yaw)*phase*g.stride)
     actor.updateMatrixWorld(true)
     follow?.(elapsed,person.yaw)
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
 revised.value=1
 const weather=courtyard(scene,world.scene,sun,scene.background)
 const landscape=valley(scene,world.scene)
 const quest=festival()
 const display=hearth(scene)
 let room=-1,people=[],outside=null,dialogue=false
 const canvas=$('canvas'),keys=new Set(),leads=[...document.querySelectorAll('[data-lead]')]
 let redraw=true
 let lead=0,orbit=0,drag=null,manual=false,paused=false,auto=false,elapsed=0
 let controllers,views,turnGoal=null,stepGoal=null
 const portrait=$('#portrait')
 const spin=$('#spin')
 spin.onchange=()=>{if(spin.checked){portrait.checked=true;reset(false)}resize()}
 portrait.onchange=()=>{spin.checked=false;orbit=0;resize()}
 const mode=$('#mode')
 const {sin,cos}=Math
 const size=new T.Vector2()
 const resize=()=>{
   redraw=true
   canvas.style.height=innerWidth<=720&&mode.value==="both"?"max(590px,77vh)":""
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(portrait.checked?1.5:1,Math.sqrt((portrait.checked?1450000:mode.value==='both'?385000:560000)/(w*h))))
   renderer.setSize(w,h,false)
   const stack=mode.value==='both'&&innerWidth<=720
   $('main').classList.toggle('stack',stack)
   $('#before').hidden=mode.value==='new'
   $('#after').hidden=mode.value==='old'
   $('#after').style.left=mode.value==='both'&&!stack?'calc(50% + 10px)':'10px'
 }
 new ResizeObserver(resize).observe(canvas);mode.onchange=resize;$("#detail").onchange=()=>redraw=true
 function pause(value){redraw=true;paused=value;$('#pause').textContent=paused?'Play':'Pause'}
 function reset(free=false){
   room=-1;outside=null;people=[resident(0),resident(1)];dialogue=false;$('#line').hidden=true
   manual=free;elapsed=0;auto=false;orbit=0;turnGoal=stepGoal=null;keys.clear()
   controllers=[setup(lead,false,!free),setup(lead,false,!free)]
   views=controllers.map(()=>({focus:new T.Vector3(),yaw:0,fresh:true}))
   actors.forEach(a=>a.reset())
   leads.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===lead)))
   $('#manual').setAttribute('aria-pressed',String(manual))
   $('#controls').hidden=!manual
   $('#auto').textContent='Auto walk'
   $('#route').textContent=manual?'Free walk':lead?'Tea tables':'Willow planter'
   $('#pause').disabled=manual
   pause(false)
 }
 function choose(){
   spin.checked=location.hash.includes("orbit")
   portrait.checked=spin.checked||location.hash.includes("face")
   lead=location.hash.includes('wen')?1:0
   mode.value=location.hash.includes('old')?'old':location.hash.includes('compare')?'both':'new'
   reset(!location.hash.includes('compare')&&!location.hash.includes('tour')&&!location.hash.includes('inspect'));resize()
   if(location.hash.includes('side'))orbit=(location.hash.includes('reverse')?-1:1)*Math.PI/2-.055
   if(location.hash.includes('house'))visit(location.hash.includes('tea')?1:0)
   if(location.hash.includes('inspect'))inspectStep()
 }
 window.onhashchange=choose
 leads.forEach((b,i)=>b.onclick=()=>{const angle=orbit;lead=i;reset(manual);if(portrait.checked)orbit=angle})
 function inspectStep(){
   reset()
   for(let k=0;k<540;k++)tick(1/90)
   views.forEach((view,i)=>view.yaw=controllers[i].state.yaw)
   pause(true)
 }
 $('#inspect').onclick=inspectStep
 $('#weather').onchange=()=>{redraw=true;if(!manual&&elapsed>=12)reset()}
 $('#again').onclick=()=>reset()
 $('#manual').onclick=()=>reset(!manual)
 $('#pause').onclick=()=>elapsed>=12?reset():pause(!paused)
 function visit(i){
   if(!manual){
     manual=true;$('#controls').hidden=false;$('#manual').setAttribute('aria-pressed','true');$('#pause').disabled=true
   }
   if(room>=0){people[room].visit=false;controllers[1]=outside}
   room=i;dialogue=false;$('#line').hidden=true
   if(i>=0){
     outside=controllers[1];controllers[1]=setup(lead,false,false,true)
     people[i].visit=true;mode.value='new'
   }
   keys.clear();cruise(false);orbit=0;portrait.checked=false;resize()
   views[1].fresh=true;views[1].yaw=controllers[1].state.yaw
   actors.slice(2,4).forEach(a=>a.reset())
   $('#route').textContent=i<0?'Free walk':homes[i]
   pause(false)
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 function nearby(){
   const a=controllers[1].state.pair[lead]
   const who=people.findIndex((p,i)=>(room<0?!p.inside:room===i&&p.inside)&&distance(a,p)<(room>=0?3.04:1.95))
   const door=doors.findIndex(([x,z])=>distance(a,{x,z})<1.45)
   return {who,door}
 }
 function interact(){
   const {who,door}=nearby()
   const player=controllers[1].state.pair[lead]
   if(room<0&&quest.atGate(player)){quest.release(player);redraw=true;cruise(false);return}
   if(dialogue){dialogue=false;$('#line').hidden=true;return}
   if(who>=0){
     dialogue=true;cruise(false)
     const wet=['snow','rain'].includes($('#weather').value)
     $('#line').textContent=who?(wet?'Tea keeper · Warm your hands by the kettle. The stone steps are slippery.':'Tea keeper · The first pot is ready. Watch for steam beside the west tables.'):(wet?'Lantern keeper · The paper must dry before I hang it outside.':'Lantern keeper · Follow the amber lights to the moon gate.')
     const message=quest.speak(who)
     if(room===who){
       people[who].served=true
       $('#line').textContent=message||(who?'Tea keeper · Your tea is ready. I’ve kept a cup warm by the window.':'Lantern keeper · The lamps are lit. See how the colors change against the paper?')
     }else if(message)$('#line').textContent=message
     $('#line').hidden=false
   }else if(room>=0)visit(-1)
   else if(door>=0)visit(door)
 }
 $('#tea').onclick=()=>visit(1);$('#lamp').onclick=()=>visit(0)
 $('#exit').onclick=()=>visit(-1);$('#talk').onclick=interact
 mode.onchange=()=>{if(room>=0&&mode.value!=='new')visit(-1);reset(manual);resize()}
 function cruise(v){auto=v;$('#auto').textContent=auto?'Stop':'Auto walk'}
 $('#auto').onclick=()=>cruise(!auto)
 function press(code){
   if(!manual)reset(true)
   if(code==='KeyW'){cruise(false);dialogue=false;$('#line').hidden=true}
   turnGoal=stepGoal=null;keys.add(code)
 }
 window.onkeydown=e=>{
   if(e.code==='KeyE'&&!e.repeat){interact();return}
   if(e.code==='Escape'&&room>=0){visit(-1);return}
   if(e.repeat||e.target.matches('select')&&e.code==='Space')return
   if(['KeyA','KeyD','KeyW'].includes(e.code)){e.preventDefault();press(e.code)}
   if(e.code==='Digit1'||e.code==='Digit2'){lead=+(e.code==='Digit2');reset(manual)}
   if(e.code==='Space'&&!manual){e.preventDefault();$('#pause').click()}
 }
 window.onkeyup=e=>keys.delete(e.code)
 window.onblur=()=>{keys.clear();cruise(false);drag=null}
 for(const b of document.querySelectorAll('[data-code]')){
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.code)}
   b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(b.dataset.code)
   b.onclick=e=>{
     if(e.detail!==0)return
     if(b.dataset.code==='KeyW')stepGoal=elapsed+.6
     else turnGoal=(turnGoal??elapsed)+.69,keys.add(b.dataset.code)
   }
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointermove=e=>{if(drag!==null){spin.checked=false;redraw=true;orbit-=(e.clientX-drag)*.007;drag=e.clientX}}
 function tick(dt){
   if(turnGoal!==null&&elapsed>=turnGoal){keys.delete('KeyA');keys.delete('KeyD');turnGoal=null}
   const [speed,turn]=manual?[auto||keys.has('KeyW')||stepGoal>elapsed?1.1:0,+keys.has('KeyA')-Number(keys.has('KeyD'))]:input(elapsed,lead)
   controllers.forEach((c,j)=>{
     if(!j&&(room>=0||mode.value==='new'))return
     c.step(dt,speed,turn)
     const s=c.state
     for(const p of s.pair){
       const moving=p.v>.01||Math.abs(p.spin)>.03
       p.pivot=Math.abs(p.spin)>.05&&p.v<.65
       actors[2*j+s.pair.indexOf(p)].live.step(dt,p,elapsed,room>=0?"dusk":$("#weather").value)
       p.settle=T.MathUtils.clamp(p.settle+(moving?-1:1)*dt*4,0,1)
     }
   })
   people.forEach((p,i)=>{
     if(!(dialogue&&i===nearby().who))round(p,i,dt,$('#weather').value)
     else if(p.inside){
       const delta=Math.PI-p.yaw
       p.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*dt*4
       p.v=0;p.spin=0;p.settle=Math.min(1,p.settle+dt*4)
     }
     actors[4+i].live.step(dt,p,elapsed,p.inside?'dusk':$('#weather').value)
   })
   elapsed+=dt
 }
 function draw(j,dt,x,y,w,h){
   const s=controllers[j].state,view=views[j]
   const inside=j===1&&room>=0
   world.scene.visible=!inside
   const sky=$('#weather').value
   landscape(!inside,elapsed,sky,quest.stage===3)
   renderer.shadowMap.needsUpdate=!inside
   sun.shadow.bias=-.00019
   sun.shadow.normalBias=.012
   actors.forEach(a=>a.root.parent.castShadow=!inside)
   rim.color.setHex(sky==='dusk'?0xffb667:0xffce91)
   rim.intensity=!inside?(sky==='night'?.72:1.95):1.42
   display(1,room,elapsed,people,$('#weather').value)
   actors.forEach((a,k)=>{
     if(k>=4){
       const i=k-4,p=people[i]
       a.actor.visible=!portrait.checked&&(inside?room===i&&p.inside:!p.inside)
       if(a.actor.visible&&(j===0||mode.value!=='both'))a.update(p,p.settle,mode.value!=='old')
       return
     }
     a.actor.visible=(k>>1)===j
     if(!a.actor.visible)return
     const i=k%2,p=s.pair[i]
     a.update(p,T.MathUtils.smootherstep(p.settle,0,1),!!j)
     a.feet.forEach((f,l)=>f.localToWorld(centers[i*2+l].set(0,-.054,.055)))
     const smooth=(b,d)=>T.MathUtils.smoothstep(elapsed%3.375,b,b+d),blink=i?2.18:1.14
     const glance=smooth(i?.68:1.31,.066)-smooth(i?1.67:2.37,.088)
     const other=s.pair[1-i],dx=other.x-p.x,dz=other.z-p.z
     const bearing=dx*cos(p.yaw)-dz*sin(p.yaw)
     const glanceX=-Math.sign(bearing)*glance*8
     a.eyes.set(glanceX,glance*2,smooth(blink,.066)-smooth(blink+.088,.122));a.look(a.eyes);a.lashes?.(a.eyes.z)
   })
   const aim=s.pair[lead]
   const look=new T.Vector3(.55*s.x+.45*aim.x,1.18,.55*s.z+.45*aim.z)
   if(view.fresh){view.focus.copy(look);view.fresh=false}
   const focus=view.focus.lerp(look,1-Math.exp(-dt*9))
   view.yaw+=(s.yaw-view.yaw)*(1-Math.exp(-dt*7))
   const yaw=view.yaw+orbit+(lead?.32:.21),boom=new T.Vector3(sin(yaw),0,cos(yaw))
   const limit=(o,d,b)=>Math.abs(d)<.001?Infinity:(Math.sign(d)*b-o)/d
   const radius=Math.max(.65,Math.min(4.96,limit(focus.x,boom.x,3.38),limit(focus.z,boom.z,7.43)))
   camera.position.copy(focus).addScaledVector(boom,radius)
   camera.position.y+=(.64)+Math.max(0,4.4-radius)*(.55)
   camera.aspect=w/h
   camera.fov=($("#detail").checked?.62:1)*Math.max(53,2*Math.atan(1.42/(camera.aspect*camera.position.distanceTo(focus)))*180/Math.PI)
   if(inside){
     camera.position.set(focus.x*.42,2.14,Math.min(4.55,focus.z+3.72))
     focus.y=1.15
     if(dialogue){camera.position.set(people[room].x+.12,1.71,-1.96);focus.set(people[room].x,1.58,-2.56)}
     camera.fov=dialogue?61:Math.max(58,Math.min(84,58/camera.aspect))
   }
   if(portrait.checked){
     actors[2*j+1-lead].actor.visible=false
     const head=actors[2*j+lead].head
     if(spin.checked)orbit=elapsed*Math.PI/6-.055
     const center=spin.checked?-.045:.035-.085*Math.sin(orbit+.055)**2
     const point=head.localToWorld(new T.Vector3(0,.079,center))
     const r=spin.checked?1.18:.88+.09*Math.sin(orbit+.055)**2,angle=orbit+.055
     camera.position.copy(head.localToWorld(new T.Vector3(r*sin(angle),.079,center+r*cos(angle))))
     camera.fov=Math.max(24,17/camera.aspect)
     camera.lookAt(point)
   }else camera.lookAt(focus)
   camera.updateProjectionMatrix()
   renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.render(scene,camera)
 }
 renderer.setScissorTest(true)
 let last=0,base=0,count=0,bench=null
 const results=$('#results')
 function begin(){
   results.textContent=''
   bench={index:location.hash.includes('sustain')?2:0,frames:[],start:0,prev:0}
   run()
 }
 function run(){
   const k=bench.index
   mode.value=k<2?'old':'new'
   lead=k%2;portrait.checked=false;$('#detail').checked=false;$('#slow').checked=false
   $('#weather').value='dusk';reset();resize()
   bench.maxWork=0;bench.start=bench.prev=0;bench.frames=[]
   $('#test').textContent='Stop test · '+(k+1)+'/4'
 }
 function end(){
   bench=null;$('#test').textContent='Test both views'
 }
 function measure(now){
   const b=bench
   if(!b.start){b.start=now+2000;return}
   if(now<b.start)return
   if(!b.prev){b.prev=now;b.start=now;return}
   b.frames.push(now-b.prev);b.prev=now
   if(now-b.start<(b.index<2?12000:60000))return
   const f=b.frames,avg=f.length*1000/(now-b.start)
   let low=Infinity,total=0,n=0
   for(const dt of f){total+=dt;n++;if(total>=1000){low=Math.min(low,n*1000/total);n=total=0}}
   f.sort((a,b)=>a-b)
   results.textContent+=[b.index<2?'Profile':'Ripple',lead?'Sui Wen':'Swordsman',canvas.width+'×'+canvas.height,((now-b.start)/1000).toFixed(1)+' s',avg.toFixed(1)+' fps','lowest second '+low.toFixed(1),'p95 '+f[Math.floor(f.length*.95)].toFixed(1)+' ms','peak callback '+b.maxWork.toFixed(1)+' ms','worst '+f.at(-1).toFixed(1)+' ms',f.filter(x=>x>34).length+'/'+f.length+' over 34 ms'].join(' · ')+'\n'
   if(++b.index===4)end();else run()
 }
 $('#test').onclick=()=>bench?end():begin()
 window.addEventListener('hashchange',end)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&bench){end();results.textContent+='Test interrupted while hidden.'}})
 for(const el of document.querySelectorAll('button:not(#test),select,input,canvas'))el.addEventListener('pointerdown',end)
 
 choose()
 $('#loading').hidden=true
 if(/test|sustain/.test(location.hash))begin()
 renderer.setAnimationLoop(now=>{
   const startWork=performance.now()
   if(bench)measure(now)
   const dt=Math.min(.08,(now-last)*.001);last=now
   if(paused&&!redraw){base=0;count=0;return}
   redraw=false
   if(!paused){
     let remaining=dt*($("#slow").checked?.4:1)
     while(remaining>1e-8){const t=Math.min(remaining,1/90);tick(t);remaining-=t}
     if(bench&&elapsed>=12)reset();else if(!manual&&elapsed>=12){elapsed=12;pause(true);$('#pause').textContent='Restart'}
   }
   weather($('#weather').value,elapsed,room>=0)
   renderer.getSize(size)
   const split=mode.value==='both',stack=split&&innerWidth<=720
   const w=split&&!stack?Math.floor(size.x/2):size.x,h=stack?Math.floor(size.y/2):size.y
   if(mode.value!=='new')draw(0,dt,0,stack?h:0,w,h)
   if(mode.value!=='old')draw(1,dt,split&&!stack?w:0,0,w,h)
   const s=controllers[1].state,[a,b]=s.pair
   const {who,door}=nearby()
   if(now-(show.lastUI||0)>105||paused){
   show.lastUI=now
   $('#after').textContent=room>=0?homes[room]:people.every(p=>p.inside)?'Ripple · Indoors':people.some(p=>p.inside)||['snow','rain','night'].includes($('#weather').value)?'Ripple · Seeking shelter':'Ripple · Evening rounds'
   $('#exit').hidden=room<0
   const gate=room<0&&quest.atGate(s.pair[lead])
   $('#wish').textContent=quest.task
   $('#talk').hidden=!gate&&mode.value==='old'||(!gate&&!dialogue&&who<0&&room<0&&door<0)
   $('#talk').textContent=gate?'Release · E':dialogue?'Close · E':who>=0?(room===1?'Share tea · E':room===0?'Light lanterns · E':'Talk · E'):room>=0?'Leave · E':'Enter '+homes[door]+' · E'
   $('#clock').textContent=manual?s.metres.toFixed(1)+' m walked':elapsed.toFixed(1)+' / 12 s'
   $('#gap').textContent=mode.value==='old'?'':Math.hypot(a.x-b.x,a.z-b.z).toFixed(2)+' m apart'
   }
   if(bench&&bench.prev)bench.maxWork=Math.max(bench.maxWork,performance.now()-startWork)
   if(!base)base=now
   else if(++count>=60){$('#fps').textContent=(count*1000/(now-base)).toFixed(1)+' fps';base=now;count=0}
 })
}
show().catch(e=>{$('#loading').textContent=String(e);console.error(e)})
