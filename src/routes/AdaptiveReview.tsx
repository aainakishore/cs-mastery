import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {set} from '../lib/storage'
import {localDay,PROBLEMS} from '../lib/dailyEngineering'
import {cardById} from '../lib/recallBank'
import type {RecallCard} from '../lib/recallBank'
import {DAILY_LIMIT,INTERVALS,REVISION_KEY,dueRecords,recordRecall,retentionSummary,variantIndex} from '../lib/adaptiveRevision'
import type {RecallRecord,RecallReview} from '../lib/adaptiveRevision'
import {revisionSnapshot,syncRevision} from '../lib/revisionStore'
const panel={background:'var(--bg-card)',border:'1px solid var(--border)'}
const muted={color:'var(--text-muted)'}
const primary='rounded-lg bg-teal-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40 min-h-11'
const field='w-full rounded-lg border border-slate-500 p-3 text-sm'
function RecallForm({card,record,onSubmit}:{card:RecallCard;record:RecallRecord;onSubmit:(variant:number,answer:string,reasoning:string,help:boolean,reveal:boolean)=>void}){
 const [answer,setAnswer]=useState('')
 const [reasoning,setReasoning]=useState('')
 const [help,setHelp]=useState(false)
 const [confirm,setConfirm]=useState(false)
 const variant=variantIndex(card,record),prompt=card.variants[variant]
 return <section className="mt-5 space-y-4 rounded-xl p-4" style={panel}>
  <p className="text-xs uppercase tracking-wide" style={muted}>{record.reason} · interval {INTERVALS[record.stage]} day(s)</p>
  <h2 className="text-xl font-semibold">{card.title}</h2>
  <p className="text-sm" style={muted}>{record.reviews.some(r=>r.variant===variant)?'Previously seen recall variation':'New to this review queue'} · No notes or AI before answering.</p>
  <p className="font-medium">{prompt.prompt}</p>
  <label className="block text-sm">{prompt.format}<input className={field} style={panel} maxLength={500} autoComplete="off" value={answer} onChange={e=>setAnswer(e.target.value)}/></label>
  <label className="block text-sm">Explain your reasoning before revealing the answer.<textarea className={field} style={panel} rows={3} maxLength={4000} value={reasoning} onChange={e=>setReasoning(e.target.value)} placeholder="State the invariant, operation or reason..."/></label>
  <label className="flex gap-2 items-start text-sm"><input type="checkbox" checked={help} onChange={e=>setHelp(e.target.checked)}/> I used notes, AI or other help.</label>
  <div className="flex flex-wrap gap-3 items-center">
   <button className={primary} disabled={!answer.trim()||reasoning.trim().length<8} onClick={()=>onSubmit(variant,answer,reasoning,help,false)}>Lock answer and check</button>
   <button className="underline text-sm min-h-11" onClick={()=>setConfirm(!confirm)}>Can't recall</button>
  </div>
  {confirm&&<div className="border rounded-lg p-3 text-sm"><p>Reveal the answer and schedule a retry tomorrow?</p><button className="mt-2 underline" onClick={()=>onSubmit(variant,answer,reasoning,true,true)}>Reveal and record lapse</button></div>}
  <p className="text-xs" style={muted}>The short answer is checked exactly after normalization. Reasoning is saved, not semantically graded; independent effort is self-reported.</p>
 </section>
}
export function AdaptiveReview(){
 const [today,setToday]=useState(localDay)
 const [state,setState]=useState(()=>revisionSnapshot(today))
 const [feedback,setFeedback]=useState<{card:RecallCard;review:RecallReview;next:string}|null>(null)
 const [error,setError]=useState('')
 useEffect(()=>{
  const refresh=()=>{const day=localDay();setToday(day);try{setState(syncRevision(day));setError('')}catch{setState(revisionSnapshot(day));setError('Local storage unavailable. Reviews cannot be recorded until it is available.')}} 
  refresh()
  const timer=window.setInterval(()=>{if(localDay()!==today)refresh()},30000)
  const storage=(event:StorageEvent)=>{if(event.key===null||['csm:'+REVISION_KEY,'csm:dailyEngineeringV1','csm:visualLabProgressV1'].includes(event.key))refresh()}
  window.addEventListener('storage',storage)
  return()=>{window.clearInterval(timer);window.removeEventListener('storage',storage)}
 },[today])
 const summary=retentionSummary(state,today),queue=dueRecords(state,today),record=queue[0],card=record?cardById(record.cardId):undefined
 function submit(variant:number,answer:string,reasoning:string,help:boolean,reveal:boolean){
  if(!record||!card)return
  try{
   const day=localDay(),current=syncRevision(day)
   const latest=current.records.find(r=>r.cardId===card.id)
   if(day!==today||latest?.reviews.length!==record.reviews.length){setToday(day);setState(current);setError('Review state changed. Reopen the current prompt.');return}
   const next=recordRecall(current,card.id,variant,answer,reasoning,help,reveal,day)
   if(next===current){setState(current);setError('Review is no longer due, or today’s review limit has been reached.');return}
   set(REVISION_KEY,next);setState(next);setError('')
   const saved=next.records.find(r=>r.cardId===card.id)!
   setFeedback({card,review:saved.reviews.at(-1)!,next:saved.dueDay})
  }catch{setError('Unable to save review. Your answer has not been recorded.')}
 }
 return <main className="mx-auto min-h-screen max-w-2xl px-4 pt-6 pb-12 sm:px-8" style={{color:'var(--text-primary)'}}>
  <header className="flex flex-wrap gap-4 text-sm"><Link to="/" className="underline">Today</Link><Link to="/legacy-review" className="underline">Topic quizzes & cards</Link><Link to="/mistakes" className="underline">Quiz mistakes</Link></header>
  <h1 className="mt-7 text-3xl font-bold">Recall lab</h1>
  <p className="mt-2 text-sm" style={muted}>Three short reviews a day at most. Prioritize weak signals and overdue cards. No XP or mastery credit.</p>
  <section className="mt-5 rounded-xl p-4 space-y-2" style={panel}>
   <p className="font-semibold">{summary.completed}/{DAILY_LIMIT} reviews today · {summary.due} due</p>
   <div className="h-2 rounded bg-slate-500/30" role="progressbar" aria-label="Daily recall progress" aria-valuenow={summary.completed} aria-valuemin={0} aria-valuemax={DAILY_LIMIT}><div className="h-full rounded bg-teal-600" style={{width:Math.min(100,100*summary.completed/DAILY_LIMIT)+'%'}}/></div>
   <p className="text-sm" style={muted}>{summary.tracked} tracked concepts · {summary.reviews?Math.round(100*summary.recall/summary.reviews)+'% correct without reported help':'No recall results yet'} · {summary.lapses} lapses</p>
  </section>
  {error&&<p className="mt-3 text-sm" role="alert">{error}</p>}
  {feedback?<section className="mt-5 space-y-3 rounded-xl p-4" style={panel} aria-live="polite">
   <h2 className="text-xl font-semibold">{feedback.review.grade==='recalled'?'Correct recall':feedback.review.grade==='assisted'?'Correct with help':'Recall lapse'}</h2>
   <p>Expected: {feedback.card.variants[feedback.review.variant].accepted[0]}</p>
   <p>{feedback.card.variants[feedback.review.variant].explanation}</p>
   <p style={muted} className="text-sm">Watch for: {feedback.card.misconception}</p>
   <p>Next review: {feedback.next}</p>
   {feedback.card.labId&&<Link to={'/visual-labs/'+feedback.card.labId} className="block text-sm underline">Revisit visual trace</Link>}
   {feedback.card.problemId&&<a className="block text-sm underline" href={'https://leetcode.com/problems/'+PROBLEMS.find(p=>p.id===feedback.card.problemId)?.slug+'/'} target="_blank" rel="noreferrer">Reimplement on LeetCode</a>}
   <button className={primary} onClick={()=>setFeedback(null)}>Continue</button>
  </section>:summary.completed>=DAILY_LIMIT?<section className="mt-5 rounded-xl p-4" style={panel}><h2 className="font-semibold">Daily recall limit reached</h2><p className="mt-2 text-sm">Remaining cards stay due. Do your daily coding attempt, or stop for today.</p><Link className="mt-3 inline-block underline" to="/">Back to Today</Link></section>:record&&card?<RecallForm key={card.id+':'+record.reviews.length} card={card} record={record} onSubmit={submit}/>:<section className="mt-5 rounded-xl p-4" style={panel}><h2 className="font-semibold">{summary.tracked?'No recall cards due':'Start with a coding attempt or visual lab'}</h2><p className="mt-2 text-sm">Saved attempts and visual predictions automatically create cards. New cards are first due the next local calendar day.</p><Link className="mt-3 inline-block underline" to="/">Back to Today</Link></section>}
  <h2 className="mt-8 text-xl font-bold">Retention and upcoming reviews</h2>
  <p className="mt-2 text-sm" style={muted}>Intervals: 1 → 3 → 7 → 14 → 30 days. Wrong or assisted answers return to 1 day. A correct exact answer is not proof of implementation ability.</p>
  <div className="mt-3 space-y-2">{[...state.records].sort((a,b)=>a.dueDay.localeCompare(b.dueDay)).map(r=><details key={r.cardId} className="rounded-lg p-3 text-sm" style={panel}>
   <summary className="cursor-pointer">{cardById(r.cardId)?.title} · {r.dueDay<=today?'Due':r.dueDay} · {INTERVALS[r.stage]}d</summary>
   <p className="mt-2" style={muted}>{r.reason} · {r.lapses} recall lapses · {r.reviews.length} reviews</p>
   {[...r.reviews].reverse().map((v,i)=><div className="mt-2 border-t pt-2" style={{borderColor:'var(--border)'}} key={i}><p>{v.day} · {v.grade}</p><p>Answer: {v.answer||'(revealed)'}</p><p className="whitespace-pre-wrap break-words" style={muted}>{v.reasoning}</p></div>)}
  </details>)}</div>
 </main>
}
