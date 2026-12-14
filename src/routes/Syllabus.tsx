import { readSyllabusCredits, syllabusCreditTarget } from '../lib/syllabusCredits'
import { useMemo,useState } from 'react'
import { Link } from 'react-router-dom'
import { topics, topicDuplicates } from '../content'
import { TRACKS } from '../lib/masteryCurriculum'
import { MACHINE_CODING,DESIGN_CASES,PAPERS,PORTFOLIO,PORTFOLIO_EVIDENCE,PHASES,RESOURCES,WEEKLY_SCHEDULE,GAP_DRILLS } from '../lib/syllabusCurriculum'
import { syllabusCoverage } from '../lib/syllabusCoverage'
import { MASTERY_KEY,normalizeMastery,readiness } from '../lib/mastery'
import { get } from '../lib/storage'
import { PROBLEMS } from '../lib/dailyEngineering'
import { labsForTopic } from '../lib/visualLabs'
const panel={background:'var(--bg-card)',border:'1px solid var(--border)'}
const muted={color:'var(--text-muted)'}
const localIds=new Set<number>(PROBLEMS.map(p=>p.id))
export function Syllabus() {
  const report=useMemo(()=>syllabusCoverage(topics),[])
  const [track,setTrack]=useState('all')
  const [filter,setFilter]=useState('core')
  const [search,setSearch]=useState('')
  const credits = readSyllabusCredits()
  const mastery=readiness(normalizeMastery(get(MASTERY_KEY)))
  const earned=new Set(mastery.tracks.flatMap(t=>t.rows.filter(s=>s.earned>0).map(s=>s.id)))
  const rows=report.rows.filter(r=>(track==='all'||r.track===track)&&(filter==='all'||(filter==='core'?r.priority==='core':r.status!=='linked'))&&[r.title,r.scope,r.gap??''].join(' ').toLowerCase().includes(search.toLowerCase()))
  const next=report.rows.find(r=>r.priority==='core'&&!earned.has(r.skill)&&r.track==='cs')??report.rows.find(r=>r.priority==='core'&&!earned.has(r.skill))
  return <main className="mx-auto min-h-screen max-w-3xl px-4 pb-12 pt-6 sm:px-8" style={{color:'var(--text-primary)'}}>
    <header className="flex flex-wrap gap-4 text-sm"><Link to="/" className="underline">Today</Link><Link to="/mastery" className="underline">Mastery</Link><Link to="/visual-labs" className="underline">Visual labs</Link><Link to="/library" className="underline">Full library</Link></header>
    <h1 className="mt-8 text-3xl font-bold">Engineering syllabus</h1>
    <p className="mt-2 text-sm" style={muted}>₹50–100 LPA curriculum · Requirements from the November 2026 PDF. Candidate lesson links and depth flags are an audit, not verified coverage.</p>
    <section className="mt-5 space-y-3 rounded-xl p-4" style={panel} aria-labelledby="syllabus-jade-title">
      <h2 className="text-xl font-semibold" id="syllabus-jade-title">Syllabus jade coins · {credits.total} / {syllabusCreditTarget}</h2>
      <p className="text-sm">Each distinct eligible exercise adds one coin within its syllabus skill limit. Documented independent assessments can also fill a skill’s allowance. The PDF’s seven track minimums set the 51-coin target.</p>
      <ul className="space-y-1 text-sm">{credits.tracks.map(track => <li key={track.id}>
        {track.title} · {track.coins}/{track.minimum} coins{track.exerciseTotal > 0 && ` · ${track.exerciseTotal} eligible exercises recorded`}
      </li>)}</ul>
      <p className="text-sm" style={muted}>Eligible work includes listed LeetCode problems with a saved passing result, named machine-coding labs with passing evidence, and the listed designs available in Interview Practice when the completed rubric is met.</p>
      <Link className="text-sm underline" to="/mastery">Record independent assessment evidence</Link>
    </section>
    {next && <section className="mt-5 rounded-xl p-4" style={panel}><p className="text-xs uppercase tracking-wide" style={muted}>Suggested next CS / core task · after daily Java</p><h2 className="mt-1 text-xl font-semibold">{next.title}</h2><p className="mt-2 text-sm">{next.task??next.scope}</p>{next.candidates[0]&&<Link className="mt-3 inline-block underline" to={'/topic/'+next.candidates[0].topic.id}>Open candidate lesson</Link>}<p className="mt-2 text-xs" style={muted}>Based on uncredited competency, not lesson completion. Record actual evidence in Mastery.</p></section>}
    <section className="mt-4 rounded-xl p-4 text-sm" style={panel}>
      <p className="font-semibold">{report.rows.length} requirement groups · {topics.length} unique lesson IDs</p>
      <p className="mt-2">{report.linked} linked · {report.review} need depth/practice review · {report.unmapped} without mapped lesson</p>
      <p className="mt-2" style={muted}>{report.thinTopics.length} mechanically thin lessons (guide under 2,000 characters, placeholder, or fewer than 8 questions). Thresholds are heuristics.</p>
      {!!topicDuplicates.length&&<p className="mt-2">Duplicate IDs detected: {topicDuplicates.map(d=>d.id).join(', ')}. Only the canonical lesson is navigable.</p>}
      <p className="mt-2" style={muted}>{report.unmappedTopics.length} lessons not linked to this crosswalk; they remain in the library. No mastery or credits are granted here.</p>
    </section>
    <h2 className="mt-7 text-xl font-bold">Requirement crosswalk</h2>
    <div className="my-3 flex flex-wrap gap-2 text-sm">
      <label className="flex flex-col gap-1">Track<select className="rounded border p-2" style={panel} value={track} onChange={e=>setTrack(e.target.value)}><option value="all">All tracks</option>{TRACKS.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
      <label className="flex flex-col gap-1">View<select className="rounded border p-2" style={panel} value={filter} onChange={e=>setFilter(e.target.value)}><option value="core">Core first</option><option value="gaps">Gaps / depth review</option><option value="all">All requirements</option></select></label>
      <label className="flex flex-col gap-1 grow">Search<input className="rounded border p-2" style={panel} value={search} onChange={e=>setSearch(e.target.value)} placeholder="e.g. JVM, DP, TLS"/></label>
    </div>
    <p className="text-sm" style={muted}>{rows.length} results</p>
    <div className="mt-3 space-y-2">{rows.map(r=><details key={r.id} className="rounded-lg p-3" style={panel}>
      <summary className="cursor-pointer font-semibold text-sm">{r.title} · {r.status==='unmapped'?'No mapped lesson':r.status==='review'?'Needs review':'Candidate linked'}{r.priority==='later'?' · Later':''}</summary>
      <div className="mt-3 space-y-2 text-sm"><p>{r.scope}</p><p style={muted}>Syllabus p. {r.pages} · {TRACKS.find(t=>t.id===r.track)?.title}</p>
      {r.gap&&<p>Gap: {r.gap}</p>}
      {r.candidates.map(c=><div key={c.topic.id} className="border-t pt-2" style={{borderColor:'var(--border)'}}><Link className="underline font-medium" to={'/topic/'+c.topic.id}>{c.topic.title}</Link><p style={muted}>{c.guideChars.toLocaleString()} guide characters · {c.questions} questions · {c.labs} declared JSON labs{c.thin?' · thin':''}{c.designOnly?' · design-only project':''}{c.sourceOnly?' · source inspection only':''}</p><Link className="underline" to={'/practice/'+c.topic.id}>Practice</Link>{labsForTopic(c.topic.id).map(l=><Link key={l.id} className="ml-3 underline" to={'/visual-labs/'+l.id}>Visual: {l.title}</Link>)}</div>)}
      {!!r.missingIds.length&&<p>Unresolved lesson IDs: {r.missingIds.join(', ')}</p>}
      {(r.task||GAP_DRILLS[r.id])&&<p><strong>Do:</strong> {r.task||GAP_DRILLS[r.id]}</p>}
      {!!r.problems?.length&&<div><p className="font-semibold">Syllabus problem IDs</p><div className="flex flex-wrap gap-2 mt-2">{r.problems.map(id=><a key={id} className="underline" href={'https://leetcode.com/problemset/?search='+id} target="_blank" rel="noreferrer">LC {id}{localIds.has(id)?' (daily bank)':''}</a>)}</div><p style={muted}>Solve independently; these links open the external problem search. Only the eight daily-bank problems have local Java judging.</p></div>}
      <Link className="inline-block underline" to="/mastery">Record competency evidence</Link></div></details>)}</div>
    <h2 className="mt-8 text-xl font-bold">Practice banks</h2>
    <Link className="mt-2 inline-block underline text-sm" to="/engineering">Open executable engineering labs and portfolio tracker</Link>
    {([{title:'12 machine coding assignments',items:MACHINE_CODING,rule:'60–90 minutes; runnable code, automated tests, responsibilities, edge cases, new requirement.'},{title:'25 system design cases',items:DESIGN_CASES,rule:'Requirements, estimates, architecture, bottlenecks, trade-offs, failure scenarios.'},{title:'10 engineering papers',items:PAPERS,rule:'Extract problem, assumptions, mechanism, trade-offs, failure conditions and present-day relevance.'}]).map(b=><details key={b.title} className="mt-3 rounded-lg p-4" style={panel}><summary className="font-semibold cursor-pointer">{b.title}</summary><p className="my-2 text-sm" style={muted}>{b.rule}</p><ol className="list-decimal pl-5 text-sm space-y-1">{b.items.map(x=><li key={x}>{x}</li>)}</ol></details>)}
    <details className="mt-3 rounded-lg p-4" style={panel}><summary className="font-semibold cursor-pointer">Three portfolio projects</summary>{PORTFOLIO.map(p=><div className="mt-4 text-sm" key={p.title}><h3 className="font-semibold">{p.title}</h3><p style={muted}>{p.stack}</p><p>{p.task}</p></div>)}<p className="mt-4 text-sm">Required evidence: {PORTFOLIO_EVIDENCE.join(', ')}.</p></details>
    <h2 className="mt-8 text-xl font-bold">9–12 month sequence</h2>
    <div className="mt-3 space-y-2">{PHASES.map(p=><div key={p.time} className="rounded-lg p-3 text-sm" style={panel}><p style={muted}>{p.time}</p><p className="font-semibold">{p.title}</p><p>{p.goal}</p></div>)}</div>
    <details className="mt-4 rounded-lg p-4" style={panel}><summary className="font-semibold cursor-pointer">Weekly study schedule · 14.5 hours</summary><div className="mt-3 space-y-2 text-sm">{WEEKLY_SCHEDULE.map(([day,plan])=><p key={day}><strong>{day}:</strong> {plan}</p>)}</div><p className="mt-2 text-xs" style={muted}>A daily Java attempt remains the minimum on busy days.</p></details>
    <details className="mt-4 rounded-lg p-4" style={panel}><summary className="font-semibold cursor-pointer">Selected syllabus resources</summary><div className="mt-3 space-y-2 text-sm">{RESOURCES.filter(r=>track==='all'||r.track===track).map(r=><p key={r.url}><a href={r.url} target="_blank" rel="noreferrer" className="underline">{r.name}</a></p>)}</div></details>
    <details className="mt-4 rounded-lg p-4" style={panel}><summary className="font-semibold cursor-pointer">Unmapped library lessons ({report.unmappedTopics.length})</summary><div className="mt-3 flex flex-wrap gap-3 text-sm">{report.unmappedTopics.map(t=><Link key={t.id} to={'/topic/'+t.id} className="underline">{t.title}</Link>)}</div></details>
  </main>
}
