import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
const dusk=JSON.parse(readFileSync(new URL('../Art/Dusk.json',import.meta.url)))
import { section, face, block, pole, profile, exportCourt } from './mesh.mjs'

const materials={
  Ink:['333b45',.55,.1,'Stone'], Tile:['556471',.48,.12,'Stone'], Crest:['879096',.57,.08,'Stone'],
  Lime:['c7bfaf',.84,0,'Lime'], Ash:['93979a',.51,0,'Stone'], Graphite:['737b85',.62,0,'Stone'],
  Bluestone:['818e9a',.48,0,'Stone'], Chalk:['adb0ac',.64,0,'Stone'], Slate:['59646e',.63,0,'Stone'],
  Teak:['583629',.57,0,'Wood'], Beam:['39271e',.66,0,'Wood'], Bark:['503b33',.82,0,'Wood'],
  Caramel:['9b6433',.6,0,'Wood'], Brass:['d79949',.37,.57], Silk:['b3301b',.75,0,'Cloth'],
  Rice:['ffa94f',.64,0,'Cloth',.77], Fire:['ff6c24',.53,0,'Cloth',1], Celadon:['517275',.18,.26,'Stone'],
  Rush:['9d854f',.84,0,'Cloth'], Moss:['627536',.76], Spring:['92a34e',.75], Pine:['334e35',.9],
  Lotus:['f7aeb2',.68], Blush:['e56e80',.72], Canal:['284954',.09,.25,'Ripples'],
  Ridge:['21383e',.94], Mist:['4d6674',.95], Distant:['70879b',.96],
  Glaze:['737371',.26,.03,'Stone'], Honey:['ffd291',.65,0,'Cloth',1], Ember:['d97630',.6,0,'Cloth',.43],
  Silver:['bdbebc',.34,0,'Bluestone'], Rain:['e3d9c9',.28,0,'Bluestone'], Pool:['cecbc1',.20,0,'Bluestone'],
  Ochre:['9a7438',.94,0,'Cloth'], Leaf:['557136',.67], Jade:['385435',.69], Lichen:['585b27',.9],
  Gilt:['c79555',.36,.48], OldWood:['39291d',.68,0,'Wood'], Blossom:['fff2df',.64], Clay:['51463f',.24,0,'Stone']
}
let seed=18126
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const choose=xs=>xs[Math.floor(random()*xs.length)]
const {sin,cos,PI}=Math, tau=2*PI
const stone=()=>choose(['Ash','Bluestone','Graphite','Ash','Chalk'])
function line(m,p,r,n=7) {
  for(let i=1;i<p.length;i++)pole(m,p[i-1],p[i],r,r,n,false)
}
function panel(m,a,b,c,d,depth) {
  const lower=([x,y,z])=>[x,y-depth,z]
  const p=[a,b,c,d]
  face(m,a,b,c,d)
  face(m,...p.map(lower).reverse())
  for (let i=0;i<4;i++){
    const j=(i+1)%4
    face(m,p[i],lower(p[i]),lower(p[j]),p[j])
  }
}

