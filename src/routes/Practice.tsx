// ============================================================================
//  Practice.tsx  —  /practice/:id
//  Dispatches to the correct practice component for the topic's "kind".
//  EVERY topic gets a domain-appropriate experience — Linux/Docker/Git get a
//  terminal, Python gets a Python editor, SQL gets a SQL console, Arrays get
//  the array lab, and every other topic gets a topic-specific concept drill.
//  No more "Linux terminal for React" madness.
// ============================================================================
import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getTopicById } from '../content'
import { kindForTopic } from '../lib/practiceRegistry'
import { getPracticePlan, getDrillSupplement } from '../content/practicePlans'

// Lazy load each kind so we ship only what the topic needs.
const CodeRunner         = lazy(() => import('../components/practice/CodeRunnerPractice').then(m => ({ default: m.CodeRunnerPractice })))
const SqlConsole         = lazy(() => import('../components/practice/SqlConsolePractice').then(m => ({ default: m.SqlConsolePractice })))
const ArrayLab           = lazy(() => import('../components/practice/ArrayLabPractice').then(m => ({ default: m.ArrayLabPractice })))
const ConceptDrill       = lazy(() => import('../components/practice/ConceptDrillPractice').then(m => ({ default: m.ConceptDrillPractice })))

const STORAGE_KEY = 'csm:practiceProgress'
interface PracticeProgress { completed: string[] }

function loadProgress(topicId: string): PracticeProgress {
  try { return JSON.parse(localStorage.getItem(`${STORAGE_KEY}:${topicId}`) ?? '{"completed":[]}') }
  catch { return { completed: [] } }
}
function saveProgress(topicId: string, p: PracticeProgress) {
  try { localStorage.setItem(`${STORAGE_KEY}:${topicId}`, JSON.stringify(p)) } catch { /* ignore */ }
}

export function Practice() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const topic = id ? getTopicById(id) : undefined
  const kind  = id ? kindForTopic(id) : 'concept-drill'
  const plan  = id ? getPracticePlan(id, kind) : null
  // Every topic ALSO gets a quiz-mined review drill below the native lab so
  // even Python/SQL/Array topics ship rich MCQ practice.  When the topic
  // already uses concept-drill as its native kind we skip the supplement to
  // avoid showing the same questions twice — and TERMINAL topics also opt
  // out (the user-facing complaint: "for linux we had section-wise labs,
  // why are we now seeing drill AND quiz here?").
  const supplement = id && kind !== 'concept-drill' && kind !== 'terminal'
    ? getDrillSupplement(id)
    : null
  const [progress, setProgress] = useState<PracticeProgress>(() => id ? loadProgress(id) : { completed: [] })

  if (!topic || (!plan && kind !== 'terminal')) {
    return (
      <Layout title="Practice unavailable" back={id ? `/topic/${id}` : '/'}>
        <div className="max-w-2xl mx-auto px-4 py-8 text-center">
          <div className="text-6xl mb-3">🚧</div>
          <p style={{ color: 'var(--text-muted)' }}>This topic doesn't have a practice plan yet.</p>
        </div>
      </Layout>
    )
  }

  // For terminal topics there's no entry in practicePlans.ts — the legacy
  // labs in src/content/practice.ts provide the data.  Synthesise a stub
  // plan so the rest of the render code (intro card + persistence) works.
  const effectivePlan = plan ?? { topicId: id ?? '', intro: 'Hands-on terminal practice.', challenges: [] }

  function persist(ids: string[]) {
    const next = { completed: ids }; setProgress(next); if (id) saveProgress(id, next)
  }

  return (
    <Layout title={`${topic.title} · Practice`} back={`/topic/${id}`}>
      <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        {/* Intro */}
        <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">{kindEmoji(kind)}</span>
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{labelFor(kind)} · {topic.title}</h2>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{effectivePlan.intro}</p>
        </div>

        <Suspense fallback={<div className="text-center p-6" style={{ color: 'var(--text-muted)' }}>Loading…</div>}>
          {renderKind(kind, effectivePlan, persist)}
        </Suspense>

        {supplement && supplement.challenges.length > 0 && (
          <div className="pt-2">
            <div className="rounded-2xl p-3 mb-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">🎯</span>
                <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Review drill · {topic.title}</h2>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{supplement.intro}</p>
            </div>
            <Suspense fallback={<div className="text-center p-6" style={{ color: 'var(--text-muted)' }}>Loading…</div>}>
              <ConceptDrill plan={supplement as never} onComplete={persist} />
            </Suspense>
          </div>
        )}

        <button onClick={() => navigate(`/quiz/${id}`)}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold">
          Done practicing — Start Quiz ({progress.completed.length} solved)
        </button>
      </div>
    </Layout>
  )
}

