import { REQUIREMENTS } from './syllabusCurriculum'
import type { Topic } from '../content/schema'
import { kindForTopic } from './practiceRegistry'
export function inspectTopic(topic:Topic) {
  const guide = typeof topic.guide==='string'?topic.guide.trim():''
  const questions=Array.isArray(topic.questions)?topic.questions.length:0
  const labs=topic.practice?.labs?.length ?? 0
  const kind=kindForTopic(topic.id)
  return {topic,guideChars:guide.length,questions,labs,kind,thin:guide.length<2000 || guide.startsWith('<!--') || questions<8,designOnly:/no code required/i.test(topic.project?.brief ?? ''),sourceOnly:['code-java','code-python','code-js'].includes(kind)}
}
export function syllabusCoverage(topics:readonly Topic[]) {
  const index=new Map(topics.map(t=>[t.id,t]))
  const rows=REQUIREMENTS.map(req=>{
    const candidates=req.topics.flatMap(id=>{const t=index.get(id);return t?[inspectTopic(t)]:[]})
    const missingIds=req.topics.filter(id=>!index.has(id))
    const status=!candidates.length?'unmapped':req.gap || missingIds.length || candidates.some(c=>c.thin || c.designOnly || c.sourceOnly)?'review':'linked'
    return {...req,candidates,missingIds,status}
  })
  const mappedIds=new Set(REQUIREMENTS.flatMap(r=>r.topics))
  return {rows,linked:rows.filter(r=>r.status==='linked').length,review:rows.filter(r=>r.status==='review').length,unmapped:rows.filter(r=>r.status==='unmapped').length,unmappedTopics:topics.filter(t=>!mappedIds.has(t.id)),thinTopics:topics.map(inspectTopic).filter(t=>t.thin)}
}
