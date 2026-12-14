import { DAILY_ENGINEERING_KEY, PROBLEMS, type PracticeState } from './dailyEngineering'
import { ENGINEERING_KEY, normalizeEngineering } from './engineeringLab'
import { INTERVIEW_KEY, normalizeInterview } from './interviewEngine'
import { submissionLink } from './leetcodeSubmission'
import { dailyEvidence, MASTERY_KEY, normalizeMastery, readiness } from './mastery'
import { TRACKS } from './masteryCurriculum'
import { get, subscribeStoredKeys } from './storage'
import { REQUIREMENTS } from './syllabusCurriculum'

export const syllabusCreditTarget = TRACKS.reduce((total, track) => total + track.minimum, 0)

// A problem listed twice in the PDF still represents one exercise. Use its first listed skill.
const problemSkills = new Map<number, string>()
for (const requirement of REQUIREMENTS) {
  for (const number of requirement.problems ?? []) {
    if (!problemSkills.has(number)) problemSkills.set(number, requirement.skill)
  }
}

// PDF pp. 6–7. Simulator judge IDs are internal, while the keys below identify the syllabus problems.
const interviewProblems = new Map([['dsa:11001', 128], ['dsa:11002', 560], ['dsa:11003', 739], ['dsa:11004', 207]])
// Named machine-coding exercises, p. 12. The payment ledger is a fragment of a larger project, pp. 24–25.
const syllabusLabs = new Set([10001, 10002, 10003, 10004, 10006])
// Case studies listed on p. 15. Written solutions use the simulator's documented self-review.
const designCases = new Set(['design:notifications', 'design:booking', 'design:rag'])

export const isSyllabusProblem = (problemId: number) => problemSkills.has(problemId)
export const isSyllabusLab = (labId: number) => syllabusLabs.has(labId)

type Evidence = { daily?: unknown; engineering?: unknown; interview?: unknown; mastery?: unknown }

export function calculateSyllabusCredits(evidence: Evidence) {
  const exercises = new Map<string, Set<string>>()
  const credit = (skill: string, exercise: string) => {
    const completed = exercises.get(skill) ?? new Set<string>()
    completed.add(exercise)
    exercises.set(skill, completed)
  }
  const creditProblem = (number: number) => {
    const skill = problemSkills.get(number)
    if (skill) credit(skill, `lc:${number}`)
  }
  const daily = (evidence.daily as Partial<PracticeState> | null)?.attempts
  if (Array.isArray(daily)) {
    const completed = daily.filter(attempt => attempt?.outcome === 'assisted' || attempt?.outcome === 'independent')
    for (const number of dailyEvidence(completed).passed) creditProblem(number)
    for (const attempt of completed) {
      const problem = PROBLEMS.find(problem => problem.id === attempt.problemId)
      if (problem && typeof attempt.code === 'string' && attempt.code.trim() &&
          typeof attempt.acceptedSubmission === 'string' && submissionLink(attempt.acceptedSubmission, problem.slug)) {
        creditProblem(problem.id)
      }
    }
  }
  for (const lab of normalizeEngineering(evidence.engineering).evidence) {
    if (isSyllabusLab(lab.labId)) credit('machine-coding', `lab:${lab.labId}`)
  }
  for (const session of normalizeInterview(evidence.interview).sessions) {
    if (session.completedAt === undefined) continue
    if (session.result?.status === 'passed') {
      const problem = interviewProblems.get(session.roundKey)
      if (problem !== undefined) creditProblem(problem)
      if (session.roundKey === `machine:${session.result.problemId}` && isSyllabusLab(session.result.problemId)) {
        credit('machine-coding', `lab:${session.result.problemId}`)
      }
    }
    if (designCases.has(session.roundKey) && session.answer.trim() && session.followAnswer.trim() &&
        session.ratings?.every(rating => rating === 2)) credit('design-transfer', session.roundKey)
  }

  const tracks = readiness(normalizeMastery(evidence.mastery)).tracks.map(track => {
    const exerciseTotal = track.rows.reduce((sum, skill) => sum + (exercises.get(skill.id)?.size ?? 0), 0)
    const credited = track.rows.reduce((sum, skill) => {
      const fromExercises = Math.min(skill.credits, exercises.get(skill.id)?.size ?? 0)
      return sum + Math.max(skill.earned, fromExercises)
    }, 0)
    return { ...track, exerciseTotal, coins: Math.min(track.minimum, credited) }
  })
  return { tracks, total: tracks.reduce((sum, track) => sum + track.coins, 0) }
}

export function readSyllabusCredits() {
  return calculateSyllabusCredits({
    daily: get(DAILY_ENGINEERING_KEY),
    engineering: get(ENGINEERING_KEY),
    interview: get(INTERVIEW_KEY),
    mastery: get(MASTERY_KEY),
  })
}

export const readSyllabusCoinTotal = () => readSyllabusCredits().total
export const subscribeToSyllabusCredits = (notify: () => void) =>
  subscribeStoredKeys([DAILY_ENGINEERING_KEY, ENGINEERING_KEY, INTERVIEW_KEY, MASTERY_KEY], notify)
