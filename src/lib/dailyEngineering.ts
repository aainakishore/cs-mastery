// A deliberately small, independent practice loop. No XP or mastery claims.
import { submissionLink } from './leetcodeSubmission'
import type { JudgeResult } from './javaJudge'
export const PROBLEMS = [
  { id: 217, slug: 'contains-duplicate', title: 'Contains Duplicate', pattern: 'Hashing', prompt: 'An identity enters a checkpoint. Return true if any integer appears twice; otherwise false.', example: '[4, 2, 7, 1, 7] → true', constraint: 'One pass, expected O(n) time and O(n) space.', hints: ['What information from earlier arrivals matters?', 'You only need membership, not positions.', 'Which Java collection supports expected constant-time membership?'] },
  { id: 1, slug: 'two-sum', title: 'Two Sum', pattern: 'Hashing', prompt: 'Return two distinct indices whose values add to the target. Assume exactly one solution.', example: '[2, 7, 11, 15], target 9 → [0, 1]', constraint: 'Try expected O(n) time.', hints: ['For a value x, what partner is missing?', 'What information can you keep from previous indices?', 'Look for the complement before storing the current index.'] },
  { id: 242, slug: 'valid-anagram', title: 'Valid Anagram', pattern: 'Strings', prompt: 'Determine whether two strings contain the same characters with the same frequencies.', example: 'anagram, nagaram → true', constraint: 'Aim for linear time for lowercase English letters.', hints: ['Order is irrelevant.', 'Which quantity must agree for every letter?', 'Consider a fixed-size frequency array.'] },
  { id: 125, slug: 'valid-palindrome', title: 'Valid Palindrome', pattern: 'Two pointers', prompt: 'Ignore non-alphanumeric characters and case. Determine if the remaining string is a palindrome.', example: 'A man, a plan, a canal: Panama → true', constraint: 'Try O(n) time and O(1) auxiliary space.', hints: ['Compare opposite ends.', 'Move past characters that do not count.', 'What condition stops the two pointers?'] },
  { id: 283, slug: 'move-zeroes', title: 'Move Zeroes', pattern: 'Arrays', prompt: 'Move all zeros to the end in place while preserving the order of nonzero values.', example: '[0, 1, 0, 3, 12] → [1, 3, 12, 0, 0]', constraint: 'Use O(n) time and O(1) auxiliary space.', hints: ['Where should the next nonzero value go?', 'Separate the read position from the write position.', 'Fill the remaining suffix with zeros.'] },
  { id: 704, slug: 'binary-search', title: 'Binary Search', pattern: 'Binary search', prompt: 'Find the index of a target in an ascending array of distinct integers, or return -1.', example: '[-1, 0, 3, 5, 9, 12], target 9 → 4', constraint: 'Use O(log n) time.', hints: ['Which half cannot contain the target?', 'Maintain an interval that could still contain it.', 'Ensure each update shrinks the interval.'] },
  { id: 20, slug: 'valid-parentheses', title: 'Valid Parentheses', pattern: 'Stack', prompt: 'Determine if brackets are closed in the correct order and match by type.', example: '([{}]) → true; ([)] → false', constraint: 'Aim for O(n) time.', hints: ['The most recent unclosed bracket matters first.', 'Which structure is last-in, first-out?', 'Check for empty stack and mismatched type before removing.'] },
  { id: 206, slug: 'reverse-linked-list', title: 'Reverse Linked List', pattern: 'Linked lists', prompt: 'Reverse a singly linked list and return its new head.', example: '1 → 2 → 3 → null becomes 3 → 2 → 1 → null', constraint: 'Try O(n) time and O(1) auxiliary space.', hints: ['Changing a link can lose the rest of the list.', 'Save the next node before changing the link.', 'Track previous, current and next.'] },
] as const

export const DAILY_ENGINEERING_KEY = 'dailyEngineeringV1'

export type Outcome = 'independent' | 'assisted' | 'partial'
export interface Attempt {
  problemId: number
  day: string
  code: string
  outcome: Outcome
  hints: number
  startedAt: number
  finishedAt: number
  testEvidence?: JudgeResult
  acceptedSubmission?: string
}
export interface Draft {
  problemId: number
  code: string
  hints: number
  startedAt: number
}
export interface PracticeState {
  draft: Draft | null
  attempts: Attempt[]
}
export const EMPTY: PracticeState = { draft: null, attempts: [] }
export const FOCUS_MS = 25 * 60 * 1000

export function localDay(date = new Date()): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
export function selectProblem(attempts: Attempt[], now = new Date()) {
  // Prefer problems not attempted today, then unseen globally, then least recently used.
  const todayIds = new Set(attempts.filter(a=>a.day===localDay(now)).map(a=>a.problemId))
  const fresh = PROBLEMS.filter(p=>!todayIds.has(p.id))
  const pool = fresh.length ? fresh : [...PROBLEMS]
  // First cover the sequence; then revisit the least recently attempted problem.
  const unseen = pool.find(p => !attempts.some(a => a.problemId === p.id))
  if (unseen) return unseen
  const last = (id: number) => Math.max(0, ...attempts.filter(a => a.problemId === id).map(a => a.finishedAt))
  return [...pool].sort((a, b) => last(a.id) - last(b.id))[0]
}
export function completedToday(state: PracticeState, now = new Date()) {
  return state.attempts.some(a => a.day === localDay(now))
}
export function startAttempt(state: PracticeState, now = Date.now(), problemId?:number): PracticeState {
  if (state.draft || (problemId!==undefined && !PROBLEMS.some(p=>p.id===problemId))) return state
  // The daily goal is a minimum, not a limit. Keep a single active draft.
  const startedAt = Math.max(now, ...state.attempts.map(a=>a.startedAt+1))
  return { ...state, draft: { problemId: problemId??selectProblem(state.attempts,new Date(now)).id, startedAt, code: '', hints: 0 } }
}
export function revealHint(state: PracticeState, now = Date.now()): PracticeState {
  const d = state.draft
  if (!d || now - d.startedAt < FOCUS_MS || d.hints >= 3) return state
  return { ...state, draft: { ...d, hints: d.hints + 1 } }
}
export function finishAttempt(state: PracticeState, outcome: Outcome, now = Date.now(), testEvidence?: JudgeResult, acceptedURL?: string): PracticeState {
  const d = state.draft
  if (!d || !d.code.trim() || state.attempts.some(a=>a.startedAt===d.startedAt)) return state
  const problem = PROBLEMS.find(p => p.id === d.problemId)
  const accepted = acceptedURL && problem && outcome !== 'partial' ? submissionLink(acceptedURL, problem.slug) : null
  return { draft: null, attempts: [...state.attempts, {
    ...d, day: localDay(new Date(now)), finishedAt: Math.max(now,d.startedAt),
    ...(accepted ? { acceptedSubmission: accepted } : {}),
    ...(testEvidence?.problemId === d.problemId ? { testEvidence } : {}),
    outcome: outcome === 'independent' && d.hints > 0 ? 'assisted' : outcome,
  }] }
}
