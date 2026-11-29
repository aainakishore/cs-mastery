import {describe,it,expect} from 'vitest'
import {topics,topicDuplicates} from '../content'
import {TRACKS} from '../lib/masteryCurriculum'
import {REQUIREMENTS,MACHINE_CODING,DESIGN_CASES,PAPERS,PORTFOLIO,PHASES} from '../lib/syllabusCurriculum'
import {syllabusCoverage} from '../lib/syllabusCoverage'
describe('syllabus crosswalk',()=>{
  it('has stable unique requirements and maps every mastery group',()=>{
    expect(new Set(REQUIREMENTS.map(r=>r.id)).size).toBe(REQUIREMENTS.length)
    for(const r of REQUIREMENTS) expect(TRACKS.find(t=>t.id===r.track)?.skills.some(s=>s.id===r.skill)).toBe(true)
    for(const t of TRACKS) for(const s of t.skills) expect(REQUIREMENTS.some(r=>r.skill===s.id)).toBe(true)
  })
  it('resolves candidate IDs and canonicalizes legacy duplicate',()=>{
    const c=syllabusCoverage(topics)
    expect(c.rows.flatMap(r=>r.missingIds)).toEqual([])
    expect(new Set(topics.map(t=>t.id)).size).toBe(topics.length)
    expect(topicDuplicates.some(d=>d.id==='embedded-databases')).toBe(true)
    expect(topicDuplicates.find(d=>d.id==='embedded-databases')?.kept).toContain('/foundations/')
    expect(c.linked+c.review+c.unmapped).toBe(REQUIREMENTS.length)
    expect(c.rows.find(r=>r.id==='ai-inference')?.status).toBe('review')
    expect(c.rows.find(r=>r.id==='greedy')?.status).toBe('unmapped')
  })
  it('retains the problem and assignment banks',()=>{
    expect(REQUIREMENTS.filter(r=>r.track==='dsa').length).toBe(32)
    expect(MACHINE_CODING.length).toBe(12)
    expect(DESIGN_CASES.length).toBe(25)
    expect(PAPERS.length).toBe(10)
    expect(PORTFOLIO.length).toBe(3)
    expect(PHASES.length).toBe(7)
  })
})
