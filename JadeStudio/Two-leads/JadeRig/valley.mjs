import * as T from 'three'
const {sin,cos,PI}=Math
export function valley(scene,world){
 const group=new T.Group();scene.add(group)
 let seed=38
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const time={value:0},enabled={value:0},snow={value:0},wet={value:0}
 const top={value:new T.Color()},horizon={value:new T.Color()}
 const dome=new T.Mesh(new T.SphereGeometry(151,48,24),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{top,horizon},
   vertexShader:'varying vec3 d; void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform vec3 top,horizon;
   void main(){
     vec3 v=normalize(d);
     float g=max(0.,dot(v,normalize(vec3(-.46,.19,-1.))));
     vec3 c=mix(horizon,top,smoothstep(.0,.68,v.y));
     c+=horizon*(pow(g,26.)*.42+pow(g,900.)*.7);
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 }))
 group.add(dome)
 const layers=[]
 for(let j=0;j<4;j++){
   const positions=[],idx=[],radius=45+j*16
   for(let k=0;k<=800;k++){
     const a=2*PI*k/800
     const y=radius*(.09+j*.048+.061*sin(7*a+3*j)+.034*cos(17*a+j)+.01*sin(51*a)+.014*rand())
     positions.push(radius*sin(a),-4,radius*cos(a),radius*sin(a),y,radius*cos(a))
     const n=2*k
     if(k)idx.push(n-2,n-1,n,n,n-1,n+1)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(idx)
   const m=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,fog:true}))
   layers.push(m);group.add(m)
 }
 // A shared, deterministic canopy of tapered leaves, each folded along the midrib.
 const verts=[],colors=[],faces=[]
 function leaf(x,y,z,a,l,w,drop,tone){
   const b=verts.length/3,c=cos(a),s=sin(a)
   verts.push(x,y,z,x+c*l*.4-s*w,y+.016,z+s*l*.4+c*w,x+c*l*.44,y+.05,z+s*l*.44,x+c*l*.4+s*w,y+.016,z+s*l*.4-c*w,x+c*l,y-drop,z+s*l)
   for(const f of [.48,.91,1,.66,.95])colors.push(tone.r*f,tone.g*f,tone.b*f)
   faces.push(b,b+1,b+2,b,b+2,b+3,b+1,b+4,b+2,b+2,b+4,b+3)
 }
 for(let j=0;j<170;j++){
   const x=(j%2?1:-1)*(3.25+rand()*.9),z=rand()*13-6.6
   const color=new T.Color([0x476337,0x425d3c,0x687f43,0x364f36][j%4])
   for(let k=0;k<30;k++)leaf(x+rand()*.48-.24,.08+rand()*.33,z+rand()*.54,rand()*6.28,.08+rand()*.32,.012+rand()*.04,rand()*.085,color)
 }
 for(let j=0;j<115;j++){
   const x=1.3+rand()*3,z=rand()*5-3,y=3.5+rand()*1.85
   for(let k=0;k<26;k++)leaf(x+.14*sin(k*.21+j),y-k*.07,z+.12*cos(k*.3),j+k*2.3,.12+rand()*.14,.016,.12+rand()*.13,new T.Color(k%3?0x557845:0x344e39))
 }
 const bot=new T.BufferGeometry()
 bot.setAttribute('position',new T.Float32BufferAttribute(verts,3));bot.setAttribute('color',new T.Float32BufferAttribute(colors,3));bot.setIndex(faces);bot.computeVertexNormals()
 const leaves=new T.Mesh(bot,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
 leaves.material.onBeforeCompile=s=>{
   s.uniforms.clock=time;s.uniforms.ice=snow
   s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.x+=.072*smoothstep(.1,2.,position.y)*sin(clock*1.5+position.z+position.y*.85);`)
   s.fragmentShader='uniform float ice;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.65,.76,.87),ice*.74);`)
 }
 group.add(leaves)
 // Break up clean surfaces with world-space grain, weather darkening and cap snow.
 const patched=new Set()
 world.traverse(o=>{
   if(!o.isMesh||!/TeaHouse|MoonGate|ReedStall|Paving/.test(o.name+o.parent.name))return
   if(patched.has(o.material))return;patched.add(o.material)
   const mat=o.material,old=mat.onBeforeCompile,key=mat.customProgramCacheKey()
   mat.customProgramCacheKey=()=>key+'river'
   mat.onBeforeCompile=function(s){
     old.call(this,s)
     Object.assign(s.uniforms,{river:enabled,ice:snow,water:wet})
     s.vertexShader='varying vec3 stone,upN;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     stone=(modelMatrix*vec4(position,1.)).xyz;upN=mat3(modelMatrix)*normal;`)
     s.fragmentShader='varying vec3 stone,upN;uniform float river,ice,water;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 p=stone.xz+stone.y*vec2(.38,1.);
       float mottling=.5+.24*sin(4.*p.x+sin(p.y*6.))+.19*sin(p.y*13.+p.x)+.07*sin(p.x*34.+p.y*25.);
       float grain=fract(sin(dot(floor(p*172.),vec2(12.98,78.23)))*43758.);
       float edge=1.-smoothstep(.0,.64,stone.y);
       vec3 aged=diffuseColor.rgb*(.71+.31*mottling+.19*grain-.17*water);
       aged=mix(aged,aged*vec3(.41,.69,.32),edge*smoothstep(.52,.91,mottling)*.8);
       aged=mix(aged,vec3(.69,.79,.88),ice*smoothstep(.39,.87,upN.y)*.8);
       diffuseColor.rgb=mix(diffuseColor.rgb,aged,river);`)
   }
 })
 let lift=null;const lamps=[]
 const glowCanvas=document.createElement('canvas')
 glowCanvas.width=glowCanvas.height=96
 const ctx=glowCanvas.getContext('2d'),fade=ctx.createRadialGradient(48,48,0,48,48,48)
 fade.addColorStop(0,'#fff9cf');fade.addColorStop(.18,'#ffa142a1');fade.addColorStop(.56,'#ff731838');fade.addColorStop(1,'#ff7f0000')
 ctx.fillStyle=fade;ctx.fillRect(0,0,96,96)
 const matGlow=new T.SpriteMaterial({map:new T.CanvasTexture(glowCanvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const pools=[]
 for(const [x,y,z] of [[-3.46,2.37,-1.62],[3.46,2.37,-4.85],[2.25,1.53,-2.95],[2.45,1.53,-5.7]]){
   const glow=new T.Sprite(matGlow);glow.position.set(x,y,z);glow.scale.setScalar(1.46);group.add(glow)
   const pool=new T.Sprite(matGlow);pool.position.set(x,y,z+.12);pool.scale.setScalar(.79);group.add(pool);pools.push(pool)
 }
 for(let i=0;i<16;i++){
   const lamp=new T.Group(),paper=new T.Mesh(new T.CylinderGeometry(.115,.085,.19,10),new T.MeshBasicMaterial({color:0xffbf65}))
   const base=new T.Mesh(new T.CylinderGeometry(.18,.12,.055,8),new T.MeshStandardMaterial({color:0x9c351a}))
   const halo=new T.Sprite(matGlow);halo.position.set(0,.12,.11);halo.scale.setScalar(1.16);lamp.add(halo)
   paper.position.y=.11;lamp.add(paper,base);group.add(lamp);lamps.push(lamp)
 }
 const sparks=new Float32Array(3*106),geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(sparks,3))
 const dust=new T.Points(geo,new T.PointsMaterial({color:0xffdb83,transparent:true,opacity:.75,size:.023,depthWrite:false}))
 dust.frustumCulled=false;group.add(dust)
 const tones={dusk:[0x254b70,0xe9ad89],night:[0x07142b,0x426081],rain:[0x243b51,0x93a8b2],day:[0x4085bb,0xffefce],snow:[0x8198bb,0xf1f4ff]}
 return (on,t,sky,released)=>{
   group.visible=!!on;enabled.value=+on
   if(!on)return
   matGlow.opacity=sky==='day'?.18:sky==='night'?.89:.62
   pools.forEach((m,i)=>m.scale.setScalar(.78+.10*sin(3*t+i)))
   time.value=t;snow.value=+(sky==='snow');wet.value=+(sky==='rain')
   top.value.setHex(tones[sky][0]);horizon.value.setHex(tones[sky][1])
   layers.forEach((m,j)=>m.material.color.setHex(0x264657).lerp(top.value,.24+j*.18).lerp(horizon.value,.026+j*.036))
   if(released&&(lift===null||lift>t))lift=t
   lamps.forEach((m,k)=>{
     m.visible=released
     const rise=Math.max(0,t-lift-k*.28);m.position.set(.86+sin(k*9.7)*(.84+k*.11),-.42+Math.min(1.6+k*.18,rise*.44)+.07*sin(t*2+k),-12.4-k*.38-.22*sin(t+k))
   })
   dust.visible=sky==='night'||sky==='dusk'
   for(let k=0;k<106;k++)sparks.set([sin(79*k)*3.6+.23*sin(k+t),.28+(k*.377+t*.12)%3,cos(k*95)*6],k*3)
   geo.attributes.position.needsUpdate=true
 }
}
