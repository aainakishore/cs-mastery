import {describe,it,expect} from 'vitest'
import {ENGINEERING_LABS,INCIDENTS} from '../lib/engineeringBank'
import {EMPTY_ENGINEERING,newDraft,updateDraft,recordLab,recordIncident,recordPortfolio,normalizeEngineering,engineeringSummary,passedLab} from '../lib/engineeringLab'
import type {JudgeResult} from '../lib/javaJudge'
const lab=ENGINEERING_LABS[0],id=lab.id
const result:JudgeResult={problemId:id,status:'passed',passed:4,total:4,cases:lab.caseNames.map(label=>({label,status:'passed'}))}
const evidenceDraft={...newDraft(id,100),source:'class Solution { /* my implementation */ }',notes:'Invariant and tradeoffs explained.',usedHelp:false,result,testedSource:'class Solution { /* my implementation */ }'}
describe('engineering evidence',()=>{
 it('covers six labs, unique IDs and four cases each',()=>{
  expect(ENGINEERING_LABS.length).toBe(6)
  expect(new Set(ENGINEERING_LABS.map(l=>l.id)).size).toBe(6)
  expect(ENGINEERING_LABS.every(l=>l.caseNames.length===4)).toBe(true)
  expect(INCIDENTS.length).toBe(4)
 })
 it('requires matching complete test results and engineering notes',()=>{
  expect(passedLab(id,result)).toBe(true)
  expect(passedLab(id,{...result,total:1,passed:1,cases:result.cases.slice(0,1)})).toBe(false)
  expect(passedLab(id,{...result,cases:[...result.cases].reverse()})).toBe(false)
  let s=updateDraft(EMPTY_ENGINEERING,id,evidenceDraft)
  s=recordLab(s,id,200)
  expect(engineeringSummary(s).passed).toBe(1)
  expect(recordLab(s,id,300)).toBe(s)
  expect(normalizeEngineering(s).evidence).toEqual(s.evidence)
 })
 it('invalidates stale test result on edits',()=>{
  let s=updateDraft(EMPTY_ENGINEERING,id,evidenceDraft)
  s=updateDraft(s,id,{...s.drafts[id],source:'edited'})
  expect(s.drafts[id].result).toBeUndefined()
  expect(recordLab(s,id,200)).toBe(s)
 })
 it('rejects incomplete notes and starter code',()=>{
  const s=updateDraft(EMPTY_ENGINEERING,id,{...evidenceDraft,notes:'short'})
  expect(recordLab(s,id,200)).toBe(s)
  const t=updateDraft(EMPTY_ENGINEERING,id,{...evidenceDraft,source:lab.starter,testedSource:lab.starter})
  expect(recordLab(t,id,200)).toBe(t)
 })
 it('locks incident first choice and keeps portfolio notes separate',()=>{
  const i=INCIDENTS[0],s=recordIncident(EMPTY_ENGINEERING,i.id,i.correct,'Evidence supports my hypothesis.',100)
  expect(recordIncident(s,i.id,0,'Different reasoning here.',200)).toBe(s)
  const t=recordPortfolio(s,'0:0','Repository README with reproducible steps.')
  expect(engineeringSummary(t)).toEqual({passed:0,independent:0,diagnosed:1,correct:1,portfolio:1})
  expect(engineeringSummary(recordPortfolio(t,'0:0','')).portfolio).toBe(0)
 })
})
