#!/usr/bin/env python3
"""
write_practice_payloads.py
==========================

Writes every TypeScript payload for the new per-topic practice architecture
into `scripts/_payloads/architecture/`.

Why a single Python script?
- File-write tool calls were timing out on large TSX files.
- Shell heredocs corrupt the interactive terminal on this project.
- `Path.write_text()` from inside Python is fast, atomic, and quote-safe.

Each payload is one TypeScript string assigned to a Python variable; we then
write them all to disk in a loop.  Re-running the script overwrites the
payloads so iteration is cheap.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT  = ROOT / 'scripts' / '_payloads' / 'architecture'
OUT.mkdir(parents=True, exist_ok=True)

# ============================================================================
# 1. practice/types.ts
# ============================================================================
TYPES = r"""// ============================================================================
//  practice/types.ts  —  Shared types used by every practice "kind".
// ----------------------------------------------------------------------------
//  Every practice mode (terminal, code-runner, SQL, array-lab, concept-drill)
//  receives the same shape of props: a list of CHALLENGES (steps with prompts
//  + a grader function) plus an onComplete callback.  This means the route
//  in Practice.tsx can swap one component for another without changing the
//  surrounding shell.
// ============================================================================

export interface BaseChallenge {
  id: string
  prompt: string
  hint?: string
}

export type OnComplete = (completedChallengeIds: string[]) => void

export interface CodeChallenge extends BaseChallenge {
  starter?: string
  expectStdout?: RegExp | RegExp[]
  expectSource?: RegExp | RegExp[]
}

export interface SqlChallenge extends BaseChallenge {
  starter?: string
  expectRows?: unknown[][]
  expectQuery?: RegExp | RegExp[]
}

export interface ArrayChallenge extends BaseChallenge {
  starterArray: number[]
  starterCode?: string
  expectArray?: (final: number[]) => boolean
  expectSource?: RegExp | RegExp[]
}

export type DrillKind = 'mcq' | 'multi' | 'fill' | 'order'
export interface DrillChallenge extends BaseChallenge {
  kind: DrillKind
  choices?: string[]
  correctIndices?: number[]
  blanks?: string[]
  ordered?: string[]
  explanation?: string
}

export interface PracticePlan<Ch> {
  topicId: string
  intro: string
  challenges: Ch[]
}
"""

# ============================================================================
# 2. CodeRunnerPractice.tsx  —  Python / JS / Java / generic code runner UI
#    No real interpreter is bundled (too heavy for a static PWA).  Instead we
#    grade by regex over the SOURCE the user typed and the SIMULATED stdout
#    that the user prints with a small "print(...)" capture layer for JS.
#    For Python and Java we DO NOT execute anything — we grade with regex
#    rules carefully written by the topic author.  This is a teaching tool,
#    not a CI runner.
# ============================================================================
CODE_RUNNER = r"""// ============================================================================
//  CodeRunnerPractice.tsx
//  A simple code editor with a Run button.  Used by Python / JS / Java / TS /
//  React / Angular topics.
//
//  HOW GRADING WORKS  (plain English)
//   - The challenge author provides `expectSource` (regex on the typed code)
//     and/or `expectStdout` (regex on the printed output).
//   - For JavaScript we actually evaluate the code in a sandboxed Function()
//     after replacing `console.log` with a capture.  The grader can then
//     check the real output.
//   - For Python/Java we DO NOT execute — we just grade the source via
//     regex.  We render a friendly "Code looks good ✅" or "Try again" panel.
//     A future enhancement could plug in Pyodide for Python; the API stays
//     the same.
// ============================================================================
import { useState, useMemo } from 'react'
import type { CodeChallenge, OnComplete, PracticePlan } from './types'

type Language = 'python' | 'javascript' | 'java' | 'typescript'

interface Props {
  plan: PracticePlan<CodeChallenge>
  language: Language
  onComplete?: OnComplete
}

// Run JavaScript in a sandbox and capture console.log output.
function runJs(src: string): { stdout: string; error: string | null } {
  let out = ''
  const log = (...args: unknown[]) => { out += args.map(String).join(' ') + '\n' }
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function('console', `${src}`)
    fn({ log })
    return { stdout: out, error: null }
  } catch (e) {
    return { stdout: out, error: (e as Error).message }
  }
}

function matchAny(p: RegExp | RegExp[] | undefined, s: string): boolean | null {
  if (!p) return null
  const arr = Array.isArray(p) ? p : [p]
  return arr.some(r => r.test(s))
}

