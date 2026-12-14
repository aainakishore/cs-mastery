import { describe, expect, it } from 'vitest'
import { calculateSyllabusCredits, syllabusCreditTarget } from './syllabusCredits'
import { ENGINEERING_LABS } from './engineeringBank'
import { TRACKS } from './masteryCurriculum'

const url = 'https://leetcode.com/problems/contains-duplicate/submissions/123/'
const accepted = { problemId: 217, code: 'solution', outcome: 'independent', acceptedSubmission: url }
const passing = (problemId: number, names: readonly string[]) => ({
  problemId, status: 'passed', passed: names.length, total: names.length,
  cases: names.map(label => ({ label, status: 'passed' })),
})

function labEvidence(id: number) {
  const lab = ENGINEERING_LABS.find(lab => lab.id === id)!
  return { labId: id, source: 'solution', notes: 'Implementation and edge cases covered.', usedHelp: false,
    startedAt: 1, finishedAt: 2, result: passing(id, lab.caseNames) }
}

describe('syllabus jade coins', () => {
  it('counts distinct saved eligible solutions and ignores partial, mismatched and off-syllabus records', () => {
    const report = calculateSyllabusCredits({ daily: { attempts: [
      accepted, accepted,
      { ...accepted, problemId: 1, acceptedSubmission: 'https://leetcode.com/problems/contains-duplicate/submissions/4/' },
      { ...accepted, problemId: 206, outcome: 'partial', acceptedSubmission: 'https://leetcode.com/submissions/detail/4/' },
      { ...accepted, problemId: 99999, acceptedSubmission: 'https://leetcode.com/submissions/detail/5/' },
      { ...accepted, problemId: 704, acceptedSubmission: undefined, testEvidence: passing(704, ['a', 'b', 'c', 'd']) },
    ] } })
    expect(report.total).toBe(2)
    expect(report.tracks.find(track => track.id === 'dsa')?.exerciseTotal).toBe(2)
    expect(calculateSyllabusCredits({}).total).toBe(0)
  })

  it('lists precise routes and chooses unfinished eligible work for each track', () => {
    const fresh = calculateSyllabusCredits({})
    expect(fresh.tracks.every(track => track.next?.potential && track.next.href)).toBe(true)
    const dsa = fresh.tracks.find(track => track.id === 'dsa')!
    expect(dsa.next).toMatchObject({ id: 'lc:217', href: '/?problem=217' })
    expect(dsa.checklist.filter(item => item.kind === 'exercise')).toHaveLength(12)
    const withSaved = calculateSyllabusCredits({ daily: { attempts: [accepted] } })
    const completed = withSaved.tracks.find(track => track.id === 'dsa')!
    expect(completed.checklist.find(item => item.id === 'lc:217')?.finished).toBe(true)
    expect(completed.next).toMatchObject({ id: 'lc:1', href: '/?problem=1' })
    expect(withSaved.tracks.flatMap(track => track.checklist).some(item => item.id === 'lab:10005')).toBe(false)
  })

  it('deduplicates the same named lab across Engineering and Interview, and excludes a project fragment', () => {
    const lab = ENGINEERING_LABS[0]
    const report = calculateSyllabusCredits({
      engineering: { evidence: [labEvidence(lab.id), labEvidence(10005)] },
      interview: { sessions: [{
        id: 'lab-run', roundKey: `machine:${lab.id}`, startedAt: 1, deadline: 1 + lab.minutes * 60000,
        source: 'solution', answer: '', followAnswer: '', usedHelp: false, lockedAt: 2, completedAt: 3,
        reflection: 'Check eviction, replacement and capacity.', ratings: [2, 2, 2, 2],
        result: passing(lab.id, lab.caseNames),
      }] },
    })
    expect(report.total).toBe(1)
    expect(report.tracks.find(track => track.id === 'lld')?.exerciseTotal).toBe(1)
  })

  it('applies the seven PDF minima and does not double-count exercise and assessment credit', () => {
    const skills = TRACKS.flatMap(track => track.skills.map(skill => ({
      skillId: skill.id, level: skill.target, artifact: 'Documented implementation and analysis.', independent: true, at: '2026-12-14',
    })))
    const mastery = { skills }
    const report = calculateSyllabusCredits({ mastery, daily: { attempts: [accepted] } })
    expect(syllabusCreditTarget).toBe(51)
    expect(report.tracks.map(track => track.coins)).toEqual([15, 10, 7, 5, 6, 4, 4])
    expect(report.total).toBe(51)
    expect(report.total).toBe(calculateSyllabusCredits({ mastery }).total)
  })
})
