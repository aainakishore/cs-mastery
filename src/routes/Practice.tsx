// ============================================================================
//  Practice.tsx  —  the page you land on at  /practice/:id
// ----------------------------------------------------------------------------
//  WHAT IT DOES (in plain English):
//  1. Reads the topic id from the URL  (e.g. /practice/linux-essentials).
//  2. Looks up the matching topic and its "practice plan" (a list of labs).
//  3. Shows two screens:
//        (a) the LAB-PICKER  — a grid of cards, one per lab, with progress.
//        (b) the LAB-RUNNER  — the chosen lab's description + the terminal.
//  4. Remembers which challenges the learner has solved in localStorage so
//     progress survives reloads and is per-topic (one bucket per topic id).
//
//  KEY IDEAS for non-React readers:
//   - `useParams`  reads ":id" out of the URL.
//   - `useNavigate` lets us programmatically move to another route.
//   - `useState`  is how a component "remembers" something between renders.
//   - localStorage is a tiny key/value store the browser gives every site;
//     it survives page reloads but lives only on this device.
// ============================================================================
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { TerminalPractice } from '../components/TerminalPractice'
import { getPractice } from '../content/practice'
import { getTopicById } from '../content'

// localStorage key PREFIX — the full key becomes "csm:practiceProgress:<topicId>"
// so each topic stores its progress in its own bucket.
const STORAGE_KEY = 'csm:practiceProgress'

// Shape of the saved progress:  { "navigation": ["nav-pwd", "nav-ls"], ... }
// i.e. for each lab id we keep the list of challenge ids the user has solved.
interface PracticeProgress { [labId: string]: string[] }

// Read the progress for one topic.  If anything goes wrong (no entry yet,
// corrupt JSON, etc.) we silently fall back to an empty object — never crash.
function loadProgress(topicId: string): PracticeProgress {
  try { return JSON.parse(localStorage.getItem(`${STORAGE_KEY}:${topicId}`) ?? '{}') }
  catch { return {} }
}
// Write the progress for one topic back to localStorage.  Wrapped in try/catch
// because some browsers (private/incognito) throw if storage is full or
// disabled — we don't want a save error to take the whole page down.
function saveProgress(topicId: string, p: PracticeProgress) {
  try { localStorage.setItem(`${STORAGE_KEY}:${topicId}`, JSON.stringify(p)) } catch { /* ignore */ }
}

export function Practice() {
  // --- 1. Pull data from the URL & content registry -----------------------
  const { id } = useParams<{ id: string }>()       // topic id from /practice/:id
  const navigate = useNavigate()                   // helper to go to other routes
  const topic    = id ? getTopicById(id) : undefined
  const practice = id ? getPractice(id) : undefined

  // --- 2. Local state ------------------------------------------------------
  // `progress`     — completed-challenge ids per lab (loaded once from storage)
  // `activeLabId`  — null = show the picker.  Non-null = show that lab.
  const [progress, setProgress] = useState<PracticeProgress>(() => id ? loadProgress(id) : {})
  const [activeLabId, setActiveLabId] = useState<string | null>(null)

  // --- 3. Safety net: unknown topic OR no practice plan -------------------
  // This currently never triggers because `getPractice` falls back to the
  // universal default for every topic — but we keep the guard in case the
  // route is hit with a bogus id (e.g. /practice/does-not-exist).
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

  // Find the lab object the user picked (or undefined if still on the picker).
  const activeLab = practice.labs.find(l => l.id === activeLabId)

  // The TerminalPractice component calls this every time the learner solves
  // a new challenge.  We merge it into `progress` and persist immediately so
  // a refresh keeps their gains.
  const onLabComplete = (labId: string, completedIds: string[]) => {
    const next = { ...progress, [labId]: completedIds }
    setProgress(next)
    if (id) saveProgress(id, next)
  }

  // ========================================================================
  //  SCREEN (a) — LAB PICKER
  //  Shown when activeLabId is null.  A grid of clickable cards.
  // ========================================================================
  if (!activeLab) {
    return (
      <Layout title={`${topic.title} - Practice`} back={`/topic/${id}`}>
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          {/* Intro card describing this topic's practice */}
          <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">💻</span>
              <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Hands-on Practice</h2>
            </div>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{practice.intro}</p>
          </div>

          {/* One card per lab.  Card colour goes green when 100% complete. */}
          <div className="grid gap-3 sm:grid-cols-2">
            {practice.labs.map((lab, i) => {
              // Per-card progress math.
              const done  = progress[lab.id]?.length ?? 0   // solved so far
              const total = lab.challenges.length            // total in this lab
              const pct   = total > 0 ? (done / total) * 100 : 0
              const complete = pct === 100
              return (
                <button
                  key={lab.id}
                  onClick={() => setActiveLabId(lab.id)}   // pick this lab
                  className="rounded-2xl p-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'var(--bg-card)',
                    // Green border when finished, normal border otherwise.
                    border: `1px solid ${complete ? '#10b981' : 'var(--border)'}`,
                  }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{lab.title}</h3>
                    {complete && <span className="text-xs font-bold" style={{ color: '#10b981' }}>DONE</span>}
                  </div>
                  {/* Show the first line of the lab's markdown description as a teaser. */}
                  <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                    {lab.description.split('\n')[0].replace(/^##\s*/, '')}
                  </p>
                  {/* Thin progress bar */}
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

          {/* Shortcut to jump straight into the quiz once the user feels ready. */}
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

  // ========================================================================
  //  SCREEN (b) — LAB RUNNER
  //  Shown once a lab is chosen.  Description + actual terminal component.
  // ========================================================================
  return (
    <Layout title={activeLab.title} back={`/practice/${id}`} hideNav>
      <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        {/* "Back to labs" — goes to the picker without leaving the route. */}
        <button
          onClick={() => setActiveLabId(null)}
          className="text-sm font-medium hover:opacity-70"
          style={{ color: 'var(--text-muted)' }}
        >
          ← Back to labs
        </button>

        {/* Render the lab description.  It is markdown-lite:
            - lines starting with "## " become <h3> headings,
            - lines starting with "**" become bold paragraphs (we also
              hand-roll inline `code` and **bold** so we don't pull in a
              full markdown library here),
            - any other non-empty line is a normal paragraph.
        */}
        <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="prose prose-sm max-w-none" style={{ color: 'var(--text-primary)' }}>
            {activeLab.description.split('\n').map((ln, i) => {
              if (ln.startsWith('## ')) return <h3 key={i} className="font-bold mt-0 mb-1" style={{ color: 'var(--text-primary)' }}>{ln.slice(3)}</h3>
              if (ln.startsWith('**')) return <p key={i} className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }} dangerouslySetInnerHTML={{ __html: ln.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code style="background:#1e293b;color:#7ee787;padding:0.1em 0.3em;border-radius:0.25em;font-size:0.85em">$1</code>') }} />
              if (ln.trim()) return <p key={i} className="text-sm" style={{ color: 'var(--text-muted)' }}>{ln}</p>
              return null
            })}
          </div>
        </div>

        {/* The actual interactive terminal.  When the user solves a challenge
            it calls back via `onComplete`, and we save progress to storage. */}
        <TerminalPractice
          lab={activeLab}
          onComplete={(ids) => onLabComplete(activeLab.id, ids)}
        />
      </div>
    </Layout>
  )
}