// Broken, bevelled slab edges catch the light along each joint.
function flagstone(m, x, y, z, w, d) {
  const b=.007+random()*.009
  const ring=(r,h)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[
    x+u*(w/2-r)+random()*.002,h,z+v*(d/2-r)+random()*.002])
  const cap=ring(b,y), shoulder=ring(0,y-b), bed=ring(.001,y-.051)
  face(m,...cap)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    face(m,cap[i],shoulder[i],shoulder[j],cap[j])
    face('Ink',shoulder[i],bed[i],bed[j],shoulder[j])
  }
}
section('Paving')
// Slightly irregular staggered courses over a continuous mortar bed.
block('Slate',0,-.126,0,17,.19,17)
for(let i=0;i<26;i++){
  let x=-8.5
  while(x<8.49){
    let width=.96+random()*.41
    if(x===-8.5 && i%2)width*=.53
    if(8.5-x-width<.48)width=8.5-x
    const top=-random()*.007, z=(i-12.5)*.65
    flagstone(choose(['Rain','Silver','Pool','Rain']),x+width/2,top,z,width-.005,.645)
    x+=width
  }
}
section('MoonGate')
// Radial masonry from the inner stone reveal to the undulating parapet.
const cx=1.05, cy=1.68, radius=1.84, wz=-7.65
const height=x=>3.02+1.12*Math.exp(-(((x-cx)/2.85)**2))+.17*Math.cos((x-cx)*1.05)
const bottom=(x,r)=>cy-Math.sqrt(Math.max(0,r*r-(x-cx)**2))
const top=(x,r)=>cy+Math.sqrt(Math.max(0,r*r-(x-cx)**2))
function masonry(m,x1,x2,y1,y2,h1,h2,z,w){
  if(x1>x2) return masonry(m,x2,x1,y2,y1,h2,h1,z,w)
  const a=[x1,y1,z+w/2], b=[x2,y2,z+w/2], c=[x2,h2,z+w/2], d=[x1,h1,z+w/2]
  const rear=([x,y])=>[x,y,z-w/2]
  face(m,a,b,c,d);face(m,...[d,c,b,a].map(rear))
  face(m,d,c,rear(c),rear(d));face(m,b,a,rear(a),rear(b))
  face(m,a,d,rear(d),rear(a));face(m,c,b,rear(b),rear(c))
}
for(const side of [-1,1]){
  const point=(r,i)=>cx+side*r*Math.sin(i*PI/48)
  for(let i=0;i<24;i++){
    const x=point(radius,i), x2=point(radius,i+1)
    masonry('Lime',x,x2,top(x,radius),top(x2,radius),height(x),height(x2),wz,.42)
    if(bottom(x2,radius)>.001)masonry('Lime',x,x2,-.2,-.2,Math.max(0,bottom(x,radius)),bottom(x2,radius),wz,.42)
  }
  const start=cx+side*radius, end=side*8.4
  for(let i=0;i<16;i++){
    const x=start+(end-start)*i/16,x2=start+(end-start)*(i+1)/16
    masonry('Lime',x,x2,-.12,-.12,height(x),height(x2),wz,.42)
  }
  for(let i=0;i<9;i++){
    const x=start+(end-start)*(i+.5)/9
    for(let row=0;row<2;row++){
      block(row?'Ink':'Slate',x,.117+row*.244,wz,Math.abs(end-start)/9-.013,.234,.52)
    }
    block('Glaze',x,.51,wz,Math.abs(end-start)/9-.008,.052,.57)
  }
}
const theta=Math.asin(cy/radius)
for(let i=0;i<54;i++){
  const arc=(r,a)=>[cx+r*cos(a),cy+r*sin(a),wz+.265]
  const a=-theta+(PI+2*theta)*i/54,b=a+(PI+2*theta)/54-.00018
  const slab=[arc(radius,a),arc(radius+.205,a),arc(radius+.205,b),arc(radius,b)]
  const back=([x,y,z])=>[x,y,z-.53]
  const m=i%4?'Slate':'Graphite'
  for(const r of [radius+.018,radius+.20]){
    const trim=(a)=>[cx+r*cos(a),cy+r*sin(a),wz+.271]
    pole('Glaze',trim(a),trim(b),.026,.026,7,false)
  }
  face(m,...slab);face(m,...slab.map(back).reverse())
  slab.forEach((p,j)=>{
    const q=slab[(j+1)%4]
    face(m,p,back(p),back(q),q)
  })
}
for(let i=0;i<110;i++){
  const x=-8.5+i*17/110,u=x+17/110
  masonry('Ink',x,u,height(x)-.04,height(u)-.04,height(x)+.125,height(u)+.125,wz,.72)
  pole('Tile',[x,height(x)+.07,wz-.45],[x,height(x)+.07,wz+.45],.075,.075,8)
  pole('Glaze',[x,height(x)+.07,wz+.45],[x,height(x)+.07,wz+.47],.052,.048,12)
  pole('Tile',[x,height(x)+.07,wz+.47],[x,height(x)+.07,wz+.48],.032,.019,6)
  pole('Slate',[x,height(x)+.20,wz],[u,height(u)+.20,wz],.078,.08,8,false)
  masonry('Slate',x,u,height(x)-.15,height(u)-.15,height(x)-.052,height(u)-.052,wz,.57)
}
// Street walls behind the stalls and entrance.
for(const side of [-1,1]){
  block('Lime',8.15*side,1.44,0,.36,3,16)
  block('Slate',8.15*side,.2,0,.49,.45,16)
  block('Ink',8.15*side,2.99,0,.63,.18,16)
  for(let i=0;i<17;i++)block('Teak',8.15*side,1.53,i-8,.48,3.06,.116)
}
block('Lime',0,1.44,8.15,16.6,3,.35)
block('Ink',0,3,8.15,16.7,.19,.68)
for(let i=0;i<9;i++) block('Beam',i*2-8,1.44,8, .13,3,.12)

