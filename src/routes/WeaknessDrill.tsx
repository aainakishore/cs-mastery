import { ArrowRight, BrainCircuit, Dumbbell } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { topics } from '../content'
import { getTopMisconceptionsThisWeek } from '../lib/learning'
import { useProgress } from '../state/ProgressContext'

export function WeaknessDrill() {
  const navigate = useNavigate()
  const { getTopicProgress } = useProgress()
  const weakTags = getTopMisconceptionsThisWeek(5)
  const tagSet = useMemo(() => new Set(weakTags.map((item) => item.tag)), [weakTags])
  const recommendations = useMemo(() => {
    const matched = topics
      .map((topic) => ({
        topic,
        matches: new Set(topic.questions.flatMap((question) => question.tags).filter((tag) => tagSet.has(tag))),
      }))
      .filter(({ topic, matches }) => matches.size > 0 && getTopicProgress(topic.id).status !== 'locked')
      .sort((a, b) => b.matches.size - a.matches.size)
      .slice(0, 6)

    if (matched.length > 0) return matched
    return topics
      .filter((topic) => getTopicProgress(topic.id).status !== 'learned')
      .slice(0, 3)
      .map((topic) => ({ topic, matches: new Set<string>() }))
  }, [getTopicProgress, tagSet])

  return (
    <Layout title="Weakness drill" back="/more" backLabel="More">
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
        <section className="rounded-3xl border p-6" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
            <Dumbbell size={21} aria-hidden="true" />
          </span>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-amber-400">Two-minute tune-up</p>
          <h1 className="mt-1 text-3xl font-black" style={{ color: 'var(--text-primary)' }}>Train the pattern, not the score.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6" style={{ color: 'var(--text-muted)' }}>
            These recommendations use your recent missed-answer tags to surface the lessons most likely to improve your next attempt.
          </p>
          {weakTags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2" aria-label="Recent weak concepts">
              {weakTags.map(({ tag, count }) => (
                <span key={tag} className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-400">
                  {tag} · {count}
                </span>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="drill-list" className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-subtle)' }}>Recommended</p>
              <h2 id="drill-list" className="mt-1 text-lg font-black" style={{ color: 'var(--text-primary)' }}>
                {weakTags.length > 0 ? 'Targeted drills' : 'Build a diagnostic baseline'}
              </h2>
            </div>
            <BrainCircuit size={22} className="text-indigo-400" aria-hidden="true" />
          </div>

          {recommendations.map(({ topic, matches }, index) => (
            <article key={topic.id} className="rounded-2xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-sm font-black text-indigo-400">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{topic.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5" style={{ color: 'var(--text-muted)' }}>{topic.summary}</p>
                  {matches.size > 0 && (
                    <p className="mt-2 text-[11px] font-semibold text-amber-400">Matches: {[...matches].join(', ')}</p>
                  )}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 pl-12">
                <button type="button" onClick={() => navigate(`/practice/${topic.id}`)} className="rounded-xl border px-3 py-2 text-xs font-bold" style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}>
                  Practice first
                </button>
                <button type="button" onClick={() => navigate(`/quiz/${topic.id}`)} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500">
                  Start drill <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </Layout>
  )
}
