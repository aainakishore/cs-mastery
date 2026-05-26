// ============================================================================
//  ConceptDrillPractice.tsx
//  Universal multi-step concept exercise.  When no specialised practice mode
//  fits a topic (e.g. finance, security fundamentals, system-design theory)
//  we use this — but the questions are still 100% topic-specific.
// ============================================================================
import { useState, useMemo } from 'react'
import type { DrillChallenge, OnComplete, PracticePlan } from './types'
import { PracticeNav } from './PracticeNav'

interface Props {
  plan: PracticePlan<DrillChallenge>
  onComplete?: OnComplete
  initialDone?: Iterable<string>
}

function arrEq(a: number[], b: number[]) {
  if (a.length !== b.length) return false
  const sa = [...a].sort(); const sb = [...b].sort()
  return sa.every((v, i) => v === sb[i])
}

export function ConceptDrillPractice({ plan, onComplete, initialDone }: Props) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [done, setDone] = useState<Set<string>>(() => new Set(initialDone ?? []))
  const ch = plan.challenges[activeIdx]
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [fillText, setFillText] = useState('')
  const [orderArr, setOrderArr] = useState<number[]>([])
  const [verdict, setVerdict] = useState<'pass' | 'fail' | null>(null)
  const [showHint, setShowHint] = useState(false)

  const pct = useMemo(() => (plan.challenges.length ? (done.size / plan.challenges.length) * 100 : 0), [done, plan])

  function pick(i: number) {
    setActiveIdx(i)
    setSelected(new Set()); setFillText(''); setOrderArr([]); setVerdict(null); setShowHint(false)
  }
  function reset() { pick(activeIdx) }

  function submit() {
    let ok = false
    if (ch.kind === 'mcq' || ch.kind === 'multi') {
      ok = arrEq([...selected], ch.correctIndices ?? [])
    } else if (ch.kind === 'fill') {
      const ans = fillText.trim().toLowerCase()
      ok = (ch.blanks ?? []).some(b => b.trim().toLowerCase() === ans)
    } else if (ch.kind === 'order') {
      const correct = (ch.ordered ?? []).map((_, i) => i)
      ok = orderArr.length === correct.length && orderArr.every((v, i) => v === correct[i])
    }
    setVerdict(ok ? 'pass' : 'fail')
    if (ok && !done.has(ch.id)) {
      const next = new Set(done); next.add(ch.id); setDone(next); onComplete?.([...next])
      // Auto-advance to the next unsolved challenge after a short pause so
      // the learner sees the green ✅ but isn't stuck on the same screen.
      const total = plan.challenges.length
      setTimeout(() => {
        for (let off = 1; off <= total; off++) {
          const i = (activeIdx + off) % total
          if (!next.has(plan.challenges[i].id)) { pick(i); return }
        }
      }, 900)
    }
  }

  if (!ch) return <div className="p-6 text-center" style={{ color: 'var(--text-muted)' }}>No challenges yet.</div>

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Concept drill</h3>
          <span className="text-xs font-bold" style={{ color: pct === 100 ? '#10b981' : 'var(--text-muted)' }}>{done.size} / {plan.challenges.length}</span>
        </div>
        <div className="w-full rounded-full h-1.5 mb-2" style={{ background: 'var(--border)' }}>
          <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: pct === 100 ? '#10b981' : '#6366f1' }} />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {plan.challenges.map((c, i) => (
            <button key={c.id} onClick={() => pick(i)} className="text-xs px-2.5 py-1 rounded-md font-bold"
              style={{
                background: i === activeIdx ? '#6366f1' : (done.has(c.id) ? '#10b98120' : 'var(--bg-card2)'),
                color: i === activeIdx ? '#fff' : (done.has(c.id) ? '#10b981' : 'var(--text-muted)'),
                border: `1px solid ${i === activeIdx ? '#6366f1' : (done.has(c.id) ? '#10b98140' : 'var(--border)')}`,
              }}>{done.has(c.id) ? '✓' : i + 1}</button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>{activeIdx + 1}. {ch.prompt}</p>

        {(ch.kind === 'mcq' || ch.kind === 'multi') && (ch.choices ?? []).map((opt, i) => {
          const on = selected.has(i)
          return (
            <button key={i} onClick={() => {
              const n = new Set(ch.kind === 'mcq' ? [] : selected)
              if (on) n.delete(i); else n.add(i)
              setSelected(n)
            }} className="w-full text-left text-sm rounded-lg p-2.5 mb-1.5"
              style={{
                background: on ? '#6366f120' : 'var(--bg-card2)',
                color: 'var(--text-primary)',
                border: `1px solid ${on ? '#6366f1' : 'var(--border)'}`,
              }}>
              {String.fromCharCode(65 + i)}. {opt}
            </button>
          )
        })}

        {ch.kind === 'fill' && (
          <input
            value={fillText} onChange={(e) => setFillText(e.target.value)}
            placeholder="Type your answer…"
            className="w-full text-sm rounded-lg p-2 outline-none"
            style={{ background: 'var(--bg-card2)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
          />
        )}

        {ch.kind === 'order' && (ch.ordered ?? []).map((item, i) => {
          const pos = orderArr.indexOf(i)
          return (
            <button key={i} onClick={() => {
              const n = orderArr.filter(v => v !== i)
              if (pos === -1) n.push(i)
              setOrderArr(n)
            }} className="w-full text-left text-sm rounded-lg p-2.5 mb-1.5"
              style={{
                background: pos >= 0 ? '#6366f120' : 'var(--bg-card2)',
                color: 'var(--text-primary)',
                border: `1px solid ${pos >= 0 ? '#6366f1' : 'var(--border)'}`,
              }}>
              {pos >= 0 ? `${pos + 1}. ` : '☐ '}{item}
            </button>
          )
        })}

        <div className="flex gap-2 mt-3">
          <button onClick={submit} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-lg text-sm font-bold">Check</button>
          <button onClick={reset} className="px-3 py-2 rounded-lg text-sm font-bold"
            style={{ background: 'var(--bg-card2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>Reset</button>
        </div>

        {ch.hint && (
          <div className="mt-2">
            {showHint ? <div className="text-xs px-2 py-1 rounded" style={{ background: '#fbbf2418', color: '#f59e0b', border: '1px solid #fbbf2440' }}>💡 {ch.hint}</div>
              : <button onClick={() => setShowHint(true)} className="text-xs underline" style={{ color: 'var(--text-subtle)' }}>Show hint</button>}
          </div>
        )}

        {verdict === 'pass' && (
          <div className="mt-3 rounded-lg p-2 text-sm font-bold text-center" style={{ background: '#10b98120', color: '#10b981', border: '1px solid #10b98140' }}>
            ✅ Correct!  {ch.explanation && <span className="font-normal">— {ch.explanation}</span>}
          </div>
        )}
        {verdict === 'fail' && (
          <div className="mt-3 rounded-lg p-2 text-sm font-bold text-center" style={{ background: '#ef444420', color: '#ef4444', border: '1px solid #ef444440' }}>
            ❌ Not quite — try again.
          </div>
        )}
      </div>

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
