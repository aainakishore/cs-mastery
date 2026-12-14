import { readSyllabusCredits } from '../lib/syllabusCredits'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { get, set } from '../lib/storage'
import { LEVELS } from '../lib/masteryCurriculum'
import type { Level } from '../lib/masteryCurriculum'
import { MASTERY_KEY, normalizeMastery, readiness, recordSkill, clearSkill, recordGate, clearGate } from '../lib/mastery'
import type { MasteryState } from '../lib/mastery'
import type { PracticeState } from '../lib/dailyEngineering'

const panel = {background:'var(--bg-card)',border:'1px solid var(--border)'}
const muted = {color:'var(--text-muted)'}
const button = 'rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50'
const field = 'w-full rounded-lg border border-slate-500 p-2 text-sm'
function SkillEditor({row,selected,synced,onSave,onClear}:{
  row:ReturnType<typeof readiness>['tracks'][number]['rows'][number]
  selected: boolean
  synced: boolean
  onSave:(level:Level,artifact:string,independent:boolean)=>void
  onClear:()=>void
}) {
  const [level,setLevel] = useState<Level>(row.evidence?.level ?? 1)
  const [artifact,setArtifact] = useState(row.evidence?.artifact ?? '')
  const [independent,setIndependent] = useState(row.evidence?.independent ?? false)
  return <details id={'skill-'+row.id} open={selected || undefined} className="scroll-mt-4 rounded-lg border border-slate-500 p-3">
    <summary className="cursor-pointer text-sm font-semibold">{row.title} · L{row.level} · {row.earned}/{row.credits} credits</summary>
    <div className="mt-3 space-y-3 text-sm">
      <p style={muted}>Target L{row.target}: {row.task}</p>
      {!!row.testedProblems.length && <p>Local Java tests passed: {row.testedProblems.map(id=>'LC '+id).join(', ')}. These do not establish family mastery.</p>}
      <label className="block">Self-assessed level
        <select className={field} style={panel} value={level} onChange={e=>{setLevel(Number(e.target.value) as Level);setIndependent(false)}}>
          {LEVELS.slice(1).map((label,i)=><option key={label} value={i+1}>L{i+1} · {label}</option>)}
        </select>
      </label>
      <label className="block">Evidence: artifact, test results, reasoning, failure or unfamiliar variation
        <textarea className={field} style={panel} rows={4} maxLength={8000} value={artifact} onChange={e=>{setArtifact(e.target.value);setIndependent(false)}} placeholder="Describe what you did, include a repository or problem reference, and what the results show."/>
      </label>
      <label className="flex items-start gap-2"><input type="checkbox" checked={independent} onChange={e=>setIndependent(e.target.checked)}/> I demonstrated this level independently and reviewed the evidence against the task.</label>
      <div className="flex flex-wrap gap-3">
        <button className={button} disabled={artifact.trim().length<20} onClick={()=>onSave(level,artifact.trim(),independent)}>Save assessment</button>
        {(row.evidence || synced) && <button className="underline" onClick={()=>{onClear();setLevel(1);setArtifact('');setIndependent(false)}}>Remove assessment</button>}
      </div>
      {synced && !row.evidence && <p style={muted}>Completion synced. Your original assessment notes are on the device where you wrote them.</p>}
      {row.evidence && <p style={muted}>Saved {new Date(row.evidence.at).toLocaleDateString()}. Self-assessed, not externally verified.</p>}
    </div>
  </details>
}
function GateEditor({gate,onSave,onClear}:{
  gate:ReturnType<typeof readiness>['gates'][number]
  onSave:(artifact:string)=>void
  onClear:()=>void
}) {
  const [artifact,setArtifact]=useState(gate.evidence?.artifact ?? '')
  const [confirmed,setConfirmed]=useState(false)
  return <details className="rounded-lg border border-slate-500 p-3">
    <summary className="cursor-pointer text-sm">{gate.evidence?'Documented':'Pending'} · {gate.title}</summary>
    <div className="mt-3 space-y-3 text-sm">
      <p style={muted}>{gate.requirement}</p>
      <label className="block">Evidence and counts<textarea className={field} style={panel} rows={3} maxLength={8000} value={artifact} onChange={e=>{setArtifact(e.target.value);setConfirmed(false)}}/></label>
      <label className="flex items-start gap-2"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I confirm the stated requirement is met and the evidence supports it.</label>
      <div className="flex flex-wrap gap-3">
        <button className={button} disabled={!confirmed || artifact.trim().length<20} onClick={()=>{onSave(artifact.trim());setConfirmed(false)}}>Record gate</button>
        {gate.evidence && <button className="underline" onClick={()=>{onClear();setArtifact('');setConfirmed(false)}}>Remove gate</button>}
      </div>
    </div>
  </details>
}
export function Mastery() {
  const [params] = useSearchParams()
  const skill = params.get('skill')
  useEffect(() => {
    if (skill) document.getElementById('skill-'+skill)?.scrollIntoView({ block: 'start' })
  }, [skill])
  const [state,setState]=useState(()=>normalizeMastery(get<unknown>(MASTERY_KEY)))
  const [error,setError]=useState('')
  const [saved,setSaved]=useState('')
  const attempts=get<PracticeState>('dailyEngineeringV1')?.attempts
  const report=readiness(state,Array.isArray(attempts)?attempts:[])
  function save(next:MasteryState) {
    try { set(MASTERY_KEY,next);setState(next);setError('');setSaved('Assessment saved on this device.') }
    catch { setError('Unable to save. Existing saved assessments remain unchanged.');setSaved('') }
  }
  const assessments = readSyllabusCredits().progress.assessments
  const date = (skillId?: string) => new Date(Math.max(Date.now(), (skillId ? assessments[skillId]?.at ?? 0 : 0) + 1)).toISOString()
  return <main className="mx-auto min-h-screen max-w-3xl px-4 pb-12 pt-6 sm:px-8" style={{color:'var(--text-primary)'}}>
    <header className="flex flex-wrap justify-between gap-3 text-sm"><Link to="/" className="underline">Today</Link><Link to="/syllabus" className="underline">Syllabus</Link><Link to="/library" className="underline">Library</Link><Link to="/review" className="underline">Review</Link></header>
    <h1 className="mt-8 text-3xl font-bold">Engineering mastery</h1>
    <p className="mt-2 text-sm" style={muted}>₹50–100 LPA syllabus · Documented self-assessment, not an externally verified credential or a hiring prediction.</p>
    <section className="mt-6 space-y-3 rounded-xl p-5" style={panel}>
      <p className="text-sm" style={muted}>Application readiness</p>
      <p className="text-4xl font-bold tabular-nums">{report.total}/100</p>
      <div className="relative h-3 rounded bg-slate-500/30" role="progressbar" aria-label="Readiness credits" aria-valuenow={report.total} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded bg-teal-600" style={{width:report.total+'%'}}/>
        <span className="absolute top-0 h-full w-0.5 bg-amber-400" style={{left:'51%'}}/>
      </div>
      <p className="text-sm">{report.creditGate?'Credit threshold met':'Credit threshold pending'} · {report.tracks.filter(t=>t.met).length}/7 track minima · {report.gateCount}/9 practical gates</p>
      <p className="font-semibold">{report.ready?'Self-assessed application checkpoint reached':'Application checkpoint not yet reached'}</p>
      <p className="text-sm" style={muted}>Requires at least 51 credits, every individual track minimum and all nine documented practical gates. Apply earlier if appropriate; this is a training benchmark.</p>
    </section>
    <section className="mt-4 rounded-xl p-4 text-sm" style={panel}>
      <h2 className="font-semibold">Daily Java evidence</h2>
      <p className="mt-2">{report.daily.attempted.length} unique attempted · {report.daily.passed.length} passed all local cases · {report.daily.independentPassed.length} passed with self-reported independence and no in-app hints.</p>
      <p className="mt-2" style={muted}>No automatic credits for XP, lesson views or repeated tests. A single problem cannot establish broad competency.</p>
    </section>
    <div aria-live="polite" className="mt-3 text-sm">{error || saved}</div>
    <h2 className="mt-7 text-xl font-bold">Seven syllabus tracks</h2>
    <p className="mt-1 text-sm" style={muted}>Open a track and record evidence only after a real assessment. L0 means not assessed here; credits require the target level and independent evidence.</p>
    <div className="mt-4 space-y-3">{report.tracks.map(track=><details key={track.id} open={track.rows.some(row=>row.id===skill) || undefined} className="rounded-xl p-4" style={panel}>
      <summary className="cursor-pointer font-semibold">{track.title} <span className="float-right tabular-nums">{track.earned}/{track.max}</span></summary>
      <div className="mt-3 relative h-2 rounded bg-slate-500/30"><div className="h-full rounded bg-teal-600" style={{width:100*track.earned/track.max+'%'}}/><span className="absolute top-0 h-full w-0.5 bg-amber-400" style={{left:100*track.minimum/track.max+'%'}}/></div>
      <p className="my-3 text-sm" style={muted}>Minimum {track.minimum} · {track.met?'met':'pending'}</p>
      <div className="space-y-2">{track.rows.map(row=><SkillEditor key={row.id} row={row} selected={row.id===skill} synced={assessments[row.id]?.complete === true} onSave={(level,artifact,independent)=>save(recordSkill(state,{skillId:row.id,level,artifact,independent,at:date(row.id)}))} onClear={()=>save(clearSkill(state,row.id,date(row.id)))}/>)}</div>
    </details>)}</div>
    <h2 className="mt-8 text-xl font-bold">Nine practical gates</h2>
    <p className="my-2 text-sm" style={muted}>These require documented self-attestation. The app does not independently validate external counts, links or interview results.</p>
    <div className="space-y-2">{report.gates.map(g=><GateEditor key={g.id} gate={g} onSave={artifact=>save(recordGate(state,{gateId:g.id,artifact,at:date()}))} onClear={()=>save(clearGate(state,g.id))}/>)}</div>
    <details className="mt-8 text-sm"><summary className="cursor-pointer font-semibold">Mastery level reference</summary><ol start={0} className="mt-3 space-y-2">{LEVELS.map((label,i)=><li key={label}>L{i} · {label}</li>)}</ol></details>
  </main>
}
