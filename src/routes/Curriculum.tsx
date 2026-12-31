import { SyllabusGuides } from '../components/SyllabusGuides'
import { ArrowRight, Check, ChevronDown, Lock, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getTopicsByUnit, UNIT_DIFFICULTY, UNIT_LABELS, UNITS } from '../content'
import type { Topic, TopicStatus } from '../content/schema'
import { useProgress } from '../state/ProgressContext'

const levels = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Optional']
const units = UNITS.map((id) => ({
  id,
  title: UNIT_LABELS[id],
  topics: getTopicsByUnit(id),
  level: UNIT_DIFFICULTY[id],
}))

function LessonRow({
  topic, status, curriculumSearch,
}: {
  topic: Topic
  status: TopicStatus
  curriculumSearch: string
}) {
  const label = status === 'learned' ? 'Learned' : status === 'locked' ? 'Locked' : 'Available'
  const Icon = status === 'learned' ? Check : status === 'locked' ? Lock : ArrowRight
  const content = (
    <>
      <span className="curriculum-lesson__copy">
        <strong>{topic.title}</strong>
        <span>{topic.summary}</span>
      </span>
      <span className="curriculum-lesson__status">
        {label} <Icon size={16} aria-hidden="true" />
      </span>
    </>
  )
  return (
    <li>
      {status === 'locked' ? (
        <div className="curriculum-lesson is-locked">{content}</div>
      ) : (
        <Link
          to={`/topic/${topic.id}`}
          state={{ curriculumSearch }}
          className="curriculum-lesson"
        >
          {content}
        </Link>
      )}
    </li>
  )
}

export function Curriculum() {
  const [params, setParams] = useSearchParams()
  const { getTopicProgress } = useProgress()
  const query = params.get('q') ?? ''
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const isSearching = words.length > 0
  const openUnit = params.get('unit')
  const matchingUnits = units.map((unit) => ({
    ...unit,
    matches: isSearching
      ? unit.topics.filter((topic) => {
          const searchable = `${unit.title} ${topic.title} ${topic.summary}`.toLowerCase()
          return words.every((word) => searchable.includes(word))
        })
      : unit.topics,
  })).filter((unit) => unit.matches.length > 0)
  const matchCount = matchingUnits.reduce((sum, unit) => sum + unit.matches.length, 0)

  function updateQuery(value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set('q', value)
      else next.delete('q')
      return next
    }, { replace: true })
  }

  return (
    <Layout title="Curriculum">
      <main className="navigation-page">
        <header className="navigation-page__heading">
          <h1>Curriculum</h1>
          <p>Browse by level or search for a lesson.</p>
        </header>
        <div className="curriculum-search">
          <div className="curriculum-search__field">
            <Search size={21} aria-hidden="true" />
            <input
              id="curriculum-search"
              aria-label="Search curriculum"
              placeholder="Search lessons or units"
              type="search"
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
            />
            {query && (
              <button
                type="button"
                className="curriculum-search__clear"
                aria-label="Clear search"
                onClick={() => {
                  document.getElementById('curriculum-search')?.focus()
                  updateQuery('')
                }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="curriculum-search__count" aria-live="polite">
            {isSearching ? `${matchCount} matching ${matchCount === 1 ? 'lesson' : 'lessons'}` : `${units.length} units · ${matchCount} lessons`}
          </p>
        </div>

        <SyllabusGuides />
        {isSearching && matchCount === 0 && (
          <div className="navigation-panel curriculum-empty">
            <h2>No lessons found</h2>
            <p>Try a broader term such as “arrays”, “SQL”, or “networking”.</p>
          </div>
        )}
        {levels.map((level) => {
          const group = matchingUnits.filter((unit) => unit.level === level.toLowerCase())
          if (!group.length) return null

          return (
            <section className="curriculum-group" key={level} aria-label={`${level} units`}>
              <h2>{level}</h2>
              {group.map((unit) => {
                const isOpen = isSearching || openUnit === String(unit.id)
                const learned = unit.topics.filter((topic) => getTopicProgress(topic.id).status === 'learned').length
                const lessonsId = `curriculum-unit-${unit.id}`
                const unitLabel = (
                  <>
                    <span className="curriculum-unit__name">{unit.title}</span>
                    <span className="curriculum-unit__count">
                      {isSearching ? `${unit.matches.length} found` : `${learned}/${unit.topics.length} learned`}
                    </span>
                  </>
                )
                return (
                  <div key={unit.id} className="navigation-panel curriculum-unit">
                    {isSearching ? (
                      <h3 className="curriculum-unit__header">{unitLabel}</h3>
                    ) : (
                      <h3>
                        <button
                          type="button"
                          className="curriculum-unit__header"
                          aria-expanded={isOpen}
                          aria-controls={lessonsId}
                          onClick={() => setParams(isOpen ? {} : { unit: String(unit.id) }, { replace: true })}
                        >
                          {unitLabel}
                          <ChevronDown size={18} aria-hidden="true" />
                        </button>
                      </h3>
                    )}
                    <ul className="curriculum-unit__lessons" id={lessonsId} hidden={!isOpen}>
                      {isOpen && unit.matches.map((topic) => (
                        <LessonRow
                          key={topic.id}
                          topic={topic}
                          status={getTopicProgress(topic.id).status}
                          curriculumSearch={params.toString()}
                        />
                      ))}
                    </ul>
                  </div>
                )
              })}
            </section>
          )
        })}
      </main>
    </Layout>
  )
}
