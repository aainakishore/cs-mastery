import {useEffect,useState} from 'react'
import {registerSW} from 'virtual:pwa-register'
const native=import.meta.env.MODE==='ios'
const listeners=new Set<()=>void>()
let state={offlineReady:false,updateReady:false,error:false}
function publish(patch:Partial<typeof state>){state={...state,...patch};listeners.forEach(f=>f())}
let update:(reloadPage?:boolean)=>Promise<void>=async()=>{}
if(!native&&import.meta.env.PROD&&'serviceWorker' in navigator){
 update=registerSW({immediate:true,onOfflineReady:()=>publish({offlineReady:true}),onNeedRefresh:()=>publish({updateReady:true}),onRegisterError:()=>publish({error:true})})
}
export function useDeviceStatus(){
 const [sw,setSW]=useState(state)
 const [online,setOnline]=useState(()=>navigator.onLine)
 const [controlled,setControlled]=useState(()=>!!navigator.serviceWorker?.controller)
 const [standalone,setStandalone]=useState(()=>window.matchMedia('(display-mode: standalone)').matches||(navigator as Navigator&{standalone?:boolean}).standalone===true)
 useEffect(()=>{
  const sync=()=>setSW(state),network=()=>setOnline(navigator.onLine),controller=()=>setControlled(!!navigator.serviceWorker?.controller)
  const media=window.matchMedia('(display-mode: standalone)')
  const display=()=>setStandalone(media.matches||(navigator as Navigator&{standalone?:boolean}).standalone===true)
  listeners.add(sync);sync()
  window.addEventListener('online',network);window.addEventListener('offline',network)
  navigator.serviceWorker?.addEventListener('controllerchange',controller);controller()
  media.addEventListener?.('change',display)
  return()=>{listeners.delete(sync);window.removeEventListener('online',network);window.removeEventListener('offline',network);navigator.serviceWorker?.removeEventListener('controllerchange',controller);media.removeEventListener?.('change',display)}
 },[])
 return {...sw,online,controlled,standalone: native||standalone,native}
}
export async function applyUpdate(){await update(true)}
