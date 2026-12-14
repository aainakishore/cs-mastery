import { DAILY_ENGINEERING_KEY, PROBLEMS, type PracticeState } from './dailyEngineering'
import { ENGINEERING_LABS } from './engineeringBank'
import { roundByKey } from './interviewBank'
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

type Exercise = {
  id: string
  title: string
  skill: string
  href: string
  evidence: string
  kind: 'exercise' | 'assessment'
}

const exercisesOnOffer: Exercise[] = []
function addProblem(number: number, title: string, href: string, evidence: string) {
  const skill = problemSkills.get(number)
  if (skill) exercisesOnOffer.push({ id: `lc:${number}`, title: `LC ${number} · ${title}`, skill, href, evidence, kind: 'exercise' })
}
for (const problem of PROBLEMS) {
  addProblem(problem.id, problem.title, `/?problem=${problem.id}`, 'Save a passing Java result or an Accepted LeetCode submission.')
}
for (const [key, number] of interviewProblems) {
  const round = roundByKey(key)
  if (round) addProblem(number, round.title, `/interview?round=${encodeURIComponent(key)}`, 'Finish the round with a passing result on the locked solution.')
}
for (const lab of ENGINEERING_LABS) {
  if (isSyllabusLab(lab.id)) exercisesOnOffer.push({
    id: `lab:${lab.id}`, title: lab.title, skill: 'machine-coding', href: `/engineering/${lab.slug}`,
    evidence: 'Pass all cases and save your implementation evidence.', kind: 'exercise',
  })
}
for (const key of designCases) {
  const round = roundByKey(key)
  if (round) exercisesOnOffer.push({
    id: key, title: round.title, skill: 'design-transfer', href: `/interview?round=${encodeURIComponent(key)}`,
    evidence: 'Finish both answers and support every criterion in the self-assessed rubric.', kind: 'exercise',
  })
}

export const SHARED_SYLLABUS_KEY = 'syllabusSharedProgressV1'
type AssessmentStatus = { at: number; complete: boolean }
export type SyllabusProgress = { completed: string[]; assessments: Record<string, AssessmentStatus> }
type Evidence = { daily?: unknown; engineering?: unknown; interview?: unknown; mastery?: unknown; shared?: unknown }
const eligibleIds = new Set(exercisesOnOffer.map(item => item.id))
const assessmentIds = new Set(TRACKS.flatMap(track => track.skills.map(skill => skill.id)))

export function normalizeSyllabusProgress(raw: unknown): SyllabusProgress {
  const input = raw as Partial<SyllabusProgress> | null
  const completed = Array.isArray(input?.completed)
    ? [...new Set(input.completed.filter(id => eligibleIds.has(id)))].sort()
    : []
  const assessments: SyllabusProgress['assessments'] = {}
  for (const id of assessmentIds) {
    const entry = input?.assessments?.[id]
    if (entry && Number.isSafeInteger(entry.at) && entry.at >= 0 && typeof entry.complete === 'boolean') {
      assessments[id] = { at: entry.at, complete: entry.complete }
    }
  }
  return { completed, assessments }
}

export function mergeSyllabusProgress(a: SyllabusProgress, b: SyllabusProgress): SyllabusProgress {
  const assessments: SyllabusProgress['assessments'] = {}
  for (const id of assessmentIds) {
    const first = a.assessments[id]
    const second = b.assessments[id]
    const latest = !first || (second && (second.at > first.at || (second.at === first.at && !second.complete))) ? second : first
    if (latest) assessments[id] = latest
  }
  return { completed: [...new Set([...a.completed, ...b.completed])].sort(), assessments }
}