section('TeaHouse')
// Two stories. A projecting lower roof, swept upper corners and timber latticework.
function roof(x,y,z,depth,length,rise,up,detail) {
  for(const dir of [-1,1]){
    const at=(t,u)=>[x+dir*t*depth,y+rise*(1-t)**2+up*Math.abs(u)**5*(.41+.59*t),z+u*length]
    const count=detail?Math.round(length*9):12
    const rows=detail?5:3
    for(let j=0;j<count;j++){
      const a=-1+2*j/count,b=-1+2*(j+1)/count
      for(let i=0;i<rows;i++){
        const t=i/rows,s=(i+1)/rows
        const q=[at(t,a),at(t,b),at(s,b),at(s,a)]
        if(dir<0)q.reverse()
        face('Ink',...q)
      }
      if(detail){
        line(j%3===0?'Crest':'Tile',Array.from({length:rows+1},(_,i)=>at(i/rows,a)),.046,6)
        const [tx,ty,tz]=at(1,a)
        pole('Tile',[tx,ty,tz],[tx+.064*dir,ty,tz],.065,.066)
        pole('Brass',[tx+.065*dir,ty,tz],[tx+.072*dir,ty,tz],.025,.023,6)
        if(j%2===0)pole('Beam',[tx,ty-.125,tz],[tx-.8*dir,ty+.065,tz],.063,.06,6)
      }
      pole('Beam',at(1,a),at(1,b),.079,.079,6,false)
      if(dir>0)pole('Tile',at(0,a),at(0,b),.13,.13,8,false)
    }
    for(const u of [-1,1]){
      line('Crest',Array.from({length:rows+1},(_,i)=>at(i/rows,u)),.073)
      const [px,py,pz]=at(1,u)
      pole('Tile',[px,py,pz],[px+dir*.18,py+.3,pz+.16*u],.085,.014)
    }
  }
}
block('Graphite',-6.25,.094,0,3.54,.2,12.8)
block('Ash',-4.38,.052,0,.31,.107,12.85)
for(let level=0;level<2;level++){
  const y=level*3.18+.2, x=level?-5.32:-4.88
  block('Beam',x-1.8,y+1.42,0,3.56,2.84,12.15)
  for(let bay=0;bay<6;bay++){
    const z=bay*2-5
    // Recess warm paper in timber frames. Alternate quiet and lit panes.
    for(let pane=0;pane<4;pane++){
      const tint=choose(level?['Rice','Ember','Beam','Beam']:['Ember','Ember','Rice','Honey','Beam'])
      block(tint,x,y+1.67,z+(pane-1.5)*.42,.078,1.68,.417)
      for(const dy of [1.12,2.22])for(const h of [-1,1]){
        const mid=z+(pane-1.5)*.42
        for(const sign of [-1,1])pole('Beam',[x+.107,y+dy,mid+sign*.153],[x+.107,y+dy+h*.134,mid],.014,.014,4,false)
      }
    }
    for(let i=-4;i<=4;i++)block('Beam',x+.066,y+1.67,z+i*.2,.065,1.77,i%2?.028:.052)
    for(let i=0;i<7;i++)block('Teak',x+.07,y+.85+i*.276,z,.068,i%3?.034:.075,1.82)
    for(let i=-3;i<=3;i++)block('Teak',x+.024,y+.42,z+i*.24,.085,.71,.229)
    for(const h of [.13,.8,2.58,2.84])block('Beam',x+.06,y+h,z,.18,.126,2)
  }
  for(let i=0;i<=6;i++){
    const z=i*2-6
    profile('Teak',x+.14,y,z,[[0,.166],[.25,.15],[.33,.124],[2.48,.12],[2.81,.16]],10)
    profile('Slate',x+.14,y,z,[[0,.198],[.13,.194],[.20,.158]],10)
    for(const h of [.25,.37,2.43,2.5])profile('OldWood',x+.14,y+h,z,[[0,.14],[.023,.159],[.044,.14]],12)
    for(let j=0;j<3;j++){
      block(j%2?'Beam':'Teak',x+.28+j*.112,y+2.49+j*.124,z,.55+j*.19,.103,1.14-j*.23)
      block('Gilt',x+.568+j*.202,y+2.49+j*.124,z,.015,.043,.15)
    }
    block('Caramel',x+.24,y+2.62,z,.65,.115,.62)
    block('Beam',x+.23,y+2.78,z,1.07,.172,.93)
    for(const k of [-1,1])pole('Teak',[x+.15,y+2.1,z],[x+.36,y+2.64,z+.55*k],.073,.09,6)
  }
}
roof(-6.35,3.16,0,2.62,6.58,1.19,.60,true)
roof(-6.55,6.37,0,2.73,6.8,1.51,.88,true)
// A folded, sagging cloth awning above the tea service.
for(const z of [1.75]){
  const corner=(t,u)=>[-4.61+t*1.32,3.08-t*.64-.115*sin(PI*t)+.018*sin(u*56)-.11*(1-u*u),z+u*1.04]
  for(let k=0;k<42;k++){
    const a=k/21-1,b=(k+1)/21-1
    for(let j=0;j<6;j++)face('Ochre',corner(j/6,a),corner(j/6,b),corner((j+1)/6,b),corner((j+1)/6,a))
    const end=corner(1,a)
    pole('Rush',end,[end[0],end[1]-.06-random()*.115,end[2]],.022,.009,5,false)
  }
  for(const u of [-1,1])pole('Beam',[-4.63,1.95,z+u*1.04],corner(1,u),.045)
}
function lantern(x,y,z,s=1) {
  const v=(m,points)=>profile(m,x,y,z,points.map(([h,r])=>[s*h,s*r]),12)
  v('Beam',[[.25,.014],[.75,.014]])
  const radiusAt=h=>.124+.105*Math.sqrt(Math.max(0,1-h*h/.109))
  for(let j=-8;j<8;j++){
    const lo=j*.04,hi=lo+.04
    v(Math.abs(j+.5)<2?'Honey':Math.abs(j+.5)>5?'Ember':'Fire',[[lo,radiusAt(lo)],[hi,radiusAt(hi)]])
    v('Silk',[[lo-.004,radiusAt(lo)+.004],[lo+.004,radiusAt(lo)+.004]])
  }
  for(const i of [-1,1]){
    v('Beam',[[i*.32-.034,.166],[i*.32+.034,.166]])
    v('Brass',[[i*.32-.014,.17],[i*.32+.014,.17]])
  }
  v('Brass',[[-.475,.022],[-.44,.05],[-.41,.022],[-.347,.016]])
  for(let k=0;k<10;k++){
    const a=k*tau/10
    pole(k%3?'Silk':'Gilt',[x+.058*s*sin(a),y-s*(.685+.04*random()),z+.058*s*cos(a)],
      [x+.022*s*sin(a),y-.474*s,z+.022*s*cos(a)],.009*s,.009*s,4,false)
  }
}
section('Lanterns')
for(const [x,y,z,strength] of dusk.bulbs){
  lantern(x,y,z,.85*Math.sqrt(strength))
  if(x<0){
    const end=y+.59
    block('Beam',-4.17,end,z,1.68,.081,.071)
    pole('OldWood',[-4.59,end-.55,z],[-3.78,end,z],.052,.04,7)
    pole('Brass',[-3.331,end,z],[-3.309,end,z],.059,.059)
  }else pole('OldWood',[x,y+.42,z],[x,y+.74,z],.019)
}

