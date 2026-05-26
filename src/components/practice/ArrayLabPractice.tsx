// ============================================================================
//  ArrayLabPractice.tsx
//  Visualises an integer array as a row of cells.  The learner edits a small
//  pseudo-code snippet (`arr[0] = 5; arr.push(7);` style — pure JS).  When
//  they hit Run we evaluate the snippet against a sandboxed clone of the
//  array and display the resulting state.  Grader checks either the final
//  array shape OR the typed source.
// ============================================================================
import { useState } from 'react'
import type { ArrayChallenge, OnComplete, PracticePlan } from './types'
import { PracticeNav } from './PracticeNav'

interface Props {
  plan: PracticePlan<ArrayChallenge>
  onComplete?: OnComplete
  initialDone?: Iterable<string>
}

function matchAny(p: RegExp | RegExp[] | undefined, s: string): boolean | null {
  if (!p) return null
  const arr = Array.isArray(p) ? p : [p]
  return arr.some(r => r.test(s))
}

function runOnArray(src: string, start: number[]): { arr: number[]; error: string | null; log: string } {
  const arr = [...start]
  let log = ''
  try {
    const print = (...a: unknown[]) => { log += a.map(String).join(' ') + '\n' }
    // eslint-disable-next-line no-new-func
    new Function('arr', 'print', src)(arr, print)
    return { arr, error: null, log }
  } catch (e) {
    return { arr, error: (e as Error).message, log }
  }
}

export function ArrayLabPractice({ plan, onComplete, initialDone }: Props) {
  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState<Set<string>>(() => new Set(initialDone ?? []))
  const ch = plan.challenges[idx]
  const [code, setCode] = useState(ch?.starterCode ?? '// Use `arr` and `print(...)`\n')
  const [state, setState] = useState<number[]>(ch?.starterArray ?? [])
  const [log, setLog] = useState(''); const [err, setErr] = useState<string | null>(null)
  const [verdict, setVerdict] = useState<'pass' | 'fail' | null>(null)
  const [showHint, setShowHint] = useState(false)
  const pct = plan.challenges.length ? (done.size / plan.challenges.length) * 100 : 0

  function pick(i: number) {
    setIdx(i)
    setCode(plan.challenges[i]?.starterCode ?? '// Use `arr` and `print(...)`\n')
    setState(plan.challenges[i]?.starterArray ?? [])
    setLog(''); setErr(null); setVerdict(null); setShowHint(false)
  }

  function run() {
    const r = runOnArray(code, ch.starterArray)
    setState(r.arr); setLog(r.log); setErr(r.error)
    // Guard: untouched starter never counts as a solve.
    const defaultStarter = ch.starterCode ?? '// Use `arr` and `print(...)`\n'
    const untouched = defaultStarter.trim() === code.trim()
    if (untouched) { setVerdict('fail'); return }
    const okArr = ch.expectArray ? ch.expectArray(r.arr) : null
    const okSrc = matchAny(ch.expectSource, code)
    const checks = [okArr, okSrc].filter(v => v !== null) as boolean[]
    const passed = !r.error && checks.length > 0 && checks.every(Boolean)
    setVerdict(passed ? 'pass' : 'fail')
    if (passed && !done.has(ch.id)) {
      const next = new Set(done); next.add(ch.id); setDone(next); onComplete?.([...next])
      const total = plan.challenges.length
      setTimeout(() => {
        for (let off = 1; off <= total; off++) {
          const i = (idx + off) % total
          if (!next.has(plan.challenges[i].id)) { pick(i); return }
        }
      }, 1100)
    }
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
          <button onClick={run} className="ml-auto text-xs px-3 py-0.5 rounded font-bold" style={{ background: '#10b981', color: '#fff' }}>▶ Run</button>
        </div>
        <textarea value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false}
          className="w-full p-3 bg-transparent border-none outline-none font-mono text-sm resize-none"
          style={{ color: '#e6edf3', minHeight: 160 }} />
      </div>

      {(log || err) && (
        <div className="rounded-2xl p-3 font-mono text-xs" style={{ background: '#0d1117', border: '1px solid #30363d', color: '#e6edf3' }}>
          {log && <pre className="whitespace-pre-wrap">{log}</pre>}
          {err && <pre className="whitespace-pre-wrap" style={{ color: '#ff7b72' }}>Error: {err}</pre>}
        </div>
      )}

      {verdict === 'pass' && (
        <div className="rounded-xl p-3 text-sm font-bold text-center" style={{ background: '#10b98120', color: '#10b981', border: '1px solid #10b98140' }}>✅ Correct! Pick the next challenge above.</div>
      )}
      {verdict === 'fail' && (
        <div className="rounded-xl p-3 text-sm font-bold text-center" style={{ background: '#ef444420', color: '#ef4444', border: '1px solid #ef444440' }}>❌ Not yet — adjust your code or peek at the hint.</div>
      )}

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
