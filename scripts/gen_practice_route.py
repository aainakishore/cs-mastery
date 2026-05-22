#!/usr/bin/env python3
"""
gen_practice_route.py
=====================

ONE-SHOT bootstrap script — it was used to *create* `src/routes/Practice.tsx`
the very first time, when the regular `create_file` tool was timing out on
this size of file.

Plain-English summary:
- The `CONTENT` string below is a TypeScript / TSX program stored as a Python
  string.  Triple-quoted strings let us paste the entire React component
  without worrying about quoting back-ticks, $variables, or JSX braces.
- At the bottom we just write `CONTENT` to `src/routes/Practice.tsx`.

⚠️  HISTORICAL ARTIFACT  ⚠️
The real `Practice.tsx` has been edited many times since this script first
ran.  Running this script NOW would overwrite those improvements with an
older snapshot.  Keep it around for reference, but treat
`src/routes/Practice.tsx` as the source of truth.

Run only if you really want to reset Practice.tsx to the original baseline:
    python3 scripts/gen_practice_route.py
"""
from pathlib import Path

# The entire React component, stored as a Python multi-line string.
# Triple-quotes mean we don't have to escape anything inside.
CONTENT = '''import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { TerminalPractice } from '../components/TerminalPractice'
import { getPractice } from '../content/practice'
import { getTopicById } from '../content'

const STORAGE_KEY = 'csm:practiceProgress'

interface PracticeProgress { [labId: string]: string[] }

function loadProgress(topicId: string): PracticeProgress {
  try { return JSON.parse(localStorage.getItem(`${STORAGE_KEY}:${topicId}`) ?? '{}') }
  catch { return {} }
}
function saveProgress(topicId: string, p: PracticeProgress) {
  try { localStorage.setItem(`${STORAGE_KEY}:${topicId}`, JSON.stringify(p)) } catch { /* ignore */ }
}

export function Practice() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const topic = id ? getTopicById(id) : undefined
  const practice = id ? getPractice(id) : undefined
  const [progress, setProgress] = useState<PracticeProgress>(() => id ? loadProgress(id) : {})
  const [activeLabId, setActiveLabId] = useState<string | null>(null)

  if (!topic || !practice) {
    return (
      <Layout title="Practice unavailable" back={id ? `/topic/${id}` : '/'}>
        <div className="max-w-2xl mx-auto px-4 py-8 text-center">
          <div className="text-6xl mb-3">🚧</div>
          <p style={{ color: 'var(--text-muted)' }}>
            Practice labs are not available for this topic yet.
          </p>
          <p className="text-sm mt-2" style={{ color: 'var(--text-subtle)' }}>
            Hands-on practice currently exists for: Linux Essentials. More coming soon!
          </p>
        </div>
      </Layout>
    )
  }

  const activeLab = practice.labs.find(l => l.id === activeLabId)

  const onLabComplete = (labId: string, completedIds: string[]) => {
    const next = { ...progress, [labId]: completedIds }
    setProgress(next)
    if (id) saveProgress(id, next)
  }

  if (!activeLab) {
    return (
      <Layout title={`${topic.title} - Practice`} back={`/topic/${id}`}>
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">💻</span>
              <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Hands-on Practice</h2>
            </div>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{practice.intro}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {practice.labs.map((lab, i) => {
              const done = progress[lab.id]?.length ?? 0
              const total = lab.challenges.length
              const pct = total > 0 ? (done / total) * 100 : 0
              const complete = pct === 100
              return (
                <button
                  key={lab.id}
                  onClick={() => setActiveLabId(lab.id)}
                  className="rounded-2xl p-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'var(--bg-card)',
                    border: `1px solid ${complete ? '#10b981' : 'var(--border)'}`,
                  }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{lab.title}</h3>
                    {complete && <span className="text-xs font-bold" style={{ color: '#10b981' }}>DONE</span>}
                  </div>
                  <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                    {lab.description.split('\\n')[0].replace(/^##\\s*/, '')}
                  </p>
                  <div className="w-full rounded-full h-1.5" style={{ background: 'var(--border)' }}>
                    <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: complete ? '#10b981' : '#6366f1' }} />
                  </div>
                  <div className="text-xs mt-1" style={{ color: 'var(--text-subtle)' }}>
                    {done} / {total} challenges - Lab {i + 1}
                  </div>
                </button>
              )
            })}
          </div>

          <button
            onClick={() => navigate(`/quiz/${id}`)}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold mt-2"
          >
            Done practicing - Start Quiz
          </button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title={activeLab.title} back={`/practice/${id}`} hideNav>
      <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        <button
          onClick={() => setActiveLabId(null)}
          className="text-sm font-medium hover:opacity-70"
          style={{ color: 'var(--text-muted)' }}
        >
          ← Back to labs
        </button>

        <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="prose prose-sm max-w-none" style={{ color: 'var(--text-primary)' }}>
            {activeLab.description.split('\\n').map((ln, i) => {
              if (ln.startsWith('## ')) return <h3 key={i} className="font-bold mt-0 mb-1" style={{ color: 'var(--text-primary)' }}>{ln.slice(3)}</h3>
              if (ln.startsWith('**')) return <p key={i} className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }} dangerouslySetInnerHTML={{ __html: ln.replace(/\\*\\*(.+?)\\*\\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code style="background:#1e293b;color:#7ee787;padding:0.1em 0.3em;border-radius:0.25em;font-size:0.85em">$1</code>') }} />
              if (ln.trim()) return <p key={i} className="text-sm" style={{ color: 'var(--text-muted)' }}>{ln}</p>
              return null
            })}
          </div>
        </div>

        <TerminalPractice
          lab={activeLab}
          onComplete={(ids) => onLabComplete(activeLab.id, ids)}
        />
      </div>
    </Layout>
  )
}
'''

# Compute the destination relative to THIS script's location, so the script
# works no matter where you run it from.
out = Path(__file__).resolve().parent.parent / 'src' / 'routes' / 'Practice.tsx'
# Overwrite the file with our baseline CONTENT.  Use this only when you
# explicitly want to reset Practice.tsx to its initial version.
out.write_text(CONTENT)
print(f"wrote {out} ({len(CONTENT)} bytes)")

