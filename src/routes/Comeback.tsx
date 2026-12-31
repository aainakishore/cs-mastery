import { ArrowRight, BookOpen, RotateCcw, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { topics } from '../content'
import { getDailyQuestCompletion, getLastPath } from '../lib/engagement'
import { useProgress } from '../state/ProgressContext'

export function Comeback() {
  const navigate = useNavigate()
  const { getTopicProgress, streak } = useProgress()
  const lastPath = getLastPath()
  const daily = getDailyQuestCompletion()
  const nextTopic = topics.find((topic) => getTopicProgress(topic.id).status !== 'learned')

  const actions = [
    lastPath && {
      title: 'Resume where you stopped',
      description: 'Return to your most recent lesson without hunting through the roadmap.',
      route: lastPath,
      icon: RotateCcw,
      accent: '#6366f1',
    },
    daily.nextQuest && {
      title: daily.nextQuest.title,
      description: daily.nextQuest.description,
      route: daily.nextQuest.route,
      icon: Sparkles,
      accent: '#d97706',
    },
    nextTopic && {
      title: `Study ${nextTopic.title}`,
      description: nextTopic.summary,
      route: `/topic/${nextTopic.id}`,
      icon: BookOpen,
      accent: '#059669',
    },
  ].filter(Boolean) as Array<{
    title: string
    description: string
    route: string
    icon: typeof RotateCcw
    accent: string
  }>

  return (
    <Layout title="Welcome back" back="/">
      <main className="mx-auto max-w-2xl space-y-5 px-4 py-6">
        <section className="rounded-3xl border p-6" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-400">Restart gently</p>
          <h1 className="mt-2 text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
            One focused rep is enough.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6" style={{ color: 'var(--text-muted)' }}>
            Your progress is still here. Pick the smallest useful next action and rebuild momentum from there.
          </p>
          <div className="mt-5 inline-flex rounded-full border px-3 py-1 text-xs font-semibold" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            Current streak: {streak.count} day{streak.count === 1 ? '' : 's'}
          </div>
        </section>

        <section aria-labelledby="comeback-actions" className="space-y-3">
          <h2 id="comeback-actions" className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            Choose your next step
          </h2>
          {actions.map(({ title, description, route, icon: Icon, accent }) => (
            <button
              key={`${title}-${route}`}
              type="button"
              onClick={() => navigate(route)}
              className="group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-transform hover:-translate-y-0.5"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: `${accent}18`, color: accent }}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{title}</span>
                <span className="mt-1 block line-clamp-2 text-xs leading-5" style={{ color: 'var(--text-muted)' }}>{description}</span>
              </span>
              <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-1" style={{ color: accent }} aria-hidden="true" />
            </button>
          ))}
        </section>
      </main>
    </Layout>
  )
}
