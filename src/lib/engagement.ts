import { get, set } from './storage'
import { localDay } from './dailyEngineering'

export type EngagementEventType =
  | 'topicVisited'
  | 'quizCompleted'
  | 'flashcardsCompleted'
  | 'reviewCompleted'
  | 'practiceCompleted'
  | 'bossChallengeCompleted'

export interface EngagementEvent {
  type: EngagementEventType
  topicId?: string
  passed?: boolean
  score?: number
  at: string
}

interface Quest {
  id: string
  title: string
  description: string
  route: string
  count: number
  target: number
}

export interface DailyQuestCompletion {
  completed: number
  total: number
  done: boolean
  quests: Quest[]
  nextQuest?: Quest
}

export interface WeeklyLeagueStatus {
  tier: string
  points: number
  nextTierAt: number | null
}

export interface WeeklyChestStatus {
  unlocked: boolean
  claimed: boolean
}

const EVENTS_KEY = 'engagementEvents'
const LAST_PATH_KEY = 'lastPath'

function dayKey(date = new Date()): string {
  return localDay(date)
}

export function getCurrentWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

function events(): EngagementEvent[] {
  return get<EngagementEvent[]>(EVENTS_KEY) ?? []
}

export function recordEngagementEvent(event: Omit<EngagementEvent, 'at'>): void {
  if (event.type === 'bossChallengeCompleted' && hasCompletedBossChallengeThisWeek()) return
  set(EVENTS_KEY, [{ ...event, at: new Date().toISOString() }, ...events()].slice(0, 500))
}

export function setLastPath(path: string): void {
  set(LAST_PATH_KEY, path)
}

export function getLastPath(): string | null {
  return get<string>(LAST_PATH_KEY)
}

export function getHoursSinceLastStudy(now = Date.now()): number {
  const lastStudied = get<string>('lastStudied')
  if (!lastStudied) return 48
  const elapsed = now - new Date(lastStudied).getTime()
  return Math.max(0, elapsed / (1000 * 60 * 60))
}

export function hasCompletedBossChallengeThisWeek(): boolean {
  const week = getCurrentWeekKey()
  return events().some((event) =>
    event.type === 'bossChallengeCompleted' &&
    event.passed === true &&
    getCurrentWeekKey(new Date(event.at)) === week,
  )
}

export function getDailyQuestCompletion(): DailyQuestCompletion {
  const today = dayKey()
  const todayEvents = events().filter((event) => dayKey(new Date(event.at)) === today)
  const quizWins = todayEvents.filter((event) => event.type === 'quizCompleted' && event.passed).length
  const reviews = todayEvents.filter((event) => event.type === 'reviewCompleted').length
  const cards = todayEvents.filter((event) => event.type === 'flashcardsCompleted').length
  const visitedTopic = todayEvents.filter(event => event.type === 'topicVisited').length
  const quests: Quest[] = [
    { id: 'quiz', title: 'Pass one quiz', description: 'Turn one topic into a win.', route: '/library', count: quizWins, target: 1 },
    { id: 'review', title: 'Clear review', description: 'Keep spaced repetition warm.', route: '/review', count: reviews, target: 1 },
    { id: 'cards', title: 'Run flashcards', description: 'Rehearse recall before it fades.', route: '/review', count: cards, target: 1 },
    { id: 'visit', title: 'Open one topic guide', description: 'Touch one concept to restart learning context.', route: '/library', count: visitedTopic, target: 1 },
  ]
  const completed = quests.filter((quest) => quest.count >= quest.target).length
  return {
    completed,
    total: quests.length,
    done: completed === quests.length,
    quests,
    nextQuest: quests.find((quest) => quest.count < quest.target),
  }
}

export function getWeeklyLeagueStatus(): WeeklyLeagueStatus {
  const week = getCurrentWeekKey()
  const weekEvents = events().filter((event) => getCurrentWeekKey(new Date(event.at)) === week)
  const points = weekEvents.reduce((sum, event) => {
    if (event.type === 'quizCompleted') return sum + (event.passed ? 30 : 8)
    if (event.type === 'reviewCompleted') return sum + 20
    if (event.type === 'flashcardsCompleted') return sum + 12
    if (event.type === 'practiceCompleted') return sum + 18
    if (event.type === 'bossChallengeCompleted') return sum + (event.passed ? 40 + Math.round((event.score ?? 0) * 60) : 0)
    return sum + 3
  }, 0)
  if (points >= 300) return { tier: 'Diamond', points, nextTierAt: null }
  if (points >= 200) return { tier: 'Gold', points, nextTierAt: 300 }
  if (points >= 120) return { tier: 'Silver', points, nextTierAt: 200 }
  return { tier: 'Bronze', points, nextTierAt: 120 }
}

export function getWeeklyChestStatus(claimedWeek: string | null = null): WeeklyChestStatus {
  const currentWeek = getCurrentWeekKey()
  return {
    unlocked: getWeeklyLeagueStatus().points >= 120 && claimedWeek !== currentWeek,
    claimed: claimedWeek === currentWeek,
  }
}
