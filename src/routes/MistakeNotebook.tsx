import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getTopicById } from '../content'
import { getDueMistakes, getMistakeNotebook } from '../lib/learning'
import type { MistakeEntry } from '../lib/learning'

function relativeDue(iso: string): string {
  const deltaMs = new Date(iso).getTime() - Date.now()
  const hours = Math.round(deltaMs / (1000 * 60 * 60))
  if (hours <= 0) return 'Due now'
  if (hours < 24) return `Due in ${hours}h`
  return `Due in ${Math.round(hours / 24)}d`
}

export function MistakeNotebook() {
  const navigate = useNavigate()
  const notes = useMemo(() => getMistakeNotebook(), [])
  const due = useMemo(() => getDueMistakes(3), [])

  return (
    <Layout title="Mistake Notebook" back="/">
      <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-4">
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-900/20 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">Learning focus</p>
          <p className="mt-1 text-sm text-indigo-100">Reviewing recent mistakes is your highest ROI study path.</p>
          <button
            onClick={() => navigate('/weakness-drill')}
            className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-500"
          >
            Start 2-min weakness drill ({due.length} due)
          </button>
        </div>

        {notes.length === 0 ? (
          <div className="rounded-2xl bg-slate-800 p-8 text-center text-slate-400">
            No mistakes logged yet. Quiz attempts will build this notebook automatically.
          </div>
        ) : (
          notes.map((note: MistakeEntry) => {
            const topic = getTopicById(note.topicId)
            return (
              <div key={note.id} className="rounded-2xl border border-slate-700 bg-slate-900/60 p-4">
                <p className="text-xs text-indigo-300">{topic?.title ?? note.topicId}</p>
                <p className="mt-1 text-sm font-semibold text-white">{note.questionPrompt}</p>
                <p className="mt-2 text-xs text-rose-300">Your answer: {note.userAnswer}</p>
                <p className="text-xs text-emerald-300">Correct: {note.correctAnswer}</p>
                <p className="mt-2 text-xs text-slate-300">{note.explanation}</p>
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-[11px] text-slate-500">{relativeDue(note.dueAt)} • reviewed {note.reviews}x</p>
                  <div className="flex gap-1">
                    {note.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </Layout>
  )
}

