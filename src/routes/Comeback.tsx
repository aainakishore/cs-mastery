import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getDailyQuestCompletion, getHoursSinceLastStudy } from '../lib/engagement'
import { showRewardBurst } from '../lib/rewards'
import { useProgress } from '../state/ProgressContext'

const COMEBACK_REWARD_KEY = 'csm:comebackRewardDay'

function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

export function Comeback() {
  const navigate = useNavigate()
  const { grantBonusXP } = useProgress()
  const daily = getDailyQuestCompletion()
  const awayHours = getHoursSinceLastStudy()

  const done = useMemo(
    () => ({
      quiz: daily.quests.find((quest) => quest.id === 'quiz')?.count ?? 0,
      review: daily.quests.find((quest) => quest.id === 'review')?.count ?? 0,
      visit: daily.quests.find((quest) => quest.id === 'visit')?.count ?? 0,
    }),
    [daily],
  )

  const completedAll = done.quiz >= 1 && done.review >= 1 && done.visit >= 1

  const claimComebackReward = () => {
    if (!completedAll) return
    const today = todayKey()
    if (localStorage.getItem(COMEBACK_REWARD_KEY) === today) return
    localStorage.setItem(COMEBACK_REWARD_KEY, today)
    grantBonusXP(25)
    showRewardBurst({
      icon: '🔥',
      title: 'Comeback Complete',
      message: 'You rebuilt your rhythm today. Keep the chain alive tomorrow.',
      xp: 25,
    })
  }

  if (awayHours < 48) {
    return (
      <Layout title="Comeback Mode" back="/">
        <div className="mx-auto max-w-xl space-y-4 px-4 py-8 text-center">
          <div className="text-5xl">⚡</div>
          <h2 className="text-2xl font-black text-white">You are already in rhythm</h2>
          <p className="text-sm text-slate-400">Comeback mode appears when you are away for 48+ hours.</p>
          <button
            onClick={() => navigate('/mission')}
            className="rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-500"
          >
            Start daily mission
          </button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Comeback Mode" back="/" hideNav>
      <div className="mx-auto max-w-xl space-y-4 px-4 py-8">
        <div className="rounded-2xl border border-indigo-500/40 bg-indigo-900/20 p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">Welcome back</p>
          <h1 className="mt-1 text-2xl font-black text-white">Rebuild your streak in 5 minutes</h1>
          <p className="mt-2 text-sm text-indigo-100">Complete these three tiny wins to reset momentum.</p>
        </div>

        <div className="space-y-2">
          <button
            onClick={() => navigate('/review')}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-left"
          >
            <p className="text-sm font-bold text-white">{done.review >= 1 ? '✓ ' : ''}Do one review set</p>
            <p className="text-xs text-slate-400">Warm up memory and rebuild confidence.</p>
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-left"
          >
            <p className="text-sm font-bold text-white">{done.visit >= 1 ? '✓ ' : ''}Open one topic guide</p>
            <p className="text-xs text-slate-400">Touch one concept to restart learning context.</p>
          </button>
          <button
            onClick={() => navigate('/mission')}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-left"
          >
            <p className="text-sm font-bold text-white">{done.quiz >= 1 ? '✓ ' : ''}Finish one quick quiz</p>
            <p className="text-xs text-slate-400">Get a clean win and lock your comeback.</p>
          </button>
        </div>

        <button
          onClick={claimComebackReward}
          disabled={!completedAll}
          className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-black text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {completedAll ? 'Claim comeback reward' : 'Complete all 3 tasks to claim reward'}
        </button>
      </div>
    </Layout>
  )
}