export function CodeRunnerPractice({ plan, language, onComplete }: Props) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [done, setDone] = useState<Set<string>>(new Set())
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
    let stdout = ''
    let err: string | null = null
    if (language === 'javascript' || language === 'typescript') {
      const r = runJs(code)
      stdout = r.stdout; err = r.error
    } else {
      // Python / Java are NOT executed in the browser — we grade source
      // patterns only.  We do show a friendly note so the learner knows.
      stdout = '(source-only grading — code is checked but not executed in the browser)\n'
    }
    setOutput(stdout); setError(err)

    // Grade.
    const okSrc = matchAny(ch.expectSource, code)
    const okOut = matchAny(ch.expectStdout, stdout)
    const checks = [okSrc, okOut].filter(v => v !== null) as boolean[]
    const passed = checks.length > 0 && checks.every(Boolean)
    setGraded(passed ? 'pass' : 'fail')
    if (passed && !done.has(ch.id)) {
      const next = new Set(done); next.add(ch.id); setDone(next); onComplete?.([...next])
    }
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
            {done.size} / {plan.challenges.length} done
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
          <span className="ml-2 text-xs text-slate-500">editor — {language}</span>
          <button onClick={run} className="ml-auto text-xs px-3 py-0.5 rounded font-bold"
            style={{ background: '#10b981', color: '#fff' }}>▶ Run</button>
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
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
          ✅ Looks good!  Pick the next challenge above.
        </div>
      )}
      {graded === 'fail' && (
        <div className="rounded-xl p-3 text-sm font-bold text-center"
          style={{ background: '#ef444420', color: '#ef4444', border: '1px solid #ef444440' }}>
          ❌ Not quite — read the prompt again, or use the hint.
        </div>
      )}
    </div>
  )
}
"""

# ============================================================================
# 3. ConceptDrillPractice.tsx — the universal fallback.  Renders the right
#    UI for each DrillKind (mcq, multi, fill, order) and grades them.
# ============================================================================
CONCEPT_DRILL = r"""// ============================================================================
//  ConceptDrillPractice.tsx
//  Universal multi-step concept exercise.  When no specialised practice mode
//  fits a topic (e.g. finance, security fundamentals, system-design theory)
//  we use this — but the questions are still 100% topic-specific.
// ============================================================================
import { useState, useMemo } from 'react'
import type { DrillChallenge, OnComplete, PracticePlan } from './types'

interface Props {
  plan: PracticePlan<DrillChallenge>
  onComplete?: OnComplete
}

function arrEq(a: number[], b: number[]) {
  if (a.length !== b.length) return false
  const sa = [...a].sort(); const sb = [...b].sort()
  return sa.every((v, i) => v === sb[i])
}

export function ConceptDrillPractice({ plan, onComplete }: Props) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [done, setDone] = useState<Set<string>>(new Set())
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
    </div>
  )
}
"""

# ============================================================================
# 4. ArrayLabPractice.tsx — interactive array visualizer + Java-ish grader
# ============================================================================
ARRAY_LAB = r"""// ============================================================================
//  ArrayLabPractice.tsx
//  Visualises an integer array as a row of cells.  The learner edits a small
//  pseudo-code snippet (`arr[0] = 5; arr.push(7);` style — pure JS).  When
//  they hit Run we evaluate the snippet against a sandboxed clone of the
//  array and display the resulting state.  Grader checks either the final
//  array shape OR the typed source.
// ============================================================================
import { useState } from 'react'
import type { ArrayChallenge, OnComplete, PracticePlan } from './types'

