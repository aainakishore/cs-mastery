import { TRACKS, GATES } from './masteryCurriculum'
import type { Level } from './masteryCurriculum'
import type { Attempt } from './dailyEngineering'
import { PROBLEMS } from './dailyEngineering'
import { isJudgeResult } from './javaJudge'

export const MASTERY_KEY = 'engineeringMasteryV1'
export interface SkillEvidence { skillId: string; level: Level; artifact: string; independent: boolean; at: string }
export interface GateEvidence { gateId: string; artifact: string; at: string }
export interface MasteryState { skills: SkillEvidence[]; gates: GateEvidence[]; clearedSkills?: Record<string, string> }
export const EMPTY_MASTERY: MasteryState = { skills: [], gates: [] }

const skills = TRACKS.flatMap(t => t.skills)
const validDate = (value: unknown): value is string => typeof value === 'string' && Number.isFinite(Date.parse(value))
const validArtifact = (value: unknown): value is string => typeof value === 'string' && value.trim().length >= 20 && value.length <= 8000

export function normalizeMastery(input: unknown): MasteryState {
  if (!input || typeof input !== 'object') return EMPTY_MASTERY
  const obj = input as Partial<MasteryState>
  const skillMap = new Map<string, SkillEvidence>()
  const gateMap = new Map<string, GateEvidence>()
  if (Array.isArray(obj.skills)) for (const e of obj.skills) {
    if (!e || !skills.some(s => s.id === e.skillId) || !Number.isInteger(e.level) || e.level < 1 || e.level > 5 || !validArtifact(e.artifact) || typeof e.independent !== 'boolean' || !validDate(e.at)) continue
    const old = skillMap.get(e.skillId)
    if (!old || Date.parse(e.at) >= Date.parse(old.at)) skillMap.set(e.skillId,e)
  }
  if (Array.isArray(obj.gates)) for (const e of obj.gates) {
    if (!e || !GATES.some(g => g.id === e.gateId) || !validArtifact(e.artifact) || !validDate(e.at)) continue
    const old = gateMap.get(e.gateId)
    if (!old || Date.parse(e.at) >= Date.parse(old.at)) gateMap.set(e.gateId,e)
  }
  const clearedSkills: Record<string, string> = {}
  for (const skill of skills) {
    const clearedAt = obj.clearedSkills?.[skill.id]
    if (!validDate(clearedAt)) continue
    const saved = skillMap.get(skill.id)
    if (!saved || Date.parse(clearedAt) >= Date.parse(saved.at)) {
      clearedSkills[skill.id] = clearedAt
      skillMap.delete(skill.id)
    }
  }
  return { skills:[...skillMap.values()], gates:[...gateMap.values()],
    ...(Object.keys(clearedSkills).length ? {clearedSkills} : {}) }

}
export function recordSkill(state: MasteryState, evidence: SkillEvidence): MasteryState {
  return normalizeMastery({ ...state, skills:[...state.skills.filter(s=>s.skillId!==evidence.skillId),evidence] })
}
export function clearSkill(state: MasteryState, id: string, at = new Date().toISOString()): MasteryState {
  return normalizeMastery({ ...state, clearedSkills: { ...state.clearedSkills, [id]: at } })
}
export function recordGate(state: MasteryState, evidence: GateEvidence): MasteryState {
  return normalizeMastery({...state,gates:[...state.gates.filter(g=>g.gateId!==evidence.gateId),evidence]})
}
export function clearGate(state: MasteryState, id: string): MasteryState {
  return {...state,gates:state.gates.filter(g=>g.gateId!==id)}
}
const expectedCaseCounts: Record<number,number> = {217:4,1:4,242:4,125:4,283:4,704:4,20:5,206:4}
export function dailyEvidence(attempts: readonly Attempt[]) {
  const attempted = new Set<number>(), passed = new Set<number>(), independentPassed = new Set<number>()
  for (const a of attempts) {
    if (!a || !PROBLEMS.some(p=>p.id===a.problemId) || typeof a.code !== 'string' || !a.code.trim()) continue
    attempted.add(a.problemId)
    if (!isJudgeResult(a.testEvidence,a.problemId) || a.testEvidence.status !== 'passed' || a.testEvidence.total !== expectedCaseCounts[a.problemId]) continue
    passed.add(a.problemId)
    if (a.outcome === 'independent' && a.hints === 0) independentPassed.add(a.problemId)
  }
  return {attempted:[...attempted],passed:[...passed],independentPassed:[...independentPassed]}
}
export function readiness(raw: MasteryState, attempts: readonly Attempt[] = []) {
  const state = normalizeMastery(raw)
  const daily = dailyEvidence(attempts)
  const tracks = TRACKS.map(track => {
    const rows = track.skills.map(skill => {
      const evidence = state.skills.find(s=>s.skillId===skill.id)
      const level = evidence?.level ?? 0
      // Credits are awarded only for documented, self-assessed independent evidence at target.
      // A passing problem is evidence for that problem, not for an entire skill family.
      const earned = evidence?.independent && level >= skill.target ? skill.credits : 0
      return {...skill, evidence, level, earned, testedProblems:(skill.problems ?? []).filter(id=>daily.passed.includes(id))}
    })
    const earned = rows.reduce((sum,s)=>sum+s.earned,0)
    return {...track,rows,earned,met:earned>=track.minimum}
  })
  const total = tracks.reduce((sum,t)=>sum+t.earned,0)
  const gates = GATES.map(g=>({...g,evidence:state.gates.find(e=>e.gateId===g.id)}))
  const gateCount = gates.filter(g=>g.evidence).length
  const creditGate = total >= 51 && tracks.every(t=>t.met)
  return {tracks,total,creditGate,gates,gateCount,ready:creditGate && gateCount===GATES.length,daily}
}
