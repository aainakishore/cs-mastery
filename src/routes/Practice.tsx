// ============================================================================
//  Practice.tsx  —  /practice/:id
//
//  Owns ALL practice persistence via src/lib/practiceStore.ts so:
//    * Refreshing the page never resets progress (load from localStorage).
//    * Opening a new tab on the same /practice/:id route shows the same ticks.
//    * Switching between terminal labs preserves the other labs' progress.
//    * Completing one challenge MERGES with the existing set instead of
//      overwriting (the "progress disappeared after one click" bug).
//
//  Also surfaces Analyze (CompareCritique) and Evaluate (SolutionJudge)
//  activities when the topic JSON includes `analyze` / `evaluate` fields.
// ============================================================================
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getTopicById } from '../content'
import { kindForTopic } from '../lib/practiceRegistry'
import { labsForTopic } from '../lib/visualLabs'
import { getPracticePlan, getDrillSupplement } from '../content/practicePlans'
import {
  addCompleted, loadCompleted, loadLabFlatCompleted, loadLabProgress,
  setLabDone, subscribePracticeChanges,
} from '../lib/practiceStore'
import { CompareCritiquePractice } from '../components/practice/CompareCritiquePractice'
import { SolutionJudgePractice } from '../components/practice/SolutionJudgePractice'

const CodeRunner   = lazy(() => import('../components/practice/CodeRunnerPractice').then(m => ({ default: m.CodeRunnerPractice })))
const SqlConsole   = lazy(() => import('../components/practice/SqlConsolePractice').then(m => ({ default: m.SqlConsolePractice })))
const ArrayLab     = lazy(() => import('../components/practice/ArrayLabPractice').then(m => ({ default: m.ArrayLabPractice })))
const ConceptDrill = lazy(() => import('../components/practice/ConceptDrillPractice').then(m => ({ default: m.ConceptDrillPractice })))

