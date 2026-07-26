import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { QuizCard } from '../components/QuizCard'
import { getTopicById } from '../content'
import type { Question } from '../content/schema'
import { getDueMistakes, getMistakeNotebook, markMistakeReviewed } from '../lib/learning'
import { scoreQuestion } from '../lib/scorer'
import { showRewardBurst } from '../lib/rewards'
import { recordLearningSession } from '../lib/learningAnalytics'

interface DrillItem {
  noteId: string
  question: Question
}

function buildDrill(): DrillItem[] {
  const due = getDueMistakes(3)
  const source = due.length > 0 ? due : getMistakeNotebook().slice(0, 3)
  const items: DrillItem[] = []

  for (const note of source) {
    const topic = getTopicById(note.topicId)
    const question = topic?.questions.find((q) => q.id === note.questionId)
    if (!question) continue
    items.push({ noteId: note.id, question })
  }
  return items
}

export function WeaknessDrill() {
  const navigate = useNavigate()
  const drill = useMemo(() => buildDrill(), [])
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<unknown[]>([])
  const [done, setDone] = useState(false)

  if (drill.length === 0) {
    return (
      <Layout title="Weakness Drill" back="/mistakes">
        <div className="p-8 text-center text-slate-400">No drill items due yet. Keep quizzing to generate weak spots.</div>
      </Layout>
    )
  }

  const handleAnswer = (answer: unknown) => {
    const nextAnswers = [...answers, answer]
    setAnswers(nextAnswers)
    if (idx + 1 < drill.length) {
      setIdx((current) => current + 1)
      return
    }
    setDone(true)
  }

  if (done) {
    const results = drill.map((item, i) => scoreQuestion(item.question, answers[i]))
    const correct = results.filter((result) => result.correct).length
    const confidence = correct / drill.length

    const applyConfidence = (manualConfidence: number) => {
      const tagRollup = new Map<string, { correct: number; total: number }>()
      results.forEach((result, i) => {
        drill[i].question.tags.forEach((tag) => {
          const current = tagRollup.get(tag) ?? { correct: 0, total: 0 }
          tagRollup.set(tag, {
            correct: current.correct + (result.correct ? 1 : 0),
            total: current.total + 1,
          })
        })
      })
      recordLearningSession({
        kind: 'review',
        timeToFirstCorrectSec: null,
        tags: [...tagRollup.entries()].map(([tag, stats]) => ({
          tag,
          correct: stats.correct,
          total: stats.total,
        })),
      })

      results.forEach((result, i) => {
        const adjusted = result.correct
          ? Math.max(manualConfidence, 0.65)
          : Math.min(manualConfidence, 0.35)
        markMistakeReviewed(drill[i].noteId, adjusted)
      })

      if (correct > 0) {
        showRewardBurst({
          icon: '🧠',
          title: 'Weakness Drill Complete',
          message: `${correct}/${drill.length} corrected. Weak spots are getting stronger.`,
        })
      }
      navigate('/mistakes')
    }

    return (
      <Layout title="Weakness Drill" back="/mistakes">
        <div className="mx-auto max-w-xl space-y-4 px-4 py-8 text-center">
          <div className="text-5xl">🧠</div>
          <h2 className="text-2xl font-black text-white">Drill complete</h2>
          <p className="text-sm text-slate-300">You corrected {correct} of {drill.length} targeted mistakes.</p>
          <p className="text-xs text-slate-500">How confident do you feel now?</p>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => applyConfidence(0.35)} className="rounded-xl bg-red-700 py-3 text-xs font-bold text-white hover:bg-red-600">Low</button>
            <button onClick={() => applyConfidence(Math.max(0.55, confidence))} className="rounded-xl bg-amber-600 py-3 text-xs font-bold text-white hover:bg-amber-500">Medium</button>
            <button onClick={() => applyConfidence(Math.max(0.8, confidence))} className="rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-500">High</button>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="2-min Weakness Drill" back="/mistakes">
      <div className="px-4 pt-3 pb-1">
        <div className="mb-1 flex justify-between text-xs text-slate-500">
          <span>Targeted weak spots</span>
          <span>{idx + 1}/{drill.length}</span>
        </div>
      </div>
      <div className="mx-auto max-w-xl px-4 py-6">
        <QuizCard
          question={drill[idx].question}
          index={idx}
          total={drill.length}
          onAnswer={handleAnswer}
        />
      </div>
    </Layout>
  )
}

