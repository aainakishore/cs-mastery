export function skin(s){
 s.vertexShader='attribute float dermis; varying float isSkin;\n'+s.vertexShader.replace('st=uv;', 'isSkin=dermis;st=uv;')
 s.fragmentShader='varying float isSkin;\n'+s.fragmentShader.replace('vec2 px=st*res;',`
   vec2 px=st*res;
   float inner=exp(-pow(abs(px.x-(female>.5?1338.:457.))/113.,2.));
   float arch=exp(-pow(abs(px.y-(female>.5?343.:323.))/39.,2.));
   vec2 portraitUV=st+vec2(0.,inner*arch*.013);
 `).replace('vec3 skin=texture2D(atlas,st).rgb;',`
   vec3 skin=texture2D(atlas,portraitUV).rgb;
   skin=mix(skin,vec3(.30,.147,.102),inner*arch*.31);`)
 .replace('#include <opaque_fragment>',`
   if(isSkin>.5){
     float forward=smoothstep(.025,.071,bindP.z);
     float cheeks=1.-smoothstep(.039,.063,abs(bindP.x));
     float coverage=forward*cheeks*smoothstep(1.603,1.637,bindP.y);
     float blush=exp(-pow((abs(bindP.x)-.043)/.021*(abs(bindP.x)-.043)/.021,1.)-pow(abs(bindP.y-1.685)/.019,2.));
     float jaw=smoothstep(1.615,1.68,bindP.y);
     vec3 base=vec3(.413,.209,.149)*(.62+.38*jaw)*(.81+.27*normal.y+.17*normal.z);
     float temple=smoothstep(.048,.077,abs(bindP.x));
     float hairline=1.774-.064*temple-.07*(1.-smoothstep(-.05,.04,bindP.z));
     float root=smoothstep(hairline-.004,hairline+.014,bindP.y);
     base=mix(base,vec3(.014,.010,.011),root);
     coverage*=1.-root;
     vec3 lit=mix(base,outgoingLight,coverage);
     float grain=fract(52.982*fract(dot(floor(st*vec2(3080.,1540.)),vec2(.06711,.005837))))-.5;
     float detail=1.-smoothstep(.001,.006,length(fwidth(st)));
     outgoingLight=lit*(1.+grain*.081*detail)+vec3(.029,.002,.003)*blush*forward;
   }
   #include <opaque_fragment>`)
}
export function soften(head){
 for(const side of ['Left','Right']){
   const globe=head.getObjectByName(side+'Globe')
   globe.scale.set(.943,.96,.94)
   globe.position.z=.00065
   const mat=globe.material,original=mat.onBeforeCompile
   mat.roughness=.39
   mat.customProgramCacheKey=()=> 'sable-eye'
   mat.onBeforeCompile=s=>{
     original(s)
     s.fragmentShader=s.fragmentShader.replace('xy/.354','xy/.376')
      .replace('vec3(.23,.196,.18)','vec3(.195,.165,.153)')
      .replace('vec3(.24,.26,.29)','vec3(.155,.16,.17)')
      .replace('diffuseColor.rgb,.46','diffuseColor.rgb,.79')
      .replace('smoothstep(.93,1.04,r)','smoothstep(.82,1.09,r)')
   }
 }
}