section('TeaService')
for(const z of [-4.05,1.22]){
  for(const side of [-1,1]){
    block('OldWood',-3.62,.62,z+.83*side,.94,.14,.065)
    block('Teak',-3.62,.26,z+.76*side,.83,.047,.049)
    block('Beam',-3.62+.39*side,.64,z,.064,.11,1.78)
    for(let k=-1;k<2;k++)block('Gilt',-3.62+.422*side,.641,z+k*.61,.007,.017,.13)
  }
  block('Teak',-2.71,.346,z,.26,.05,1.5)
  block('Teak',-2.71,.178,z,.075,.066,1.28)
  block('Teak',-3.62,.76,z,1.04,.085,1.9)
  block('Caramel',-3.62,.703,z,1,.045,1.86)
  for(const a of [-1,1])for(const b of [-1,1])block('Beam',-3.62+a*.39,.36,z+b*.76,.105,.72,.105)
  block('Beam',-2.71,.425,z,.37,.115,1.63)
  for(const side of [-1,1])block('Teak',-2.71,.21,z+.67*side,.325,.42,.107)
  block('Beam',-3.62,.82,z,.52,.035,.85)
  for(const dz of [-.27,.27])profile('Celadon',-3.56,.84,z+dz,[[0,.048],[.02,.046],[.09,.075],[.093,.071]],14)
  profile('Celadon',-3.67,.84,z,[[0,.089],[.04,.135],[.14,.142],[.19,.09],[.21,.096],[.244,.026],[.263,.02]],16)
  profile('Brass',-3.67,.982,z,[[0,.145],[.011,.144]],16)
  pole('Celadon',[-3.63,.92,z],[-3.45,1.04,z-.06],.066,.021)
  line('Celadon',Array.from({length:12},(_,i)=>[-3.78-.095*sin(i*PI/11),.948+.075*cos(i*PI/11),z]),.014)
}
section('ReedStall')
for(const x of [5.25,7.5]) for(const z of [-6.35,-2.65])pole('Beam',[x,0,z],[x,2.58,z],.066)
roof(6.38,2.55,-4.5,1.6,2.23,.65,.22,true)
for(const y of [.69,1.39]){
  block('Caramel',6.4,y,-4.5,2.3,.08,3.68)
  for(let i=0;i<5;i++){
    const x=5.72,z=i*.671-5.86
    profile('Rush',x,y+.04,z,[[0,.194],[.32,.29],[.39,.27]],12)
    for(const h of [.07,.14,.21,.28,.35])
      profile('Teak',x,y+.04,z,[[h,.216+h*.278],[h+.016,.22+h*.278]],12)
  }
}

