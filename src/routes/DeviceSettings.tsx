import { AutomaticSyllabusSync } from '../components/AutomaticSyllabusSync'
import { SyllabusDeviceSync } from '../components/SyllabusDeviceSync'
import {useEffect,useState} from 'react'
import {isNativeApp,scheduleNativeReminder,cancelNativeReminder,pendingNativeReminder} from '../lib/nativePlatform'
import {Link} from 'react-router-dom'
import {get,set} from '../lib/storage'
import {ACCOUNTABILITY_KEY,normalizeAccountability,reminderCalendar,STUDY_URL} from '../lib/mobileAccountability'
import {shareOrDownload,downloadFile} from '../lib/fileTransfer'
import {makeBackup,previewImport,applyImport} from '../lib/sync'
import type {ImportRow} from '../lib/sync'
import {useDeviceStatus,applyUpdate} from '../lib/pwaStatus'
const panel={background:'var(--bg-card)',border:'1px solid var(--border)'}
const muted={color:'var(--text-muted)'}
const button='rounded-lg border border-slate-500 px-3 py-2 min-h-11 text-sm font-semibold disabled:opacity-40'
const primary='rounded-lg bg-teal-700 text-white px-4 py-3 min-h-11 text-sm font-semibold disabled:opacity-40'
function dataSummary(data:unknown){
 if(Array.isArray(data))return data.length+' list entries'
 if(data&&typeof data==='object'){
  const list=Object.entries(data).filter(([,v])=>Array.isArray(v)).map(([k,v])=>k+': '+(v as unknown[]).length)
  return list.length?list.join(' · '):Object.keys(data).length+' fields'
 }
 return 'Saved value'
}
export function DeviceSettings(){
 const status=useDeviceStatus()
 const [settings,setSettings]=useState(()=>normalizeAccountability(get(ACCOUNTABILITY_KEY)))
 const [message,setMessage]=useState(''),[error,setError]=useState('')
 const [rows,setRows]=useState<ImportRow[]|null>(null),[selected,setSelected]=useState<string[]>([])
 const [busy,setBusy]=useState(false)
 const [notificationBusy,setNotificationBusy]=useState(false)
 const [pending,setPending]=useState<boolean|null>(null)
 useEffect(()=>{if(isNativeApp)void pendingNativeReminder().then(setPending).catch(()=>setPending(null))},[])
 async function changeReminder(enable:boolean){
  setNotificationBusy(true);setError('');setMessage('')
  try{if(enable)await scheduleNativeReminder(settings.time);else await cancelNativeReminder();setPending(await pendingNativeReminder());setMessage(enable?'Daily iPhone reminder scheduled at '+settings.time+'.':'Daily iPhone reminder cancelled.')}
  catch(e){setError(e instanceof Error?e.message:'Could not update the native reminder.');try{setPending(await pendingNativeReminder())}catch{setPending(null)}}finally{setNotificationBusy(false)}
 }
 function saveSettings(next:typeof settings){try{set(ACCOUNTABILITY_KEY,next);setSettings(next);setError('')}catch{setError('Could not save settings.')}}
 async function transfer(file:()=>File){
  setError('');setMessage('')
  try{const result=await shareOrDownload(file());setMessage(result==='shared'?'File handed to the share sheet.':result==='downloaded'?'Download requested. Check Files or Downloads.':'Share cancelled.')}catch(e){setError(e instanceof Error?e.message:'File transfer failed')}
 }
 async function inspect(file:File){
  setBusy(true);setRows(null);setSelected([]);setError('')
  try{const next=await previewImport(file);setRows(next);setSelected(next.filter(r=>r.kind==='new').map(r=>r.key));setMessage('Review the proposed changes before applying.')}catch(e){setError(e instanceof Error?e.message:'Invalid backup')}finally{setBusy(false)}
 }
 function apply(){
  if(!rows||!selected.length)return
  if(!window.confirm('Apply selected entries? Selected conflicts replace the entire local entry. Export your current backup first.'))return
  try{const n=applyImport(rows,selected);setMessage(n+' entries imported. Reloading to restore the new state.');window.location.reload()}catch(e){setError(e instanceof Error?e.message:'Import failed')}
 }
 return <main className="csm-mobile mx-auto max-w-2xl px-4 pt-6 pb-12 space-y-5" style={{color:'var(--text-primary)'}}>
  <header className="flex flex-wrap gap-4 text-sm"><Link to="/" className="underline">Today</Link><Link to="/settings" className="underline">Other settings</Link></header>
  <h1 className="text-3xl font-bold">Device & study setup</h1>
  <AutomaticSyllabusSync />
  <SyllabusDeviceSync />
  <section className="space-y-3 rounded-xl p-4" style={panel}>
   <h2 className="font-semibold text-lg">Install and offline access</h2>
   <p className="text-sm">{status.native?'Installed iOS app':status.standalone?'Running as installed web app':'Browser mode'} · {status.online?'Network reported online':'Offline'}</p>
   <p className="text-sm" style={muted}>{status.native?'Learning assets are bundled with this app. Install a new Xcode build to update them.':status.controlled?'Service worker controls this page; offline availability depends on cached assets.':status.offlineReady?'Offline assets prepared; reopen the app to check access.':status.error?'Service worker registration failed. Offline access unavailable.':'Offline cache not confirmed yet.'}</p>
   {!status.standalone&&<p className="text-sm">On iPhone: Safari → Share → Add to Home Screen (enable Open as Web App if offered). Launch from that icon. On Mac, use Safari Add to Dock if available.</p>}
   {status.updateReady&&<><p className="text-sm">A new version is ready. Finish or copy unsaved answers before updating.</p><button className={primary} onClick={()=>{if(window.confirm('Update now? Unsaved form fields may be lost.'))void applyUpdate().catch(()=>setError('Update failed. Reopen the app and retry.'))}}>Update and reload</button></>}
   <p className="text-xs" style={muted}>{status.native?'Local learning does not require an initial web download. External resources and the Mac judge remain separate. Export backups regularly.':'First visit needs internet. External links and Java execution require their own connectivity; local data may be evicted by the OS.'}</p>
  </section>
  <section className="space-y-3 rounded-xl p-4" style={panel}>
   <h2 className="font-semibold text-lg">Daily accountability</h2>
   <label className="block text-sm">Study time (local time)<input className="ml-2 rounded border p-2" type="time" value={settings.time} onChange={e=>{if(e.target.value)saveSettings({...settings,time:e.target.value})}}/></label>
   <label className="block text-sm">Attempt days per rolling week<select className="ml-2 rounded border p-2" style={panel} value={settings.weeklyTarget} onChange={e=>saveSettings({...settings,weeklyTarget:Number(e.target.value)})}>{[1,2,3,4,5,6,7].map(n=><option key={n}>{n}</option>)}</select></label>
   {isNativeApp?<div className="space-y-2"><p className="text-sm">Schedule a daily local iOS notification, even when CS Mastery is closed. No push server is needed.</p><p className="text-sm">{pending===null?'Reminder status not confirmed':pending?'A reminder is scheduled. Tap Schedule / update to apply a new time.':'No study reminder scheduled.'}</p><div className="flex flex-wrap gap-2"><button className={primary} disabled={notificationBusy} onClick={()=>void changeReminder(true)}>Schedule / update reminder</button><button className={button} disabled={notificationBusy||pending===false} onClick={()=>void changeReminder(false)}>Cancel reminder</button></div><p className="text-xs" style={muted}>iOS notification permissions and Focus settings control delivery.</p></div>:<>
   <p className="text-sm">For a reminder when the browser is closed, create a daily repeating reminder in Apple's Reminders app at the chosen time. Title: “One Java problem”. Paste this link into its URL or notes field:</p>
   <p className="break-all text-sm"><a className="underline" href={STUDY_URL}>{STUDY_URL}</a></p>
   <button className={button} onClick={()=>{if(!navigator.clipboard){setError('Copy the link manually.');return}void navigator.clipboard.writeText(STUDY_URL).then(()=>setMessage('Study link copied.')).catch(()=>setError('Copy the link manually.'))}}>Copy study link</button>
   <p className="text-sm">Alternative: export a repeating 25-minute calendar event with a start-time alert. Import it into Calendar on your Mac or iPhone; confirm the repeat and alert. Delete the old event before importing a replacement.</p>
   <button className={primary} onClick={()=>void transfer(()=>new File([reminderCalendar(settings.time)],'cs-mastery-daily.ics',{type:'text/calendar'}))}>Share / download calendar reminder</button>
   <p className="text-xs" style={muted}>This site cannot create native reminders automatically or guarantee background delivery. Calendar/Reminders notification permissions and Focus settings control alerts.</p></>}
  </section>
  <section className="space-y-3 rounded-xl p-4" style={panel}>
   <h2 className="font-semibold text-lg">Full progress backups</h2>
   <p className="text-sm">Export from one device, use AirDrop or Files, then inspect the backup on the other. The installed app and Safari have separate storage. Device preferences are excluded.</p>
   <p className="text-xs" style={muted}>Backup includes code, interview answers and evidence. Share only with trusted devices; do not include confidential work.</p>
   <div className="flex flex-wrap gap-2"><button className={primary} onClick={()=>void transfer(makeBackup)}>Share progress</button>{!isNativeApp&&<button className={button} onClick={()=>{try{downloadFile(makeBackup());setMessage('Download requested.')}catch(e){setError(e instanceof Error?e.message:'Export failed')}}}>Download backup</button>}</div>
   <label className="block text-sm">Inspect backup file<input type="file" accept=".json,application/json" disabled={busy} className="mt-2 block w-full text-sm" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void inspect(file)}}/></label>
   {rows&&<div className="space-y-3"><p className="font-semibold text-sm">{rows.filter(r=>r.kind==='new').length} new · {rows.filter(r=>r.kind==='conflict').length} conflicting entries</p><p className="text-sm" style={muted}>Conflicts are unchecked by default. Selecting one replaces the entire dataset for that key; histories are not merged. Compare timestamps and counts, and back up both devices first.</p>
    {rows.map(r=><label className="flex items-start gap-2 border rounded-lg p-3 text-sm" key={r.key}><input type="checkbox" checked={selected.includes(r.key)} onChange={e=>setSelected(old=>e.target.checked?[...old,r.key]:old.filter(k=>k!==r.key))}/><span className="min-w-0 break-all"><strong>{r.key.slice(4)} · {r.kind}</strong><span className="block">Incoming: {new Date(r.incoming.updatedAt).toLocaleString()} · {dataSummary(r.incoming.data)}</span>{r.local&&<span className="block">Local: {new Date(r.local.updatedAt).toLocaleString()} · {dataSummary(r.local.data)}</span>}</span></label>)}
    <button className={primary} disabled={!selected.length} onClick={apply}>Apply {selected.length} selected entries</button><button className={button+' ml-2'} onClick={()=>{setRows(null);setSelected([])}}>Cancel</button>
   </div>}
  </section>
  {message&&<p className="text-sm" role="status">{message}</p>}{error&&<p className="text-sm" role="alert">{error}</p>}
 </main>
}
