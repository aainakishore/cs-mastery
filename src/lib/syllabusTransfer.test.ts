import { beforeEach, describe, expect, it } from 'vitest'
import { DAILY_ENGINEERING_KEY } from './dailyEngineering'
import { clearSkill, MASTERY_KEY, normalizeMastery } from './mastery'
import { calculateSyllabusCredits, mergeSyllabusProgress, readSyllabusCredits } from './syllabusCredits'
import { makeSyllabusFile, mergeSyllabusFile, parseSyllabusFile } from './syllabusTransfer'
import { get, set } from './storage'

const solved = { problemId: 217, code: 'private answer', outcome: 'independent',
  acceptedSubmission: 'https://leetcode.com/problems/contains-duplicate/submissions/123/' }
const mastery = { skills: [{ skillId: 'java-jvm', level: 3, artifact: 'Private evidence from Java and JVM work.',
  independent: true, at: '2026-12-15T02:00:00Z' }], gates: [] }

function syncText(completed: string[], assessments = {}) {
  return JSON.stringify({ app: 'cs-mastery-syllabus', version: 1, progress: { completed, assessments } })
}

describe('syllabus progress transfer', () => {
  beforeEach(() => localStorage.clear())

  it('merges and deduplicates on both devices and leaves source work and drafts untouched', async () => {
    const daily = { attempts: [solved], draft: { problemId: 1, code: 'keep this draft' } }
    set(DAILY_ENGINEERING_KEY, daily)
    set(MASTERY_KEY, mastery)
    const file = { size: 300, text: async () => syncText(['lc:704', 'lc:217', 'lab:10005']) } as File
    expect(await mergeSyllabusFile(file)).toEqual({ added: 1, total: 6 })
    expect(await mergeSyllabusFile(file)).toEqual({ added: 0, total: 6 })
    expect(get(DAILY_ENGINEERING_KEY)).toEqual(daily)
    expect(get(MASTERY_KEY)).toEqual(mastery)
    const status = readSyllabusCredits()
    const shared = calculateSyllabusCredits({ shared: parseSyllabusFile(JSON.stringify({
      app: 'cs-mastery-syllabus', version: 1, progress: status.progress,
    })) })
    expect(shared.total).toBe(status.total)
    expect(shared.tracks.map(track => track.next?.id)).toEqual(status.tracks.map(track => track.next?.id))
    expect(shared.tracks.flatMap(track => track.checklist.filter(item => item.finished).map(item => item.id)))
      .toEqual(status.tracks.flatMap(track => track.checklist.filter(item => item.finished).map(item => item.id)))
    expect(status.progress.completed).toEqual(['lc:217', 'lc:704'])
    expect(makeSyllabusFile().name).toBe('cs-mastery-syllabus.json')
  })

  it('uses the newest assessment and carries a removal through later merges', () => {
    const old = calculateSyllabusCredits({ mastery }).progress
    const cleared = clearSkill(normalizeMastery(mastery), 'java-jvm', '2026-12-16T00:00:00Z')
    const newer = calculateSyllabusCredits({ mastery: cleared }).progress
    expect(mergeSyllabusProgress(old, newer)).toEqual(mergeSyllabusProgress(newer, old))
    const report = calculateSyllabusCredits({ mastery, shared: mergeSyllabusProgress(old, newer) })
    expect(report.total).toBe(0)
    expect(report.progress.assessments['java-jvm'].complete).toBe(false)
  })

  it('exports only stable IDs and assessment statuses, and validates the file version', async () => {
    set(DAILY_ENGINEERING_KEY, { attempts: [solved] })
    set(MASTERY_KEY, mastery)
    const reader = new FileReader()
    const text = await new Promise<string>((resolve, reject) => {
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = reject
      reader.readAsText(makeSyllabusFile())
    })
    expect(text).not.toMatch(/private answer|Private evidence|leetcode.com/)
    expect(parseSyllabusFile(text).completed).toEqual(['lc:217'])
    expect(() => parseSyllabusFile(text.replace('"version": 1', '"version": 2'))).toThrow('Unsupported')
  })
})
