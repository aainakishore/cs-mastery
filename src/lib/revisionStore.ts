import {get,set} from './storage'
import {localDay} from './dailyEngineering'
import type {PracticeState} from './dailyEngineering'
import {VISUAL_KEY} from './visualLabs'
import type {Lab,Scenario} from './visualLabs'
import {REVISION_KEY,normalizeRevision,ingestSignals,signalsFromAttempts,signalsFromVisual} from './adaptiveRevision'
import type {Signal} from './adaptiveRevision'
export function revisionSnapshot(today=localDay()){
 const state=normalizeRevision(get<unknown>(REVISION_KEY))
 const attempts=get<PracticeState>('dailyEngineeringV1')?.attempts
 return ingestSignals(state,[...signalsFromAttempts(Array.isArray(attempts)?attempts:[],today),...signalsFromVisual(get<unknown>(VISUAL_KEY),today)])
}
export function syncRevision(today=localDay(),live?:Signal){
 const raw=get<unknown>(REVISION_KEY)
 const snapshot=revisionSnapshot(today)
 const next=live?ingestSignals(snapshot,[live]):snapshot
 // No-op refresh must not write: prevents storage-event feedback across tabs.
 if(JSON.stringify(raw)!==JSON.stringify(next))set(REVISION_KEY,next)
 return next
}
export function captureVisualChoice(lab:Lab,scenario:Scenario,index:number,choice:number,today=localDay()){
 const transition=scenario.steps[index]
 if(!transition||!Number.isInteger(choice)||choice<0||choice>=transition.options.length)return syncRevision(today)
 const weak=choice!==transition.correct
 return syncRevision(today,{id:'live:'+lab.id+'/'+scenario.id+':'+index+':'+choice+':'+today,cardId:'visual:'+lab.id,day:today,weak,reason:weak?'visual prediction missed':'visual prediction correct'})
}
