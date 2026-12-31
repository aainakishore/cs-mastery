import * as T from 'three'
export function fitEyes(head,wen){
 const pair=[-1,1].map(side=>{
   const mat=new T.MeshStandardMaterial({roughness:.24})
   mat.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 axis;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\naxis=normalize(position);')
     s.fragmentShader='varying vec3 axis;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       vec2 p=axis.xy/.426;
       float r=length(p),a=atan(p.y,p.x);
       float fiber=.72+.11*sin(97.*a+sin(23.*a)+r*5.)+.11*sin(131.*a-4.*r);
       vec3 iris=vec3(.083,.042,.021)*fiber*(1.-.42*p.y);
       iris=mix(vec3(.006,.003,.002),iris,smoothstep(.38,.46,r)*(1.-smoothstep(.77,1.,r)));
       diffuseColor.rgb=mix(iris,vec3(.204,.183,.168),smoothstep(.97,1.06,r));
       diffuseColor.rgb*=1.-.71*smoothstep(-.35,.84,p.y);
     `)
   }
   const globe=new T.Mesh(new T.SphereGeometry(.0157,48,32),mat)
   globe.position.set(side*(wen?.031:.0325),.051,.065)
   head.add(globe)
   return globe
 })
 return gaze=>pair.forEach((g,j)=>g.rotation.set(gaze.y*.013,gaze.x*.006+(j?-1:1)*.004,0))
}
