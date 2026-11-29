import {CodeEditor} from '../CodeEditor'
import { useState, useMemo } from 'react'
import type { CodeChallenge, OnComplete, PracticePlan } from './types'
import { PracticeNav } from './PracticeNav'

type Language = 'python' | 'javascript' | 'java' | 'typescript'

interface Props {
  plan: PracticePlan<CodeChallenge>
  language: Language
  onComplete?: OnComplete
  initialDone?: Iterable<string>
}

// Source pattern feedback only: never execute arbitrary code in the app origin.
function matchAny(p: RegExp | RegExp[] | undefined, s: string): boolean | null {
  if (!p) return null
  const arr = Array.isArray(p) ? p : [p]
  return arr.some(r => r.test(s))
}

export function CodeRunnerPractice({ plan, language, initialDone }: Props) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [done] = useState<Set<string>>(() => new Set(initialDone ?? []))
  const ch = plan.challenges[activeIdx]
  const [code, setCode] = useState(ch?.starter ?? '')
  const [output, setOutput] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [graded, setGraded] = useState<'pass' | 'fail' | null>(null)
  const [showHint, setShowHint] = useState(false)

  const pct = useMemo(() => (plan.challenges.length ? (done.size / plan.challenges.length) * 100 : 0), [done, plan])

  // Switch to a different challenge.  Reset the editor & output.
  function pick(idx: number) {
    setActiveIdx(idx)
    setCode(plan.challenges[idx]?.starter ?? '')
    setOutput('')
    setError(null)
    setGraded(null)
    setShowHint(false)
  }

  function run() {
    setOutput('Source inspection only. No code was executed or tested.')
    setError(null)

    // Guard against the "starter already passes" bug: if the user hasn't
    // edited the starter at all, never mark the challenge as solved.  Many
    // auto-generated starters contain the full answer as a scaffold, so we
    // require the learner to type or change at least one character.
    const untouched = (ch.starter ?? '').trim() === code.trim()
    if (untouched) {
      setGraded('fail')
      return
    }

    // Grade.
    const okSrc = matchAny(ch.expectSource, code)
    const passed = okSrc === true
    setGraded(passed ? 'pass' : 'fail')
  }

  if (!ch) {
    return (
      <div className="p-6 text-center" style={{ color: 'var(--text-muted)' }}>
        No challenges for this topic yet.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Progress + challenge picker */}
      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{language.toUpperCase()} practice</h3>
          <span className="text-xs font-bold" style={{ color: pct === 100 ? '#10b981' : 'var(--text-muted)' }}>
            {done.size} / {plan.challenges.length} previously credited
          </span>
        </div>
        <div className="w-full rounded-full h-1.5 mb-2" style={{ background: 'var(--border)' }}>
          <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: pct === 100 ? '#10b981' : '#6366f1' }} />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {plan.challenges.map((c, i) => {
            const isDone = done.has(c.id)
            const isActive = i === activeIdx
            return (
              <button key={c.id} onClick={() => pick(i)}
                className="text-xs px-2.5 py-1 rounded-md font-bold"
                style={{
                  background: isActive ? '#6366f1' : (isDone ? '#10b98120' : 'var(--bg-card2)'),
                  color: isActive ? '#fff' : (isDone ? '#10b981' : 'var(--text-muted)'),
                  border: `1px solid ${isActive ? '#6366f1' : (isDone ? '#10b98140' : 'var(--border)')}`,
                }}>
                {isDone ? '✓' : i + 1}
              </button>
            )
          })}
        </div>
      </div>

      {/* Prompt */}
      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{activeIdx + 1}. {ch.prompt}</p>
        {ch.hint && (
          showHint
            ? <div className="text-xs mt-2 px-2 py-1 rounded" style={{ background: '#fbbf2418', color: '#f59e0b', border: '1px solid #fbbf2440' }}>💡 {ch.hint}</div>
            : <button onClick={() => setShowHint(true)} className="text-xs underline mt-1" style={{ color: 'var(--text-subtle)' }}>Show hint</button>
        )}
      </div>

      {/* Editor */}
      <div className="rounded-2xl overflow-hidden font-mono text-sm" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
        <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: '#161b22', borderBottom: '1px solid #30363d' }}>
          <span className="w-3 h-3 rounded-full" style={{ background: '#ff5f56' }} />
          <span className="w-3 h-3 rounded-full" style={{ background: '#ffbd2e' }} />
          <span className="w-3 h-3 rounded-full" style={{ background: '#27c93f' }} />
          <span className="ml-2 text-xs text-slate-500">source inspection: {language}</span>
          <button onClick={run} className="ml-auto text-xs px-3 py-0.5 rounded font-bold"
            style={{ background: '#10b981', color: '#fff' }}>Check source</button>
        </div>
        <CodeEditor
          value={code}
          onValueChange={setCode}
          spellCheck={false}
          className="w-full p-3 bg-transparent border-none outline-none font-mono text-sm resize-none"
          style={{ color: '#e6edf3', minHeight: 200 }}
        />
      </div>

      {/* Output */}
      {(output || error) && (
        <div className="rounded-2xl p-3 font-mono text-xs" style={{ background: '#0d1117', border: '1px solid #30363d', color: '#e6edf3' }}>
          {output && <pre className="whitespace-pre-wrap">{output}</pre>}
          {error && <pre className="whitespace-pre-wrap" style={{ color: '#ff7b72' }}>Error: {error}</pre>}
        </div>
      )}

      {/* Verdict */}
      {graded === 'pass' && (
        <div className="rounded-xl p-3 text-sm font-bold text-center"
          style={{ background: '#10b98120', color: '#10b981', border: '1px solid #10b98140' }}>
          Source pattern matched. Not executed; no completion credit.
        </div>
      )}
      {graded === 'fail' && (
        <div className="rounded-xl p-3 text-sm font-bold text-center"
          style={{ background: '#ef444420', color: '#ef4444', border: '1px solid #ef444440' }}>
          Source pattern not matched or unavailable. This is not a correctness verdict.
        </div>
      )}

      <PracticeNav
        activeIdx={activeIdx}
        total={plan.challenges.length}
        doneIds={done}
        challengeIds={plan.challenges.map(c => c.id)}
        onPick={pick}
      />
    </div>
  )
}
