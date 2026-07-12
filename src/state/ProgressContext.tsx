import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react'
import type { TopicProgress, TopicStatus, QuizAttempt } from '../content/schema'
import type { ReviewRecord } from '../lib/scheduler'
import { createDefaultReview, updateSchedule } from '../lib/scheduler'
import {
  getProgress,
  setProgress,
  getXP,
  setXP,
  getStreak,
  setStreak,
  getReviewSchedules,
  setReviewSchedules,
  getFlashcardSchedules,
  setFlashcardSchedules,
  setLastStudied,
  getFreezeTokens,
  setFreezeTokens,
  getWeeklyChestClaimedWeek,
  setWeeklyChestClaimedWeek,
  getLastFreezeConsumedOn,
  setLastFreezeConsumedOn,
} from '../lib/storage'

function resetNudgeTierOnStudy() {
  try { sessionStorage.removeItem('csm:nudgeTierFired') } catch { /* ignore */ }
}
import { topics } from '../content'
import { getCurrentWeekKey, getWeeklyLeagueStatus } from '../lib/engagement'

const DAY_MS = 24 * 60 * 60 * 1000

interface ProgressState {
  topicProgress: TopicProgress[]
  xp: number
  streak: { count: number; lastDate: string }
  freezeTokens: number
  freezeConsumedToday: boolean
  weeklyChestClaimedWeek: string | null
  reviewSchedules: Record<string, ReviewRecord>
  flashcardSchedules: Record<string, ReviewRecord>
  streakBoosted: boolean
}

type ChestRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary'

interface WeeklyChestReward {
  rarity: ChestRarity
  xp: number
  freezeTokens: number
}

interface ProgressContextValue extends ProgressState {
  isUnlocked: (topicId: string) => boolean
  getTopicProgress: (topicId: string) => TopicProgress
  markLearned: (topicId: string) => void
  recordQuizResult: (topicId: string, score: number, failedTags: string[]) => void
  markProjectComplete: (topicId: string, score: number) => void
  updateReview: (topicId: string, score: number, confidence?: number) => void
  updateFlashcard: (cardId: string, score: number) => void
  grantBonusXP: (amount: number) => void
  claimWeeklyChest: () => WeeklyChestReward | null
  grantStreakBoost: () => void
}

const ProgressContext = createContext<ProgressContextValue | null>(null)

function defaultProgress(topicId: string): TopicProgress {
  return {
    topicId,
    status: 'locked',
    xpEarned: 0,
    projectComplete: false,
    quizHistory: [],
  }
}

function computeStatuses(progress: TopicProgress[]): TopicProgress[] {
  // Sort all topics globally by order
  const sorted = [...topics].sort((a, b) => a.order - b.order)

  return sorted.map((topic) => {
    const existing = progress.find((p) => p.topicId === topic.id) ?? defaultProgress(topic.id)
    if (existing.status === 'learned') return existing

    // Materials are fully unlocked: everything can be studied in any order.
    return { ...existing, status: 'available' as TopicStatus }
  })
}

function startOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

function reconcileStreakWithFreeze(
  streak: { count: number; lastDate: string },
  freezeTokens: number,
): { streak: { count: number; lastDate: string }; freezeTokens: number; consumedFreeze: boolean } {
  if (!streak.lastDate) return { streak, freezeTokens, consumedFreeze: false }

  const last = new Date(streak.lastDate)
  if (Number.isNaN(last.getTime())) {
    return { streak: { count: 0, lastDate: '' }, freezeTokens, consumedFreeze: false }
  }

  const today = startOfDay(new Date())
  const daysBetween = Math.floor((today.getTime() - startOfDay(last).getTime()) / DAY_MS)
  if (daysBetween <= 1) return { streak, freezeTokens, consumedFreeze: false }

  const missedDays = daysBetween - 1
  if (freezeTokens >= missedDays) {
    return {
      streak: {
        ...streak,
        // Move streak anchor to yesterday so we do not consume repeatedly.
        lastDate: new Date(today.getTime() - DAY_MS).toDateString(),
      },
      freezeTokens: freezeTokens - missedDays,
      consumedFreeze: true,
    }
  }

  return {
    streak: { count: 0, lastDate: '' },
    freezeTokens: 0,
    consumedFreeze: freezeTokens > 0,
  }
}

