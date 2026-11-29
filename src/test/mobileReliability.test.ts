import {describe,it,expect,beforeEach} from 'vitest'
import {weekActivity,normalizeAccountability,reminderCalendar} from '../lib/mobileAccountability'
import type {Attempt} from '../lib/dailyEngineering'
import {makeBackup,parseBackup,planImport,applyImport,transferable} from '../lib/sync'
const old='2026-11-29T00:00:00.000Z',recent='2026-11-30T00:00:00.000Z'
const a:Attempt={problemId:217,day:'2026-11-30',code:'my reasoning',outcome:'partial',hints:0,startedAt:1,finishedAt:2}
beforeEach(()=>localStorage.clear())
describe('mobile accountability',()=>{
 it('counts actual attempts once per local day, not app opens',()=>{
  const r=weekActivity([a,a,{...a,day:'2026-11-29',outcome:'independent'},{...a,day:'2026-11-28',code:''}],new Date(2026,10,30,12))
  expect(r.count).toBe(2);expect(r.independent).toBe(1);expect(r.days[0].day).toBe('2026-11-24')
 })
 it('exports repeating floating local time with alarm and URL',()=>{
  const text=reminderCalendar('19:00',new Date(2026,10,30,20))
  expect(text).toContain('DTSTART:20261201T190000');expect(text).toContain('RRULE:FREQ=DAILY');expect(text).toContain('BEGIN:VALARM')
  expect(()=>reminderCalendar('99:00')).toThrow()
  expect(normalizeAccountability({time:'wrong',weeklyTarget:8})).toEqual({time:'19:00',weeklyTarget:5})
 })
})
describe('backup safety',()=>{
 it('excludes raw housekeeping and device preferences, verifies checksum',async()=>{
  localStorage.setItem('csm:dailyEngineeringV1',JSON.stringify({data:{attempts:[a]},updatedAt:old}))
  localStorage.setItem('csm:settings',JSON.stringify({data:{theme:'dark'},updatedAt:old}))
  localStorage.setItem('csm:activeMs','123')
  const file=makeBackup(new Date(2026,10,30))
  // jsdom File.text support differs by version; test export filtering directly too.
  expect(file.name).toContain('2026-11-30')
  expect(Object.keys(transferable({'csm:x':{data:1,updatedAt:old},'csm:activeMs':123,'csm:settings':{data:{},updatedAt:old}}))).toEqual(['csm:x'])
  expect(()=>parseBackup(JSON.stringify({app:'cs-mastery',version:1,exportedAt:old,checksum:'wrong',entries:{}}))).toThrow(/checksum/)
 })
 it('rejects invalid shapes and treats different histories as conflicts regardless of timestamps',()=>{
  expect(()=>parseBackup('{"csm:x":{"updatedAt":"bad"}}')).toThrow()
  const current={'csm:dailyEngineeringV1':{data:{attempts:[a]},updatedAt:old}}
  const incoming={'csm:dailyEngineeringV1':{data:{attempts:[]},updatedAt:recent},'csm:new':{data:1,updatedAt:recent}}
  const rows=planImport(incoming,current)
  expect(rows.map(r=>r.kind)).toEqual(['conflict','new'])
  localStorage.setItem('csm:dailyEngineeringV1',JSON.stringify(current['csm:dailyEngineeringV1']))
  expect(applyImport(rows,['csm:new'])).toBe(1)
  expect(JSON.parse(localStorage.getItem('csm:dailyEngineeringV1')!).data.attempts).toHaveLength(1)
  expect(JSON.parse(localStorage.getItem('csm:new')!).updatedAt).toBe(recent)
 })
 it('reads legacy backups with raw device housekeeping without transferring it',()=>{
  expect(parseBackup(JSON.stringify({'csm:activeMs':123,'csm:allowPublicAIUrl':1,'csm:dailyEngineeringV1':{data:{attempts:[a]},updatedAt:old}}))).toEqual({'csm:dailyEngineeringV1':{data:{attempts:[a]},updatedAt:old}})
 })
 it('rejects stale preview before applying any change',()=>{
  const rows=planImport({'csm:a':{data:1,updatedAt:old}},{})
  localStorage.setItem('csm:a',JSON.stringify({data:2,updatedAt:recent}))
  expect(()=>applyImport(rows,['csm:a'])).toThrow(/changed/)
  expect(JSON.parse(localStorage.getItem('csm:a')!).data).toBe(2)
 })
})
