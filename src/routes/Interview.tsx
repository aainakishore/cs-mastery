import {useEffect,useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {get,set} from '../lib/storage'
import {CodeEditor} from '../components/CodeEditor'
import {JavaJudge} from '../components/JavaJudge'
import {ROUND_KINDS,roundByKey} from '../lib/interviewBank'
import type {InterviewRound,RoundKind} from '../lib/interviewBank'
import {INTERVIEW_KEY,normalizeInterview,startSession,startNamedSession,activeSession,editSession,lockSession,attachResult,completeSession,interviewSummary} from '../lib/interviewEngine'
import type {InterviewState,Session} from '../lib/interviewEngine'
import {ENGINEERING_KEY,normalizeEngineering} from '../lib/engineeringLab'
const panel={background:'var(--bg-card)',border:'1px solid var(--border)'}
const muted={color:'var(--text-muted)'}
const btn='rounded-lg bg-teal-700 px-4 py-2 min-h-11 text-white text-sm font-semibold disabled:opacity-40'
const field='w-full rounded-lg border border-slate-500 p-3 text-sm'
const names:Record<RoundKind,string>={dsa:'DSA',machine:'Machine coding',design:'System design',cs:'CS fundamentals',behavioral:'Behavioural'}
const load=()=>normalizeInterview(get<unknown>(INTERVIEW_KEY))
function Assessment({session,round,save}:{session:Session;round:InterviewRound;save:(next:InterviewState)=>void}){
 const [ratings,setRatings]=useState<number[]>(round.rubric.map(()=>-1)),[reflection,setReflection]=useState('')
 return <section className="space-y-4 rounded-xl p-4" style={panel}>
  <h2 className="text-xl font-semibold">Debrief</h2>
  <p className="text-sm">Submission locked. Review your original work and mark each criterion: 0 missing, 1 partial, 2 supported. This rubric is self-assessed.</p>
  {round.problemId!==undefined&&<JavaJudge key={session.id} problemId={round.problemId} source={session.source} onStarter={()=>{}} result={session.result??null} onResult={(result,source)=>save(attachResult(load(),session.id,source,result))}/>}
  {round.problemId!==undefined&&<p className="text-xs" style={muted}>Run tests on the frozen submission. If Docker is unavailable, you may finish with no execution evidence. Tests do not grade the explanation.</p>}
  {round.rubric.map((r,i)=><fieldset key={r} className="border rounded-lg p-3"><legend className="text-sm">{r}</legend><div className="flex flex-wrap gap-4">{[0,1,2].map(n=><label key={n} className="flex gap-1 text-sm"><input type="radio" name={'rubric'+i} checked={ratings[i]===n} onChange={()=>setRatings(old=>old.map((v,j)=>i===j?n:v))}/>{n} {['Missing','Partial','Supported'][n]}</label>)}</div></fieldset>)}
  <label className="block text-sm">Biggest gap and concrete next action<textarea className={field} style={panel} maxLength={4000} rows={3} value={reflection} onChange={e=>setReflection(e.target.value)}/></label>
  <button className={btn} disabled={ratings.some(n=>n<0)||reflection.trim().length<12} onClick={()=>save(completeSession(load(),session.id,ratings,reflection))}>Finish mock interview</button>
 </section>
}
function Player({session,round,save}:{session:Session;round:InterviewRound;save:(next:InterviewState)=>void}){
 const [now,setNow]=useState(Date.now)
 useEffect(()=>{const t=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(t)},[])
 const remaining=Math.max(0,Math.ceil((session.deadline-now)/1000)),locked=session.lockedAt!==undefined
 useEffect(()=>{if(!locked&&remaining===0)save(lockSession(load(),session.id))},[locked,remaining,session.id,save])
 const edit=(patch:Parameters<typeof editSession>[2])=>save(editSession(load(),session.id,patch))
 const frozen=locked||remaining===0
 return <div className="space-y-4">
  <h1 className="text-3xl font-bold">{round.title}</h1>
  <p className="text-sm" style={muted}>{names[round.kind]} · {round.minutes} minutes · {locked?'Submission locked':Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')+' remaining'}</p>
  <section className="rounded-xl p-4 space-y-3" style={panel}><p className="whitespace-pre-wrap">{round.prompt}</p><p className="text-sm" style={muted}>No notes, AI or outside help during the round if you want to claim independent effort. The timer uses wall time, including time away.</p></section>
  {round.problemId!==undefined&&<div><label htmlFor="interview-code" className="block text-sm">Solution.java</label><CodeEditor id="interview-code" className={field+' font-mono'} style={panel} rows={14} maxLength={32768} spellCheck={false} autoCapitalize="off" autoCorrect="off" readOnly={frozen} value={session.source} onValueChange={source=>edit({source})}/></div>}
  <label className="block text-sm">{round.problemId!==undefined?'Approach, complexity, tests and trade-offs':'Your answer and reasoning'}<textarea className={field} style={panel} rows={8} maxLength={16000} readOnly={frozen} value={session.answer} onChange={e=>edit({answer:e.target.value})}/></label>
  <section className="rounded-xl p-4" style={panel}><h2 className="font-semibold">Follow-up question</h2><p className="my-2 text-sm">{round.follow}</p><textarea aria-label="Follow-up answer" className={field} style={panel} rows={4} maxLength={8000} readOnly={frozen} value={session.followAnswer} onChange={e=>edit({followAnswer:e.target.value})}/></section>
  <label className="flex items-start gap-2 text-sm"><input type="checkbox" disabled={frozen} checked={session.usedHelp} onChange={e=>edit({usedHelp:e.target.checked})}/> I used assistance during this round</label>
  {!locked?<button className={btn} onClick={()=>{if(window.confirm('Lock your answers permanently for this session?'))save(lockSession(load(),session.id))}}>Submit and lock</button>:<Assessment key={session.id} session={session} round={round} save={save}/>}
 </div>
}
export function Interview(){
 const [params]=useSearchParams()
 const requested=roundByKey(params.get('round') ?? '')
 const [state,setState]=useState(load),[error,setError]=useState('')
 const session=activeSession(state),round=session&&roundByKey(session.roundKey),summary=interviewSummary(state)
 function save(next:InterviewState){
  try{set(INTERVIEW_KEY,next);setState(next);setError('')}catch{setError('Unable to save. Your last persisted session remains unchanged. Copy new text before leaving.')}
 }
 function start(kind:RoundKind){
  const previous=normalizeEngineering(get<unknown>(ENGINEERING_KEY))
  save(startSession(load(),kind,Date.now(),[...Object.keys(previous.drafts).map(Number),...previous.evidence.map(e=>e.labId)]))
 }
 return <main className="mx-auto min-h-screen max-w-3xl px-4 pb-12 pt-6 sm:px-8" style={{color:'var(--text-primary)'}}>
  <header className="mb-5 flex flex-wrap gap-4 text-sm"><Link to="/" className="underline">Today</Link><Link to="/engineering" className="underline">Engineering lab</Link><Link to="/mastery" className="underline">Mastery</Link>{requested&&<Link to="/syllabus" className="underline">Syllabus checklist</Link>}</header>
  {error&&<p role="alert" className="mb-3 text-sm">{error}</p>}
  {requested&&session&&round&&round.key!==requested.key&&<p className="mb-3 text-sm">Finish your current round before starting {requested.title}.</p>}
  {session&&round?<Player key={session.id} session={session} round={round} save={save}/>:<>
   <h1 className="text-3xl font-bold">Interview simulator</h1>
   <p className="mt-2 text-sm" style={muted}>One active session at a time. Answers lock at the deadline or on submission.</p>
   {requested&&<section className="mt-4 space-y-2 rounded-xl p-4" style={panel} aria-label="Selected syllabus exercise">
    <h2 className="font-semibold">{requested.title}</h2>
    <p className="text-sm" style={muted}>{names[requested.kind]} · {requested.minutes} minutes</p>
    <button className={btn} onClick={()=>save(startNamedSession(load(),requested.key))}>Start {requested.title}</button>
   </section>}
   <section className="mt-4 rounded-xl p-4 text-sm" style={panel}><p className="font-semibold">{summary.completed} completed mocks · {summary.types}/5 round types</p><p>{summary.passed}/{summary.tested} submitted test runs passed</p><p style={muted}>The syllabus checklist tracks which rounds can earn coins.</p></section>
   <div className="mt-4 space-y-2">{ROUND_KINDS.map(kind=><div className="rounded-lg p-4 flex flex-wrap gap-3 items-center justify-between" style={panel} key={kind}><div><p className="font-semibold">{names[kind]}</p><p className="text-sm" style={muted}>{kind==='machine'?'60–75':kind==='dsa'?'40':kind==='design'?'45':kind==='cs'?'25':'20'} minutes</p></div><button className={btn} onClick={()=>start(kind)}>Start round</button></div>)}</div>
   <p className="mt-3 text-xs" style={muted}>Questions rotate by prior exposure in this app. The bank is public and finite; machine coding reuses engineering lab contracts. Not a guaranteed unseen or proctored interview.</p>
  </>}
  <h2 className="mt-8 text-xl font-bold">Interview history</h2>
  <div className="mt-3 space-y-2">{[...state.sessions].reverse().filter(s=>s.completedAt!==undefined).map(s=>{const r=roundByKey(s.roundKey)!;return <details key={s.id} className="rounded-lg p-3 text-sm" style={panel}><summary>{r.title} · {new Date(s.startedAt).toLocaleDateString()} · {s.usedHelp?'Assisted':'Self-reported independent'}</summary><p className="mt-2">{s.result?s.result.passed+'/'+s.result.total+' local cases passed':'No execution evidence'} · self-rubric {s.ratings?.reduce((a,b)=>a+b,0)}/{r.rubric.length*2}</p><p>Elapsed: {Math.round(((s.lockedAt??s.startedAt)-s.startedAt)/60000)} min</p><p className="mt-2 whitespace-pre-wrap break-words">{s.answer}</p>{s.source&&<pre className="mt-2 whitespace-pre-wrap break-words">{s.source}</pre>}<p className="mt-2 whitespace-pre-wrap break-words">Follow-up: {s.followAnswer}</p><p className="mt-2 whitespace-pre-wrap break-words">Next action: {s.reflection}</p></details>})}</div>
 </main>
}
