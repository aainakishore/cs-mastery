import * as T from 'three'
// World-space precipitation. Both panels share the same deterministic wind field.
export function courtyard(scene,world,sun,sky){
 const lights=scene.children.filter(x=>x.isHemisphereLight)
 const hemisphere=lights[0],base=hemisphere.intensity
 const presets={
   dusk:[0x8298b4,0x8395b5,.026,2.4,base,1.7],
   day:[0xa9d7ed,0xb8d6db,.017,3.8,2.05,.35],
   rain:[0x485972,0x687889,.055,.68,1.13,2.35],
   snow:[0xb8c7d5,0xc7d6e2,.059,1.28,2.07,1.35],
   night:[0x101934,0x26334f,.045,.24,.52,3.2]
 }
 const uniform={value:0},snow={value:0},wet={value:0}
 const materials=new Set()
 world.traverse(o=>{
   if(!o.isMesh)return
   materials.add(o.material)
   const willow=!!o.parent?.name.startsWith('Willow')||o.name.startsWith('Willow')
   const ground=!!o.parent?.name.startsWith('Paving')||o.name.startsWith('Paving')
   if(!willow&&!ground)return
   const old=o.material.onBeforeCompile,key=o.material.customProgramCacheKey()
   o.material.customProgramCacheKey=()=>key+(willow?'wind':'weather')
   o.material.onBeforeCompile=function(s){
     old.call(this,s)
     if(willow){
       s.uniforms.wind=uniform
       s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
         transformed.x+=.032*smoothstep(2.,4.,position.y)*sin(position.z*2.+wind*1.7+position.x);
       `)
     }else{
       s.uniforms.frost=snow;s.uniforms.wet=wet;s.uniforms.wind=uniform
       s.fragmentShader='uniform float frost,wet,wind;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          float drift=.5+.25*sin(pavingPos.x*2.+pavingPos.z)+.25*sin(5.*pavingPos.z+sin(pavingPos.x*4.));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.81,.89),frost*smoothstep(.08,.87,drift+.12*abs(pavingPos.x)));
          diffuseColor.rgb*=1.-.28*wet;
          vec2 tile=floor(pavingPos.xz*2.);
          vec2 seed=fract(sin(vec2(dot(tile,vec2(73.,41.)),dot(tile,vec2(19.,83.))))*4287.);
          float age=fract(.9*wind+seed.x);
          float r=length(fract(pavingPos.xz*2.)-.25-.5*seed);
          diffuseColor.rgb+=wet*.095*(1.-age)*(1.-smoothstep(.0,.024,abs(r-.23*age)));
       `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=mix(roughnessFactor,.27,wet);
       `)
     }
   }
 })
 const flakes=1300,drops=new Float32Array(flakes*6),powder=new Float32Array(flakes*3)
 function field(arr,mat,Type){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(arr,3))
   const obj=new Type(geo,mat);obj.frustumCulled=false;scene.add(obj);return obj
 }
 const rain=field(drops,new T.LineBasicMaterial({transparent:true,opacity:.33,color:0xc3e4ff,depthWrite:false}),T.LineSegments)
 const flurry=field(powder,new T.PointsMaterial({size:.024,transparent:true,opacity:.82,color:0xf5faff,depthWrite:false}),T.Points)
 let current=''
 return (name,t,inside=false)=>{
   uniform.value=t
   if(name!==current){
     current=name
     const [bg,fog,density,key,fill,paper]=presets[name]
     sky.setHex(bg);scene.fog.color.setHex(fog);scene.fog.density=density
     sun.intensity=key;sun.color.setHex(name==='dusk'?0xffc489:name==='day'?0xffefd7:0xcadfff)
     hemisphere.intensity=fill
     materials.forEach(m=>m.emissiveIntensity=paper)
     rain.visible=name==='rain';flurry.visible=name==='snow'
     wet.value=+rain.visible;snow.value=+flurry.visible
   }
   rain.visible=!inside&&name==="rain";flurry.visible=!inside&&name==="snow";if(!rain.visible&&!flurry.visible)return
   for(let i=0;i<flakes;i++){
     const x=(i*.61803399%1)*8-4+.28*Math.sin(i+t)
     const y=6*(1-(i*.754877+t*(rain.visible?1.7:.12))%1)
     const z=(i*.41421356%1)*16-8
     if(rain.visible)drops.set([x,y,z,x+.014,y-.14,z],i*6)
     else powder.set([x,y,z],i*3)
   }
   ;(rain.visible?rain:flurry).geometry.attributes.position.needsUpdate=true
 }
}