interface Props {
  plan: PracticePlan<ArrayChallenge>
  onComplete?: OnComplete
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

export function ArrayLabPractice({ plan, onComplete }: Props) {
  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState<Set<string>>(new Set())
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
    const okArr = ch.expectArray ? ch.expectArray(r.arr) : null
    const okSrc = matchAny(ch.expectSource, code)
    const checks = [okArr, okSrc].filter(v => v !== null) as boolean[]
    const passed = !r.error && checks.length > 0 && checks.every(Boolean)
    setVerdict(passed ? 'pass' : 'fail')
    if (passed && !done.has(ch.id)) {
      const next = new Set(done); next.add(ch.id); setDone(next); onComplete?.([...next])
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
    </div>
  )
}
"""

# ============================================================================
# 5. SqlConsolePractice.tsx — tiny in-browser SQL evaluator using a JS array
#    "database".  Supports SELECT, WHERE (=, !=, <, >, LIKE), ORDER BY, LIMIT,
#    COUNT(*), and simple INSERT.  This is enough to teach the basics; for
#    realism a future patch can swap in sql.js.
# ============================================================================
SQL_CONSOLE = r"""// ============================================================================
//  SqlConsolePractice.tsx
//  Minimal SQL console that runs against an in-memory table.  Grading checks
//  either the typed query (regex) or the result set (deep equality on a
//  sorted copy).
// ============================================================================
import { useState } from 'react'
import type { SqlChallenge, OnComplete, PracticePlan } from './types'

type Row = Record<string, string | number>

// A tiny sample database — every SQL topic uses the same one so learners
// build intuition with consistent data.
const USERS: Row[] = [
  { id: 1, name: 'Alice',   email: 'alice@example.com',   age: 30 },
  { id: 2, name: 'Bob',     email: 'bob@example.com',     age: 24 },
  { id: 3, name: 'Carol',   email: 'carol@example.com',   age: 35 },
  { id: 4, name: 'Dave',    email: 'dave@example.com',    age: 28 },
  { id: 5, name: 'Eve',     email: 'eve@example.com',     age: 22 },
]
const ORDERS: Row[] = [
  { id: 100, user_id: 1, amount:  50, status: 'paid'    },
  { id: 101, user_id: 1, amount: 150, status: 'paid'    },
  { id: 102, user_id: 2, amount:  20, status: 'pending' },
  { id: 103, user_id: 3, amount: 999, status: 'paid'    },
  { id: 104, user_id: 4, amount:  10, status: 'refunded'},
]
const TABLES: Record<string, Row[]> = { users: USERS, orders: ORDERS }

interface Parsed { kind: 'select'|'count'|'insert'|'error'; cols?: string[]; from?: string; where?: (r: Row)=>boolean; order?: { col: string; dir: 'asc'|'desc' }; limit?: number; values?: Row; error?: string }

// VERY small SQL parser.  Handles the common shapes used in our challenges.
function parseSql(raw: string): Parsed {
  const s = raw.trim().replace(/;$/, '').replace(/\s+/g, ' ')
  const lower = s.toLowerCase()
  if (lower.startsWith('select count(*)')) {
    const m = s.match(/select count\(\*\)\s+from\s+(\w+)(?:\s+where\s+(.+))?$/i)
    if (!m) return { kind: 'error', error: 'Could not parse COUNT(*) statement' }
    return { kind: 'count', from: m[1], where: m[2] ? compileWhere(m[2]) : undefined }
  }
  if (lower.startsWith('select')) {
    const m = s.match(/select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+order by\s+(\w+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i)
    if (!m) return { kind: 'error', error: 'Could not parse SELECT statement' }
    const cols = m[1].trim() === '*' ? ['*'] : m[1].split(',').map(c => c.trim())
    return {
      kind: 'select', cols, from: m[2],
      where: m[3] ? compileWhere(m[3]) : undefined,
      order: m[4] ? { col: m[4], dir: (m[5]?.toLowerCase() === 'desc' ? 'desc' : 'asc') } : undefined,
      limit: m[6] ? parseInt(m[6], 10) : undefined,
    }
  }
  if (lower.startsWith('insert')) {
    return { kind: 'insert', error: 'INSERT not graded in this lab' }
  }
  return { kind: 'error', error: 'Unsupported statement' }
}

function compileWhere(expr: string): (r: Row) => boolean {
  // Support exactly one comparison or "x AND y" with =, !=, <, >, <=, >=, LIKE
  const parts = expr.split(/\s+and\s+/i)
  const preds = parts.map(p => {
    const like = p.match(/(\w+)\s+like\s+'([^']*)'/i)
    if (like) {
      const col = like[1]; const pat = like[2].replace(/%/g, '.*').replace(/_/g, '.')
      const re = new RegExp('^' + pat + '$', 'i')
      return (r: Row) => re.test(String(r[col] ?? ''))
    }
    const m = p.match(/(\w+)\s*(=|!=|<=|>=|<|>)\s*('([^']*)'|(-?\d+(?:\.\d+)?))/)
    if (!m) return () => false
    const col = m[1]; const op = m[2]
    const val: string | number = m[4] !== undefined ? m[4] : Number(m[5])
    return (r: Row) => {
      const v = r[col]
      switch (op) {
        case '=':  return v === val
        case '!=': return v !== val
        case '<':  return Number(v) <  Number(val)
        case '<=': return Number(v) <= Number(val)
        case '>':  return Number(v) >  Number(val)
        case '>=': return Number(v) >= Number(val)
      }
      return false
    }
  })
  return (r: Row) => preds.every(p => p(r))
}

function execute(sql: string): { rows: unknown[][]; cols: string[]; error: string | null } {
  const p = parseSql(sql)
  if (p.kind === 'error' || (p.kind === 'insert' && p.error)) return { rows: [], cols: [], error: p.error ?? 'parse error' }
  const table = TABLES[p.from!]
  if (!table) return { rows: [], cols: [], error: `unknown table: ${p.from}` }

  if (p.kind === 'count') {
    const rows = (p.where ? table.filter(p.where) : table)
    return { rows: [[rows.length]], cols: ['count'], error: null }
  }
  // select
  let rows = p.where ? table.filter(p.where) : [...table]
  if (p.order) {
    const { col, dir } = p.order
    rows.sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (dir === 'desc' ? -1 : 1))
  }
  if (p.limit !== undefined) rows = rows.slice(0, p.limit)
  const cols = p.cols![0] === '*' ? Object.keys(table[0]) : p.cols!
  return { rows: rows.map(r => cols.map(c => r[c])), cols, error: null }
}

