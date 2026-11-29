import { describe, expect, it } from 'vitest'
import { EMPTY, FOCUS_MS, localDay, startAttempt, revealHint, finishAttempt, selectProblem, completedToday } from '../lib/dailyEngineering'
const t = new Date(2026, 10, 30, 12).getTime()
describe('daily engineering loop', () => {
  it('starts with syllabus day one and resumes a saved draft', () => {
    const started = startAttempt(EMPTY, t)
    expect(started.draft?.problemId).toBe(217)
    expect(startAttempt(started, t + 1000)).toBe(started)
  })
  it('blocks hints before 25 minutes and caps them', () => {
    const started = startAttempt(EMPTY, t)
    expect(revealHint(started, t + FOCUS_MS - 1)).toBe(started)
    let s = started
    for (let i = 0; i < 5; i++) s = revealHint(s, t + FOCUS_MS)
    expect(s.draft?.hints).toBe(3)
  })
  it('rejects empty evidence and never calls a hinted attempt independent', () => {
    const started = startAttempt(EMPTY, t)
    expect(finishAttempt(started, 'independent', t)).toBe(started)
    const hinted = revealHint(started, t + FOCUS_MS)
    const done = finishAttempt({ ...hinted, draft: { ...hinted.draft!, code: 'my approach' } }, 'independent', t + FOCUS_MS)
    expect(done.attempts[0].outcome).toBe('assisted')
    expect(done.draft).toBeNull()
    expect(completedToday(done, new Date(t))).toBe(true)
    expect(startAttempt(done, t + FOCUS_MS)).toBe(done)
    expect(selectProblem(done.attempts).id).toBe(1)
  })
  it('allows a partial attempt and a new problem next local day', () => {
    const started = startAttempt(EMPTY, t)
    const done = finishAttempt({ ...started, draft: { ...started.draft!, code: 'Need membership' } }, 'partial', t + 300000)
    expect(done.attempts[0].outcome).toBe('partial')
    const tomorrow = new Date(2026, 11, 1, 0, 1)
    expect(localDay(tomorrow)).toBe('2026-12-01')
    expect(startAttempt(done, tomorrow.getTime()).draft?.problemId).toBe(1)
  })
})
