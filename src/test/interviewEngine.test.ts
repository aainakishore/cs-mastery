import {describe,it,expect} from 'vitest'
import {INTERVIEW_ROUNDS,roundByKey} from '../lib/interviewBank'
import {EMPTY_INTERVIEW,startSession,activeSession,editSession,lockSession,attachResult,completeSession,normalizeInterview,interviewSummary,chooseRound} from '../lib/interviewEngine'
import type {JudgeResult} from '../lib/javaJudge'
describe('interview sessions',()=>{
 it('covers five round types and nineteen questions',()=>{
  expect(INTERVIEW_ROUNDS.length).toBe(19)
  expect(new Set(INTERVIEW_ROUNDS.map(r=>r.key)).size).toBe(19)
  expect(new Set(INTERVIEW_ROUNDS.map(r=>r.kind)).size).toBe(5)
 })
 it('resumes one active round and locks edits at deadline',()=>{
  const s=startSession(EMPTY_INTERVIEW,'dsa',100),a=activeSession(s)!
  expect(startSession(s,'cs',200)).toBe(s)
  expect(editSession(s,a.id,{answer:'late'},a.deadline)).toBe(s)
  const edited=editSession(s,a.id,{answer:'before deadline'},200)
  const locked=lockSession(edited,a.id,a.deadline+1)
  expect(activeSession(locked)?.lockedAt).toBe(a.deadline)
  expect(editSession(locked,a.id,{answer:'rewrite'},300)).toBe(locked)
  expect(normalizeInterview(locked)).toEqual(locked)
 })
 it('validates result against frozen source and case contract',()=>{
  let s=startSession(EMPTY_INTERVIEW,'dsa',100),a=activeSession(s)!,r=roundByKey(a.roundKey)!
  const result:JudgeResult={problemId:r.problemId!,status:'passed',passed:4,total:4,cases:r.caseNames!.map(label=>({label,status:'passed'}))}
  expect(attachResult(s,a.id,a.source,result)).toBe(s)
  s=lockSession(s,a.id,200)
  expect(attachResult(s,a.id,'changed',result)).toBe(s)
  expect(attachResult(s,a.id,a.source,{...result,total:1,passed:1,cases:result.cases.slice(0,1)})).toBe(s)
  s=attachResult(s,a.id,a.source,result)
  expect(activeSession(s)?.result).toEqual(result)
  expect(completeSession(s,a.id,[],'next action documented',300)).toBe(s)
  s=completeSession(s,a.id,r.rubric.map(()=>1),'next action documented',300)
  expect(activeSession(s)).toBeUndefined()
  expect(interviewSummary(s)).toEqual({completed:1,types:1,tested:1,passed:1})
  expect(attachResult(s,a.id,a.source,result)).toBe(s)
  expect(chooseRound('dsa',s).key).not.toBe(r.key)
 })
 it('prefers machine questions not already practiced',()=>{
  expect(chooseRound('machine',EMPTY_INTERVIEW,[10001]).problemId).not.toBe(10001)
 })
 it('allows an honest incomplete round without test evidence',()=>{
  let s=startSession(EMPTY_INTERVIEW,'cs',100),a=activeSession(s)!
  s=lockSession(s,a.id,200)
  s=completeSession(s,a.id,roundByKey(a.roundKey)!.rubric.map(()=>0),'Need to study the basics.',300)
  expect(interviewSummary(s).completed).toBe(1)
  expect(normalizeInterview(s).sessions[0].ratings).toEqual([0,0,0,0])
  expect(normalizeInterview({sessions:[null,{roundKey:'bad'}]})).toEqual(EMPTY_INTERVIEW)
 })
})
