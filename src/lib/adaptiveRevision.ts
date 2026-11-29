import { localDay,PROBLEMS } from './dailyEngineering'
import type { Attempt } from './dailyEngineering'
import { isJudgeResult } from './javaJudge'
import { LABS,readAnswers,scenarioKey } from './visualLabs'
import { cardById,answerMatches } from './recallBank'
import type { RecallCard } from './recallBank'

export const REVISION_KEY='adaptiveRevisionV1'
export const INTERVALS=[1,3,7,14,30] as const
export const DAILY_LIMIT=3
export type Grade='recalled'|'assisted'|'again'
export type Reason='initial attempt'|'partial attempt'|'used hints or help'|'local test failure'|'visual prediction correct'|'visual prediction missed'
export interface RecallReview {day:string;variant:number;answer:string;reasoning:string;grade:Grade;correct:boolean}
export interface RecallRecord {cardId:string;stage:number;dueDay:string;lastSignalDay:string;lapses:number;reason:Reason;reviews:RecallReview[]}
export interface RevisionState {records:RecallRecord[];seen:string[]}
export const EMPTY_REVISION:RevisionState={records:[],seen:[]}
export interface Signal {id:string;cardId:string;day:string;weak:boolean;reason:Reason}
const reasons:Reason[]=['initial attempt','partial attempt','used hints or help','local test failure','visual prediction correct','visual prediction missed']
const grades:Grade[]=['recalled','assisted','again']
const validDay=(d:unknown):d is string=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00'))&&localDay(new Date(d+'T12:00:00'))===d
export function addDays(day:string,days:number){
 const date=new Date(day+'T12:00:00')
 date.setDate(date.getDate()+days)
 return localDay(date)
}
export function normalizeRevision(raw:unknown):RevisionState {
 if(!raw||typeof raw!=='object')return EMPTY_REVISION
 const input=raw as Partial<RevisionState>,map=new Map<string,RecallRecord>()
 if(Array.isArray(input.records))for(const record of input.records){
  if(!record||typeof record.cardId!=='string'||!cardById(record.cardId)||!Number.isInteger(record.stage)||record.stage<0||record.stage>=INTERVALS.length||!validDay(record.dueDay)||!validDay(record.lastSignalDay)||!Number.isInteger(record.lapses)||record.lapses<0||!reasons.includes(record.reason)||!Array.isArray(record.reviews))continue
  const card=cardById(record.cardId)!
  const reviews=record.reviews.filter(r=>r&&validDay(r.day)&&Number.isInteger(r.variant)&&r.variant>=0&&r.variant<card.variants.length&&typeof r.answer==='string'&&typeof r.reasoning==='string'&&typeof r.correct==='boolean'&&grades.includes(r.grade))
  map.set(record.cardId,{...record,reviews})
 }
 return {records:[...map.values()],seen:Array.isArray(input.seen)?[...new Set(input.seen.filter(s=>typeof s==='string'&&s.length<=200))]:[]}
}
export function signalsFromAttempts(attempts:readonly Attempt[],today:string):Signal[]{
 const signals:Signal[]=[]
 for(const a of attempts){
  if(!a||!PROBLEMS.some(p=>p.id===a.problemId)||!validDay(a.day)||a.day>today||!Number.isFinite(a.finishedAt)||typeof a.code!=='string'||!a.code.trim())continue
  const test=isJudgeResult(a.testEvidence,a.problemId)?a.testEvidence:null
  // Infrastructure failure is not evidence that the learner misunderstands.
  const failed=test!==null&&['wrong_answer','compile_error','runtime_error','timeout','output_limit'].includes(test.status)
  const reason:Reason=failed?'local test failure':a.outcome==='partial'?'partial attempt':a.outcome==='assisted'||a.hints>0?'used hints or help':'initial attempt'
  signals.push({id:'attempt:'+a.problemId+':'+a.finishedAt,cardId:'code:'+a.problemId,day:a.day,weak:reason!=='initial attempt',reason})
 }
 return signals
}
export function signalsFromVisual(raw:unknown,today:string):Signal[]{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return []
 const progress=raw as Record<string,unknown>,signals:Signal[]=[]
 for(const lab of LABS)for(const scenario of lab.scenarios){
  const key=scenarioKey(lab,scenario)
  readAnswers(scenario,progress[key]).forEach((a,i)=>{
   const weak=a!==scenario.steps[i].correct
   // Old visual answers have no timestamp. First observation uses today's local date.
   // Each distinct choice is imported once, even after a scenario restart.
   signals.push({id:'visual:'+key+':'+i+':'+a,cardId:'visual:'+lab.id,day:today,weak,reason:weak?'visual prediction missed':'visual prediction correct'})
  })
 }
 return signals
}
export function ingestSignals(state:RevisionState,signals:readonly Signal[]):RevisionState{
 const seen=new Set(state.seen),records=new Map(state.records.map(r=>[r.cardId,r]))
 let changed=false
 for(const s of [...signals].sort((a,b)=>a.day.localeCompare(b.day))){
  if(seen.has(s.id)||!cardById(s.cardId)||!validDay(s.day))continue
  seen.add(s.id);changed=true
  const old=records.get(s.cardId),due=addDays(s.day,1)
  if(!old){records.set(s.cardId,{cardId:s.cardId,stage:0,dueDay:due,lastSignalDay:s.day,lapses:0,reason:s.reason,reviews:[]});continue}
  const lastReview=old.reviews.at(-1)?.day
  // A late-imported historical event must not undo a more recent review.
  if(s.day<old.lastSignalDay||(lastReview&&s.day<lastReview))continue
  if(s.weak){records.set(s.cardId,{...old,stage:0,dueDay:old.dueDay<due?old.dueDay:due,lastSignalDay:s.day,reason:s.reason})}
  else if(s.day>old.lastSignalDay){records.set(s.cardId,{...old,lastSignalDay:s.day})}
 }
 return changed?{records:[...records.values()],seen:[...seen]}:state
}
export function dueRecords(state:RevisionState,today:string){
 const weak=(r:RecallRecord)=>{
  const last=r.reviews.at(-1)
  return last?.grade==='again'||last?.grade==='assisted'||(r.stage===0&&!['initial attempt','visual prediction correct'].includes(r.reason))
 }
 return state.records.filter(r=>r.dueDay<=today).sort((a,b)=>Number(weak(b))-Number(weak(a))||a.dueDay.localeCompare(b.dueDay)||b.lapses-a.lapses||a.cardId.localeCompare(b.cardId))
}
export function reviewedToday(state:RevisionState,today:string){
 return state.records.reduce((n,r)=>n+r.reviews.filter(v=>v.day===today).length,0)
}
export function variantIndex(card:RecallCard,record:RecallRecord){return record.reviews.length%card.variants.length}
export function recordRecall(state:RevisionState,cardId:string,variant:number,answer:string,reasoning:string,usedHelp:boolean,reveal:boolean,today:string):RevisionState{
 const record=state.records.find(r=>r.cardId===cardId),card=cardById(cardId)
 if(!record||!card||!validDay(today)||record.dueDay>today||record.reviews.some(r=>r.day===today)||reviewedToday(state,today)>=DAILY_LIMIT||variant!==variantIndex(card,record))return state
 if(!reveal&&(!answer.trim()||reasoning.trim().length<8))return state
 const correct=!reveal&&answerMatches(card.variants[variant],answer)
 const grade:Grade=!correct?'again':usedHelp?'assisted':'recalled'
 const stage=grade==='recalled'?Math.min(record.stage+1,INTERVALS.length-1):0
 const review:RecallReview={day:today,variant,answer:answer.slice(0,500),reasoning:reasoning.slice(0,4000),grade,correct}
 return {...state,records:state.records.map(r=>r.cardId!==cardId?r:{...r,stage,dueDay:addDays(today,INTERVALS[stage]),lapses:r.lapses+(grade==='again'?1:0),reviews:[...r.reviews,review]})}
}
export function retentionSummary(state:RevisionState,today:string){
 const reviews=state.records.flatMap(r=>r.reviews)
 const recall=reviews.filter(r=>r.grade==='recalled').length
 return {due:dueRecords(state,today).length,completed:reviewedToday(state,today),tracked:state.records.length,reviews:reviews.length,recall,lapses:state.records.reduce((n,r)=>n+r.lapses,0),longInterval:state.records.filter(r=>r.stage===INTERVALS.length-1).length}
}
