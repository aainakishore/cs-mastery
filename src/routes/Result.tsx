import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { getNextTopic, getTopicById } from '../content'
import { Confetti } from '../components/Confetti'
import { Layout } from '../components/Layout'
import { explainWrongAnswer, isLocalAIAvailable } from '../lib/localAI'
import { getDailyQuestCompletion, getWeeklyLeagueStatus } from '../lib/engagement'
import { showRewardBurst } from '../lib/rewards'
import { saveTransferReflection } from '../lib/learning'

interface MissedQuestionSummary {
  question: string
  correctAnswer: string
  userAnswer: string
  explanation: string
}

interface LocationState {
  passed: boolean
  score: number
  failedTags?: string[]
  missedQuestions?: MissedQuestionSummary[]
}

export function Result() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state ?? {}) as LocationState
  const { passed = false, score = 0, failedTags = [], missedQuestions = [] } = state
  const [aiAvailable, setAiAvailable] = useState(false)
  const [loadingIdx, setLoadingIdx] = useState<number | null>(null)
  const [aiExplanations, setAiExplanations] = useState<Record<number, string>>({})
  const [transferResponse, setTransferResponse] = useState('')
  const [transferSaved, setTransferSaved] = useState(false)
  const [showModel, setShowModel] = useState(false)

  const topic = id ? getTopicById(id) : undefined
  const next = id ? getNextTopic(id) : undefined
  const pct = Math.round(score * 100)
  const daily = getDailyQuestCompletion()
  const weekly = getWeeklyLeagueStatus()
  const transferPrompt = `Where would you apply ${topic?.title ?? 'this concept'} in a real system, and why is it better than a naive approach?`
  const transferModelAnswer = `Use ${topic?.title ?? 'this concept'} when the workload or constraints make the naive approach unreliable. State the context, the key tradeoff it improves, and one concrete example input/output.`

  useEffect(() => {
    let mounted = true
    isLocalAIAvailable().then((available) => {
      if (mounted) setAiAvailable(available)
    })
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    if (!passed) return
    showRewardBurst({
      icon: '✨',
      title: 'Quiz Win',
      message: 'Momentum locked in. Keep going while the concept is fresh.',
      xp: 20,
    })
  }, [passed])

  const requestAiExplanation = async (missed: MissedQuestionSummary, idx: number) => {
    setLoadingIdx(idx)
    try {
      const response = await explainWrongAnswer(
        missed.question,
        missed.correctAnswer,
        missed.userAnswer,
        missed.explanation,
      )
      setAiExplanations((current) => ({ ...current, [idx]: response }))
    } catch {
      setAiExplanations((current) => ({
        ...current,
        [idx]: 'Could not reach local AI. Verify your local model server and try again.',
      }))
    } finally {
      setLoadingIdx(null)
    }
  }

  const saveTransfer = () => {
    if (!topic || !transferResponse.trim()) return
    saveTransferReflection(topic.id, transferPrompt, transferResponse.trim())
    setTransferSaved(true)
  }

  return (
    <Layout title={passed ? 'You passed! 🎉' : 'Result'} back={`/topic/${id}`}>
      <Confetti active={passed} />
      <div className="flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-sm w-full space-y-6 mt-4">
          <div className="text-6xl">{passed ? '🎉' : '😅'}</div>
          <div>
            <h1 className="text-3xl font-black mb-1" style={{ color: 'var(--text-primary)' }}>{passed ? 'You passed! 🎉' : 'Not quite'}</h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{topic?.title}</p>
          </div>
          <div className={`rounded-2xl p-4 ${passed ? 'bg-emerald-900/40 border border-emerald-600' : 'bg-red-900/30 border border-red-600'}`}>
            <div className="text-4xl font-black text-white">{pct}%</div>
            <div className={`text-sm font-semibold ${passed ? 'text-emerald-300' : 'text-red-300'}`}>
              {passed ? '+20 XP earned! 🌟' : 'Need ≥ 80% to pass'}
            </div>
          </div>
          <div className="rounded-2xl border border-indigo-700/40 bg-indigo-900/20 p-3 text-left">
            <p className="text-xs uppercase tracking-wider text-indigo-300 font-bold">Session Reward</p>
            <p className="text-sm text-indigo-100 mt-1">
              Daily quests: {daily.completed}/{daily.total} complete
            </p>
            <p className="text-xs text-indigo-200 mt-1">
              Weekly league: {weekly.tier} ({weekly.points} pts)
            </p>
          </div>
          <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-3 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Transfer mini-task</p>
            <p className="mt-1 text-xs text-slate-200">{transferPrompt}</p>
            <textarea
              value={transferResponse}
              onChange={(event) => setTransferResponse(event.target.value)}
              placeholder="Write 2-4 lines..."
              className="mt-2 h-24 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                onClick={saveTransfer}
                disabled={!transferResponse.trim()}
                className="rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-cyan-500 disabled:opacity-45"
              >
                {transferSaved ? 'Saved' : 'Save reflection'}
              </button>
              <button
                onClick={() => setShowModel((current) => !current)}
                className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-600"
              >
                {showModel ? 'Hide model answer' : 'Show model answer'}
              </button>
            </div>
            {showModel && <p className="mt-2 text-xs text-slate-300">{transferModelAnswer}</p>}
          </div>
          {passed ? (
            <div className="space-y-3">
              {next && (
                <button onClick={() => navigate(`/topic/${next.id}`)} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold">
                  Next: {next.title} →
                </button>
              )}
              <button onClick={() => navigate(`/project/${id}`)} className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 py-3 rounded-xl font-semibold">
                🧠 Try Project
              </button>
              <button onClick={() => navigate('/')} className="w-full text-slate-400 hover:text-slate-200 py-2 text-sm">
                Back to Home
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {failedTags.length > 0 && (
                <div className="bg-slate-800 rounded-xl p-3 text-left">
                  <p className="text-slate-400 text-xs mb-1">Concepts to revisit:</p>
                  <div className="flex flex-wrap gap-1">
                    {failedTags.map((tag) => (
                      <span key={tag} className="bg-red-900/50 text-red-300 text-xs px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                </div>
              )}
              {missedQuestions.length > 0 && (
                <div className="space-y-2 text-left">
                  {missedQuestions.map((missed, idx) => (
                    <div
                      key={`${missed.question}-${idx}`}
                      className="rounded-xl border border-slate-700 bg-slate-900/60 p-3"
                    >
                      <p className="text-xs font-semibold text-slate-200">{missed.question}</p>
                      <p className="mt-1 text-xs text-slate-400">Your answer: {missed.userAnswer}</p>
                      <p className="text-xs text-emerald-300">Correct answer: {missed.correctAnswer}</p>
                      <p className="mt-2 text-xs text-slate-300">{missed.explanation}</p>

                      {aiAvailable && (
                        <div className="mt-2">
                          {!aiExplanations[idx] ? (
                            <button
                              onClick={() => void requestAiExplanation(missed, idx)}
                              disabled={loadingIdx === idx}
                              className="rounded-lg bg-indigo-600 px-2 py-1 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                            >
                              {loadingIdx === idx ? 'Generating...' : 'AI explain this miss'}
                            </button>
                          ) : (
                            <p className="rounded-lg border border-indigo-700/50 bg-indigo-900/30 p-2 text-xs text-indigo-100">
                              {aiExplanations[idx]}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <button onClick={() => navigate(`/topic/${id}`)} className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 py-3 rounded-xl font-semibold">📖 Back to Guide</button>
              <button onClick={() => navigate(`/quiz/${id}`)} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold">Retry Quiz →</button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
