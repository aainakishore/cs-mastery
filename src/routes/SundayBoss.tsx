import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { topics } from '../content'
import { Layout } from '../components/Layout'
import { QuizCard } from '../components/QuizCard'
import { scoreQuiz } from '../lib/scorer'
import type { Question } from '../content/schema'
import { hasCompletedBossChallengeThisWeek, recordEngagementEvent } from '../lib/engagement'
import { showRewardNotice } from '../lib/rewards'

function isSunday(now = new Date()): boolean {
  return now.getDay() === 0
}

function pickBossQuestions(): Question[] {
  const all = topics.flatMap((topic) => topic.questions)
  return [...all].sort(() => Math.random() - 0.5).slice(0, 10)
}

export function SundayBoss() {
  const navigate = useNavigate()
  const [answers, setAnswers] = useState<unknown[]>([])
  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState(false)
  const [score, setScore] = useState(0)

  const questions = useMemo(() => pickBossQuestions(), [])
  const completedThisWeek = hasCompletedBossChallengeThisWeek()
  const sunday = isSunday()

  const onAnswer = (answer: unknown) => {
    const nextAnswers = [...answers, answer]
    setAnswers(nextAnswers)

    if (idx + 1 < questions.length) {
      setIdx((prev) => prev + 1)
      return
    }

    const result = scoreQuiz(questions, nextAnswers)
    setScore(result.score)
    setDone(true)

    recordEngagementEvent({
      type: 'bossChallengeCompleted',
      passed: result.passed,
      score: result.score,
    })

    if (result.passed) {
      showRewardNotice({
        icon: '👑',
        title: 'Sunday Boss Complete',
        message: `+${40 + Math.round(result.score * 60)} league points earned this week.`,
      })
    }
  }

  if (!sunday) {
    return (
      <Layout title="Sunday Boss" back="/">
        <div className="mx-auto max-w-xl space-y-4 px-4 py-8 text-center">
          <div className="text-5xl">🛡️</div>
          <h2 className="text-2xl font-black text-white">Boss unlocks every Sunday</h2>
          <p className="text-sm text-slate-400">
            You can come back on Sunday for bonus league points and faster weekly chest progress.
          </p>
          <button
            onClick={() => navigate('/')}
            className="rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-500"
          >
            Back to Home
          </button>
        </div>
      </Layout>
    )
  }

  if (completedThisWeek) {
    return (
      <Layout title="Sunday Boss" back="/">
        <div className="mx-auto max-w-xl space-y-4 px-4 py-8 text-center">
          <div className="text-5xl">🏆</div>
          <h2 className="text-2xl font-black text-white">Boss already defeated</h2>
          <p className="text-sm text-slate-400">
            You already claimed this week&apos;s boss points. Come back next Sunday.
          </p>
          <button
            onClick={() => navigate('/')}
            className="rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-500"
          >
            Back to Home
          </button>
        </div>
      </Layout>
    )
  }

  if (questions.length === 0) {
    return (
      <Layout title="Sunday Boss" back="/">
        <div className="p-8 text-center text-slate-400">No boss questions available yet.</div>
      </Layout>
    )
  }

  if (done) {
    const pct = Math.round(score * 100)
    return (
      <Layout title="Sunday Boss" back="/">
        <div className="mx-auto max-w-xl space-y-4 px-4 py-8 text-center">
          <div className="text-5xl">{pct >= 80 ? '👑' : '⚔️'}</div>
          <h2 className="text-2xl font-black text-white">Boss challenge complete</h2>
          <p className="text-sm text-slate-300">Score: {pct}%</p>
          <p className="text-xs text-slate-400">
            League points granted: {40 + Math.round(score * 60)}
          </p>
          <button
            onClick={() => navigate('/')}
            className="rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-500"
          >
            Back to Home
          </button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Sunday Boss Challenge" back="/">
      <div className="px-4 pt-3 pb-1">
        <div className="mb-1 flex justify-between text-xs text-slate-500">
          <span>Q {idx + 1}/{questions.length}</span>
          <span>Boss mode</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-700">
          <div
            className="h-2 rounded-full bg-amber-500 transition-all"
            style={{ width: `${(idx / questions.length) * 100}%` }}
          />
        </div>
      </div>
      <div className="mx-auto max-w-xl px-4 py-6">
        <QuizCard
          question={questions[idx]}
          index={idx}
          total={questions.length}
          onAnswer={onAnswer}
        />
      </div>
    </Layout>
  )
}


