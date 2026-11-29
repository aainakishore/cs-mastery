import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProgress } from '../state/ProgressContext'
import { getDueTopicIds } from '../lib/scheduler'
import { getTopicById, topics } from '../content'
import { scoreQuiz } from '../lib/scorer'
import { QuizCard } from '../components/QuizCard'
import { FlashcardDeck } from '../components/FlashcardDeck'
import { Layout } from '../components/Layout'
import type { Question } from '../content/schema'
import { recordEngagementEvent } from '../lib/engagement'

type QueueItem =
  | { kind: 'topic'; topicId: string }
  | { kind: 'flashcards'; topicId: string }

function buildQueue(
  reviewSchedules: Record<string, unknown>,
  flashcardSchedules: Record<string, unknown>,
): QueueItem[] {
  const dueTopics = getDueTopicIds(reviewSchedules as never)
  const dueCards = getDueTopicIds(flashcardSchedules as never)

  // Unique topic IDs that have due flashcards
  const dueFlashcardTopics = [...new Set(
    dueCards.map((cardId) => {
      // cardId format: topicId + '-fc*'
      const topic = topics.find((t) => t.flashcards.some((fc) => fc.id === cardId))
      return topic?.id
    }).filter(Boolean) as string[],
  )]

  const items: QueueItem[] = []
  dueTopics.forEach((id) => items.push({ kind: 'topic', topicId: id }))
  dueFlashcardTopics.forEach((id) => items.push({ kind: 'flashcards', topicId: id }))
  return items
}

export function Review() {
  const navigate = useNavigate()
  const { reviewSchedules, flashcardSchedules, updateReview, updateFlashcard } = useProgress()
  const [queue] = useState<QueueItem[]>(() => buildQueue(reviewSchedules, flashcardSchedules))
  const [queueIdx, setQueueIdx] = useState(0)
  const [answers, setAnswers] = useState<unknown[]>([])
  const [questionIdx, setQuestionIdx] = useState(0)
  const [pendingReview, setPendingReview] = useState<{ topicId: string; score: number } | null>(null)

  const activeTopic=queue[queueIdx]?getTopicById(queue[queueIdx].topicId):undefined
  const questions:Question[]=useMemo(()=>activeTopic?[...activeTopic.questions].sort(()=>Math.random()-0.5).slice(0,5):[],[activeTopic,queueIdx])

  if (queue.length === 0) {
    return (
      <Layout title="Review" back="/">
        <div className="flex flex-col items-center justify-center gap-4 p-10 text-center text-white">
          <div className="text-5xl">🎯</div>
          <h2 className="text-2xl font-black">All caught up!</h2>
          <p className="text-slate-400">Nothing due for review right now. Check back tomorrow.</p>
          <button onClick={() => navigate('/')} className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold">
            Home
          </button>
        </div>
      </Layout>
    )
  }

  if (queueIdx >= queue.length) {
    return (
      <Layout title="Review" back="/">
        <div className="flex flex-col items-center justify-center gap-4 p-10 text-center text-white">
          <div className="text-5xl">✅</div>
          <h2 className="text-2xl font-black">Review complete!</h2>
          <p className="text-slate-400">Great work. See you next time.</p>
          <button onClick={() => navigate('/')} className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold">
            Home
          </button>
        </div>
      </Layout>
    )
  }

  const item = queue[queueIdx]
  const topic = getTopicById(item.topicId)
  if (!topic) {
    setQueueIdx((i) => i + 1)
    return null
  }

  const advance = () => {
    setAnswers([])
    setQuestionIdx(0)
    setQueueIdx((i) => i + 1)
  }

  if (item.kind === 'flashcards') {
    const dueCards = topic.flashcards.filter((fc) => {
      const sched = flashcardSchedules[fc.id]
      return !sched || new Date(sched.dueAt) <= new Date()
    })
    return (
      <Layout title={`Flashcards — ${topic.title}`} back="/">
        <div className="text-right text-slate-400 text-xs px-4 pt-2">{queueIdx + 1}/{queue.length}</div>
        <div className="max-w-xl mx-auto px-4 py-4">
          <FlashcardDeck
            cards={dueCards}
            onComplete={(results) => {
              results.forEach(({ cardId, score }) => updateFlashcard(cardId, score))
              recordEngagementEvent({ type: 'flashcardsCompleted', topicId: topic.id })
              if (queueIdx + 1 >= queue.length) {
                recordEngagementEvent({ type: 'reviewCompleted', topicId: topic.id })
              }
              advance()
            }}
          />
        </div>
      </Layout>
    )
  }

  if (questions.length === 0) {
    advance()
    return null
  }

  const handleAnswer = (answer: unknown) => {
    const newAnswers = [...answers, answer]
    setAnswers(newAnswers)
    if (questionIdx + 1 < questions.length) {
      setQuestionIdx((i) => i + 1)
    } else {
      const result = scoreQuiz(questions, newAnswers)
      setPendingReview({ topicId: topic.id, score: result.score })
    }
  }

  if (pendingReview) {
    const submitConfidence = (confidence: number) => {
      updateReview(pendingReview.topicId, pendingReview.score, confidence)
      if (queueIdx + 1 >= queue.length) {
        recordEngagementEvent({ type: 'reviewCompleted', topicId: pendingReview.topicId })
      }
      setPendingReview(null)
      advance()
    }

    return (
      <Layout title={`Review — ${topic.title}`} back="/">
        <div className="mx-auto max-w-xl space-y-4 px-4 py-8 text-center">
          <div className="text-4xl">🧠</div>
          <h2 className="text-2xl font-black text-white">How confident are you now?</h2>
          <p className="text-sm text-slate-300">
            This helps schedule the next review at the right time.
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => submitConfidence(0.35)} className="rounded-xl bg-red-700 py-3 text-xs font-bold text-white hover:bg-red-600">Low</button>
            <button onClick={() => submitConfidence(0.6)} className="rounded-xl bg-amber-600 py-3 text-xs font-bold text-white hover:bg-amber-500">Medium</button>
            <button onClick={() => submitConfidence(0.9)} className="rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-500">High</button>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title={`Review — ${topic.title}`} back="/">
      <div className="px-4 pt-3 pb-1">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Q {questionIdx + 1}/{questions.length}</span>
          <span>Item {queueIdx + 1}/{queue.length}</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div
            className="bg-indigo-500 h-2 rounded-full transition-all"
            style={{ width: `${(questionIdx / questions.length) * 100}%` }}
          />
        </div>
      </div>
      <div className="max-w-xl mx-auto px-4 py-6">
        <QuizCard
          question={questions[questionIdx]}
          index={questionIdx}
          total={questions.length}
          onAnswer={handleAnswer}
        />
      </div>
    </Layout>
  )
}

