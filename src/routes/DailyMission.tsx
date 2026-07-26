import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getDailyQuestCompletion } from '../lib/engagement'

export function DailyMission() {
  const navigate = useNavigate()
  const daily = getDailyQuestCompletion()

  return (
    <Layout title="Daily Mission" back="/">
      <div className="mx-auto max-w-xl space-y-4 px-4 py-6">
        <div className="rounded-2xl border border-indigo-600/40 bg-indigo-950/50 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">Today</p>
          <h1 className="mt-1 text-2xl font-black text-white">{daily.completed}/{daily.total} quests complete</h1>
          <p className="mt-2 text-sm text-slate-300">
            Pick the next short action and keep the streak moving.
          </p>
        </div>
        {daily.quests.map((quest) => {
          const complete = quest.count >= quest.target
          return (
            <button
              key={quest.id}
              type="button"
              onClick={() => navigate(quest.route)}
              className="w-full rounded-2xl border p-4 text-left"
              style={{ background: complete ? '#065f4640' : 'var(--bg-card)', borderColor: complete ? '#10b98166' : 'var(--border)' }}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-white">{complete ? '✓ ' : ''}{quest.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{quest.description}</p>
                </div>
                <span className="text-xs font-bold text-slate-300">{Math.min(quest.count, quest.target)}/{quest.target}</span>
              </div>
            </button>
          )
        })}
      </div>
    </Layout>
  )
}
