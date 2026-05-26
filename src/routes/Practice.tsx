// ============================================================================
//  Practice.tsx  —  /practice/:id
//  Dispatches to the correct practice component for the topic's "kind".
//  EVERY topic gets a domain-appropriate experience — Linux/Docker/Git get a
//  terminal, Python gets a Python editor, SQL gets a SQL console, Arrays get
//  the array lab, and every other topic gets a topic-specific concept drill.
//  No more "Linux terminal for React" madness.
// ============================================================================
import { Suspense, lazy, useState } from 'react'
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
  // even Python/SQL/Array/Terminal topics ship rich MCQ practice.  When the
  // topic already uses concept-drill as its native kind we skip the
  // supplement to avoid showing the same questions twice.
  const supplement = id && kind !== 'concept-drill' ? getDrillSupplement(id) : null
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

// Adapter that mounts the existing TerminalPractice with a lab from the
// hand-written Linux/Git/Docker labs.  For now we just open the first lab.
function LinuxTerminalAdapter({ topicId, onComplete }: { topicId: string; onComplete: (ids: string[]) => void }) {
  const [LabComp, setLabComp] = useState<null | { default: React.ComponentType<{ lab: unknown; onComplete?: (ids: string[]) => void }> }>(null)
  const [lab, setLab] = useState<unknown | null>(null)
  useState(() => {
    Promise.all([
      import('../components/TerminalPractice'),
      import('./practiceLinuxBridge'),
    ]).then(([term, bridge]) => {
      const labs = bridge.linuxLabsFor(topicId)
      setLabComp({ default: term.TerminalPractice as never })
      setLab(labs?.[0] ?? null)
    })
  })
  if (!LabComp || !lab) return <div className="text-center p-6" style={{ color: 'var(--text-muted)' }}>Loading terminal…</div>
  const C = LabComp.default
  return <C lab={lab as never} onComplete={onComplete} />
}
