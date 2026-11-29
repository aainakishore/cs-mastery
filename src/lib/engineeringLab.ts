import {ENGINEERING_LABS,INCIDENTS} from './engineeringBank'
import {isJudgeResult} from './javaJudge'
import type {JudgeResult} from './javaJudge'
export const ENGINEERING_KEY='productionEngineeringV1'
export interface LabDraft {source:string;startedAt:number;notes:string;usedHelp:boolean;testedSource?:string;result?:JudgeResult}
export interface LabEvidence {labId:number;source:string;notes:string;usedHelp:boolean;startedAt:number;finishedAt:number;result:JudgeResult}
export interface IncidentEvidence {id:string;choice:number;reasoning:string;at:number}
export interface EngineeringState {drafts:Record<number,LabDraft>;evidence:LabEvidence[];incidents:IncidentEvidence[];portfolio:Record<string,string>}
export const EMPTY_ENGINEERING:EngineeringState={drafts:{},evidence:[],incidents:[],portfolio:{}}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0
const text=(v:unknown,max:number):v is string=>typeof v==='string'&&v.length<=max
export function passedLab(id:number,result:unknown){
 const lab=ENGINEERING_LABS.find(l=>l.id===id)
 return !!lab&&isJudgeResult(result,id)&&result.status==='passed'&&result.total===lab.caseNames.length&&result.cases.every((c,i)=>c.label===lab.caseNames[i])
}
function validDraft(d:unknown):d is LabDraft {
 if(!d||typeof d!=='object')return false
 const a=d as LabDraft
 return text(a.source,32768)&&finite(a.startedAt)&&text(a.notes,8000)&&typeof a.usedHelp==='boolean'
}
export function normalizeEngineering(raw:unknown):EngineeringState{
 if(!raw||typeof raw!=='object')return EMPTY_ENGINEERING
 const r=raw as Partial<EngineeringState>,drafts:Record<number,LabDraft>={},portfolio:Record<string,string>={}
 for(const lab of ENGINEERING_LABS){
  const d=r.drafts?.[lab.id]
  if(validDraft(d))drafts[lab.id]={source:d.source,startedAt:d.startedAt,notes:d.notes,usedHelp:d.usedHelp,...(d.testedSource===d.source&&isJudgeResult(d.result,lab.id)?{testedSource:d.source,result:d.result}:{})}
 }
 const evidence=Array.isArray(r.evidence)?r.evidence.filter(e=>e&&finite(e.labId)&&validDraft(e)&&finite(e.finishedAt)&&e.finishedAt>=e.startedAt&&e.notes.trim().length>=20&&passedLab(e.labId,e.result)):[]
 const incidentRows=Array.isArray(r.incidents)?r.incidents.filter(e=>e&&INCIDENTS.some(i=>i.id===e.id&&Number.isInteger(e.choice)&&e.choice>=0&&e.choice<i.options.length)&&finite(e.at)&&text(e.reasoning,4000)&&e.reasoning.trim().length>=12):[]
 const incidents=incidentRows.sort((a,b)=>a.at-b.at).filter((e,i,all)=>all.findIndex(x=>x.id===e.id)===i)
 if(r.portfolio&&typeof r.portfolio==='object')for(const [k,v] of Object.entries(r.portfolio))if(/^[0-2]:[0-7]$/.test(k)&&text(v,4000)&&v.trim().length>=20)portfolio[k]=v
 return {drafts,evidence,incidents,portfolio}
}
export function newDraft(id:number,now=Date.now()):LabDraft{
 return {source:ENGINEERING_LABS.find(l=>l.id===id)?.starter??'',startedAt:now,notes:'',usedHelp:false}
}
export function updateDraft(state:EngineeringState,id:number,draft:LabDraft):EngineeringState{
 if(!ENGINEERING_LABS.some(l=>l.id===id)||!validDraft(draft))return state
 return {...state,drafts:{...state.drafts,[id]:draft.testedSource===draft.source?draft:{...draft,testedSource:undefined,result:undefined}}}
}
export function recordLab(state:EngineeringState,id:number,now=Date.now()):EngineeringState{
 const d=state.drafts[id],lab=ENGINEERING_LABS.find(l=>l.id===id)
 if(!lab||!d||!d.source.trim()||d.source===lab.starter||d.notes.trim().length<20||d.testedSource!==d.source||!passedLab(id,d.result)||now<d.startedAt)return state
 if(state.evidence.some(e=>e.labId===id&&e.startedAt===d.startedAt))return state
 return {...state,evidence:[...state.evidence,{labId:id,source:d.source,notes:d.notes,usedHelp:d.usedHelp,startedAt:d.startedAt,finishedAt:now,result:d.result!}]}
}
export function recordIncident(state:EngineeringState,id:string,choice:number,reasoning:string,now=Date.now()):EngineeringState{
 const incident=INCIDENTS.find(i=>i.id===id)
 if(!incident||!Number.isInteger(choice)||choice<0||choice>=incident.options.length||reasoning.trim().length<12||state.incidents.some(e=>e.id===id))return state
 return {...state,incidents:[...state.incidents,{id,choice,reasoning:reasoning.slice(0,4000),at:now}]}
}
export function recordPortfolio(state:EngineeringState,key:string,note:string):EngineeringState{
 if(!/^[0-2]:[0-7]$/.test(key))return state
 const portfolio={...state.portfolio}
 if(!note.trim())delete portfolio[key]
 else if(note.trim().length>=20&&note.length<=4000)portfolio[key]=note.trim()
 else return state
 return {...state,portfolio}
}
export function engineeringSummary(state:EngineeringState){
 const passed=new Set(state.evidence.map(e=>e.labId))
 const independent=new Set(state.evidence.filter(e=>!e.usedHelp).map(e=>e.labId))
 return {passed:passed.size,independent:independent.size,diagnosed:state.incidents.length,correct:state.incidents.filter(e=>INCIDENTS.find(i=>i.id===e.id)?.correct===e.choice).length,portfolio:Object.keys(state.portfolio).length}
}
