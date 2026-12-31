import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Reflector } from 'three/addons/objects/Reflector.js'
import type { Weather } from '../routes/Bellvine'
import { art } from './jade'
import { clearGround, sites, type Edition } from './court'

const skies = {
  Day: [0xa4d8fd,0xffedcc,3.1,1.95,.009,0],
  Dusk: [0x8395b5,0xffbe8e,1.24,1.1,.019,13],
  Night: [0x192c50,0x8db7ff,.52,.48,.021,21],
  Rain: [0x536e90,0xaacbff,1.14,1.15,.027,18],
  Snow: [0xbdcfde,0xffebdd,1.43,1.92,.033,11],
}
function release(root:T.Object3D) {
  root.traverse(obj=>{
    if (!(obj instanceof T.Mesh)) return
    obj.geometry.dispose()
    for (const mat of [obj.material].flat()){
      for (const tex of Object.values(mat)) if(tex instanceof T.Texture) tex.dispose()
      mat.dispose()
    }
  })
}

export function mountCourt(canvas:HTMLCanvasElement,status:(v:string)=>void, hint:(v:string,n:boolean)=>void, advance:(step:number)=>void) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  renderer.setPixelRatio(Math.min(1.35,devicePixelRatio))
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.14
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(56,1,.045,285)
  const sun=new T.DirectionalLight(), fill=new T.HemisphereLight(0xffffff,0xb2a293)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.4,far:60})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.normalBias=.019
  scene.add(sun,fill)
  const bulbs=Array.from({length:7},()=>{
    const bulb=new T.PointLight(0xffa655,12,5,2)
    scene.add(bulb)
    return bulb
  })
  const response=new T.PointLight(0xffb347,0,12)
  response.position.set(1,1,-24)
  const flame=new T.Mesh(new T.SphereGeometry(.12,12,8),new T.MeshBasicMaterial({color:0xffdd88}))
  flame.position.copy(response.position)
  flame.visible=false
  scene.add(response,flame)
  const mirror=new Reflector(new T.PlaneGeometry(16.6,15.6),{textureWidth:640,textureHeight:360,color:0x888888,multisample:0})
  mirror.rotation.x=-Math.PI/2
  mirror.position.set(0,.003,0)
  const glass=mirror.material as T.ShaderMaterial
  glass.transparent=true
  glass.depthWrite=false
  glass.uniforms.wet={value:.3}
  glass.uniforms.seconds={value:0}
  glass.uniforms.river={value:0}
  glass.uniforms.showers={value:0}
  glass.vertexShader='varying vec2 surface;\n'+glass.vertexShader.replace('vUv = textureMatrix','surface = (modelMatrix * vec4(position,1.)).xz; vUv = textureMatrix')
  glass.fragmentShader=`
    varying vec2 surface;
    uniform float wet, seconds, river, showers;
  `+glass.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
    vec2 uv=vUv.xy/vUv.w;
    float wave=sin(surface.y*39.+seconds*2.+sin(surface.x*3.))+0.55*sin(surface.y*74.-seconds*3.+surface.x*4.);
    uv.y+=mix(.0015,.009,river)*wave;
    vec2 cell=floor(surface*1.8);
    vec2 seed=fract(sin(vec2(dot(cell,vec2(13.,75.)),dot(cell,vec2(53.,29.))))*4375.);
    float age=fract(seconds*1.38+seed.x);
    vec2 delta=fract(surface*1.8)-.25-.5*seed;
    float ring=(1.-smoothstep(.0,.026,abs(length(delta)-age*.245)))*(1.-age)*showers;
    vec4 base=texture2D(tDiffuse,uv+ring*delta*.045);
    base.rgb+=vec3(.28,.36,.42)*ring;
  `)
    .replace('blendOverlay( base.rgb, color ), 1.0','blendOverlay( base.rgb, color ), wet')
  mirror.renderOrder=1
  scene.add(mirror)
  const drops=new Float32Array(1800*6)
  for(let i=0;i<drops.length;i+=6){
    drops[i]=Math.random()*16-8; drops[i+1]=Math.random()*10; drops[i+2]=8-Math.random()*24
  }
  const particles=new T.BufferGeometry()
  const positions=new T.BufferAttribute(drops,3)
  particles.setAttribute('position',positions)
  const rain=new T.LineSegments(particles,new T.LineBasicMaterial({color:0xc5e6ff,transparent:true,opacity:.36,depthWrite:false}))
  const snow=new T.Points(particles,new T.PointsMaterial({color:0xffffff,size:.032,transparent:true,opacity:.85,depthWrite:false}))
  rain.frustumCulled=snow.frustumCulled=false
  scene.add(rain,snow)
  let model:T.Group|undefined, version=0, paused=false, original=false, sky:Weather='Rain'
  let yaw=.075,pitch=.02,step=0,near=false,lastHint=''
  const winter={value:0}
  function weather(w:Weather){
    sky=w
    const [bg,key,power,ambient,fog,lamp]=skies[w]
    scene.background=new T.Color(bg)
    scene.fog=new T.FogExp2(bg,fog)
    sun.color.setHex(key);sun.intensity=power
    sun.position.set(w==='Day'?12:14,w==='Day'?19:9,w==='Day'?8:-9)
    fill.color.setHex(w==='Night'?0x859fd2:w==='Day'?0xf1fbff:0xbedaff)
    fill.intensity=ambient
    for(const bulb of bulbs)bulb.intensity=lamp
    glass.uniforms.showers.value=Number(w==='Rain')
    rain.visible=w==='Rain'; snow.visible=w==='Snow'
    winter.value=Number(snow.visible)
    model?.traverse(obj=>{
      if(obj instanceof T.Mesh)for(const mat of [obj.material].flat()){
        mat.emissiveIntensity=w==='Day'?.025:w==='Night'?2.1:1.55
        if(mat.name==='M_Rain'||mat.name==='M_Silver'||mat.name==='M_Pool')
          mat.roughness=w==='Rain'?.21:.82
      }
    })
    renderer.shadowMap.needsUpdate=true
  }
  function entrance(){
    near=false;lastHint=''
    camera.position.set(-.25,1.48,7.55)
    yaw=.075;pitch=.02
  }
  function load(edition:Edition){
    const id=++version
    status('Opening courtyard…')
    original=edition!=='Revised'
    entrance()
    const anchors=original?[-5,-2.3,.4,3.2,5.5]:[-5.55,-2.72,-.54,4.26,5.55]
    bulbs.forEach((b,i)=>b.position.set(i>=5?5:original?-3.94:[-3.47,-3.47,-3.57,-3.88,-3.47][i],i>=5?2.06:original?2.48:2.69,anchors[i]??(i===5?-2.88:-6.24)))
    const file=original?'Original':'Revised'
    const embedded=document.getElementById('glb-'+file)?.textContent
    new GLTFLoader().load(embedded || art('court/'+file+'.glb'),gltf=>{
      if(id!==version){release(gltf.scene);return}
      if(model){scene.remove(model);release(model)}
      model=gltf.scene
      model.traverse(obj=>{
        if(!(obj instanceof T.Mesh))return
        obj.castShadow=obj.receiveShadow=true
        for(const mat of [obj.material].flat()){
          if(mat.name==='M_Canal')continue
          mat.onBeforeCompile=(shader:T.WebGLProgramParametersWithUniforms)=>{
            shader.uniforms.winter=winter
            shader.fragmentShader='uniform float winter;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
              #include <color_fragment>
              float topFace = (vec4(normalize(vNormal),0.) * viewMatrix).y;
              float cover = smoothstep(.36,.97,topFace);
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.86,.94),winter*cover*.93);
            `)
          }
        }
      })
      scene.add(model);weather(sky);status('')
    },undefined,()=>{if(id===version)status('Could not open the model. Use the local web preview and reload.')})
  }
  const keys=new Set<string>()
  let dx=0,dz=0
  function act(){
    if(!near || paused || !sites[step])return
    near=false
    lastHint=""
    hint("",false)
    advance(++step)
    if(step===sites.length){flame.visible=true;response.intensity=38}
  }
  function restart(){step=0;advance(0);entrance();flame.visible=false;response.intensity=0;near=false}
  const events=new AbortController(), options={signal:events.signal}
  function clear(){keys.clear();dx=dz=0}
  window.addEventListener('blur',clear,options)
  window.addEventListener('keydown',e=>{
    if(paused||e.altKey||e.metaKey||e.ctrlKey||e.target instanceof HTMLSelectElement)return
    if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyR','KeyE'].includes(e.code)){
      e.preventDefault()
      keys.add(e.code)
      if(!e.repeat && e.code==='KeyE')act()
      if(!e.repeat && e.code==='KeyR')entrance()
    }
  },options)
  window.addEventListener('keyup',e=>keys.delete(e.code),options)
  const fingers=new Map<number,{x:number;y:number;walk:boolean}>()
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,walk:e.pointerType==='touch'&&e.offsetX<canvas.clientWidth/2})
  },options)
  canvas.addEventListener('pointermove',e=>{
    const point=fingers.get(e.pointerId)
    if(!point)return
    const x=e.clientX-point.x,y=e.clientY-point.y
    if(point.walk){dx=x/48;dz=-y/48}
    else{yaw-=x*.005;pitch-=y*.005;point.x=e.clientX;point.y=e.clientY}
  },options)
  canvas.addEventListener('lostpointercapture',e=>{
    if(fingers.get(e.pointerId)?.walk)dx=dz=0
    fingers.delete(e.pointerId)
  },options)
  const resize=new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
  })
  resize.observe(canvas)
  const pressed=(k:string)=>Number(keys.has(k))
  let last=0
  renderer.setAnimationLoop(now=>{
    const dt=Math.min(.05,(now-last)/1000);last=now
    if(paused||!model||document.hidden)return
    yaw+=(pressed('ArrowLeft')-pressed('ArrowRight'))*dt*1.88
    pitch=T.MathUtils.clamp(pitch,-1.26,1.15)
    camera.rotation.set(pitch,yaw,0,'YXZ')
    const side=pressed('KeyD')-pressed('KeyA')+dx
    const forward=pressed('KeyW')-pressed('KeyS')+pressed('ArrowUp')-pressed('ArrowDown')+dz
    const speed=dt*2.75/Math.max(1,Math.hypot(side,forward))
    const p=camera.position, x=p.x+speed*(side*Math.cos(yaw)-forward*Math.sin(yaw)),z=p.z-speed*(forward*Math.cos(yaw)+side*Math.sin(yaw))
    if(clearGround(x,p.z,original))p.x=x
    if(clearGround(p.x,z,original))p.z=z
    const goal=sites[step]
    if(goal){
      const viaGate=step===3 && p.z> -7.4
      const gx=(viaGate?1.05:goal.x)-p.x,gz=(viaGate?-7.8:goal.z)-p.z
      const dist=Math.hypot(gx,gz)
      near=!viaGate && dist<2.2
      const angle=Math.atan2(gx,-gz)+yaw
      const dir=Math.cos(angle)<-.6?'Behind':Math.abs(Math.sin(angle))<.28?'Ahead':Math.sin(angle)>0?'Right':'Left'
      const label=near?'near':(viaGate?'Moon gate · ':'')+dir+' · '+dist.toFixed(1)+' m'
      if(label!==lastHint){hint(label,near); lastHint=label}
    }
    if(rain.visible||snow.visible){
      for(let i=0;i<drops.length;i+=6){
        drops[i+1]-=dt*(rain.visible?11:.56+i%7*.135)
        if(drops[i+1]<0)drops[i+1]+=10
        if(snow.visible)drops[i]+=Math.sin(now*.001+i)*dt*.36
        drops[i+3]=drops[i]+(rain.visible?.04:0)
        drops[i+4]=drops[i+1]+(rain.visible?.22:0)
        drops[i+5]=drops[i+2]
      }
      positions.needsUpdate=true
    }
    if(flame.visible){
      flame.position.z=Math.min(-13,flame.position.z+dt*1.9)
      response.position.copy(flame.position)
    }else flame.position.z=-24
    // Reuse the same reflection pass beyond the gate to limit GPU load.
    const river=p.z < -7.7
    mirror.visible=river || (!original && ['Rain','Night','Dusk'].includes(sky))
    mirror.position.set(0,river?-.399:.003,river?-24.7:0)
    mirror.scale.set(river?4.9:1,river?2.25:1,1)
    glass.uniforms.seconds.value=now*.001
    glass.uniforms.river.value=Number(river)
    glass.uniforms.wet.value=river?.56:sky==='Rain'?.34:.16
    renderer.render(scene,camera)
  })
  return {load,weather,act,restart,pause(value:boolean){paused=value;clear()},dispose(){
    version++;events.abort();resize.disconnect();renderer.setAnimationLoop(null)
    mirror.dispose();release(scene);particles.dispose();rain.material.dispose();snow.material.dispose();sun.shadow.dispose();renderer.dispose()
  }}
}
