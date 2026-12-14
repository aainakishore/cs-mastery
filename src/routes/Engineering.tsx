import { isSyllabusLab } from '../lib/syllabusCredits'
import {useEffect,useState} from 'react'
import {Link,useParams} from 'react-router-dom'
import {get,set} from '../lib/storage'
import {CodeEditor} from '../components/CodeEditor'
import {JavaJudge} from '../components/JavaJudge'
import {ENGINEERING_LABS,INCIDENTS} from '../lib/engineeringBank'
import type {EngineeringLab,Incident} from '../lib/engineeringBank'
import {ENGINEERING_KEY,normalizeEngineering,newDraft,updateDraft,recordLab,recordIncident,recordPortfolio,engineeringSummary,passedLab} from '../lib/engineeringLab'
import type {EngineeringState,LabDraft} from '../lib/engineeringLab'
import {PORTFOLIO,PORTFOLIO_EVIDENCE} from '../lib/syllabusCurriculum'
const panel={background:'var(--bg-card)',border:'1px solid var(--border)'}
const muted={color:'var(--text-muted)'}
const btn='rounded-lg bg-teal-700 px-4 py-2 min-h-11 text-white text-sm font-semibold disabled:opacity-40'
const field='w-full rounded-lg border border-slate-500 p-3 text-sm'
const load=()=>normalizeEngineering(get<unknown>(ENGINEERING_KEY))
function Workbench({lab,state,save}:{lab:EngineeringLab;state:EngineeringState;save:(next:EngineeringState)=>void}){
 const draft=state.drafts[lab.id],record=state.evidence.find(e=>e.labId===lab.id&&e.startedAt===draft?.startedAt)
 const [now,setNow]=useState(Date.now)
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer)},[])
 const elapsed=draft?Math.max(0,Math.floor((now-draft.startedAt)/1000)):0
 const change=(d:LabDraft)=>save(updateDraft(state,lab.id,d))
 const result=draft&&draft.testedSource===draft.source?draft.result??null:null
 return <section className="space-y-4">
  <Link className="underline text-sm" to="/engineering">All engineering labs</Link>
  <h1 className="text-3xl font-bold">{lab.title}</h1>
  <p style={muted} className="text-sm">Target {lab.minutes} minutes · Java 21 · component-level exercise</p>
  {isSyllabusLab(lab.id) && <p className="text-sm" style={muted}>Syllabus assignment · Save passing evidence to count toward jade coins.</p>}
  <div style={panel} className="rounded-xl p-4 space-y-3">
   <p>{lab.brief}</p><pre className="whitespace-pre-wrap break-words rounded border p-3 text-sm">{lab.contract}</pre>
   <p className="text-sm"><strong>Invariant:</strong> {lab.invariant}</p>
   <details className="text-sm"><summary className="cursor-pointer">Example test and expected output</summary><pre className="mt-2 whitespace-pre-wrap break-words">{lab.example}</pre><p>Expected: {lab.expected}</p></details>
   <p className="text-sm" style={muted}>Checks: {lab.caseNames.join(' · ')}. Tests are public; do not code only for these examples.</p>
  </div>
  <p className="text-xs" style={muted}>Restart your local Python judge after upgrading. iPhone drafts stay on the iPhone unless you export or copy them to Mac.</p>
  {!draft?<button className={btn} onClick={()=>change(newDraft(lab.id))}>Start assignment</button>:<>
   <div className="flex flex-wrap justify-between gap-2 text-sm"><span>Elapsed wall time: {Math.floor(elapsed/60)}m {elapsed%60}s</span><span>{elapsed>lab.minutes*60?'Over target; finish at your pace':'Target '+lab.minutes+'m'}</span></div>
   <div><label htmlFor="engineering-code" className="block text-sm">Implementation (Solution.java)</label><CodeEditor id="engineering-code" className={field+' font-mono'} style={panel} rows={16} maxLength={32768} spellCheck={false} autoCapitalize="off" autoCorrect="off" value={draft.source} onValueChange={source=>change({...draft,source})}/></div>
   <JavaJudge key={draft.startedAt} problemId={lab.id} source={draft.source} onStarter={source=>change({...draft,source})} result={result} onResult={(value,source)=>{
    // Re-read latest saved draft; an in-flight result cannot overwrite edits.
    const latest=load(),d=latest.drafts[lab.id]
    if(d&&d.startedAt===draft.startedAt&&d.source===source)save(updateDraft(latest,lab.id,{...d,testedSource:source,result:value}))
   }}/>
   <label className="block text-sm">Engineering notes: invariant, complexity, edge cases, failures and trade-offs<textarea className={field} style={panel} rows={5} maxLength={8000} value={draft.notes} onChange={e=>change({...draft,notes:e.target.value})}/></label>
   <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={draft.usedHelp} onChange={e=>change({...draft,usedHelp:e.target.checked})}/> Used AI, notes, solution or other help</label>
   <p className="text-sm"><strong>Change request:</strong> {lab.change}</p>
   {record?<div className="rounded-lg border p-3 text-sm">Evidence recorded for this session. <Link to="/mastery" className="underline">Assess mastery separately</Link>.</div>:<button className={btn} disabled={!passedLab(lab.id,result)||draft.notes.trim().length<20||draft.source===lab.starter} onClick={()=>save(recordLab(state,lab.id))}>Record passing implementation</button>}
   {record&&<button className="underline text-sm" onClick={()=>change(newDraft(lab.id))}>Start fresh attempt (previous evidence retained)</button>}
   <p className="text-xs" style={muted}>Edits invalidate the previous test result. Time includes breaks; it is not proctored. A passing run is not production certification.</p>
  </>}
  <h2 className="font-semibold text-lg">Saved implementation evidence</h2>
  {state.evidence.filter(e=>e.labId===lab.id).map(e=><details key={e.startedAt} className="rounded-lg p-3 text-sm" style={panel}><summary>{new Date(e.finishedAt).toLocaleDateString()} · {e.result.passed}/{e.result.total} tests · {e.usedHelp?'assisted':'self-reported independent'} · {Math.round((e.finishedAt-e.startedAt)/60000)} min</summary><pre className="mt-2 whitespace-pre-wrap break-words">{e.source}</pre><p className="mt-2 whitespace-pre-wrap break-words">{e.notes}</p></details>)}
 </section>
}
function IncidentForm({incident,state,save}:{incident:Incident;state:EngineeringState;save:(s:EngineeringState)=>void}){
 const saved=state.incidents.find(e=>e.id===incident.id),[choice,setChoice]=useState(-1),[reason,setReason]=useState('')
 return <details className="rounded-xl p-4" style={panel}><summary className="cursor-pointer font-semibold">{incident.title}{saved?' · recorded':''}</summary>
  <p className="mt-3 text-sm font-mono whitespace-pre-wrap">{incident.signal}</p>
  <fieldset className="mt-3 space-y-2" disabled={!!saved}><legend className="text-sm font-semibold mb-2">Choose the best next action</legend>{incident.options.map((option,i)=><label key={option} className="flex gap-2 text-sm items-start"><input type="radio" name={incident.id} checked={(saved?.choice??choice)===i} onChange={()=>setChoice(i)}/>{option}</label>)}</fieldset>
  <label className="mt-3 block text-sm">Hypothesis and supporting evidence<textarea className={field} style={panel} rows={3} value={saved?.reasoning??reason} maxLength={4000} readOnly={!!saved} onChange={e=>setReason(e.target.value)}/></label>
  {saved?<div className="mt-3 space-y-2 text-sm"><p className="font-semibold">{saved.choice===incident.correct?'Correct choice':'Reconsider the diagnosis'}</p><p>{incident.explanation}</p><p><strong>Verify:</strong> {incident.verify}</p></div>:<button className={btn+' mt-3'} disabled={choice<0||reason.trim().length<12} onClick={()=>save(recordIncident(state,incident.id,choice,reason))}>Lock diagnosis</button>}
 </details>
}
function PortfolioField({name,value,onSave}:{name:string;value:string;onSave:(note:string)=>void}){
 const [note,setNote]=useState(value)
 return <div className="mt-3"><label className="block text-sm">{name}<textarea className={field} style={panel} rows={2} maxLength={4000} value={note} onChange={e=>setNote(e.target.value)} placeholder="Link or describe actual artifact, results and limitations."/></label><button className="underline text-sm min-h-11" disabled={!!note.trim()&&note.trim().length<20} onClick={()=>onSave(note)}>{note.trim()?'Save evidence':'Clear evidence'}</button>{value&&<span className="ml-2 text-xs" style={muted}>Documented</span>}</div>
}
export function Engineering(){
 const {id}=useParams(),lab=ENGINEERING_LABS.find(l=>l.slug===id),[state,setState]=useState(load),[error,setError]=useState('')
 function save(next:EngineeringState){
  try{set(ENGINEERING_KEY,next);setState(next);setError('')}catch{setError('Could not save locally. Copy your work before leaving.');setState(next)}
 }
 const summary=engineeringSummary(state)
 return <main className="mx-auto min-h-screen max-w-3xl px-4 pb-12 pt-6 sm:px-8" style={{color:'var(--text-primary)'}}>
  <header className="mb-5 flex flex-wrap gap-4 text-sm"><Link to="/" className="underline">Today</Link><Link to="/syllabus" className="underline">Syllabus</Link><Link to="/mastery" className="underline">Mastery</Link><Link to="/interview" className="underline">Interviews</Link></header>
  {error&&<p role="alert" className="mb-3 text-sm">{error}</p>}
  {lab?<Workbench key={lab.id} lab={lab} state={state} save={save}/>:<>
   <h1 className="text-3xl font-bold">Production engineering lab</h1>
   <p className="mt-2 text-sm" style={muted}>Build a component, test its behavior, defend design choices. No automatic XP or mastery credits.</p>
   {id&&<p role="alert">Unknown lab. Choose an assignment below.</p>}
   <section className="mt-4 rounded-xl p-4 text-sm" style={panel}><p className="font-semibold">{summary.passed}/6 passing implementations · {summary.independent} self-reported independent</p><p>{summary.correct}/{summary.diagnosed} incident choices correct · {summary.portfolio}/24 portfolio deliverables documented</p></section>
   <h2 className="mt-6 text-xl font-bold">Machine coding</h2>
   <div className="mt-3 space-y-2">{ENGINEERING_LABS.map(l=><Link className="block rounded-xl p-4" style={panel} key={l.id} to={'/engineering/'+l.slug}><p className="font-semibold">{l.title}</p><p className="text-sm" style={muted}>{l.minutes} min · {l.caseNames.length} tests · {state.evidence.some(e=>e.labId===l.id)?'Passing evidence':state.drafts[l.id]?'Resume draft':'Not started'}</p><p className="mt-1 text-sm">{l.invariant}</p></Link>)}</div>
   <h2 className="mt-7 text-xl font-bold">Incident diagnosis</h2><p className="mt-1 text-sm" style={muted}>Synthetic incidents, not actual outages. Lock a diagnosis before feedback.</p>
   <div className="mt-3 space-y-2">{INCIDENTS.map(i=><IncidentForm key={i.id} incident={i} state={state} save={save}/>)}</div>
   <h2 className="mt-7 text-xl font-bold">Portfolio evidence</h2><p className="mt-1 text-sm" style={muted}>Document evidence from real external projects. Links and notes are not independently validated.</p>
   <div className="mt-3 space-y-2">{PORTFOLIO.map((p,i)=><details className="rounded-xl p-4" style={panel} key={p.title}><summary className="font-semibold cursor-pointer">{p.title}</summary><p className="mt-2 text-sm">{p.task}</p>{PORTFOLIO_EVIDENCE.map((n,j)=>{const key=i+':'+j;return <PortfolioField key={key} name={n} value={state.portfolio[key]??''} onSave={note=>save(recordPortfolio(state,key,note))}/>})}</details>)}</div>
  </>}
 </main>
}
