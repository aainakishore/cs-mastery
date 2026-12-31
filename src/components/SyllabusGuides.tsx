import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { getTopicById } from '../content'
import { guideSources, syllabusGuides, type SyllabusGuide } from '../content/syllabusGuides'

const panel = { background: 'var(--bg-card)', borderColor: 'var(--border)' }
const muted = { color: 'var(--text-muted)' }
const pageSize = 5

function GuideList({ guides, showLessons = false }: {
  guides: readonly SyllabusGuide[]
  showLessons?: boolean
}) {
  return (
    <ul>
      {guides.map((guide) => {
        const lesson = showLessons && getTopicById(guide.topic)
        return (
          <li key={guide.url} className="border-t py-3 last:pb-0" style={{ borderColor: 'var(--border)' }}>
            <a href={guide.url} target="_blank" rel="noopener noreferrer"
              className="font-semibold underline underline-offset-4">
              {guideSources[guide.source].title} · {guide.title}
              <ArrowUpRight className="ml-1 inline" size={15} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <p className="mt-1 leading-relaxed" style={muted}>{guide.exercise}</p>
            {lesson && (
              <Link className="mt-2 inline-block underline underline-offset-4" to={`/topic/${lesson.id}`}>
                Review {lesson.title}
              </Link>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export function RelatedGuides(props: { topic: string } | { requirement: string }) {
  const guides = syllabusGuides.filter(guide => 'topic' in props
    ? guide.topic === props.topic
    : guide.requirement === props.requirement)
  if (!guides.length) return null
  const sources = new Set(guides.map(guide => guideSources[guide.source].title))
  return (
    <details className="rounded-xl border px-4 py-3 text-sm" style={panel}>
      <summary className="cursor-pointer font-medium">
        {Array.from(sources).join(' & ')} · {guides.length} {guides.length === 1 ? 'exercise' : 'exercises'}
      </summary>
      <div className="mt-3"><GuideList guides={guides} /></div>
    </details>
  )
}

export function SyllabusGuides() {
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(pageSize)
  const [source, setSource] = useState<SyllabusGuide['source']>('notes')
  const words = query.trim().toLowerCase().split(/\s+/)
  const matches = syllabusGuides.filter(guide => {
    if (guide.source !== source) return false
    const text = [guide.title, guide.exercise, getTopicById(guide.topic)?.title].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
  const selected = guideSources[source]

  return (
    <details className="my-4 rounded-xl border p-4 text-sm" style={panel}>
      <summary className="cursor-pointer font-semibold">System Design Notes &amp; CS Lab</summary>
      <p className="mt-2" style={muted}>Try an exercise, then compare your answer with the linked chapter or animation. External guides open in a new tab.</p>
      <div className="my-3 flex flex-wrap gap-2">
        {(['notes', 'lab'] as const).map(id => (
          <button key={id} type="button" aria-pressed={source === id}
            className="min-h-11 rounded-lg border px-3 py-2 font-medium"
            style={source === id ? { background: 'var(--bg-card2)', borderColor: 'currentColor' } : panel}
            onClick={() => { setSource(id); setLimit(pageSize) }}>
            {guideSources[id].title} · {syllabusGuides.filter(guide => guide.source === id).length}
          </button>
        ))}
      </div>
      <input type="search" aria-label="Search exercises" placeholder="Search exercises"
        className="min-h-11 w-full rounded-lg border px-3" style={panel}
        value={query} onChange={event => { setQuery(event.target.value); setLimit(pageSize) }} />
      <div className="my-3 flex flex-wrap justify-between gap-2" style={muted}>
        <span aria-live="polite">{matches.length} {matches.length === 1 ? 'exercise' : 'exercises'}</span>
        <a className="underline underline-offset-4" href={selected.url} target="_blank" rel="noopener noreferrer">
          {selected.title} by {selected.author} <ArrowUpRight className="inline" size={14} aria-hidden="true" />
        </a>
      </div>
      {matches.length === 0 && (
        <p>Try the other guide or <button className="underline" type="button" onClick={() => setQuery('')}>clear search</button>.</p>
      )}
      <GuideList guides={matches.slice(0, limit)} showLessons />
      {matches.length > limit && (
        <button type="button" className="mt-3 min-h-11 rounded-lg border px-3" style={panel}
          onClick={() => setLimit(limit + pageSize)}>
          Show {Math.min(pageSize, matches.length - limit)} more
        </button>
      )}
    </details>
  )
}