// Reed basket splints, coils and a low stool in front of the shop.
for(const y of [.73,1.43])for(let i=0;i<5;i++)for(let j=0;j<21;j++){
  const a=j*tau/21, z=i*.671-5.86
  pole('Ochre',[5.72+.204*sin(a),y,z+.204*cos(a)],[5.72+.287*sin(a+.19),y+.36,z+.287*cos(a+.19)],.009,.009,4,false)
}
for(let i=0;i<5;i++)line(i%2?'Ochre':'Rush',Array.from({length:29},(_,k)=>[
  5.10+.019*i,1.66+(.473+.023*i)*cos(k*PI/14),-2.75+(.206+.015*i)*sin(k*PI/14)]),.024,5)
block('Teak',4.67,.41,-5.79,.42,.073,1.43)
for(const z of [-5.22,-6.35])block('Beam',4.67,.2,z,.33,.396,.126)

section('Willow')
const tx=4.18,tz=-.03
profile('Bark',tx,0,tz,[[0,1.34],[.47,1.34]],28)
for(let row=0;row<3;row++)for(let i=0;i<28;i++){
  const a=tau*(i+row*.5)/28,b=a+tau*.985/28
  const pos=(a,r)=>[tx+r*cos(a),.18*(row+1),tz+r*sin(a)]
  const r=row===2?1.63:1.614
  panel(row===2?'Glaze':choose(['Ink','Tile','Slate']),pos(a,1.32),pos(b,1.32),pos(b,r),pos(a,r),.171)
}
// Continuous twisting bark ridges along the trunk. Taper each fork separately.
const trunk=[[tx,.29,tz],[4.04,.79,-.03],[4.14,1.52,.08],[4.01,2.21,.02],
  [4.19,2.94,-.25],[3.67,3.49,-.79],[3.23,4.11,-.91],[2.86,4.77,-1.06],[2.78,5.63,-1.18]]
