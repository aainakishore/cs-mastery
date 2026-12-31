export function skin(s){
 s.vertexShader='attribute float dermis; varying float isSkin;\n'+s.vertexShader.replace('st=uv;', 'isSkin=dermis;st=uv;')
 s.fragmentShader='varying float isSkin;\n'+s.fragmentShader.replace('vec2 px=st*res;',`
   vec2 px=st*res;
   float inner=exp(-pow(abs(px.x-(female>.5?1338.:457.))/113.,2.));
   float arch=exp(-pow(abs(px.y-(female>.5?343.:323.))/39.,2.));
   vec2 portraitUV=st+vec2(0.,inner*arch*.013);
 `).replace('vec3 skin=texture2D(atlas,st).rgb;',`
   vec3 skin=texture2D(atlas,portraitUV).rgb;
   skin=mix(skin,vec3(.30,.147,.102),inner*arch*.30);`)
 .replace('#include <opaque_fragment>',`
   if(isSkin>.5){
     float forward=smoothstep(.025,.071,bindP.z);
     float cheeks=1.-smoothstep(.039,.063,abs(bindP.x));
     float lower=1.-smoothstep(1.66,1.692,bindP.y);
     float coverage=forward*cheeks*smoothstep(1.603,1.637,bindP.y);
     coverage*=1.-lower*smoothstep(.024,.043,abs(bindP.x));
     coverage*=smoothstep(.052,.081,bindP.z);
     float blush=exp(-pow((abs(bindP.x)-.043)/.021*(abs(bindP.x)-.043)/.021,1.)-pow(abs(bindP.y-1.685)/.019,2.));
     float jaw=smoothstep(1.615,1.68,bindP.y);
     vec3 base=vec3(.413,.209,.149)*(.62+.38*jaw)*(.81+.27*normal.y+.17*normal.z);
     float temple=smoothstep(.048,.077,abs(bindP.x));
     float hairline=1.774-.064*temple-.07*(1.-smoothstep(-.05,.04,bindP.z));
     float earArch=exp(-pow(abs(bindP.z+.012)/.029,2.))*temple;
     hairline+=.038*earArch;
     float root=smoothstep(hairline-.012,hairline+.017,bindP.y+sin(bindP.z*713.)*.0016);
     base=mix(base,vec3(.014,.010,.011),root);
     coverage*=1.-root;
     float ear=smoothstep(.069,.081,abs(bindP.x))*(1.-smoothstep(.015,.043,abs(bindP.z+.014)));
     base*=1.-.28*ear*(1.-normal.z);
     float occlusion=exp(-pow(abs(bindP.y-1.613)/.024,2.))*smoothstep(-.042,.044,bindP.z);
     base*=1.-.35*occlusion;
     vec3 lit=mix(base,outgoingLight,coverage);
     float cheek=exp(-pow(abs(abs(bindP.x)-.036)/.026,2.)-pow(abs(bindP.y-1.681)/.015,2.));
     float soft=max(0.,dot(normal,normalize(vec3(-.34,.55,.86))));
     lit+=forward*cheek*vec3(.043,.017,.013)*soft;
     float lip=exp(-pow(abs(bindP.y-1.643)/.005,2.)-pow(abs(bindP.x)/.019,2.))*forward;
     lit+=vec3(.052,.029,.021)*lip*pow(soft,4.);
     lit*=1.-.093*forward*smoothstep(1.74,1.768,bindP.y);
     float lids=exp(-pow(abs(abs(bindP.x)-.032)/.018,2.)-pow(abs(bindP.y-1.709)/.004,2.))*forward;
     lit*=1.-.18*lids;
     lit+=vec3(.035,.018,.013)*jaw*(1.-root)*max(0.,normal.y);
     float grain=fract(52.982*fract(dot(floor(st*vec2(3080.,1540.)),vec2(.06711,.005837))))-.5;
     float detail=1.-smoothstep(.001,.006,length(fwidth(st)));
     outgoingLight=lit*(1.+grain*.081*detail)+vec3(.029,.002,.003)*blush*forward;
   }
   #include <opaque_fragment>`)
}
export function soften(head){
 for(const side of ['Left','Right']){
   const globe=head.getObjectByName(side+'Globe')
   globe.scale.set(.932,.944,.921)
   globe.position.z=.00084
   const mat=globe.material,original=mat.onBeforeCompile
   mat.roughness=.39
   mat.customProgramCacheKey=()=> 'veil-eye'
   mat.onBeforeCompile=s=>{
     original(s)
     s.fragmentShader=s.fragmentShader.replace('xy/.354','xy/.376')
      .replace('vec3(.23,.196,.18)','vec3(.195,.165,.153)')
      .replace('vec3(.24,.26,.29)','vec3(.41,.39,.36)')
      .replace('diffuseColor.rgb,.46','diffuseColor.rgb,.79')
      .replace('smoothstep(.93,1.04,r)','smoothstep(.82,1.09,r)')
   }
 }
}

// Sweep individual lash tips from the weighted upper lid, in its own local frame.
import * as T from 'three'
export function lashes(head,wen){
 for(const sign of [-1,1]){
   const bone=head.getObjectByName((sign>0?'Left':'Right')+'UpperLid')
   const positions=[],colors=[]
   for(let i=0;i<57;i++){
     const u=i/56,d=2*u-1,x=d*.0138,y=.001*d+(wen?.0048:.0042)*(1-d*d)**.8-.0006
     const z=Math.sqrt(.0185**2-x*x-y*y)+.00065
     const length=(wen?.0039:.0021)*(.64+.34*u+.17*Math.sin(i*37))
     for(const t of [0,.49,.49,1]){
       positions.push(sign*(x+t*length*u*.75),y+length*(t*t*.69-.14*t),z+length*t)
       colors.push(.024,.011,.009,.77*(1-t*.87))
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
   bone.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})))
 }
}
