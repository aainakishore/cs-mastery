import { useMemo, useState } from 'react'
import { BookOpenCheck, Search, Target } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getTopicById } from '../content'
import { getMistakeEntries } from '../lib/learning'

export function MistakeNotebook() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const mistakes = getMistakeEntries()
  const normalizedQuery = query.trim().toLowerCase()
  const filtered = useMemo(() => {
    if (!normalizedQuery) return mistakes
    return mistakes.filter((mistake) => {
      const haystack = [mistake.questionPrompt, mistake.explanation, ...mistake.tags].join(' ').toLowerCase()
      return haystack.includes(normalizedQuery)
    })
  }, [mistakes, normalizedQuery])

  return (
    <Layout title="Mistake notebook" back="/more" backLabel="More">
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
        <section className="rounded-3xl border p-5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
              <BookOpenCheck size={21} aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-400">Active recall</p>
              <h1 className="mt-1 text-2xl font-black" style={{ color: 'var(--text-primary)' }}>Turn misses into patterns</h1>
              <p className="mt-2 text-sm leading-6" style={{ color: 'var(--text-muted)' }}>
                Review the reasoning behind each wrong answer, then retry the topic while the correction is fresh.
              </p>
            </div>
          </div>

          <label className="mt-5 flex items-center gap-2 rounded-xl border px-3 py-2.5" style={{ background: 'var(--bg-input)', borderColor: 'var(--border)' }}>
            <Search size={17} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
            <span className="sr-only">Search mistakes</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by concept, prompt, or tag"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
          </label>
        </section>

        {filtered.length === 0 ? (
          <section className="rounded-2xl border p-8 text-center" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <Target size={28} className="mx-auto text-emerald-400" aria-hidden="true" />
            <h2 className="mt-3 font-bold" style={{ color: 'var(--text-primary)' }}>
              {mistakes.length === 0 ? 'No mistakes recorded yet' : 'No matching mistakes'}
            </h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              {mistakes.length === 0 ? 'Complete a quiz and your missed questions will appear here.' : 'Try a broader search term.'}
            </p>
            {mistakes.length === 0 && (
              <button type="button" onClick={() => navigate('/')} className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-500">
                Choose a topic
              </button>
            )}
          </section>
        ) : (
          <section aria-label="Recorded mistakes" className="space-y-3">
            {filtered.map((mistake, index) => {
              const topic = getTopicById(mistake.topicId)
              return (
                <article key={`${mistake.topicId}-${mistake.questionId}-${mistake.at}-${index}`} className="rounded-2xl border p-5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">{topic?.title ?? mistake.topicId}</p>
                    <time className="text-xs" style={{ color: 'var(--text-subtle)' }} dateTime={mistake.at}>
                      {new Date(mistake.at).toLocaleDateString()}
                    </time>
                  </div>
                  <h2 className="mt-3 text-sm font-bold leading-6" style={{ color: 'var(--text-primary)' }}>{mistake.questionPrompt}</h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl bg-rose-500/10 p-3">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-rose-400">Your answer</p>
                      <p className="mt-1 text-xs leading-5" style={{ color: 'var(--text-muted)' }}>{mistake.userAnswer || 'No answer'}</p>
                    </div>
                    <div className="rounded-xl bg-emerald-500/10 p-3">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Correct answer</p>
                      <p className="mt-1 text-xs leading-5" style={{ color: 'var(--text-muted)' }}>{mistake.correctAnswer}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-5" style={{ color: 'var(--text-muted)' }}>{mistake.explanation}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {mistake.tags.map((tag) => (
                      <span key={tag} className="rounded-full border px-2 py-0.5 text-[11px]" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>{tag}</span>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => navigate(`/topic/${mistake.topicId}`)} className="rounded-xl border px-3 py-2 text-xs font-bold" style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}>
                      Review lesson
                    </button>
                    <button type="button" onClick={() => navigate(`/quiz/${mistake.topicId}`)} className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500">
                      Retry quiz
                    </button>
                  </div>
                </article>
              )
            })}
          </section>
        )}
      </main>
    </Layout>
  )
}