function branch(points,r0,r1,n){
  let prev
  for(let i=0;i<points.length-1;i++){
    const [a,b,c,d]=[-1,0,1,2].map(j=>points[Math.max(0,Math.min(points.length-1,i+j))])
    for(let j=0;j<=4;j++){
      if(i>0 && !j)continue
      const t=j/4, f=(i+t)/(points.length-1)
      const [x,y,z]=a.map((v,k)=>b[k]+.5*t*((c[k]-v)+t*((2*v-5*b[k]+4*c[k]-d[k])+t*(3*(b[k]-c[k])+d[k]-v))))
      const ring=Array.from({length:n},(_,l)=>{
        const s=tau*l/n, angle=s+.79*f+.05*sin(i+t+s)
        const r=(r0+(r1-r0)*f)*(.96+.097*sin(s*7+f*6)+.04*cos(s*13)+random()*.06)
        return [x+r*cos(angle),y,z+r*sin(angle)]
      })
      if(prev)for(let k=0;k<n;k++){
        const l=(k+1)%n
        face(k%7===2?'OldWood':k%11===3?'Lichen':'Bark',prev[k],ring[k],ring[l],prev[l])
      }
      prev=ring
    }
  }
}
branch(trunk,.432,.067,29)
branch([trunk[3],[4.23,2.85,-.52],[4.61,3.6,-.56],[5.63,4.48,-1.39]],.228,.069,13)
branch([trunk[4],[3.08,3.34,-.86],[2.06,3.64,-1.43],[1.78,4.53,-1.49],[.23,5.41,-1.81]],.195,.041,11)
for(let i=0;i<14;i++){
  const a=tau*i/14
  branch([[tx+1.2*cos(a),.4,tz+1.2*sin(a)],[tx+.49*cos(a+.11),.57,tz+.58*sin(a+.1)],trunk[1],trunk[2]],.143,.071,7)
}
function leaf(p,angle,w,h,mat){
  const [x,y,z]=p
  const drift=(.14+random()*.42)*h, vx=-drift*sin(angle),vz=drift*cos(angle)
  const q=[x+vx*.62,y-.38*h,z+vz*.62]
  const right=[q[0]+w*cos(angle),q[1],q[2]+w*sin(angle)]
  const left=[2*q[0]-right[0],right[1],2*q[2]-right[2]]
  const tip=[x+vx,y-h,z+vz]
  face(mat,p,right,tip,left)
}
for(let i=0;i<19;i++){
  const a=i*2.39996,r=1.32+2.21*random(), h=3.92+random()*2.1
  const tip=i<3?[[.22,5.41,-1.81],[2.06,3.64,-1.43],[3.08,3.34,-.86]][i]:[4.21+cos(a)*r,h,-.7+sin(a)*r]
  const joint=[tx+r*.48*cos(a),h+.37,tz+r*.51*sin(a)]
  if(i>2){
    pole('Bark',trunk[5+i%3],joint,.145,.073)
    pole('Bark',joint,tip,.075,.021)
  }
  for(let j=0;j<14;j++){
    const phase=random()*tau,spread=.16+random()*.95
    const start=[tip[0]+cos(phase)*spread,tip[1]-.06+random()*.45,tip[2]+sin(phase)*spread]
    const knee=[.52*tip[0]+.48*start[0],(tip[1]+start[1])*.5+.09,(tip[2]+start[2])*.5]
    pole('Bark',tip,knee,.021,.011,5,false)
    pole('Bark',knee,start,.011,.004,5,false)
    const length=Math.max(.053,Math.min(start[1]-(start[0]<1.36?4.18:start[0]<2.67?2.88:1.74),.39+random()*3.08))
    const point=t=>[start[0]+.12*sin(t*3.47+phase)-.12*sin(phase)-.11*t*t,start[1]-length*t,start[2]+.093*sin(t*4.96)]
    line('Jade',[start,point(.25),point(.5),point(.75),point(1)],.004,3)
    for(let k=0;k<length*20;k++)leaf(point(k/(20*length)),k*2.6+phase,.011+random()*.015,.12+random()*.135,choose(['Spring','Pine','Moss','Leaf','Jade']))
  }
}
section('Blossoms')
// Climbing honeysuckle follows the plaster without crossing the opening.
for(const [x,y,slope] of [[-4.6,.5,1],[-3.3,1.4,.77],[-2.9,3.36,-.64],[4.72,.4,-.55],[4.1,2.8,.92]]){
  let p=[x,y,-7.32]
  for(let j=0;j<14;j++){
    const q=[p[0]+slope*.154+.09*sin(j), Math.min(p[1]+random()*.35,height(p[0])+.11),-7.26+.05*sin(j*.4)]
    pole('Bark',p,q,.026-j*.0014,.022-j*.00126,5,false)
    for(let h=0;h<3;h++){
      const tip=[q[0]+random()*.43-.215,q[1]+random()*.57-.36,q[2]+random()*.26]
      pole('Bark',q,tip,.009,.003,4,false)
      for(let k=0;k<11;k++)leaf(tip.map(v=>v+random()*.175-.087),k*2.82,.035+random()*.047,.12+random()*.13,choose(['Moss','Pine','Jade','Leaf']))
      if(j%3===0)for(let k=0;k<9;k++)leaf(tip.map(v=>v+random()*.13-.025),k*1.256,.041,.079,k%3?'Lotus':'Blossom')
    }
    p=q
  }
}
// Loose gilded leaves and petals skim the wet flags.
for(let j=0;j<176;j++){
  const x=-3.51+random()*8.72,z=-7+random()*14,a=random()*tau,r=.03+random()*.06
  const point=(u,v)=>[x+r*(sin(a)*u+cos(a)*v),.005+.004*Math.abs(u),z+r*(cos(a)*u-sin(a)*v)]
  face(choose(['Lichen','Moss','Ochre','Lotus']),point(-1,0),point(-.1,.3),point(1,0),point(-.1,-.29))
}
for(let i=0;i<144;i++){
  const a=random()*tau,r=.69+random()*.74
  const spot=[tx+r*cos(a),.53+random()*.29,tz+r*sin(a)]
  for(let k=0;k<6;k++)leaf(spot,k*1.047,.079,.33,'Pine')
  if(i%2===0)for(let j=0;j<5;j++){
    const f=j*tau/5
    leaf([spot[0]+.045*cos(f),spot[1]+.07,spot[2]+.045*sin(f)],f,.046,.092,choose(['Lotus','Blossom','Blush']))
  }
}
for(const [x,z] of [[-3.68,-6.52],[-3.91,3.02],[4.32,-6.17]]){
  profile('Clay',x,0,z,[[0,.21],[.12,.245],[.51,.32],[.64,.15],[.72,.16]],16)
  for(const y of [.15,.37,.65,.70]){
    const r=y>.6?.163:y>.3?.297:.252
    profile('OldWood',x,y,z,[[0,r],[.012,r]],16)
  }
  for(let i=0;i<6;i++){
    const r=.78*random(),a=i*2.42
    const tip=[x+r*cos(a),1.03+random()*(z>0?.72:1.46),z+r*sin(a)]
    pole('Bark',[x,.687,z],tip,.019,.007,5)
    for(let j=0;j<14;j++){
      const p=tip.map(v=>v+.39*(random()-.5))
      pole('Bark',tip,p,.006,.003,4,false)
      for(let petal=0;petal<5;petal++){
        const f=petal*tau/5
        leaf([p[0]+.027*cos(f),p[1]+.024,p[2]+.027*sin(f)],f,.023,.046,z>0?'Blossom':j%3?'Lotus':'Blush')
      }
      leaf(p,j,.024,.106,'Jade')
    }
  }
}