export function Practice() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const topic = id ? getTopicById(id) : undefined
  const kind  = id ? kindForTopic(id) : 'concept-drill'
  const plan  = id ? getPracticePlan(id, kind) : null

  const supplement = id && kind !== 'concept-drill' && kind !== 'terminal'
    ? getDrillSupplement(id)
    : null

  const [completedTick, setCompletedTick] = useState(0)
  useEffect(() => {
    if (!id) return
    const unsub = subscribePracticeChanges(id, () => setCompletedTick(t => t + 1))
    return unsub
  }, [id])

  const completed: Set<string> = useMemo(() => {
    if (!id) return new Set()
    if (kind === 'terminal') return loadLabFlatCompleted(id)
    return loadCompleted(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, kind, completedTick])

  const persist = useCallback((ids: string[]) => {
    if (!id) return
    addCompleted(id, ids)
  }, [id])

  if (!topic || (!plan && kind !== 'terminal')) {
    return (
      <Layout title="Practice unavailable" back={id ? `/topic/${id}` : '/'}>
        <div className="max-w-2xl mx-auto px-4 py-8 text-center">
          <div className="text-6xl mb-3">{'\u{1F6A7}'}</div>
          <p style={{ color: 'var(--text-muted)' }}>This topic doesn't have a practice plan yet.</p>
        </div>
      </Layout>
    )
  }

  const effectivePlan = plan ?? { topicId: id ?? '', intro: 'Hands-on terminal practice.', challenges: [] }

  return (
    <Layout title={`${topic.title} | Practice`} back={`/topic/${id}`}>
      <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">{kindEmoji(kind)}</span>
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{labelFor(kind)} : {topic.title}</h2>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{effectivePlan.intro}</p>
        </div>

        {labsForTopic(topic.id).map(l=><Link key={l.id} to={'/visual-labs/'+l.id} className="block rounded-lg border border-slate-500 p-3 text-sm underline">Interactive visual trace: {l.title}</Link>)}
        <Suspense fallback={<div className="text-center p-6" style={{ color: 'var(--text-muted)' }}>Loading...</div>}>
          {renderKind(kind, effectivePlan, persist, completed)}
        </Suspense>

        {supplement && supplement.challenges.length > 0 && id && (
          <div className="pt-2">
            <div className="rounded-2xl p-3 mb-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">{'\u{1F3AF}'}</span>
                <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Review drill : {topic.title}</h2>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{supplement.intro}</p>
            </div>
            <Suspense fallback={<div className="text-center p-6" style={{ color: 'var(--text-muted)' }}>Loading...</div>}>
              <ConceptDrill plan={supplement as never} onComplete={persist} initialDone={completed} />
            </Suspense>
          </div>
        )}

        {/* Analyze-tier: CompareCritique (rendered when topic JSON has `analyze` field) */}
        {topic.analyze && (
          <div className="pt-2">
            <CompareCritiquePractice data={topic.analyze} topicTitle={topic.title} />
          </div>
        )}

        {/* Evaluate-tier: SolutionJudge (rendered when topic JSON has `evaluate` field) */}
        {topic.evaluate && (
          <div className="pt-2">
            <SolutionJudgePractice data={topic.evaluate} topicTitle={topic.title} />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 pt-1 pb-4">
          <button
            type="button"
            onClick={() => navigate(`/topic/${id}`)}
            className="w-full py-3 rounded-xl font-bold text-sm touch-manipulation"
            style={{ background: 'var(--bg-card, #1f2937)', border: '1px solid var(--border, #374151)', color: 'var(--text-primary, #ffffff)', minHeight: 44 }}
          >
            {'\u2190'} Back to topic
          </button>
          <button
            type="button"
            onClick={() => navigate(`/quiz/${id}`)}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold text-sm touch-manipulation"
            style={{ minHeight: 44 }}
          >
            Start quiz : {completed.size} solved
          </button>
        </div>
      </div>
    </Layout>
  )
}

function kindEmoji(k: string) {
  switch (k) {
    case 'terminal': return '\u{1F5A5}\uFE0F'
    case 'code-python': return '\u{1F40D}'
    case 'code-js': return '\u{1F7E8}'
    case 'code-java': return '\u2615'
    case 'sql-console': return '\u{1F5C3}\uFE0F'
    case 'array-lab': return '\u{1F4CA}'
    case 'linked-list-lab': return '\u{1F517}'
    case 'tree-lab': return '\u{1F333}'
    case 'hash-map-lab': return '#'
    case 'recursion-tracer': return '\u{1F501}'
    case 'prompt-playground': return '\u{1F9E0}'
    case 'network-sim': return '\u{1F310}'
    case 'system-design': return '\u{1F3D7}\uFE0F'
    default: return '\u{1F3AF}'
  }
}
function labelFor(k: string) {
  switch (k) {
    case 'terminal': return 'Terminal practice'
    case 'code-python': return 'Python REPL'
    case 'code-js': return 'JS / TS playground'
    case 'code-java': return 'Java playground'
    case 'sql-console': return 'SQL console'
    case 'array-lab': return 'Array lab'
    case 'linked-list-lab': return 'Linked-list lab'
    case 'tree-lab': return 'Tree / graph lab'
    case 'hash-map-lab': return 'Hash-map lab'
    case 'recursion-tracer': return 'Recursion tracer'
    case 'prompt-playground': return 'Prompt playground'
    case 'network-sim': return 'Network sim'
    case 'system-design': return 'System design board'
    default: return 'Concept drill'
  }
}
function renderKind(
  kind: string,
  plan: { topicId: string; intro: string; challenges: unknown[] },
  persist: (ids: string[]) => void,
  completed: Set<string>,
) {
  switch (kind) {
    case 'terminal':
      return <LinuxTerminalAdapter topicId={plan.topicId} />
    case 'code-python':
      return <CodeRunner plan={plan as never} language="python"     onComplete={persist} initialDone={completed} />
    case 'code-js':
      return <CodeRunner plan={plan as never} language="javascript" onComplete={persist} initialDone={completed} />
    case 'code-java':
      return <CodeRunner plan={plan as never} language="java"       onComplete={persist} initialDone={completed} />
    case 'sql-console':
      return <SqlConsole plan={plan as never} onComplete={persist} initialDone={completed} />
    case 'array-lab':
      return <ArrayLab   plan={plan as never} onComplete={persist} initialDone={completed} />
    default:
      return <ConceptDrill plan={plan as never} onComplete={persist} initialDone={completed} />
  }
}

type AnyLab = {
  id: string
  title: string
  challenges: { id: string }[]
}

function LinuxTerminalAdapter({ topicId }: { topicId: string }) {
  const navigate = useNavigate()
  const [TermComp, setTermComp] = useState<null | { default: React.ComponentType<{ lab: unknown; initialDone?: string[]; onComplete?: (ids: string[]) => void }> }>(null)
  const [labs, setLabs] = useState<AnyLab[]>([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [labDone, setLabDoneState] = useState<Record<string, string[]>>(() => loadLabProgress(topicId))

  useEffect(() => {
    const unsub = subscribePracticeChanges(topicId, () => setLabDoneState(loadLabProgress(topicId)))
    return unsub
  }, [topicId])

  useEffect(() => {
    let alive = true
    Promise.all([
      import('../components/TerminalPractice'),
      import('./practiceLinuxBridge'),
    ]).then(([term, bridge]) => {
      if (!alive) return
      const ls = (bridge.linuxLabsFor(topicId) ?? []) as AnyLab[]
      setTermComp({ default: term.TerminalPractice as never })
      setLabs(ls)
    })
    return () => { alive = false }
  }, [topicId])

  const activeLab = labs[activeIdx] ?? null
  const totalLabs = labs.length

  const ratios = useMemo(() => labs.map(l => {
    const done = labDone[l.id]?.length ?? 0
    return { id: l.id, done, total: l.challenges.length, complete: done >= l.challenges.length && l.challenges.length > 0 }
  }), [labs, labDone])

  const allLabsDone = totalLabs > 0 && ratios.every(r => r.complete)

  function handleLabComplete(ids: string[]) {
    if (!activeLab) return
    setLabDone(topicId, activeLab.id, ids)
    setLabDoneState(loadLabProgress(topicId))
  }

  function gotoNextUnfinished() {
    for (let off = 1; off <= totalLabs; off++) {
      const i = (activeIdx + off) % totalLabs
      if (!ratios[i].complete) { setActiveIdx(i); return }
    }
    navigate(`/topic/${topicId}`)
  }

  if (!TermComp || totalLabs === 0) {
    return <div className="text-center p-6" style={{ color: 'var(--text-muted)' }}>Loading terminal labs...</div>
  }

  const C = TermComp.default
  const initialDoneForActiveLab = activeLab ? (labDone[activeLab.id] ?? []) : []

  return (
    <div className="space-y-3">
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: 'thin' }}>
        {labs.map((l, i) => {
          const r = ratios[i]
          const active = i === activeIdx
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-full font-semibold transition ${active ? 'ring-2' : ''}`}
              style={{
                background: r.complete ? 'rgba(34,197,94,0.18)' : (active ? 'var(--bg-card2)' : 'var(--bg-card)'),
                color: r.complete ? 'rgb(22,163,74)' : 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
              title={`${r.done} / ${r.total} solved`}
            >
              {r.complete ? '\u2713' : `${i + 1}.`} {l.title.replace(/^[^A-Za-z]+/, '')}
            </button>
          )
        })}
      </div>

      {activeLab && (
        <C
          key={activeLab.id}
          lab={activeLab as never}
          initialDone={initialDoneForActiveLab}
          onComplete={handleLabComplete}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => navigate(`/topic/${topicId}`)}
          className="text-sm px-3 py-2 rounded-lg font-semibold touch-manipulation"
          style={{ background: 'var(--bg-card, #1f2937)', border: '1px solid var(--border, #374151)', color: 'var(--text-primary, #ffffff)', minHeight: 44 }}
        >
          {'\u2190'} Back to topic
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveIdx(i => (i - 1 + totalLabs) % totalLabs)}
            disabled={totalLabs <= 1}
            className="text-sm px-3 py-2 rounded-lg font-semibold disabled:opacity-40 touch-manipulation"
            style={{ background: 'var(--bg-card, #1f2937)', border: '1px solid var(--border, #374151)', color: 'var(--text-primary, #ffffff)', minHeight: 44 }}
          >
            {'\u2190'} Prev lab
          </button>
          <button
            type="button"
            onClick={gotoNextUnfinished}
            className="text-sm px-3 py-2 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-500 touch-manipulation"
            style={{ minHeight: 44 }}
          >
            Next unfinished lab {'\u2192'}
          </button>
        </div>
      </div>

      {allLabsDone && (
        <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.4)' }}>
          <div className="text-3xl mb-1">{'\u{1F389}'}</div>
          <div className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>All {totalLabs} labs complete!</div>
          <div className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>You can take the quiz now or revisit any lab above.</div>
          <button
            type="button"
            onClick={() => navigate(`/topic/${topicId}`)}
            className="text-sm px-4 py-2 rounded-lg font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            {'\u2190'} Back to topic
          </button>
        </div>
      )}
    </div>
  )
}