function advanceStreak(
  streak: { count: number; lastDate: string },
  freezeTokens: number,
): {
  streak: { count: number; lastDate: string }
  freezeTokens: number
  consumedFreeze: boolean
  earnedFreeze: boolean
} {
  const reconciled = reconcileStreakWithFreeze(streak, freezeTokens)
  const today = new Date().toDateString()
  if (reconciled.streak.lastDate === today) {
    return { ...reconciled, earnedFreeze: false }
  }

  const nextCount = reconciled.streak.lastDate ? reconciled.streak.count + 1 : 1
  let nextTokens = reconciled.freezeTokens
  let earnedFreeze = false
  if (nextCount > 0 && nextCount % 5 === 0) {
    nextTokens += 1
    earnedFreeze = true
  }

  return {
    streak: { count: nextCount, lastDate: today },
    freezeTokens: nextTokens,
    consumedFreeze: reconciled.consumedFreeze,
    earnedFreeze,
  }
}

function rollWeeklyChestReward(rand: number = Math.random()): WeeklyChestReward {
  if (rand < 0.58) {
    return { rarity: 'Common', xp: 35, freezeTokens: 0 }
  }
  if (rand < 0.84) {
    return { rarity: 'Rare', xp: 60, freezeTokens: 1 }
  }
  if (rand < 0.97) {
    return { rarity: 'Epic', xp: 90, freezeTokens: 2 }
  }
  return { rarity: 'Legendary', xp: 120, freezeTokens: 2 }
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => {
    const raw = getProgress()
    const computed = computeStatuses(raw)
    const rawStreak = getStreak()
    const rawFreezeTokens = getFreezeTokens()
    const lastFreezeConsumedOn = getLastFreezeConsumedOn()
    const today = todayKey()
    const reconciled = reconcileStreakWithFreeze(rawStreak, rawFreezeTokens)
    if (
      reconciled.streak.count !== rawStreak.count ||
      reconciled.streak.lastDate !== rawStreak.lastDate
    ) {
      setStreak(reconciled.streak)
    }
    if (reconciled.freezeTokens !== rawFreezeTokens) {
      setFreezeTokens(reconciled.freezeTokens)
    }
    if (reconciled.consumedFreeze && lastFreezeConsumedOn !== today) {
      setLastFreezeConsumedOn(today)
    }

    return {
      topicProgress: computed,
      xp: getXP(),
      streak: reconciled.streak,
      freezeTokens: reconciled.freezeTokens,
      freezeConsumedToday: (reconciled.consumedFreeze && lastFreezeConsumedOn !== today) || lastFreezeConsumedOn === today,
      weeklyChestClaimedWeek: getWeeklyChestClaimedWeek(),
      reviewSchedules: getReviewSchedules(),
      flashcardSchedules: getFlashcardSchedules(),
      streakBoosted: false,
    }
  })

  const save = useCallback((next: ProgressState) => {
    setProgress(next.topicProgress)
    setXP(next.xp)
    setStreak(next.streak)
    setFreezeTokens(next.freezeTokens)
    if (next.freezeConsumedToday) {
      setLastFreezeConsumedOn(todayKey())
    }
    if (next.weeklyChestClaimedWeek) {
      setWeeklyChestClaimedWeek(next.weeklyChestClaimedWeek)
    }
    setReviewSchedules(next.reviewSchedules)
    setFlashcardSchedules(next.flashcardSchedules)
  }, [])

  const isUnlocked = useCallback(
    (topicId: string) => {
      const p = state.topicProgress.find((x) => x.topicId === topicId)
      return p ? p.status !== 'locked' : false
    },
    [state.topicProgress],
  )

  const getTopicProgress = useCallback(
    (topicId: string) =>
      state.topicProgress.find((p) => p.topicId === topicId) ?? defaultProgress(topicId),
    [state.topicProgress],
  )

  const markLearned = useCallback(
    (topicId: string) => {
      setState((prev) => {
        const updated = prev.topicProgress.map((p) =>
          p.topicId === topicId
            ? { ...p, status: 'learned' as TopicStatus, xpEarned: p.xpEarned + 20 }
            : p,
        )
        const recomputed = computeStatuses(updated)
        const newReview = { ...prev.reviewSchedules, [topicId]: createDefaultReview() }
        const streakAdvance = advanceStreak(prev.streak, prev.freezeTokens)
        const next: ProgressState = {
          ...prev,
          topicProgress: recomputed,
          xp: prev.xp + 20,
          streak: streakAdvance.streak,
          freezeTokens: streakAdvance.freezeTokens,
          freezeConsumedToday: prev.freezeConsumedToday || streakAdvance.consumedFreeze,
          reviewSchedules: newReview,
        }
        save(next)
        setLastStudied(new Date().toISOString())
        resetNudgeTierOnStudy()
        return next
      })
    },
    [save],
  )

  const recordQuizResult = useCallback(
    (topicId: string, score: number, failedTags: string[]) => {
      setState((prev) => {
        const attempt: QuizAttempt = {
          date: new Date().toISOString(),
          score,
          failedTags,
        }
        const updated = prev.topicProgress.map((p) =>
          p.topicId === topicId
            ? { ...p, quizHistory: [...p.quizHistory, attempt] }
            : p,
        )
        const next = { ...prev, topicProgress: updated }
        save(next)
        return next
      })
    },
    [save],
  )

  const markProjectComplete = useCallback(
    (topicId: string, score: number) => {
      const xpGain = Math.round(score * 0.3) // up to 30 XP for project
      setState((prev) => {
        const updated = prev.topicProgress.map((p) =>
          p.topicId === topicId
            ? { ...p, projectComplete: true, xpEarned: p.xpEarned + xpGain }
            : p,
        )
        const next = { ...prev, topicProgress: updated, xp: prev.xp + xpGain }
        save(next)
        return next
      })
    },
    [save],
  )

  const updateReview = useCallback(
    (topicId: string, score: number, confidence: number = 0.5) => {
      setState((prev) => {
        const existing =
          prev.reviewSchedules[topicId] ?? createDefaultReview()
        const updated = updateSchedule(existing, score, confidence)
        const newSchedules = { ...prev.reviewSchedules, [topicId]: updated }
        const streakAdvance = score >= 0.8
          ? advanceStreak(prev.streak, prev.freezeTokens)
          : {
            streak: prev.streak,
            freezeTokens: prev.freezeTokens,
            consumedFreeze: false,
            earnedFreeze: false,
          }
        const next = {
          ...prev,
          reviewSchedules: newSchedules,
          streak: streakAdvance.streak,
          freezeTokens: streakAdvance.freezeTokens,
          freezeConsumedToday: prev.freezeConsumedToday || streakAdvance.consumedFreeze,
        }
        save(next)
        return next
      })
    },
    [save],
  )

  const claimWeeklyChest = useCallback(() => {
    let reward: WeeklyChestReward | null = null
    setState((prev) => {
      const weekKey = getCurrentWeekKey()
      if (prev.weeklyChestClaimedWeek === weekKey) {
        return prev
      }

      const league = getWeeklyLeagueStatus()
      if (league.points < 120) {
        return prev
      }

      reward = rollWeeklyChestReward()

      const next: ProgressState = {
        ...prev,
        xp: prev.xp + reward.xp,
        freezeTokens: prev.freezeTokens + reward.freezeTokens,
        weeklyChestClaimedWeek: weekKey,
      }
      save(next)
      return next
    })
    return reward
  }, [save])

  const grantBonusXP = useCallback(
    (amount: number) => {
      const safeAmount = Math.max(0, Math.round(amount))
      if (safeAmount <= 0) return
      setState((prev) => {
        const next = { ...prev, xp: prev.xp + safeAmount }
        save(next)
        return next
      })
    },
    [save],
  )

  const updateFlashcard = useCallback(
    (cardId: string, score: number) => {
      setState((prev) => {
        const existing = prev.flashcardSchedules[cardId] ?? createDefaultReview()
        const updated = updateSchedule(existing, score)
        const newSchedules = { ...prev.flashcardSchedules, [cardId]: updated }
        const next = { ...prev, flashcardSchedules: newSchedules }
        save(next)
        return next
      })
    },
    [save],
  )

  const grantStreakBoost = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, streakBoosted: true }
      return next
    })
  }, [])

  // Sync from external import
  useEffect(() => {
    const handler = () => {
      const raw = getProgress()
      const computed = computeStatuses(raw)
      const consumedToday = getLastFreezeConsumedOn() === todayKey()
      setState((prev) => ({
        ...prev,
        topicProgress: computed,
        xp: getXP(),
        streak: getStreak(),
        freezeTokens: getFreezeTokens(),
        freezeConsumedToday: consumedToday,
        weeklyChestClaimedWeek: getWeeklyChestClaimedWeek(),
        reviewSchedules: getReviewSchedules(),
        flashcardSchedules: getFlashcardSchedules(),
      }))
    }
    window.addEventListener('csm-import', handler)
    return () => window.removeEventListener('csm-import', handler)
  }, [])

  const value: ProgressContextValue = {
    ...state,
    isUnlocked,
    getTopicProgress,
    markLearned,
    recordQuizResult,
    markProjectComplete,
    updateReview,
    updateFlashcard,
    grantBonusXP,
    claimWeeklyChest,
    grantStreakBoost,
  }

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}