for(let i=0;i<33;i++){
  const a=2.67+random()*2, x=tx+1.54*cos(a), z=tz+1.54*sin(a)
  for(let k=0;k<11;k++)leaf([x+random()*.09,.564+random()*.042,z+random()*.08],k*2.3,.017,.09+random()*.15,k%2?'Lichen':'Leaf')
}
for(let i=0;i<44;i++){
  const stem=[-4.9+i*.063,3.01+i*.022+.15*sin(i*.14),2.4-i*.042]
  const tip=[stem[0]+.62*random(),stem[1]-.23+.56*random(),stem[2]-.23*random()]
  if(i<43)pole('Bark',stem,[-4.9+(i+1)*.063,3.01+(i+1)*.022+.15*sin((i+1)*.14),2.4-(i+1)*.042],.061-i*.0012,.06-i*.0012,7)
  pole('Bark',stem,tip,.014,.007,5)
  for(let j=0;j<6;j++)leaf(tip.map(q=>q+.18*random()),j,.029,.119,j%3?'Jade':'Moss')
  for(let j=0;j<5;j++){
    const a=tau*j/5
    leaf([tip[0]+.043*sin(a),tip[1]+.026*cos(a),tip[2]],a,.034,.061,'Blossom')
  }
}
section('Landing')
block('Slate',cx,-.18,-9.7,5.04,.32,4.33)
for(let i=0;i<14;i++)block('Teak',cx,-.038,-7.98-i*.29,5,.078,.281)
for(const i of [-2,-1,1,2]){
  const x=cx+i*1.19
  pole('OldWood',[x,-.51,-11.74],[x,.88,-11.74],.055)
  profile('Brass',x,.86,-11.74,[[0,.073],[.045,.063],[.09,.008]],8)
}
for(const y of [.22,.72]){
  block('Beam',cx,y,-11.72,4.94,.042,.074)
  for(const side of [-1,1])block('Beam',cx+side*2.39,y,-9.62,.09,.068,4.26)
}
for(const side of [-1,1])for(let i=0;i<=2;i++)pole('Beam',[cx+side*2.39,-.48,-8.04-i*1.22],[cx+side*2.39,1.04,-8.04-i*1.22],.079)
section('AcrossTheWater')
block('Canal',0,-.53,-25,82,.25,36)
block('Slate',0,-.42,-40,76,1.07,5.2)
function pavilion(x,y,z,r,floors){
  for(let level=0;level<floors;level++){
    const w=r*(1-level*.096),base=y+level*2.23
    block('OldWood',x,base+1.01,z,1.72*w,2.3,w*1.61)
    for(let i=-2;i<=2;i++){
      const px=x+i*w*.328, pz=z+w*.817
      block(choose(['Rice','Ember','Beam','Beam','Beam','Honey']),px,base+1.28,pz,.195*w,.91,.07)
      block('Beam',px,base+1.28,pz+.046,.065,.94,.03)
      block('Teak',px,base+1.51,pz+.046,.21*w,.055,.03)
    }
    block('Teak',x,base+.29,z,w*1.92,.16,w*1.99)
    for(let i=-2;i<=2;i++){
      const scale=i/2
      const width=w*(1-.27*Math.abs(scale))
      block('Teak',x,base+2.05,z+scale*w,width*2,.14,.14)
    }
    roof(x,base+2.14,z,w+.58,w+.52,1.13,.61,false)
    for(const s of [-1,1]){
      pole('Teak',[x+s*w*.84,base,z+w*.91],[x+s*w*.84,base+2.43,z+w*.91],.09)
      if(random()<.45)profile('Honey',x+s*w*.84,base+1.49,z+w,[[0,.095],[.18,.15],[.4,.098]],6)
    }
  }
}
for(let i=-6;i<7;i++){
  const x=i*5.6+.21, z=-40-random()*2
  pavilion(x,0,z,2.39,1+(i%3===0?1:0))
  pavilion(x+2,2.7,-48,2.65,1+Math.floor(random()*3))
}
for(const [x,z,floor,r] of [[-7,-23,1,3.16],[-14,-29,3,3.6],[-3,-30,2.06,2.9],[-8.36,-76,17.56,2.33]]){
  const levels=z<-50?5:2
  pavilion(x,floor,z,r,levels)
  if(levels===5){pole('Brass',[x,28.8,z],[x,31.1,z],.14,.007);block('Ridge',x,8,z,5.12,19.24,5.15)}
}
for(const [x,z] of [[1,-24],[4.5,-32],[-3,-34],[-11,-36]]){
  block('Beam',x,-.24,z,2.54,.27,.71)
  for(const a of [-1,1]){
    pole('Beam',[x+a*1.26,-.25,z],[x+a*1.72,.048,z],.17,.081,6)
    pole('OldWood',[x+a*.66,-.18,z],[x+a*.66,.54,z],.024)
  }
  profile('Rice',x+.65,.46,z,[[0,.062],[.12,.106],[.26,.08]],7)
}
for(let i=-12;i<=12;i++){
  const x=i*2.7
  block('Slate',x,-.21,-37.31,2.69,.61,.81)
  pole('OldWood',[x,-.45,-37.15],[x,1.08,-37.15],.086)
  if(i%2===0)profile('Rice',x,1.08,-37.15,[[0,.087],[.14,.126],[.32,.08]],6)
}
for(const h of [.35,.84])block('OldWood',0,h,-37.12,65,.077,.089)
// Pine-covered spur below the distant tower, visible over the wall.
for(let i=0;i<135;i++){
  const x=i*.245-24.82
  const y=17.85-.035*(x+8.3)**2+sin(x*.95)*.35
  const z=-70.51+cos(x*.6)*1.16
  const nextX=x+.245
  const nextY=17.85-.035*(nextX+8.3)**2+sin(nextX*.95)*.35
  const nextZ=-70.51+cos(nextX*.6)*1.16
  face('Ridge',[x,-3,-39],[nextX,-3,-39],[nextX,nextY,nextZ],[x,y,z])
  const size=.55+random()*.93
  for(let j=0;j<3;j++){
    const r=size*(.62-j*.12),base=y-.22+j*.37
    face('Pine',[x-r,base,z+.2],[x+r,base,z+.18],[x+.03,base+size,z+.09])
  }
}
// Curved, overlapping mountain slopes with distinct profiles at four depths.
seed=27117
for(const side of [-1,1])for(let tier=0;tier<4;tier++){
  const depth=[57,86,106,145][tier],mat=['Ridge','Ridge','Mist','Distant'][tier]
  let prev
  for(let i=0;i<=512;i++){
    const x=(i-256)*depth/232, s=x/depth
    const h=depth*(.261+.067*tier+.043*sin(s*10+1.32+2.35*tier)+.019*sin(s*26+tier*6.39)+.008*sin(s*44)+.004*sin(i)+random()*.008)
    const peak=[x,h,side*(depth+.59*sin(i*.14)+random()*.51)]
    const base=[x,-5,side*(depth*.785+random()*.8)]
    if(prev)face(mat,prev[0],base,peak,prev[1])
    prev=[base,peak]
    if(side<0 && tier<3)for(let j=0;j<3;j++){
      const r=.12+random()*.48
      face(mat,[x-r,h-.15,peak[2]],[x+r,h-.15,peak[2]],[x+random()*.72,h+r*2,peak[2]])
    }
  }
}
exportCourt(materials, fileURLToPath(new URL('../Art',import.meta.url)),process.argv[2],dusk)
