import {describe,it,expect} from 'vitest'
import {TRACKS,GATES} from '../lib/masteryCurriculum'
import {EMPTY_MASTERY,normalizeMastery,readiness,recordSkill,clearSkill,recordGate,clearGate,dailyEvidence} from '../lib/mastery'
import type {MasteryState} from '../lib/mastery'
import type {Attempt} from '../lib/dailyEngineering'
const at='2026-11-30T10:00:00Z',artifact='Reviewed code, reasoning and test output.'
const all:MasteryState={skills:TRACKS.flatMap(t=>t.skills.map(s=>({skillId:s.id,level:s.target,artifact,independent:true,at}))),gates:GATES.map(g=>({gateId:g.id,artifact,at}))}
describe('engineering readiness',()=>{
  it('preserves exact syllabus weights and thresholds',()=>{
    expect(TRACKS.map(t=>t.max)).toEqual([24,19,15,14,10,10,8])
    expect(TRACKS.map(t=>t.minimum)).toEqual([15,10,7,5,6,4,4])
    expect(TRACKS.every(t=>t.skills.reduce((a,s)=>a+s.credits,0)===t.max)).toBe(true)
    expect(readiness(EMPTY_MASTERY).total).toBe(0)
    expect(readiness(all).total).toBe(100)
  })
  it('permits the exact 51-credit checkpoint without rounding',()=>{
    const ids=['arrays-hashing','search-window','linear-structures','trees-heaps','design-estimates','design-reliability','design-transfer','java-jvm','concurrency','python','rag','oop','api-testing','build-ci','data-eng','ownership-decisions','ownership-stories']
    const exact={...all,skills:all.skills.filter(s=>ids.includes(s.skillId))}
    expect(readiness(exact).tracks.map(t=>t.earned)).toEqual([15,10,7,5,6,4,4])
    expect(readiness(exact).total).toBe(51)
    expect(readiness(exact).ready).toBe(true)
  })
  it('requires every track minimum and all nine gates',()=>{
    const missing={...all,skills:all.skills.filter(s=>!TRACKS[0].skills.some(k=>k.id===s.skillId))}
    expect(readiness(missing).total).toBe(76)
    expect(readiness(missing).creditGate).toBe(false)
    const partial=clearGate(all,GATES[0].id)
    expect(readiness(partial).creditGate).toBe(true)
    expect(readiness(partial).ready).toBe(false)
    expect(readiness(all).ready).toBe(true)
  })
  it('requires independent evidence at target and supports downgrade/revocation',()=>{
    const first=TRACKS[0].skills[0]
    let state=recordSkill(EMPTY_MASTERY,{skillId:first.id,level:3,artifact,independent:true,at})
    expect(readiness(state).total).toBe(0)
    state=recordSkill(state,{skillId:first.id,level:4,artifact,independent:false,at})
    expect(readiness(state).total).toBe(0)
    state=recordSkill(state,{skillId:first.id,level:4,artifact,independent:true,at})
    expect(readiness(state).total).toBe(first.credits)
    expect(readiness(clearSkill(state,first.id)).total).toBe(0)
  })
  it('rejects invalid storage and deduplicates evidence',()=>{
    expect(normalizeMastery({skills:[null,{skillId:'bad',level:5}],gates:[null]})).toEqual(EMPTY_MASTERY)
    expect(normalizeMastery({...all,skills:[...all.skills,...all.skills]}).skills.length).toBe(all.skills.length)
    expect(recordGate(EMPTY_MASTERY,{gateId:'dsa100',artifact:'yes',at}).gates).toEqual([])
  })
  it('counts distinct actual test records without inferring whole skill mastery',()=>{
    const a:Attempt={problemId:217,day:'2026-11-30',code:'class Solution {}',outcome:'independent',hints:0,startedAt:0,finishedAt:1,testEvidence:{problemId:217,total:4,passed:4,status:'passed',cases:Array.from({length:4},(_,i)=>({label:String(i),status:'passed'}))}}
    expect(dailyEvidence([a,a]).independentPassed).toEqual([217])
    expect(dailyEvidence([{...a,hints:1}]).independentPassed).toEqual([])
    expect(dailyEvidence([{...a,testEvidence:undefined}]).passed).toEqual([])
    expect(readiness(EMPTY_MASTERY,[a]).total).toBe(0)
  })
})
