import {CodeEditor} from '../CodeEditor'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ArrayChallenge, OnComplete, PracticePlan } from './types'
import { PracticeNav } from './PracticeNav'

interface Props {
  plan: PracticePlan<ArrayChallenge>
  onComplete?: OnComplete
  initialDone?: Iterable<string>
}

export function ArrayLabPractice({ plan, initialDone }: Props) {
  const [idx, setIdx] = useState(0)
  const [done] = useState<Set<string>>(() => new Set(initialDone ?? []))
  const ch = plan.challenges[idx]
  const [code, setCode] = useState(ch?.starterCode ?? '// Use `arr` and `print(...)`\n')
  const state = ch?.starterArray ?? []
  const [showHint, setShowHint] = useState(false)
  const pct = plan.challenges.length ? (done.size / plan.challenges.length) * 100 : 0

  function pick(i: number) {
    setIdx(i)
    setCode(plan.challenges[i]?.starterCode ?? '// Use `arr` and `print(...)`\n')
    setShowHint(false)
  }

  if (!ch) return <div className="p-6 text-center" style={{ color: 'var(--text-muted)' }}>No challenges yet.</div>

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Array lab</h3>
          <span className="text-xs font-bold" style={{ color: pct === 100 ? '#10b981' : 'var(--text-muted)' }}>{done.size} / {plan.challenges.length}</span>
        </div>
        <div className="w-full rounded-full h-1.5 mb-2" style={{ background: 'var(--border)' }}>
          <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: pct === 100 ? '#10b981' : '#6366f1' }} />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {plan.challenges.map((c, i) => (
            <button key={c.id} onClick={() => pick(i)} className="text-xs px-2.5 py-1 rounded-md font-bold"
              style={{
                background: i === idx ? '#6366f1' : (done.has(c.id) ? '#10b98120' : 'var(--bg-card2)'),
                color: i === idx ? '#fff' : (done.has(c.id) ? '#10b981' : 'var(--text-muted)'),
                border: `1px solid ${i === idx ? '#6366f1' : (done.has(c.id) ? '#10b98140' : 'var(--border)')}`,
              }}>{done.has(c.id) ? '✓' : i + 1}</button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <p className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>{idx + 1}. {ch.prompt}</p>
        {ch.hint && (showHint
          ? <div className="text-xs px-2 py-1 rounded" style={{ background: '#fbbf2418', color: '#f59e0b', border: '1px solid #fbbf2440' }}>💡 {ch.hint}</div>
          : <button onClick={() => setShowHint(true)} className="text-xs underline" style={{ color: 'var(--text-subtle)' }}>Show hint</button>)}
      </div>

      {/* Array visualizer */}
      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="text-xs mb-2 font-semibold" style={{ color: 'var(--text-muted)' }}>Array state</div>
        <div className="flex gap-1 flex-wrap font-mono">
          {state.map((v, i) => (
            <div key={i} className="w-12 h-12 rounded-md flex flex-col items-center justify-center"
              style={{ background: '#6366f120', border: '1px solid #6366f140', color: 'var(--text-primary)' }}>
              <span className="text-sm font-bold">{v}</span>
              <span className="text-[10px]" style={{ color: 'var(--text-subtle)' }}>[{i}]</span>
            </div>
          ))}
          {state.length === 0 && <span className="text-xs" style={{ color: 'var(--text-subtle)' }}>(empty)</span>}
        </div>
      </div>

      {/* Editor */}
      <div className="rounded-2xl overflow-hidden font-mono text-sm" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
        <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: '#161b22', borderBottom: '1px solid #30363d' }}>
          <span className="ml-1 text-xs text-slate-500">code · use `arr` and `print(...)`</span>
          <span className="ml-auto text-xs text-slate-400">Draft only</span>
        </div>
        <CodeEditor value={code} onValueChange={setCode} spellCheck={false}
          className="w-full p-3 bg-transparent border-none outline-none font-mono text-sm resize-none"
          style={{ color: '#e6edf3', minHeight: 160 }} />
      </div>

      <div className="rounded-lg border border-slate-500 p-3 text-sm">Legacy array code execution is disabled: it ran arbitrary JavaScript in the page origin. Use the <Link className="underline" to="/visual-labs">visual labs</Link> for state prediction or Today for real Java tests. Prior completion is retained; this editor does not award new credit.</div>

      <PracticeNav
        activeIdx={idx}
        total={plan.challenges.length}
        doneIds={done}
        challengeIds={plan.challenges.map(c => c.id)}
        onPick={pick}
      />
    </div>
  )
}