// ---------------------------------------------------------------------------
// Render helpers
// ---------------------------------------------------------------------------
function kindEmoji(k: string) {
  switch (k) {
    case 'terminal': return '🖥️'
    case 'code-python': return '🐍'
    case 'code-js': return '🟨'
    case 'code-java': return '☕'
    case 'sql-console': return '🗃️'
    case 'array-lab': return '📊'
    case 'linked-list-lab': return '🔗'
    case 'tree-lab': return '🌳'
    case 'hash-map-lab': return '#'
    case 'recursion-tracer': return '🔁'
    case 'prompt-playground': return '🧠'
    case 'network-sim': return '🌐'
    case 'system-design': return '🏗️'
    default: return '🎯'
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
function renderKind(kind: string, plan: { topicId: string; intro: string; challenges: unknown[] }, persist: (ids: string[]) => void) {
  // We use generic shape on the plan; each component re-types it internally.
  switch (kind) {
    case 'terminal':
      // The legacy terminal practice uses its own data shape — for those topics
      // (linux, git, docker, k8s, ci-cd, pycharm, aws) we delegate to the
      // pre-existing TerminalPractice component, which fetches its labs from
      // src/content/practice.ts.  We render a small adapter here.
      return <LinuxTerminalAdapter topicId={plan.topicId} onComplete={persist} />
    case 'code-python':
      return <CodeRunner plan={plan as never} language="python"     onComplete={persist} />
    case 'code-js':
      return <CodeRunner plan={plan as never} language="javascript" onComplete={persist} />
    case 'code-java':
      return <CodeRunner plan={plan as never} language="java"       onComplete={persist} />
    case 'sql-console':
      return <SqlConsole plan={plan as never} onComplete={persist} />
    case 'array-lab':
      return <ArrayLab   plan={plan as never} onComplete={persist} />
    default:
      // Every remaining kind currently renders as a concept-drill — its
      // questions are still 100% topic-specific (see content/practicePlans.ts).
      return <ConceptDrill plan={plan as never} onComplete={persist} />
  }
}

// ---------------------------------------------------------------------------
// LinuxTerminalAdapter
//
// Mounts the legacy <TerminalPractice> with a *picker* on top so the user can
// switch between every section-wise lab (Filesystem Navigation, Permissions,
// Pipes, Processes, …) the way Linux Essentials had it originally.  Also
// surfaces "Next lab" / "Back to topic" / "🎉 All done" buttons so iPhone
// users never get stuck on lab #1 again.
// ---------------------------------------------------------------------------
type AnyLab = {
  id: string
  title: string
  challenges: { id: string }[]
}

function LinuxTerminalAdapter({ topicId, onComplete }: { topicId: string; onComplete: (ids: string[]) => void }) {
  const navigate = useNavigate()
  const [TermComp, setTermComp] = useState<null | { default: React.ComponentType<{ lab: unknown; onComplete?: (ids: string[]) => void }> }>(null)
  const [labs, setLabs] = useState<AnyLab[]>([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [labDone, setLabDone] = useState<Record<string, string[]>>(() => {
    try { return JSON.parse(localStorage.getItem(`csm:practiceProgress:${topicId}:labs`) ?? '{}') }
    catch { return {} }
  })

  // Load the legacy terminal component + the topic's section-wise labs.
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

  // Per-lab completion ratios for the picker pills.
  const ratios = useMemo(() => labs.map(l => {
    const done = labDone[l.id]?.length ?? 0
    return { id: l.id, done, total: l.challenges.length, complete: done >= l.challenges.length && l.challenges.length > 0 }
  }), [labs, labDone])

  const allLabsDone = totalLabs > 0 && ratios.every(r => r.complete)

  function handleLabComplete(ids: string[]) {
    if (!activeLab) return
    const next = { ...labDone, [activeLab.id]: ids }
    setLabDone(next)
    try { localStorage.setItem(`csm:practiceProgress:${topicId}:labs`, JSON.stringify(next)) } catch { /* ignore */ }
    // Bubble up the FLAT list of solved challenge ids across every lab.
    const flat = Object.values(next).flat()
    onComplete(flat)
  }

  function gotoNextUnfinished() {
    for (let off = 1; off <= totalLabs; off++) {
      const i = (activeIdx + off) % totalLabs
      if (!ratios[i].complete) { setActiveIdx(i); return }
    }
    // Everything done → bounce back to the topic page.
    navigate(`/topic/${topicId}`)
  }

  if (!TermComp || totalLabs === 0) {
    return <div className="text-center p-6" style={{ color: 'var(--text-muted)' }}>Loading terminal labs…</div>
  }

  const C = TermComp.default

  return (
    <div className="space-y-3">
      {/* Lab picker — pill row, scrollable on mobile */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: 'thin' }}>
        {labs.map((l, i) => {
          const r = ratios[i]
          const active = i === activeIdx
          return (
            <button
              key={l.id}
              onClick={() => setActiveIdx(i)}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-full font-semibold transition ${active ? 'ring-2' : ''}`}
              style={{
                background: r.complete ? 'rgba(34,197,94,0.18)' : (active ? 'var(--bg-card2)' : 'var(--bg-card)'),
                color: r.complete ? 'rgb(22,163,74)' : 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
              title={`${r.done} / ${r.total} solved`}
            >
              {r.complete ? '✓' : `${i + 1}.`} {l.title.replace(/^[^A-Za-z]+/, '')}
            </button>
          )
        })}
      </div>

      {/* The actual terminal lab */}
      {activeLab && (
        <C
          key={activeLab.id}
          lab={activeLab as never}
          onComplete={handleLabComplete}
        />
      )}

      {/* Pager + back-to-topic */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          onClick={() => navigate(`/topic/${topicId}`)}
          className="text-sm px-3 py-2 rounded-lg font-semibold"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        >
          ← Back to topic
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveIdx(i => (i - 1 + totalLabs) % totalLabs)}
            disabled={totalLabs <= 1}
            className="text-sm px-3 py-2 rounded-lg font-semibold disabled:opacity-40"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          >
            ← Prev lab
          </button>
          <button
            onClick={gotoNextUnfinished}
            className="text-sm px-3 py-2 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-500"
          >
            Next unfinished lab →
          </button>
        </div>
      </div>

      {/* 🎉 All-done celebration */}
      {allLabsDone && (
        <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.4)' }}>
          <div className="text-3xl mb-1">🎉</div>
          <div className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>All {totalLabs} labs complete!</div>
          <div className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>You can take the quiz now or revisit any lab above.</div>
          <button
            onClick={() => navigate(`/topic/${topicId}`)}
            className="text-sm px-4 py-2 rounded-lg font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            ← Back to topic
          </button>
        </div>
      )}
    </div>
  )
}
