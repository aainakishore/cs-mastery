import { get, set } from './storage'

export interface MistakeEntry {
  topicId: string
  questionId: string
  questionPrompt: string
  userAnswer: string
  correctAnswer: string
  explanation: string
  tags: string[]
  at: string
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

export function addMistakeEntry(entry: Omit<MistakeEntry, 'at'>): void {
  set(MISTAKES_KEY, [{ ...entry, at: new Date().toISOString() }, ...getMistakeEntries()].slice(0, 300))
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
