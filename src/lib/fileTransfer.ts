import {isNativeApp,shareNativeFile} from './nativePlatform'
export function downloadFile(file:File){
 const url=URL.createObjectURL(file)
 const a=document.createElement('a')
 a.href=url;a.download=file.name
 document.body.appendChild(a);a.click();a.remove()
 // Safari may still be reading the object URL after click returns.
 window.setTimeout(()=>URL.revokeObjectURL(url),60000)
}
export async function shareOrDownload(file:File){
 if(isNativeApp){await shareNativeFile(file);return 'shared'}
 if(typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]})){
  try{await navigator.share({files:[file],title:file.name});return 'shared'}
  catch(e){if(e instanceof Error&&e.name==='AbortError')return 'cancelled'}
 }
 downloadFile(file)
 return 'downloaded'
}