function rowsEq(a: unknown[][], b: unknown[][]) {
  const sa = a.map(r => JSON.stringify(r)).sort()
  const sb = b.map(r => JSON.stringify(r)).sort()
  return sa.length === sb.length && sa.every((v, i) => v === sb[i])
}

function matchAny(p: RegExp | RegExp[] | undefined, s: string): boolean | null {
  if (!p) return null
  const arr = Array.isArray(p) ? p : [p]
  return arr.some(r => r.test(s))
}

interface Props { plan: PracticePlan<SqlChallenge>; onComplete?: OnComplete }

export function SqlConsolePractice({ plan, onComplete }: Props) {
  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState<Set<string>>(new Set())
  const ch = plan.challenges[idx]
  const [sql, setSql] = useState(ch?.starter ?? '')
  const [result, setResult] = useState<{ rows: unknown[][]; cols: string[]; error: string | null } | null>(null)
  const [verdict, setVerdict] = useState<'pass' | 'fail' | null>(null)
  const [showHint, setShowHint] = useState(false)
  const pct = plan.challenges.length ? (done.size / plan.challenges.length) * 100 : 0

  function pick(i: number) {
    setIdx(i); setSql(plan.challenges[i]?.starter ?? ''); setResult(null); setVerdict(null); setShowHint(false)
  }
  function run() {
    const r = execute(sql)
    setResult(r)
    if (r.error) { setVerdict('fail'); return }
    const okRows = ch.expectRows ? rowsEq(r.rows, ch.expectRows) : null
    const okSql  = matchAny(ch.expectQuery, sql)
    const checks = [okRows, okSql].filter(v => v !== null) as boolean[]
    const passed = checks.length > 0 && checks.every(Boolean)
    setVerdict(passed ? 'pass' : 'fail')
    if (passed && !done.has(ch.id)) { const next = new Set(done); next.add(ch.id); setDone(next); onComplete?.([...next]) }
  }

  if (!ch) return <div className="p-6 text-center" style={{ color: 'var(--text-muted)' }}>No challenges yet.</div>

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>SQL console</h3>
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
        <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>Tables: <code>users(id, name, email, age)</code>, <code>orders(id, user_id, amount, status)</code></p>
        {ch.hint && (showHint
          ? <div className="text-xs mt-2 px-2 py-1 rounded" style={{ background: '#fbbf2418', color: '#f59e0b', border: '1px solid #fbbf2440' }}>💡 {ch.hint}</div>
          : <button onClick={() => setShowHint(true)} className="text-xs underline mt-1" style={{ color: 'var(--text-subtle)' }}>Show hint</button>)}
      </div>

      <div className="rounded-2xl overflow-hidden font-mono text-sm" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
        <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: '#161b22', borderBottom: '1px solid #30363d' }}>
          <span className="ml-1 text-xs text-slate-500">sql>  </span>
          <button onClick={run} className="ml-auto text-xs px-3 py-0.5 rounded font-bold" style={{ background: '#10b981', color: '#fff' }}>▶ Run</button>
        </div>
        <textarea value={sql} onChange={(e) => setSql(e.target.value)} spellCheck={false}
          placeholder="SELECT * FROM users WHERE age > 25;"
          className="w-full p-3 bg-transparent border-none outline-none font-mono text-sm resize-none"
          style={{ color: '#e6edf3', minHeight: 100 }} />
      </div>

      {result && !result.error && (
        <div className="rounded-2xl overflow-hidden font-mono text-xs" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
          <table className="w-full">
            <thead style={{ background: '#161b22' }}>
              <tr>{result.cols.map(c => <th key={c} className="text-left px-3 py-1.5" style={{ color: '#7ee787' }}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {result.rows.map((r, i) => (
                <tr key={i} style={{ borderTop: '1px solid #30363d' }}>
                  {r.map((v, j) => <td key={j} className="px-3 py-1.5" style={{ color: '#e6edf3' }}>{String(v)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {result.rows.length === 0 && <div className="p-3 text-xs" style={{ color: '#8b949e' }}>(no rows)</div>}
        </div>
      )}
      {result?.error && (
        <div className="rounded-xl p-3 text-sm font-bold text-center" style={{ background: '#ef444420', color: '#ef4444', border: '1px solid #ef444440' }}>SQL error: {result.error}</div>
      )}
      {verdict === 'pass' && (
        <div className="rounded-xl p-3 text-sm font-bold text-center" style={{ background: '#10b98120', color: '#10b981', border: '1px solid #10b98140' }}>✅ Correct!  Pick the next challenge.</div>
      )}
      {verdict === 'fail' && !result?.error && (
        <div className="rounded-xl p-3 text-sm font-bold text-center" style={{ background: '#ef444420', color: '#ef4444', border: '1px solid #ef444440' }}>❌ Result doesn't match — adjust your query.</div>
      )}
    </div>
  )
}
"""

# ============================================================================
# 6. PracticeRoute.tsx — picks the right component for the topic
# ============================================================================
PRACTICE_ROUTE = r"""// ============================================================================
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
import { getPracticePlan } from '../content/practicePlans'

// Lazy load each kind so we ship only what the topic needs.
const LinuxTerminal      = lazy(() => import('../components/TerminalPractice').then(m => ({ default: m.TerminalPractice })))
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
  const [progress, setProgress] = useState<PracticeProgress>(() => id ? loadProgress(id) : { completed: [] })

  if (!topic || !plan) {
    return (
      <Layout title="Practice unavailable" back={id ? `/topic/${id}` : '/'}>
        <div className="max-w-2xl mx-auto px-4 py-8 text-center">
          <div className="text-6xl mb-3">🚧</div>
          <p style={{ color: 'var(--text-muted)' }}>This topic doesn't have a practice plan yet.</p>
        </div>
      </Layout>
    )
  }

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
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{plan.intro}</p>
        </div>

        <Suspense fallback={<div className="text-center p-6" style={{ color: 'var(--text-muted)' }}>Loading…</div>}>
          {renderKind(kind, plan, persist)}
        </Suspense>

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
"""

# ============================================================================
# 7. practiceLinuxBridge.ts — tiny bridge so the new route can still call into
#    the existing Linux practice file without circular deps.
# ============================================================================
LINUX_BRIDGE = r"""// ============================================================================
//  practiceLinuxBridge.ts  —  glue between the new Practice route and the
//  legacy hand-written Linux/Git/Docker terminal labs in content/practice.ts
// ============================================================================
import { getPractice } from '../content/practice'

export function linuxLabsFor(topicId: string) {
  const p = getPractice(topicId)
  return p?.labs ?? []
}
"""

# ============================================================================
# Write everything.
# ============================================================================
PAYLOADS = {
    'practice_types.ts.txt':            TYPES,
    'CodeRunnerPractice.tsx.txt':       CODE_RUNNER,
    'ConceptDrillPractice.tsx.txt':     CONCEPT_DRILL,
    'ArrayLabPractice.tsx.txt':         ARRAY_LAB,
    'SqlConsolePractice.tsx.txt':       SQL_CONSOLE,
    'PracticeRoute.tsx.txt':            PRACTICE_ROUTE,
    'practiceLinuxBridge.ts.txt':       LINUX_BRIDGE,
}
for name, body in PAYLOADS.items():
    (OUT / name).write_text(body)
    print(f'wrote {name}  ({len(body):,} bytes)')

print('\nDone.  Now run: python3 scripts/install_practice_architecture.py')

