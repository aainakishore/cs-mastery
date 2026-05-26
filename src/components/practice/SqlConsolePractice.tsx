// ============================================================================
//  SqlConsolePractice.tsx
//  Minimal SQL console that runs against an in-memory table.  Grading checks
//  either the typed query (regex) or the result set (deep equality on a
//  sorted copy).
// ============================================================================
import { useState } from 'react'
import type { SqlChallenge, OnComplete, PracticePlan } from './types'
import { PracticeNav } from './PracticeNav'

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

interface Props { plan: PracticePlan<SqlChallenge>; onComplete?: OnComplete; initialDone?: Iterable<string> }

export function SqlConsolePractice({ plan, onComplete, initialDone }: Props) {
  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState<Set<string>>(() => new Set(initialDone ?? []))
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
    // Guard: untouched starter never counts as a solve.
    const untouched = (ch.starter ?? '').trim() === sql.trim()
    if (untouched) { setVerdict('fail'); return }
    const okRows = ch.expectRows ? rowsEq(r.rows, ch.expectRows) : null
    const okSql  = matchAny(ch.expectQuery, sql)
    const checks = [okRows, okSql].filter(v => v !== null) as boolean[]
    const passed = checks.length > 0 && checks.every(Boolean)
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
          <span className="ml-1 text-xs text-slate-500">{"sql>  "}</span>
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
        <div className="rounded-xl p-3 text-sm font-bold text-center" style={{ background: '#ef444420', color: '#ef4444', border: '1px solid #ef444440' }}>❌ Not quite — write your own query (don't just run the starter) and try again.</div>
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
