// MakeHuman community CC0 base.obj, body group only.
// https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj
import fs from 'node:fs'
const avg=points=>[0,1,2].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length)
function refine(v,faces){
 const mid=faces.map(poly=>avg(poly.map(i=>v[i]))),edges=new Map(),ring=v.map(()=>[]),centers=v.map(()=>[])
 const key=(a,b)=>Math.min(a,b)*1000000+Math.max(a,b)
 faces.forEach((poly,k)=>poly.forEach((a,j)=>{
   const b=poly[(j+1)%poly.length],id=key(a,b)
   centers[a].push(mid[k])
   if(!edges.has(id)){
     edges.set(id,{i:v.length+mid.length+edges.size,p:[v[a],v[b]]})
     ring[a].push(v[b]);ring[b].push(v[a])
   }
   edges.get(id).p.push(mid[k])
 }))
 const out=v.map((p,i)=>{
   const n=ring[i].length
   if(!n||n!==centers[i].length)return p
   const c=avg(centers[i]),r=avg(ring[i])
   return p.map((x,j)=>((n-2)*x+c[j]+r[j])/n)
 })
 const polys=[]
 faces.forEach((poly,k)=>poly.forEach((a,j)=>polys.push([a,edges.get(key(a,poly[(j+1)%poly.length])).i,v.length+k,edges.get(key(a,poly[(j+poly.length-1)%poly.length])).i])))
 return [out.concat(mid,Array.from(edges.values(),e=>avg(e.p))),polys]
}
export function anatomy(dir){
 const verts=[],polys=[]
 for(const l of fs.readFileSync(dir+'/base.obj','utf8').split('\n')){
   if(l.startsWith('g helper'))break
   if(l.startsWith('v '))verts.push(l.trim().split(/\s+/).slice(1).map(Number))
   if(l.startsWith('f ')){
     const face=l.trim().split(/\s+/).slice(1).map(x=>parseInt(x)-1)
     if(face.every(i=>verts[i][1]>5.76))polys.push(face)
   }
 }
 const ids=[...new Set(polys.flat())],map=new Map(ids.map((id,i)=>[id,i]))
 if(ids.length<1000)throw Error('Missing MakeHuman head')
 return refine(...refine(ids.map(i=>verts[i]),polys.map(poly=>poly.map(i=>map.get(i)))))
}
