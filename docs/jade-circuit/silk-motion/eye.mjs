import * as T from 'three'
export function fitEyes(head,wen,atlas){
 const pair=[-1,1].map(side=>{
   const mat=new T.MeshStandardMaterial({roughness:.23})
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
   }
   const globe=new T.Mesh(new T.SphereGeometry(.0157,48,32),mat)
   globe.position.set(side*(wen?.031:.0325),.0515,.067)
   head.add(globe)
   return globe
 })
 return gaze=>pair.forEach((g,j)=>{
   g.rotation.set(gaze.y*.012,gaze.x*.008+(j?-1:1)*.008,0)
   g.visible=gaze.z<.999
 })
}
