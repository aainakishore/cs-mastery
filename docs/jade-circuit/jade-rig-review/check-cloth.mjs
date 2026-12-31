import fs from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gait} from './gait.mjs'
import {simulate} from './cloth.mjs'
import {simulate as original} from '../hearth-review/cloth.mjs'
import {secondary} from './secondary.mjs'
for(const i of [0,1]){
 const {scene,animations}=await new GLTFLoader().parseAsync(fs.readFileSync(process.argv[2]+'/'+(i?'Sui-Wen':'Swordsman')+'.glb').buffer,'')
 const root=scene.getObjectByName('Hips'),mesh=root.parent,arr=mesh.geometry.attributes.position.array
 const g=gait(scene,animations[0],i),period=g.stride/1.1,params=[mesh,root,{setTime:t=>g.pose(t/period)},period*3]
 const base=arr.slice()
 for(const layer of [false,true,null]){
   const old=layer===null?secondary(...params):original(...params,layer)
   const fast=layer===null?old:simulate(...params,layer)
   for(let k=0;k<16;k++){
     const t=period*(1+k/16)
     old(t,false);const expected=arr.slice();arr.set(base)
     fast(t,true);assert(arr.every((v,n)=>v===expected[n]))
     arr.set(base)
   }
 }
 console.log(i,'48 identical layer samples')
}
