import { get, set } from './storage'

interface TagSessionStat {
  tag: string
  correct: number
  total: number
}

interface LearningSession {
  kind: 'quiz' | 'review' | 'practice' | 'weakness'
  timeToFirstCorrectSec: number | null
  tags: TagSessionStat[]
  at: string
}

export interface LearningAnalyticsSummary {
  avgTimeToFirstCorrectSec: number | null
  correctionRateByTag: { tag: string; rate: number; total: number }[]
}

const KEY = 'learningSessions'

function sessions(): LearningSession[] {
  return get<LearningSession[]>(KEY) ?? []
}

export function recordLearningSession(session: Omit<LearningSession, 'at'>): void {
  set(KEY, [{ ...session, at: new Date().toISOString() }, ...sessions()].slice(0, 300))
}

export function getLearningAnalyticsSummary(days = 7): LearningAnalyticsSummary {
  const since = Date.now() - days * 24 * 60 * 60 * 1000
  const recent = sessions().filter((session) => new Date(session.at).getTime() >= since)
  const firstCorrect = recent
    .map((session) => session.timeToFirstCorrectSec)
    .filter((value): value is number => typeof value === 'number')
  const tagStats = new Map<string, { correct: number; total: number }>()

  recent.forEach((session) => {
    session.tags.forEach((tag) => {
      const current = tagStats.get(tag.tag) ?? { correct: 0, total: 0 }
      tagStats.set(tag.tag, {
        correct: current.correct + tag.correct,
        total: current.total + tag.total,
      })
    })
  })

  return {
    avgTimeToFirstCorrectSec: firstCorrect.length
      ? Math.round(firstCorrect.reduce((sum, value) => sum + value, 0) / firstCorrect.length)
      : null,
    correctionRateByTag: [...tagStats.entries()]
      .map(([tag, stat]) => ({ tag, rate: stat.total ? stat.correct / stat.total : 0, total: stat.total }))
      .sort((a, b) => a.rate - b.rate || b.total - a.total),
  }
}
