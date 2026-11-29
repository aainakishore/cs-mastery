import {Link} from 'react-router-dom'
import {get} from '../lib/storage'
import {ACCOUNTABILITY_KEY,normalizeAccountability,weekActivity} from '../lib/mobileAccountability'
import type {Attempt} from '../lib/dailyEngineering'
import {useDeviceStatus,applyUpdate} from '../lib/pwaStatus'
export function DailyAccountability({attempts,now}:{attempts:Attempt[];now:number}){
 const week=weekActivity(attempts,new Date(now)),target=normalizeAccountability(get(ACCOUNTABILITY_KEY)).weeklyTarget,status=useDeviceStatus()
 return <section className="mt-4 rounded-xl p-4 text-sm space-y-3" style={{background:'var(--bg-card)',border:'1px solid var(--border)'}}>
  <div className="flex flex-wrap justify-between gap-2"><strong>{week.count}/{target} attempt days · last 7 days</strong><Link className="underline" to="/device">Device setup</Link></div>
  <div className="grid grid-cols-7 gap-1">{week.days.map(d=><div key={d.day} className="text-center min-w-0"><span className="block text-xs" style={{color:'var(--text-muted)'}}>{d.label}</span><span aria-label={d.day+': '+(d.independent?'independent attempt':d.attempted?'attempt recorded':'no attempt')} className={'mt-1 block rounded border py-2 text-sm '+(d.independent?'bg-teal-700 text-white':d.attempted?'border-teal-600':'border-slate-500')}>{d.independent?'I':d.attempted?'A':'·'}</span></div>)}</div>
  <p className="text-xs" style={{color:'var(--text-muted)'}}>I = self-reported independent; A = partial/assisted. No credit for opening the app. {week.independent} independent day(s).</p>
  {!status.online&&<p role="status">Offline: saved local practice is available if the app was cached. External tests may be unavailable.</p>}
  {status.updateReady&&<p>Update ready. <button className="underline" onClick={()=>{if(window.confirm('Reload after saving or copying your work?'))void applyUpdate().catch(()=>window.alert('Update failed; retry in Device setup.'))}}>Apply when finished</button></p>}
 </section>
}
