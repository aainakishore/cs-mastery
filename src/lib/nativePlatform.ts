// Replaced by native/bridge.ts only in the iOS Vite build.
export const isNativeApp:boolean=false
export async function scheduleNativeReminder(_time:string):Promise<void>{throw new Error('Native reminders require the installed iOS app.')}
export async function cancelNativeReminder():Promise<void>{throw new Error('Native reminders require the installed iOS app.')}
export async function pendingNativeReminder():Promise<boolean>{return false}
export async function shareNativeFile(_file:File):Promise<void>{throw new Error('Native sharing requires the installed iOS app.')}
