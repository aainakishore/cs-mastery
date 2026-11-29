import {localDay,PROBLEMS} from './dailyEngineering'
import type {Attempt} from './dailyEngineering'
export const STUDY_URL='https://aainakishore.github.io/cs-mastery/'
export const ACCOUNTABILITY_KEY='accountabilityV1'
export interface AccountabilitySettings {time:string;weeklyTarget:number}
export function normalizeAccountability(raw:unknown):AccountabilitySettings{
 const r=raw as Partial<AccountabilitySettings>|null
 return {time:typeof r?.time==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)?r.time:'19:00',weeklyTarget:Number.isInteger(r?.weeklyTarget)&&r!.weeklyTarget!>=1&&r!.weeklyTarget!<=7?r!.weeklyTarget!:5}
}
export function weekActivity(attempts:readonly Attempt[],now=new Date()){
 const days=Array.from({length:7},(_,i)=>{
  const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6+i,12)
  const day=localDay(d)
  const rows=attempts.filter(a=>a&&a.day===day&&PROBLEMS.some(p=>p.id===a.problemId)&&typeof a.code==='string'&&a.code.trim()&&['partial','assisted','independent'].includes(a.outcome))
  return {day,label:d.toLocaleDateString(undefined,{weekday:'short'}),attempted:rows.length>0,independent:rows.some(a=>a.outcome==='independent'&&a.hints===0)}
 })
 return {days,count:days.filter(d=>d.attempted).length,independent:days.filter(d=>d.independent).length}
}
export function reminderCalendar(time:string,now=new Date()){
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Invalid reminder time')
 const [h,m]=time.split(':').map(Number)
 const start=new Date(now.getFullYear(),now.getMonth(),now.getDate(),h,m,0)
 if(start<=now)start.setDate(start.getDate()+1)
 const localStamp=(d:Date)=>localDay(d).replaceAll('-','')+'T'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+'00'
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z')
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CS Mastery//Daily Study//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:csm-daily-study-v1@aainakishore.github.io','DTSTAMP:'+stamp,'DTSTART:'+localStamp(start),'DURATION:PT25M','RRULE:FREQ=DAILY','SUMMARY:CS Mastery - one Java problem','DESCRIPTION:Attempt one problem independently. Five minutes counts as a partial attempt.','URL:'+STUDY_URL,'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:Open CS Mastery and attempt one problem','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
