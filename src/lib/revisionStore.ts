import {get,set} from './storage'
import {localDay} from './dailyEngineering'
import type {PracticeState} from './dailyEngineering'
import {VISUAL_KEY} from './visualLabs'
import {REVISION_KEY,normalizeRevision,ingestSignals,signalsFromAttempts,signalsFromVisual} from './adaptiveRevision'
export function revisionSnapshot(today=localDay()){
 const state=normalizeRevision(get<unknown>(REVISION_KEY))
 const attempts=get<PracticeState>('dailyEngineeringV1')?.attempts
 return ingestSignals(state,[...signalsFromAttempts(Array.isArray(attempts)?attempts:[],today),...signalsFromVisual(get<unknown>(VISUAL_KEY),today)])
}
export function syncRevision(today=localDay()){
 const next=revisionSnapshot(today)
 // Persist imported evidence so old untimestamped visual signals don't drift forward.
 set(REVISION_KEY,next)
 return next
}
