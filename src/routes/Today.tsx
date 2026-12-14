import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { get, set } from '../lib/storage'
import { DAILY_ENGINEERING_KEY, PROBLEMS, EMPTY, FOCUS_MS, localDay, selectProblem, completedToday, startAttempt, revealHint, finishAttempt } from '../lib/dailyEngineering'
import { revisionSnapshot,syncRevision } from '../lib/revisionStore'
import { retentionSummary,DAILY_LIMIT } from '../lib/adaptiveRevision'
import { DailyAccountability } from '../components/DailyAccountability'
import { JadeCoinLink } from '../components/JadeCoinLink'
import { LearningDirectory } from '../components/LearningDirectory'
import { CodeEditor } from '../components/CodeEditor'
import { JavaJudge } from '../components/JavaJudge'
import { labForProblem } from '../lib/visualLabs'
import { submissionLink } from '../lib/leetcodeSubmission'
import { isSyllabusProblem } from '../lib/syllabusCredits'
import { isJudgeResult } from '../lib/javaJudge'
import type { JudgeResult } from '../lib/javaJudge'
import type { Outcome, PracticeState } from '../lib/dailyEngineering'

const panel = { background: 'var(--bg-card)', border: '1px solid var(--border)' }
const muted = { color: 'var(--text-muted)' }
const primary = 'rounded-lg bg-teal-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50'
const secondary = 'rounded-lg border border-slate-500 px-4 py-2 text-sm font-medium'

function readState(): PracticeState {
  const stored = get<PracticeState>(DAILY_ENGINEERING_KEY)
  if (!stored || !Array.isArray(stored.attempts)) return EMPTY
  return stored
}

