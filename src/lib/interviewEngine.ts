import {INTERVIEW_ROUNDS,roundByKey} from './interviewBank'
import type {RoundKind,InterviewRound} from './interviewBank'
import {isJudgeResult} from './javaJudge'
import type {JudgeResult} from './javaJudge'
export const INTERVIEW_KEY='interviewSessionsV1'
export interface Session {id:string;roundKey:string;startedAt:number;deadline:number;source:string;answer:string;followAnswer:string;usedHelp:boolean;lockedAt?:number;result?:JudgeResult;ratings?:number[];reflection?:string;completedAt?:number}
export interface InterviewState {sessions:Session[]}
export const EMPTY_INTERVIEW:InterviewState={sessions:[]}
const stamp=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0
const str=(v:unknown,max:number):v is string=>typeof v==='string'&&v.length<=max
export function validResult(round:InterviewRound,result:unknown):result is JudgeResult{
 return round.problemId!==undefined&&isJudgeResult(result,round.problemId)&&result.total===round.caseNames?.length&&result.cases.every((c,i)=>c.label===round.caseNames?.[i])
}
export function normalizeInterview(raw:unknown):InterviewState{
 if(!raw||typeof raw!=='object'||!Array.isArray((raw as InterviewState).sessions))return EMPTY_INTERVIEW
 const map=new Map<string,Session>()
 for(const s of (raw as InterviewState).sessions){
  const r=s&&roundByKey(s.roundKey)
  if(!r||!str(s.id,160)||!stamp(s.startedAt)||s.deadline!==s.startedAt+r.minutes*60000||!str(s.source,32768)||!str(s.answer,16000)||!str(s.followAnswer,8000)||typeof s.usedHelp!=='boolean')continue
  const row:Session={id:s.id,roundKey:r.key,startedAt:s.startedAt,deadline:s.deadline,source:s.source,answer:s.answer,followAnswer:s.followAnswer,usedHelp:s.usedHelp}
  if(stamp(s.lockedAt)&&s.lockedAt>=s.startedAt&&s.lockedAt<=s.deadline){
   row.lockedAt=s.lockedAt
   if(validResult(r,s.result))row.result=s.result
   if(stamp(s.completedAt)&&s.completedAt>=s.lockedAt&&Array.isArray(s.ratings)&&s.ratings.length===r.rubric.length&&s.ratings.every(x=>Number.isInteger(x)&&x>=0&&x<=2)&&str(s.reflection,4000)&&s.reflection.trim().length>=12){
    row.completedAt=s.completedAt;row.ratings=s.ratings;row.reflection=s.reflection
   }
  }
  if(!map.has(row.id))map.set(row.id,row)
 }
 return {sessions:[...map.values()]}
}
export function chooseRound(kind:RoundKind,state:InterviewState,previousLabIds:readonly number[]=[]){
 const pool=INTERVIEW_ROUNDS.filter(r=>r.kind===kind)
 return [...pool].sort((a,b)=>{
  const count=(r:InterviewRound)=>state.sessions.filter(s=>s.roundKey===r.key).length+(r.problemId!==undefined&&previousLabIds.includes(r.problemId)?1:0)
  return count(a)-count(b)
 })[0]
}
export function activeSession(state:InterviewState){return state.sessions.find(s=>s.completedAt===undefined)}
export function startSession(state:InterviewState,kind:RoundKind,now=Date.now(),previousLabIds:readonly number[]=[]){
 const round = chooseRound(kind,state,previousLabIds)
 return round ? startNamedSession(state, round.key, now) : state
}
export function startNamedSession(state: InterviewState, key: string, now = Date.now()) {
 if(activeSession(state))return state
 const r=roundByKey(key)
 if(!r)return state
 const session:Session={id:r.key+':'+now,roundKey:r.key,startedAt:now,deadline:now+r.minutes*60000,source:r.starter??'',answer:'',followAnswer:'',usedHelp:false}
 if(state.sessions.some(s=>s.id===session.id))return state
 return {sessions:[...state.sessions,session]}
}
const change=(state:InterviewState,id:string,fn:(s:Session)=>Session)=>({...state,sessions:state.sessions.map(s=>s.id===id?fn(s):s)})
export function editSession(state:InterviewState,id:string,patch:Partial<Pick<Session,'source'|'answer'|'followAnswer'|'usedHelp'>>,now=Date.now()){
 const s=state.sessions.find(s=>s.id===id)
 if(!s||s.lockedAt!==undefined||now>=s.deadline)return state
 if(patch.source!==undefined&&!str(patch.source,32768)||patch.answer!==undefined&&!str(patch.answer,16000)||patch.followAnswer!==undefined&&!str(patch.followAnswer,8000)||patch.usedHelp!==undefined&&typeof patch.usedHelp!=='boolean')return state
 return change(state,id,old=>({...old,...patch}))
}
export function lockSession(state:InterviewState,id:string,now=Date.now()){
 const s=state.sessions.find(s=>s.id===id)
 if(!s||s.lockedAt!==undefined||now<s.startedAt)return state
 return change(state,id,old=>({...old,lockedAt:Math.min(now,old.deadline)}))
}
export function attachResult(state:InterviewState,id:string,source:string,result:unknown){
 const s=state.sessions.find(s=>s.id===id),r=s&&roundByKey(s.roundKey)
 if(!s||!r||s.lockedAt===undefined||s.completedAt!==undefined||s.source!==source||!validResult(r,result))return state
 return change(state,id,old=>({...old,result}))
}
export function completeSession(state:InterviewState,id:string,ratings:number[],reflection:string,now=Date.now()){
 const s=state.sessions.find(s=>s.id===id),r=s&&roundByKey(s.roundKey)
 if(!s||!r||s.lockedAt===undefined||s.completedAt!==undefined||now<s.lockedAt||ratings.length!==r.rubric.length||ratings.some(x=>!Number.isInteger(x)||x<0||x>2)||reflection.trim().length<12||reflection.length>4000)return state
 return change(state,id,old=>({...old,ratings:[...ratings],reflection,completedAt:now}))
}
export function interviewSummary(state:InterviewState){
 const done=state.sessions.filter(s=>s.completedAt!==undefined)
 return {completed:done.length,types:new Set(done.map(s=>roundByKey(s.roundKey)?.kind)).size,tested:done.filter(s=>s.result!==undefined).length,passed:done.filter(s=>s.result?.status==='passed').length}
}
