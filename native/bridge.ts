import {Capacitor} from '@capacitor/core'
import {LocalNotifications} from '@capacitor/local-notifications'
import {Filesystem,Directory,Encoding} from '@capacitor/filesystem'
import {Share} from '@capacitor/share'
export const isNativeApp=Capacitor.getPlatform()==='ios'
const DAILY_ID=217001
export async function scheduleNativeReminder(time:string):Promise<void>{
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Choose a valid study time.')
 let permission=await LocalNotifications.checkPermissions()
 if(permission.display==='prompt'||permission.display==='prompt-with-rationale')permission=await LocalNotifications.requestPermissions()
 if(permission.display!=='granted')throw Error('Notifications are disabled. Enable CS Mastery notifications in iPhone Settings.')
 const [hour,minute]=time.split(':').map(Number)
 await LocalNotifications.schedule({notifications:[{id:DAILY_ID,title:'CS Mastery',body:'One Java problem. Open CS Mastery and make an independent attempt.',schedule:{on:{hour,minute,second:0},repeats:true}}]})
 if(!await pendingNativeReminder())throw Error('iOS did not report a pending study reminder.')
}
export async function cancelNativeReminder():Promise<void>{
 await LocalNotifications.cancel({notifications:[{id:DAILY_ID}]})
}
export async function pendingNativeReminder():Promise<boolean>{
 return (await LocalNotifications.getPending()).notifications.some(n=>n.id===DAILY_ID)
}
export async function shareNativeFile(file:File):Promise<void>{
 if(!/^[a-zA-Z0-9_.-]+\.(json|ics)$/.test(file.name)||file.size>8*1024*1024)throw Error('Unsupported backup or calendar file.')
 // Use a bounded, replaceable cache path instead of accumulating private backups.
 const {uri}=await Filesystem.writeFile({path:'csm-share/'+file.name,data:await file.text(),directory:Directory.Cache,encoding:Encoding.UTF8,recursive:true})
 await Share.share({title:file.name,files:[uri],dialogTitle:'Share CS Mastery file'})
}