export function Today() {
  const [params] = useSearchParams()
  const requestedProblem = PROBLEMS.find(problem => String(problem.id) === params.get('problem'))
  const [state, setState] = useState(readState)
  const [now, setNow] = useState(Date.now)
  const [error, setError] = useState('')
  const [selectedProblem,setSelectedProblem]=useState<number|null>(null)
  const [outcome, setOutcome] = useState<Outcome>('partial')
  const [receipt, setReceipt] = useState<{ startedAt: number; url: string; accepted: boolean } | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [revision,setRevision]=useState(()=>revisionSnapshot())
  const day=localDay(new Date(now))
  useEffect(()=>{try{setRevision(syncRevision(day))}catch{setRevision(revisionSnapshot(day))}},[day,state.attempts])
  const [evaluation, setEvaluation] = useState<{ startedAt:number; source: string; result: JudgeResult } | null>(()=>get("dailyJudgeDraftV1"))
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  function save(next: PracticeState) {
    try {
      set(DAILY_ENGINEERING_KEY, next)
      setState(next)
      setError('')
    } catch {
      // Keep the edited text visible; do not imply it survived a reload.
      setState(next)
      setError('Unable to save locally. Copy your work before closing this page.')
    }
  }
  const draft = state.draft
  const problem = PROBLEMS.find(p => p.id === draft?.problemId) ?? PROBLEMS.find(p=>p.id===selectedProblem) ?? requestedProblem ?? selectProblem(state.attempts,new Date(now))
  const result = evaluation && draft && evaluation.startedAt === draft.startedAt && evaluation.source === draft.code && isJudgeResult(evaluation.result,draft.problemId) ? evaluation.result : null
  const activeReceipt = receipt && receipt.startedAt === draft?.startedAt ? receipt : null
  const acceptedURL = activeReceipt?.accepted ? submissionLink(activeReceipt.url, problem.slug) : null
  const done = completedToday(state, new Date(now))
  const todayAttempts = state.attempts.filter(a => a.day === day)
  const todayAttempt = todayAttempts.at(-1)
  function begin(id?:number){setOutcome('partial');setEvaluation(null);setSelectedProblem(null);save(startAttempt(state,Date.now(),id))}
  const remaining = draft ? Math.max(0, Math.ceil((FOCUS_MS - (now - draft.startedAt)) / 1000)) : 1500
  const timer = String(Math.floor(remaining / 60)).padStart(2, '0') + ':' + String(remaining % 60).padStart(2, '0')
  const independent = state.attempts.filter(a => a.outcome === 'independent').length
  const recall=retentionSummary(revision,day)
  return (
    <main className="csm-mobile csm-study mx-auto min-h-screen px-4 pb-12 pt-4 sm:px-8" style={{ color: 'var(--text-primary)' }}>
      <header className="csm-study-header">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link className="csm-study-brand" to="/">CS Mastery</Link>
          <JadeCoinLink />
        </div>
        <nav aria-label="Quick navigation">
          <Link to="/review">Recall{recall.due > 0 && ` (${recall.due} due)`}</Link>
          <Link to="/jade-circuit">Play Jade Circuit</Link>
          <button type="button" onClick={() => {
            const heading = document.getElementById('learning-tools-title')
            heading?.scrollIntoView({ block: 'start' })
            heading?.focus({ preventScroll: true })
          }}>Explore tools</button>
        </nav>
      </header>
      <div className="csm-study-grid">
      <div className="csm-practice">
      <div className="my-8">
        <p className="text-xs uppercase tracking-widest" style={muted}>{localDay(new Date(now))} · Java practice</p>
        <h1 className="mt-2 text-3xl font-bold">{done ? (draft?'Daily goal met. Keep practicing.':'Daily goal met.') : 'One problem. Start here.'}</h1>
        <p className="mt-2 text-sm" style={muted}>Independent thinking first. No XP, no mastery credit for opening a lesson.</p>
      </div>
      {error && <div role="alert" className="mb-4 rounded-lg border border-red-500 p-3 text-sm">{error} <button className="underline" onClick={() => save(state)}>Retry save</button></div>}
      {requestedProblem && <div className="mb-4 text-sm" style={muted}>
        <Link className="underline" to="/syllabus">Back to syllabus checklist</Link>
        {draft && draft.problemId !== requestedProblem.id && <p>Finish your current draft before starting {requestedProblem.title}.</p>}
      </div>}
      {done && !draft && !requestedProblem ? (
        <section className="rounded-xl p-5" style={panel}>
          <h2 className="text-xl font-semibold">{PROBLEMS.find(p => p.id === todayAttempt?.problemId)?.title}</h2>
          <p className="text-sm" style={muted}>{todayAttempts.length} attempt(s) today · {todayAttempts.filter(a=>a.outcome==='independent').length} self-reported independent</p>
          <p className="mt-2">Latest outcome: {todayAttempt?.outcome}. Independence is self-reported. {todayAttempt?.testEvidence ? `Local tests: ${todayAttempt.testEvidence.passed}/${todayAttempt.testEvidence.total} passed.` : 'No local test evidence.'}{todayAttempt?.acceptedSubmission && ' Accepted LeetCode submission recorded (self-reported).'}</p>
          <p className="mt-3 text-sm" style={muted}>Your daily minimum is met. Stop here, review, or voluntarily solve another problem.</p>
          <div className="mt-4 space-y-2"><label className="block text-sm">Next problem<select aria-label="Choose next problem" className="mt-1 block w-full rounded border p-2" style={panel} value={problem.id} onChange={e=>setSelectedProblem(Number(e.target.value))}>{PROBLEMS.map(p=><option key={p.id} value={p.id}>LC {p.id} · {p.title}{todayAttempts.some(a=>a.problemId===p.id)?' (attempted today)':''}</option>)}</select></label><button className={primary} onClick={()=>begin(problem.id)}>Start another problem</button></div>
          <div className="mt-4 flex flex-wrap gap-4"><Link to="/review" className="underline">Recall queue ({recall.due} due)</Link><Link to="/mastery" className="underline">Review mastery evidence</Link>{todayAttempt&&labForProblem(todayAttempt.problemId)&&<Link to={'/visual-labs/'+labForProblem(todayAttempt.problemId)} className="underline">Related visual trace</Link>}</div>
        </section>
      ) : (
        <section className="space-y-4 rounded-xl p-5" style={panel}>
          <p className="text-xs font-semibold uppercase tracking-wider" style={muted}>LeetCode {problem.id} · {problem.pattern}</p>
          {isSyllabusProblem(problem.id) && <p className="text-sm" style={muted}>Eligible for syllabus jade coins after a passing result is saved.</p>}
          <h2 className="text-2xl font-bold">{problem.title}</h2>
          <p>{problem.prompt}</p>
          <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-slate-500 p-4 text-sm">{problem.example}</pre>
          <p className="text-sm" style={muted}>{problem.constraint}</p>
          {!draft ? (
            <>
              <button className={primary} onClick={() => begin(problem.id)}>Start 25-minute attempt</button>
              <p className="text-sm" style={muted}>Only have five minutes? Start, write your reasoning, and record a partial attempt. No penalty.</p>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 border-y border-slate-500 py-3">
                <span className="text-sm">{remaining > 0 ? 'Independent attempt' : 'Hints now available'}</span>
                <span className="font-mono text-2xl tabular-nums" aria-label="Wall-clock time remaining">{timer}</span>
              </div>
              <label className="block text-sm font-semibold" htmlFor="attempt-code">Your Java code / reasoning</label>
              <CodeEditor id="attempt-code" spellCheck={false} autoCapitalize="off" autoCorrect="off" rows={10} className="csm-editor w-full rounded-lg border border-slate-500 p-3 font-mono text-sm" style={{ background: 'var(--bg-input)' }} value={draft.code} onValueChange={code => save({ ...state, draft: { ...draft, code } })} placeholder="Write the invariant, approach, edge cases or Java implementation..." />
              <p className="text-xs" style={muted}>Draft saves on this device. Timer uses wall-clock time, including time away.</p>
              <button className={secondary + ' disabled:opacity-50'} disabled={remaining > 0 || draft.hints >= problem.hints.length} onClick={() => save(revealHint(state))}>Reveal next hint ({draft.hints}/{problem.hints.length})</button>
              {problem.hints.slice(0, draft.hints).map((hint, i) => <p key={hint} className="text-sm">Hint {i + 1}: {hint}</p>)}
              <JavaJudge key={draft.startedAt} problemId={problem.id} source={draft.code} onStarter={code => save({ ...state, draft: { ...draft, code } })} onResult={(result, source) => {setEvaluation({startedAt:draft.startedAt,result,source});try{set("dailyJudgeDraftV1",{startedAt:draft.startedAt,result,source})}catch{/* result remains visible until reload */}}} result={result} />
              <a className="block text-sm underline" href={'https://leetcode.com/problems/' + problem.slug + '/'} target="_blank" rel="noreferrer">Open LeetCode to execute and submit Java</a>
              {isSyllabusProblem(problem.id) && <details className="rounded-lg border border-slate-500 p-3">
                <summary className="cursor-pointer font-semibold">Record an Accepted LeetCode submission</summary>
                <label className="block text-sm">Submission detail link
                  <input className="mt-1 block w-full rounded border p-2" style={panel} type="url"
                    value={activeReceipt?.url ?? ''} onChange={event => setReceipt({ startedAt: draft.startedAt, url: event.target.value, accepted: false })} />
                </label>
                <label className="mt-2 flex items-start gap-2 text-sm">
                  <input type="checkbox" disabled={!submissionLink(activeReceipt?.url ?? '', problem.slug)} checked={activeReceipt?.accepted ?? false}
                    onChange={event => setReceipt({ startedAt: draft.startedAt, url: activeReceipt?.url ?? '', accepted: event.target.checked })} />
                  I checked that LeetCode accepted this submission for problem {problem.id}.
                </label>
                <p className="mt-2 text-xs" style={muted}>Accepted submissions are self-reported. Choose a solved outcome below to record the exercise.</p>
              </details>}
              <fieldset className="space-y-2">
                <legend className="mb-2 text-sm font-semibold">Record an honest outcome</legend>
                {([{ id: 'partial', label: 'Partial / stuck' }, { id: 'assisted', label: 'Solved with help (including AI)' }, { id: 'independent', label: 'Solved without help and tested (locally or externally)' }] as const).map(option => (
                  <label key={option.id} className="flex items-start gap-2 text-sm">
                    <input type="radio" name="outcome" value={option.id} disabled={option.id === 'independent' && draft.hints > 0} checked={(draft.hints > 0 && outcome === 'independent' ? 'assisted' : outcome) === option.id} onChange={() => setOutcome(option.id)} />
                    {option.label}
                  </label>
                ))}
              </fieldset>
              <button className={primary} disabled={!draft.code.trim()} onClick={() => {save(finishAttempt(state, outcome, Date.now(), result ?? undefined, acceptedURL ?? undefined));setOutcome('partial');setSelectedProblem(null);setEvaluation(null)}}>Save attempt</button>
            </>
          )}
        </section>
      )}
      <section className="mt-4 rounded-xl p-4 text-sm" style={panel}><p className="font-semibold">Spaced recall · {recall.completed}/{DAILY_LIMIT} today</p><p className="mt-1" style={muted}>{recall.due} due · {recall.tracked} tracked concepts. Finish the coding attempt first; review takes only a few minutes.</p><Link to="/review" className="mt-2 inline-block underline">Open recall lab</Link></section>
      <DailyAccountability attempts={state.attempts} now={now}/>
      <section className="mt-6 border-t border-slate-500 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm">{state.attempts.length} attempts · {independent} self-reported independent</p>
          <button className="text-sm underline" onClick={() => setHistoryOpen(!historyOpen)} aria-expanded={historyOpen}>{historyOpen ? 'Hide history' : 'Attempt history'}</button>
        </div>
        {historyOpen && <div className="mt-3 space-y-3">{[...state.attempts].reverse().map(a => <details className="rounded-lg p-3" style={panel} key={a.startedAt}><summary className="cursor-pointer text-sm">{a.day} · LC {a.problemId} · {a.outcome}{a.testEvidence ? ` · ${a.testEvidence.passed}/${a.testEvidence.total} tests` : ''}{a.acceptedSubmission && ' · LeetCode evidence'}</summary><pre className="mt-2 whitespace-pre-wrap break-words text-sm">{a.code}</pre></details>)}</div>}
      </section>
      </div>
      <aside className="csm-study-aside" aria-label="Explore CS Mastery">
        <Link className="csm-game-card" to="/jade-circuit">
          <span><strong>Jade Circuit</strong><small>Play the atlas adventure. Solve engineering scrolls across six valleys.</small></span>
          <img src={`${import.meta.env.BASE_URL}jade/ValleyBellvineScene1.jpg`} alt="" width="700" height="400" />
        </Link>
        <LearningDirectory due={recall.due} />
      </aside>
      </div>
    </main>
  )
}