export function calculateSyllabusCredits(evidence: Evidence) {
  const exercises = new Map<string, Set<string>>()
  const started = new Set<string>()
  const credit = (skill: string, exercise: string) => {
    const completed = exercises.get(skill) ?? new Set<string>()
    completed.add(exercise)
    exercises.set(skill, completed)
  }
  const creditProblem = (number: number) => {
    const skill = problemSkills.get(number)
    if (skill) credit(skill, `lc:${number}`)
  }
  const dailyState = evidence.daily as Partial<PracticeState> | null
  if (dailyState?.draft) started.add(`lc:${dailyState.draft.problemId}`)
  const daily = dailyState?.attempts
  if (Array.isArray(daily)) {
    for (const attempt of daily) if (attempt) started.add(`lc:${attempt.problemId}`)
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
  const engineering = normalizeEngineering(evidence.engineering)
  for (const id of Object.keys(engineering.drafts)) started.add(`lab:${id}`)
  for (const lab of engineering.evidence) {
    if (isSyllabusLab(lab.labId)) credit('machine-coding', `lab:${lab.labId}`)
  }
  for (const session of normalizeInterview(evidence.interview).sessions) {
    const problem = interviewProblems.get(session.roundKey)
    started.add(problem === undefined ? session.roundKey : `lc:${problem}`)
    if (session.roundKey.startsWith('machine:')) started.add(`lab:${session.roundKey.slice('machine:'.length)}`)
    if (session.completedAt === undefined) continue
    if (session.result?.status === 'passed') {
      if (problem !== undefined) creditProblem(problem)
      if (session.roundKey === `machine:${session.result.problemId}` && isSyllabusLab(session.result.problemId)) {
        credit('machine-coding', `lab:${session.result.problemId}`)
      }
    }
    if (designCases.has(session.roundKey) && session.answer.trim() && session.followAnswer.trim() &&
        session.ratings?.every(rating => rating === 2)) credit('design-transfer', session.roundKey)
  }

  const mastery = normalizeMastery(evidence.mastery)
  const localTracks = readiness(mastery).tracks
  const assessments: SyllabusProgress['assessments'] = {}
  for (const track of localTracks) {
    for (const skill of track.rows) {
      if (skill.evidence) assessments[skill.id] = { at: Date.parse(skill.evidence.at), complete: skill.earned > 0 }
      const cleared = mastery.clearedSkills?.[skill.id]
      if (cleared) assessments[skill.id] = { at: Date.parse(cleared), complete: false }
    }
  }
  const progress = mergeSyllabusProgress(
    { completed: [...exercises.values()].flatMap(group => [...group]), assessments },
    normalizeSyllabusProgress(evidence.shared),
  )
  for (const item of exercisesOnOffer) {
    if (progress.completed.includes(item.id)) credit(item.skill, item.id)
  }

  const tracks = localTracks.map(track => {
    const skillProgress = new Map(track.rows.map(skill => {
      const finished = exercises.get(skill.id) ?? new Set<string>()
      const assessed = progress.assessments[skill.id]?.complete === true
      const coins = Math.max(assessed ? skill.credits : 0, Math.min(skill.credits, finished.size))
      return [skill.id, { skill, finished, coins, assessed }] as const
    }))
    const skills = [...skillProgress.values()]
    const exerciseTotal = skills.reduce((sum, skill) => sum + skill.finished.size, 0)
    const coins = Math.min(track.minimum, skills.reduce((sum, skill) => sum + skill.coins, 0))
    const assessments: Exercise[] = track.rows.map(skill => ({
      id: `assessment:${skill.id}`, title: skill.title, skill: skill.id,
      href: `/mastery?skill=${encodeURIComponent(skill.id)}`,
      evidence: skill.task, kind: 'assessment',
    }))
    const checklist = [...exercisesOnOffer, ...assessments].flatMap(item => {
      const progress = skillProgress.get(item.skill)
      if (!progress) return []
      const assessment = item.kind === 'assessment'
      const finished = assessment ? progress.assessed : progress.finished.has(item.id)
      const inProgress = assessment ? Boolean(progress.skill.evidence) : started.has(item.id)
      const potential = Math.min(
        track.minimum - coins, progress.skill.credits - progress.coins, assessment ? progress.skill.credits : 1,
      )
      return [{
        ...item, finished, inProgress,
        potential: finished ? 0 : potential,
        limit: assessment ? progress.skill.credits : 1,
      }]
    })
    const pending = checklist.filter(item => !item.finished)
    const next = coins < track.minimum
      ? pending.find(item => item.potential > 0)
      : pending[0]
    return { ...track, exerciseTotal, coins, checklist, next }
  })
  return { tracks, progress, total: tracks.reduce((sum, track) => sum + track.coins, 0) }
}

export function readSyllabusCredits() {
  return calculateSyllabusCredits({
    daily: get(DAILY_ENGINEERING_KEY),
    engineering: get(ENGINEERING_KEY),
    interview: get(INTERVIEW_KEY),
    mastery: get(MASTERY_KEY),
    shared: get(SHARED_SYLLABUS_KEY),
  })
}

export const readSyllabusCoinTotal = () => readSyllabusCredits().total
export const subscribeToSyllabusCredits = (notify: () => void) =>
  subscribeStoredKeys([DAILY_ENGINEERING_KEY, ENGINEERING_KEY, INTERVIEW_KEY, MASTERY_KEY, SHARED_SYLLABUS_KEY], notify)
