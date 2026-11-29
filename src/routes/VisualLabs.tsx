import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { get,set } from '../lib/storage'
import { syncRevision,captureVisualChoice } from '../lib/revisionStore'
import { LABS,VISUAL_KEY,scenarioKey,readAnswers,submitPrediction,predictionScore } from '../lib/visualLabs'
import type { Lab,Scenario,Frame,VisualProgress,Tone } from '../lib/visualLabs'
const panel={background:'var(--bg-card)',border:'1px solid var(--border)'}
const muted={color:'var(--text-muted)'}
const outline='rounded-lg border border-slate-500 px-3 py-2 text-sm min-h-11 disabled:opacity-40'
const primary='rounded-lg bg-teal-700 px-4 py-2 text-white font-semibold text-sm min-h-11 disabled:opacity-40'
const tones:Record<Tone,string>={normal:'var(--border)',active:'#c58b39',muted:'var(--border)',success:'#258c75',warning:'#be6d3b'}
function load():VisualProgress{
  const raw=get<unknown>(VISUAL_KEY)
  return raw&&typeof raw==='object'&&!Array.isArray(raw)?raw as VisualProgress:{}
}
function Diagram({state}:{state:Frame}){
  return <section className="space-y-3 rounded-xl p-4" style={panel} aria-label={state.title}>
    <h3 className="font-semibold">{state.title}</h3>
    {state.lanes.map((l,i)=><div key={i}>
      <p className="mb-1 text-xs font-semibold" style={muted}>{l.label}</p>
      <div className="flex flex-wrap gap-1.5 items-center">
        {l.cells.map((c,j)=><div key={j} className="flex items-center gap-1.5">
          {l.arrows&&j>0&&<span aria-hidden="true">→</span>}
          <div className="min-w-12 min-h-12 rounded-md border px-2 py-1 text-center" style={{background:'var(--bg-card2)',borderColor:tones[c.tone??'normal'],opacity:c.tone==='muted' ? 0.75 : 1,borderWidth:c.tone==='active'?2:1}}>
            <span className="block text-xs" style={muted}>{c.label}</span>
            <span className="block break-all font-mono font-bold text-sm">{c.value}</span>
          </div>
        </div>)}
        {!l.cells.length&&<span className="text-xs" style={muted}>Empty</span>}
      </div>
    </div>)}
    {state.note&&<p className="text-xs" style={muted}>{state.note}</p>}
    <p className="text-xs" style={muted}>Amber border: active state · Teal border: stored/confirmed state · Faded: inactive.</p>
  </section>
}
function ScenarioPlayer({lab,scenario}:{lab:Lab;scenario:Scenario}){
  const key=scenarioKey(lab,scenario)
  const [answers,setAnswers]=useState(()=>readAnswers(scenario,load()[key]))
  const [index,setIndex]=useState(()=>readAnswers(scenario,load()[key]).length)
  const [choice,setChoice]=useState<number|null>(null)
  const [error,setError]=useState('')
  const [reset,setReset]=useState(false)
  const score=predictionScore(scenario,answers)
  const finished=index===scenario.steps.length
  const transition=scenario.steps[index]
  const before=index===0?scenario.initial:scenario.steps[index-1].next
  const answered=index<answers.length
  const correct=answered&&answers[index]===transition?.correct
  function save(next:number[]){
    try{
      if(next.length===0)syncRevision() // Preserve observed mistakes before reset.
      set(VISUAL_KEY,{...load(),[key]:next});setError('')
      try{
        if(next.length>answers.length)captureVisualChoice(lab,scenario,next.length-1,next[next.length-1])
        else syncRevision()
      }catch{setError('Prediction saved, but recall sync failed. Reopen Recall to retry.')}
    }
    catch{setError('Predictions could not be saved. They are visible until you leave this lab.')}
    setAnswers(next)
  }
  function move(next:number){setIndex(next);setChoice(null)}
  return <div className="mt-4 space-y-4">
    <p className="text-sm" style={muted}>{scenario.intro}</p>
    <div className="flex flex-wrap justify-between gap-2 text-sm"><span>Step {Math.min(index+1,score.total)}/{score.total}</span><span>{score.correct}/{score.answered} predictions correct</span></div>
    <div className="h-2 rounded bg-slate-500/30" role="progressbar" aria-label="Predictions answered" aria-valuenow={score.answered} aria-valuemin={0} aria-valuemax={score.total}><div className="h-full rounded bg-teal-600" style={{width:100*score.answered/score.total+'%'}}/></div>
    {error&&<p role="alert" className="text-sm">{error}</p>}
    <Diagram state={before}/>
    {finished?<section className="rounded-xl p-4 space-y-3" style={panel}><h3 className="text-xl font-semibold">Trace complete</h3><p>{score.correct}/{score.total} correct on this run. This is prediction practice, not verified mastery.</p><p><strong>Transfer:</strong> {scenario.transfer}</p><Link to="/mastery" className="underline text-sm">Record independent evidence after implementing it</Link></section>:<>
      <section className="rounded-xl p-4 space-y-3" style={panel}>
        <fieldset disabled={answered}><legend className="mb-3 font-semibold">{transition.question}</legend>
          <div className="space-y-2">{transition.options.map((o,i)=><label key={o} className="flex gap-2 items-center rounded-lg border p-3 text-sm min-h-11 cursor-pointer" style={{borderColor:answered&&i===transition.correct?'#258c75':answered&&i===answers[index]?'#be6d3b':'var(--border)'}}>
            <input type="radio" name={'prediction-'+key} checked={(answered?answers[index]:choice)===i} onChange={()=>setChoice(i)}/>{o}
          </label>)}</div>
        </fieldset>
        {!answered&&<button className={primary} disabled={choice===null} onClick={()=>{if(choice!==null)save(submitPrediction(scenario,answers,index,choice))}}>Lock prediction</button>}
        {answered&&<div aria-live="polite" className="text-sm space-y-2"><p className="font-bold">{correct?'Correct prediction':'Not quite. Correct: '+transition.options[transition.correct]}</p><p>{transition.explanation}</p></div>}
      </section>
      {answered&&<Diagram state={transition.next}/>}
    </>}
    <div className="flex flex-wrap gap-2">
      <button className={outline} disabled={index===0} onClick={()=>move(index-1)}>Previous</button>
      {!finished&&<button className={primary} disabled={!answered} onClick={()=>move(index+1)}>{index===scenario.steps.length-1?'Finish trace':'Next state'}</button>}
      <button className={outline} onClick={()=>setReset(!reset)} aria-expanded={reset}>Restart</button>
    </div>
    {reset&&<div className="rounded-lg border border-slate-500 p-3 text-sm"><p>Clear saved predictions for this scenario and try it again?</p><div className="mt-2 flex gap-2"><button className={outline} onClick={()=>{save([]);move(0);setReset(false)}}>Clear and restart</button><button className={outline} onClick={()=>setReset(false)}>Cancel</button></div></div>}
    <p className="text-xs" style={muted}>Predictions are saved on this device. No XP or syllabus credits are awarded. Try the second scenario after this one. Saved predictions feed tomorrow’s recall queue.</p>
  </div>
}
function LabPlayer({lab}:{lab:Lab}){
  const [selected,setSelected]=useState(0)
  const scenario=lab.scenarios[selected]
  return <>
    <Link to="/visual-labs" className="text-sm underline">All visual labs</Link>
    <h1 className="mt-5 text-3xl font-bold">{lab.title}</h1>
    <label className="block mt-3 text-sm">Scenario <select className="ml-2 max-w-full rounded border border-slate-500 p-2" style={panel} value={selected} onChange={e=>setSelected(Number(e.target.value))}>{lab.scenarios.map((s,i)=><option key={s.id} value={i}>{s.title}</option>)}</select></label>
    <ScenarioPlayer key={scenarioKey(lab,scenario)} lab={lab} scenario={scenario}/>
  </>
}
export function VisualLabs(){
  const {id}=useParams()
  const lab=LABS.find(l=>l.id===id)
  const [filter,setFilter]=useState('All')
  const progress=load()
  return <main className="mx-auto min-h-screen max-w-3xl px-4 pb-12 pt-6 sm:px-8" style={{color:'var(--text-primary)'}}>
    <header className="mb-5 flex flex-wrap gap-4 text-sm"><Link to="/" className="underline">Today</Link><Link to="/syllabus" className="underline">Syllabus</Link><Link to="/mastery" className="underline">Mastery</Link></header>
    {lab?<LabPlayer key={lab.id} lab={lab}/>:<>
      <h1 className="text-3xl font-bold">Visual labs</h1>
      <p className="mt-2 text-sm" style={muted}>Predict before revealing. Step through real state transitions, then try implementation independently.</p>
      {id&&<p role="alert" className="mt-3 text-sm">Lab not found. Choose an available lab.</p>}
      <label className="mt-5 block text-sm">Track <select className="ml-2 rounded border border-slate-500 p-2" style={panel} value={filter} onChange={e=>setFilter(e.target.value)}>{['All','DSA','CS','Systems','AI'].map(t=><option key={t}>{t}</option>)}</select></label>
      <div className="mt-4 space-y-3">{LABS.filter(l=>filter==='All'||filter===l.track).map(l=>{
        const completed=l.scenarios.filter(s=>predictionScore(s,readAnswers(s,progress[scenarioKey(l,s)])).complete).length
        return <Link key={l.id} to={'/visual-labs/'+l.id} className="block rounded-xl p-4" style={panel}><div className="flex flex-wrap justify-between gap-2 text-xs" style={muted}><span>{l.track}</span><span>{completed}/{l.scenarios.length} traces completed</span></div><h2 className="mt-1 font-semibold text-lg">{l.title}</h2><p className="mt-1 text-sm" style={muted}>Two scenarios · predict, reveal, transfer</p></Link>
      })}</div>
    </>}
  </main>
}
