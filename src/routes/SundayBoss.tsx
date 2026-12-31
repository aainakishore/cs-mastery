import { BookOpen, Code2, Crown, Network, Play } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { topics, UNIT_LABELS } from '../content'
import type { Topic, Unit } from '../content/schema'
import { useProgress } from '../state/ProgressContext'

type BossRound = {
  label: string
  description: string
  units: Unit[]
  action: 'quiz' | 'practice' | 'project'
  icon: typeof Code2
  accent: string
}

const ROUNDS: BossRound[] = [
  {
    label: 'Round 1 · Recall under pressure',
    description: 'Warm up with a timed-style problem-solving check.',
    units: [8, 1],
    action: 'quiz',
    icon: Code2,
    accent: '#14b8a6',
  },
  {
    label: 'Round 2 · Systems reasoning',
    description: 'Connect components, constraints, and failure modes.',
    units: [13, 9, 6],
    action: 'project',
    icon: Network,
    accent: '#8b5cf6',
  },
  {
    label: 'Round 3 · Production craft',
    description: 'Finish with a hands-on implementation or operational exercise.',
    units: [10, 18, 14],
    action: 'practice',
    icon: BookOpen,
    accent: '#f59e0b',
  },
]

function chooseTopic(round: BossRound, candidates: Topic[], seed: number): Topic | undefined {
  const relevant = candidates.filter((topic) => round.units.includes(topic.unit))
  const pool = relevant.length > 0 ? relevant : candidates
  return pool.length > 0 ? pool[seed % pool.length] : undefined
}

export function SundayBoss() {
  const navigate = useNavigate()
  const { getTopicProgress } = useProgress()
  const available = topics.filter((topic) => getTopicProgress(topic.id).status !== 'locked')
  const [weekSeed] = useState(() => Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000)))
  const circuit = useMemo(
    () => ROUNDS.map((round, index) => ({ round, topic: chooseTopic(round, available, weekSeed + index * 7) })),
    [available, weekSeed],
  )

  const routeFor = (topic: Topic, action: BossRound['action']) => `/${action}/${topic.id}`

  return (
    <Layout title="Sunday Boss" back="/more" backLabel="More">
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
        <section className="overflow-hidden rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-950/80 to-slate-950 p-6 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">Weekly circuit</p>
              <h1 className="mt-2 text-3xl font-black">Three rounds. One engineering story.</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                Mix algorithms, system design, and production practice. Complete the rounds in order or start with the one that feels hardest.
              </p>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-400/15 text-violet-300">
              <Crown size={24} aria-hidden="true" />
            </span>
          </div>
        </section>

        <section aria-label="Boss challenge rounds" className="space-y-3">
          {circuit.map(({ round, topic }, index) => {
            if (!topic) return null
            const Icon = round.icon
            return (
              <article key={round.label} className="rounded-2xl border p-5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: `${round.accent}18`, color: round.accent }}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: round.accent }}>{round.label}</p>
                    <h2 className="mt-1 text-lg font-black" style={{ color: 'var(--text-primary)' }}>{topic.title}</h2>
                    <p className="mt-1 text-xs" style={{ color: 'var(--text-subtle)' }}>Unit {topic.unit} · {UNIT_LABELS[topic.unit]}</p>
                    <p className="mt-3 text-sm leading-6" style={{ color: 'var(--text-muted)' }}>{round.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(routeFor(topic, round.action))}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white sm:ml-[60px] sm:w-auto"
                  style={{ background: round.accent }}
                >
                  <Play size={15} fill="currentColor" aria-hidden="true" />
                  Start round {index + 1}
                </button>
              </article>
            )
          })}
        </section>
      </main>
    </Layout>
  )
}
