import { get, set } from './storage'

export interface MistakeEntry {
  id: string
  topicId: string
  questionId: string
  questionPrompt: string
  userAnswer: string
  correctAnswer: string
  explanation: string
  tags: string[]
  at: string
  dueAt: string
  reviews: number
  confidence: number
}

export interface TransferReflection {
  topicId: string
  prompt: string
  response: string
  at: string
}

const MISTAKES_KEY = 'mistakes'
const TRANSFERS_KEY = 'transferReflections'

export function getMistakeEntries(): MistakeEntry[] {
  return get<MistakeEntry[]>(MISTAKES_KEY) ?? []
}

export function getMistakeNotebook(): MistakeEntry[] {
  return getMistakeEntries().sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
}

export function getDueMistakes(limit = 5): MistakeEntry[] {
  const now = Date.now()
  return getMistakeNotebook()
    .filter((entry) => new Date(entry.dueAt).getTime() <= now)
    .slice(0, limit)
}

export function addMistakeEntry(entry: Omit<MistakeEntry, 'id' | 'at' | 'dueAt' | 'reviews' | 'confidence'>): void {
  const now = new Date().toISOString()
  const fullEntry: MistakeEntry = {
    ...entry,
    id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
    at: now,
    dueAt: now,
    reviews: 0,
    confidence: 0,
  }
  set(MISTAKES_KEY, [fullEntry, ...getMistakeEntries()].slice(0, 300))
}

export function markMistakeReviewed(id: string, confidence: number): void {
  const reviewedAt = new Date().toISOString()
  const nextDueMs = confidence >= 0.8 ? 7 : confidence >= 0.55 ? 3 : 1
  const nextDueAt = new Date(Date.now() + nextDueMs * 24 * 60 * 60 * 1000).toISOString()
  set(
    MISTAKES_KEY,
    getMistakeEntries().map((entry) =>
      entry.id === id
        ? { ...entry, confidence, reviews: (entry.reviews ?? 0) + 1, dueAt: nextDueAt, at: reviewedAt }
        : entry,
    ),
  )
}

export function getTopMisconceptionsThisWeek(limit = 5): { tag: string; count: number }[] {
  const since = Date.now() - 7 * 24 * 60 * 60 * 1000
  const counts = new Map<string, number>()
  for (const mistake of getMistakeEntries()) {
    if (new Date(mistake.at).getTime() < since) continue
    mistake.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1))
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export function saveTransferReflection(topicId: string, prompt: string, response: string): void {
  const entries = get<TransferReflection[]>(TRANSFERS_KEY) ?? []
  set(TRANSFERS_KEY, [{ topicId, prompt, response, at: new Date().toISOString() }, ...entries].slice(0, 100))
}
