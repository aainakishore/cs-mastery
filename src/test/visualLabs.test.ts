import {describe,it,expect} from 'vitest'
import {LABS,binarySearch,duplicateTrace,reverseTrace,factorialTrace,collisionTrace,windowTrace,bracketTrace,bfsTrace,kvBytes,readAnswers,submitPrediction,predictionScore,labsForTopic} from '../lib/visualLabs'
import {topics} from '../content'
const answers=(s:ReturnType<typeof binarySearch>)=>s.steps.map(t=>t.options[t.correct])
describe('visual learning traces',()=>{
 it('has 13 labs, two scenarios each and valid prediction options',()=>{
  expect(LABS.length).toBe(13)
  expect(new Set(LABS.map(l=>l.id)).size).toBe(13)
  for(const l of LABS){
   expect(l.scenarios.length).toBe(2)
   expect(new Set(l.scenarios.map(s=>s.id)).size).toBe(2)
   for(const id of l.topics)expect(topics.some(t=>t.id===id)).toBe(true)
   for(const s of l.scenarios)for(const t of s.steps){
    expect(t.options.length).toBeGreaterThanOrEqual(2)
    expect(new Set(t.options).size).toBe(t.options.length)
    expect(t.correct).toBeGreaterThanOrEqual(0)
    expect(t.correct).toBeLessThan(t.options.length)
   }
  }
 })
 it('binary search handles boundaries and absent target',()=>{
  expect(answers(binarySearch([1,3,5],5,'x'))).toEqual(['[2, 2]','Return index 2'])
  expect(answers(binarySearch([1],0,'x'))).toEqual(['[0, -1]','-1'])
  expect(answers(binarySearch([1],1,'x'))).toEqual(['Return index 0'])
 })
 it('stops on a duplicate and handles unique arrays',()=>{
  expect(answers(duplicateTrace([0,0,1],'x'))).toEqual(['Insert 0 and continue','Return true: already seen'])
  expect(answers(duplicateTrace([-1,0],'x')).at(-1)).toBe('false')
 })
 it('reverses links without confusing node values with identity',()=>{
  const s=reverseTrace([8,8,2],'x')
  expect(answers(s)).toEqual(['null','N0','N1','N2'])
  expect(s.steps.at(-1)?.next.lanes[0].cells.map(c=>c.value)).toEqual(['2','8','8','null'])
  expect(answers(reverseTrace([],'x'))).toEqual(['null'])
 })
 it('recursion unwinds and returns factorial',()=>{
  expect(answers(factorialTrace(3,'x'))).toEqual(['f(2)','f(1)','f(0)','1','1','2','6'])
 })
 it('linear probing wraps around occupied slots',()=>{
  const s=collisionTrace([4,9,14],5,'x')
  expect(s.steps.at(-1)?.next.lanes[0].cells.map(c=>c.value)).toEqual(['9','14','empty','empty','4'])
 })
 it('window handles all-negative values',()=>{
  expect(answers(windowTrace([-4,-2,-7,-1],2,'x'))).toEqual(['-9','-8','-6'])
 })
 it('checks last-in-first-out matching and FIFO traversal',()=>{
  expect(answers(bracketTrace('([)]','x')).at(-1)).toBe('Return false')
  expect(answers(bracketTrace('(()','x')).at(-1)).toBe('false')
  const s=bfsTrace({A:['B','C'],B:['C'],C:['A']},'A','x')
  expect(answers(s)).toEqual(['A','B','C','Stop'])
  expect(s.steps.at(-1)?.next.lanes[3].cells.map(c=>c.value)).toEqual(['A','B','C'])
 })
 it('compares system scenarios and calculates KV bytes',()=>{
  const tx=LABS.find(l=>l.id==='transactions')!
  expect(answers(tx.scenarios[0]).at(-1)).toBe('80')
  expect(answers(tx.scenarios[1]).at(-1)).toBe('70')
  expect(kvBytes(3,4,2,16,2)).toBe(1536)
  expect(labsForTopic('memory-stack-heap').map(l=>l.id)).toContain('memory')
 })
 it('locks first choices, rejects skipping and validates restored state',()=>{
  const s=binarySearch([1,3,5],5,'x')
  const wrong=(s.steps[0].correct+1)%s.steps[0].options.length
  expect(submitPrediction(s,[],1,0)).toEqual([])
  const first=submitPrediction(s,[],0,wrong)
  expect(submitPrediction(s,first,0,s.steps[0].correct)).toEqual(first)
  const full=submitPrediction(s,first,1,s.steps[1].correct)
  expect(predictionScore(s,full)).toEqual({correct:1,answered:2,total:2,complete:true})
  expect(readAnswers(s,[wrong,99,0])).toEqual(first)
 })
})
