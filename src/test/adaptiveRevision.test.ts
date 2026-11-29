import {describe,it,expect} from 'vitest'
import {RECALL_CARDS,cardById,answerMatches} from '../lib/recallBank'
import {EMPTY_REVISION,INTERVALS,DAILY_LIMIT,addDays,ingestSignals,signalsFromAttempts,signalsFromVisual,dueRecords,recordRecall,retentionSummary,normalizeRevision,variantIndex} from '../lib/adaptiveRevision'
import type {Signal} from '../lib/adaptiveRevision'
import type {Attempt} from '../lib/dailyEngineering'
import {LABS} from '../lib/visualLabs'
const day='2026-11-30'
const seed=(id='code:217',weak=false):Signal=>({id:'seed:'+id,cardId:id,day,weak,reason:weak?'partial attempt':'initial attempt'})
const correct=(s:ReturnType<typeof ingestSignals>,id:string,today:string,help=false)=>{
 const r=s.records.find(r=>r.cardId===id)!,c=cardById(id)!,i=variantIndex(c,r)
 return recordRecall(s,id,i,c.variants[i].accepted[0],'Reasoning recorded',help,false,today)
}
describe('adaptive revision',()=>{
 it('covers all eight problems and thirteen labs with distinct variations',()=>{
  expect(RECALL_CARDS.length).toBe(21)
  expect(new Set(RECALL_CARDS.map(c=>c.id)).size).toBe(21)
  expect(RECALL_CARDS.every(c=>c.variants.length===2)).toBe(true)
  expect(LABS.every(l=>cardById('visual:'+l.id))).toBe(true)
 })
 it('schedules by local calendar days across month/year boundaries',()=>{
  expect(addDays(day,1)).toBe('2026-12-01')
  expect(addDays('2026-12-31',1)).toBe('2027-01-01')
  expect(addDays('2028-02-28',1)).toBe('2028-02-29')
 })
 it('imports idempotently and does not postpone due dates on successful practice',()=>{
  const s=ingestSignals(EMPTY_REVISION,[seed()])
  expect(s.records[0].dueDay).toBe('2026-12-01')
  expect(ingestSignals(s,[seed()])).toBe(s)
  expect(ingestSignals(s,[{...seed(),id:'new',day:'2026-12-02'}]).records[0].dueDay).toBe('2026-12-01')
  expect(dueRecords(s,day)).toHaveLength(0)
 })
 it('advances all intervals, rotates variants, and caps at 30 days',()=>{
  let s=ingestSignals(EMPTY_REVISION,[seed()])
  const intervals=[1]
  for(let i=0;i<6;i++){
   s=correct(s,'code:217',s.records[0].dueDay)
   intervals.push(INTERVALS[s.records[0].stage])
  }
  expect(intervals).toEqual([1,3,7,14,30,30,30])
  expect(s.records[0].reviews.map(r=>r.variant)).toEqual([0,1,0,1,0,1])
 })
 it('resets failed or assisted reviews and avoids same-day repeated credit',()=>{
  let s=ingestSignals(EMPTY_REVISION,[seed()])
  s=correct(s,'code:217','2026-12-01')
  s=correct(s,'code:217','2026-12-04',true)
  expect(s.records[0].stage).toBe(0)
  expect(s.records[0].dueDay).toBe('2026-12-05')
  expect(correct(s,'code:217','2026-12-04')).toBe(s)
  s=recordRecall(s,'code:217',0,'wrong','Reasoning recorded',false,false,'2026-12-05')
  expect(s.records[0].lapses).toBe(1)
  expect(s.records[0].dueDay).toBe('2026-12-06')
 })
 it('prioritizes weakness and limits scheduled daily work',()=>{
  let s=ingestSignals(EMPTY_REVISION,[seed(),seed('code:1',true),seed('code:242'),seed('code:125')])
  const date='2026-12-01'
  expect(dueRecords(s,date)[0].cardId).toBe('code:1')
  for(const id of ['code:1','code:217','code:242'])s=correct(s,id,date)
  expect(retentionSummary(s,date).completed).toBe(DAILY_LIMIT)
  expect(correct(s,'code:125',date)).toBe(s)
  expect(dueRecords(s,date)).toHaveLength(1)
 })
 it('imports wrong visual choices once and keeps them after restart',()=>{
  const lab=LABS[0],scenario=lab.scenarios[0],wrong=(scenario.steps[0].correct+1)%scenario.steps[0].options.length
  const signals=signalsFromVisual({[lab.id+'/'+scenario.id]:[wrong]},day)
  expect(signals[0].weak).toBe(true)
  const s=ingestSignals(EMPTY_REVISION,signals)
  expect(ingestSignals(s,signalsFromVisual({},day))).toBe(s)
  expect(ingestSignals(s,signalsFromVisual({[lab.id+'/'+scenario.id]:[wrong]},'2026-12-01'))).toBe(s)
 })
 it('uses a new weak signal to shorten an established interval without reimporting old history',()=>{
  let s=ingestSignals(EMPTY_REVISION,[seed()])
  s=correct(s,'code:217','2026-12-01')
  expect(s.records[0].dueDay).toBe('2026-12-04')
  const weak:Signal={...seed(),id:'historical',weak:true,reason:'partial attempt'}
  expect(ingestSignals(s,[weak]).records[0].stage).toBe(1)
  s=ingestSignals(s,[{...weak,id:'recent',day:'2026-12-02'}])
  expect(s.records[0].stage).toBe(0)
  expect(s.records[0].dueDay).toBe('2026-12-03')
 })
 it('distinguishes infrastructure failure from test failure and imports partials',()=>{
  const a:Attempt={problemId:217,day,code:'draft',outcome:'independent',hints:0,startedAt:0,finishedAt:1,testEvidence:{problemId:217,total:4,passed:0,status:'runner_error',cases:[{label:'example',status:'runner_error'}]}}
  expect(signalsFromAttempts([a],day)[0].weak).toBe(false)
  expect(signalsFromAttempts([{...a,outcome:'partial'}],day)[0].reason).toBe('partial attempt')
  expect(signalsFromAttempts([{...a,testEvidence:{...a.testEvidence!,status:'wrong_answer',cases:[{label:'example',status:'wrong_answer'}]}}],day)[0].reason).toBe('local test failure')
 })
 it('normalizes exact answers but does not accept extra content or malformed state',()=>{
  const v=cardById('code:283')!.variants[0]
  expect(answerMatches(v,'[-2, 4, -1, 0, 0]')).toBe(true)
  expect(answerMatches(v,'-2,4,-1,0,0,9')).toBe(false)
  expect(normalizeRevision({records:[null,{cardId:'unknown'}],seen:[2]})).toEqual(EMPTY_REVISION)
 })
})
