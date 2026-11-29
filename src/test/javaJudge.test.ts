import { describe, it, expect } from 'vitest'
import { isJudgeResult, JAVA_STARTERS } from '../lib/javaJudge'
import { PROBLEMS, EMPTY, startAttempt, finishAttempt } from '../lib/dailyEngineering'
import type { JudgeResult } from '../lib/javaJudge'
describe('Java judge evidence', () => {
  const result: JudgeResult = { problemId: 217, passed: 1, total: 1, status: 'passed', cases: [{ label: 'example', status: 'passed' }] }
  it('covers each daily problem with a method stub', () => {
    expect(PROBLEMS.every(p => JAVA_STARTERS[p.id]?.includes('class Solution'))).toBe(true)
  })
  it('rejects inconsistent or mismatched responses', () => {
    expect(isJudgeResult(result, 217)).toBe(true)
    expect(isJudgeResult(result, 1)).toBe(false)
    expect(isJudgeResult({ ...result, passed: 0 }, 217)).toBe(false)
  })
  it('stores execution evidence separately from independence', () => {
    const s = startAttempt(EMPTY)
    const finished = finishAttempt({ ...s, draft: { ...s.draft!, code: 'example' } }, 'assisted', Date.now(), result)
    expect(finished.attempts[0].testEvidence).toEqual(result)
    expect(finished.attempts[0].outcome).toBe('assisted')
  })
})
