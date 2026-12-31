import * as T from 'three'
export function fitEyes(head,wen,atlas,portrait){
 const pair=[-1,1].map(side=>{
   const mat=new T.MeshStandardMaterial({roughness:.23})
   mat.customProgramCacheKey=()=>portrait?"cornea":"original"
   mat.onBeforeCompile=s=>{
     s.uniforms.sheet={value:atlas}
     s.uniforms.irisCenter={value:new T.Vector2(wen?(side>0?1469:1207):(side>0?595:320),wen?409:385)}
     s.vertexShader='varying vec3 axis;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\naxis=normalize(position);')
     s.fragmentShader='uniform sampler2D sheet;uniform vec2 irisCenter;varying vec3 axis;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       vec2 p=normalize(axis).xy/.395;
       float r=length(p);
       vec2 point=irisCenter+vec2(p.x,-p.y)*vec2(25.,21.);
       vec3 iris=texture2D(sheet,point/vec2(1774.,887.)).rgb;
       iris*=1.-.57*smoothstep(.72,1.,r);
       vec3 sclera=mix(vec3(.30,.267,.242),vec3(.16,.10,.085),smoothstep(1.,2.25,r));
       diffuseColor.rgb=mix(iris,sclera,smoothstep(.93,1.04,r))*(1.-.48*smoothstep(-.28,.68,p.y));
     `).replace('#include <opaque_fragment>',`
       outgoingLight=mix(outgoingLight,diffuseColor.rgb,.46);
       outgoingLight+=vec3(.65,.68,.72)*exp(-130.*dot(p-vec2(-.23,.25),p-vec2(-.23,.25)));
       #include <opaque_fragment>`)
     if(portrait)s.fragmentShader=s.fragmentShader.replace('xy/.395','xy/.354')
       .replace('vec3(.30,.267,.242)','vec3(.23,.196,.18)')
       .replace('vec3(.65,.68,.72)','vec3(.24,.26,.29)').replace('130.*dot','84.*dot')
       .replace('iris*=1.',`
         iris=mix(iris,vec3(.012,.006,.003),1.-smoothstep(.31,.43,r));
         iris+=vec3(.087,.047,.017)*smoothstep(.4,.64,r)*(1.-smoothstep(.72,1.,r))*clamp(-p.y+.26,0.,1.);
         iris*=1.`)
   }
   const prefix=side>0?'Left':'Right'
   const orb=head.getObjectByName(prefix+'Globe')
   if(orb){
     orb.material=mat
     return orb.parent
   }
   const globe=new T.Mesh(new T.SphereGeometry(portrait?.0185:.0157,48,32),mat)
   globe.position.set(side*(wen?.031:.0325),portrait?.0522:.0515,portrait?.070:.067)
   head.add(globe)
   return globe
 })
 return gaze=>pair.forEach((g,j)=>{
   g.rotation.set(gaze.y*.012,gaze.x*.008+(j?-1:1)*.008,0)
   if(g.isBone){
     const side=j?'Left':'Right'
     head.getObjectByName(side+'UpperLid').rotation.x=gaze.z*.392
     head.getObjectByName(side+'LowerLid').rotation.x=-gaze.z*.093
   }else g.visible=gaze.z<.999
 })
}
