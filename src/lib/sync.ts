import {getAllEntries,clearAll} from './storage'
import {safeJsonParse,checksum,appendAuditEvent} from './security'
import {downloadFile} from './fileTransfer'
import {localDay} from './dailyEngineering'
interface StoredValue {data:unknown;updatedAt:string}
type Entries=Record<string,StoredValue>
interface ExportEnvelope {app:'cs-mastery';version:1;exportedAt:string;checksum:string;entries:Entries}
const MAX_ENTRIES=1000
const MAX_BYTES=8*1024*1024
const deviceKeys=new Set(['csm:auditLog','csm:rateLimits','csm:allowPublicAIUrl','csm:settings','csm:accountabilityV1','csm:activeMs','csm:sessionStart','csm:lastDailyReminder','csm:lastWeeklyVideoReminder','csm:dailyJudgeDraftV1','csm:syllabusCloudPairingV1'])
const validDate=(v:unknown):v is string=>typeof v==='string'&&Number.isFinite(Date.parse(v))
const validValue=(v:unknown):v is StoredValue=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.hasOwn(v,'data')&&validDate((v as StoredValue).updatedAt)
const validKey=(k:string)=>/^csm:[a-zA-Z0-9:_./-]{1,180}$/.test(k)&&!deviceKeys.has(k)
export function transferable(entries:Record<string,unknown>):Entries{
 return Object.fromEntries(Object.entries(entries).filter(([k,v])=>validKey(k)&&validValue(v))) as Entries
}
export function makeBackup(now=new Date()){
 const entries=transferable(getAllEntries())
 const envelope:Omit<ExportEnvelope,'checksum'>={app:'cs-mastery',version:1,exportedAt:now.toISOString(),entries}
 const json=JSON.stringify({...envelope,checksum:checksum(JSON.stringify(envelope))},null,2)
 const file=new File([json],'cs-mastery-progress-'+localDay(now)+'.json',{type:'application/json'})
 if(file.size>MAX_BYTES)throw Error('Backup exceeds 8 MiB. Copy important drafts separately; this file was not exported.')
 return file
}
export function exportProgress(){downloadFile(makeBackup())}
export function parseBackup(text:string):Entries{
 const parsed=safeJsonParse(text,{maxBytes:MAX_BYTES})
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid backup shape')
 const obj=parsed as Record<string,unknown>
 let raw:unknown=parsed
 if(obj.app!==undefined){
  const e=parsed as ExportEnvelope
  if(e.app!=='cs-mastery'||e.version!==1||!validDate(e.exportedAt)||typeof e.checksum!=='string'||!e.entries||typeof e.entries!=='object'||Array.isArray(e.entries))throw Error('Unsupported backup format')
  if(checksum(JSON.stringify({app:e.app,version:e.version,exportedAt:e.exportedAt,entries:e.entries}))!==e.checksum)throw Error('Backup checksum mismatch')
  raw=e.entries
 }
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid backup entries')
 const rows=Object.entries(raw)
 if(rows.length>MAX_ENTRIES)throw Error('Too many backup entries')
 for(const [k,v] of rows){
  if(deviceKeys.has(k))continue // older exports included raw device-local values
  if(!/^csm:[a-zA-Z0-9:_./-]{1,180}$/.test(k)||!validValue(v))throw Error('Invalid stored entry: '+k)
 }
 return transferable(raw as Entries)
}
export interface ImportRow {key:string;kind:'new'|'conflict';incoming:StoredValue;local?:StoredValue}
export function planImport(incoming:Entries,current:Entries):ImportRow[]{
 return Object.entries(transferable(incoming)).flatMap(([key,value]):ImportRow[]=>{
  const local=current[key]
  if(!local)return [{key,kind:'new',incoming:value}]
  if(JSON.stringify(local.data)===JSON.stringify(value.data))return []
  return [{key,kind:'conflict',incoming:value,local}]
 })
}
export async function previewImport(file:File){
 if(file.size>MAX_BYTES)throw Error('Backup exceeds 8 MiB')
 return planImport(parseBackup(await file.text()),transferable(getAllEntries()))
}
export function applyImport(rows:readonly ImportRow[],selected:readonly string[],store:Storage=localStorage){
 const choices=new Set(selected),changes=rows.filter(r=>choices.has(r.key)),previous=new Map<string,string|null>()
 if(new Set(changes.map(r=>r.key)).size!==changes.length)throw Error('Duplicate import rows')
 // Verify the preview is still current before writing anything.
 for(const r of changes){
  if(!validKey(r.key)||!validValue(r.incoming))throw Error('Invalid selected backup row')
  const raw=store.getItem(r.key);previous.set(r.key,raw)
  const current=raw===null?undefined:JSON.parse(raw)
  if(JSON.stringify(current)!==JSON.stringify(r.local))throw Error('Local data changed since preview. Reopen the file.')
 }
 const written:string[]=[]
 try{
  for(const r of changes){store.setItem(r.key,JSON.stringify(r.incoming));written.push(r.key)}
 }catch{
  let failed=false
  for(const key of written.reverse())try{const old=previous.get(key);if(old==null)store.removeItem(key);else store.setItem(key,old)}catch{failed=true}
  throw Error(failed?'Import failed and rollback was incomplete. Restore your backup.':'Import failed; applied changes were rolled back.')
 }
 return written.length
}
export async function importProgress(file:File):Promise<void>{
 // Legacy callers may import only new keys; conflicts require explicit preview/selection.
 const rows=await previewImport(file)
 if(rows.some(r=>r.kind==='conflict'))throw Error('Conflicts require review in Settings')
 applyImport(rows,rows.map(r=>r.key))
}
export function resetProgress(){clearAll();try{appendAuditEvent({kind:'progress.reset'})}catch{/* reset still completes */}window.location.reload()}
