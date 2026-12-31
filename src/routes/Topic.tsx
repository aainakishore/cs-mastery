import { RelatedGuides } from '../components/SyllabusGuides'
import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUp, Binary, BookOpen, Boxes, Brain, Layers, Terminal } from 'lucide-react'
import { getTopicById, UNIT_LABELS } from '../content'
import { useProgress } from '../state/ProgressContext'
import { useHearts } from '../state/HeartsContext'
import { GuideView } from '../components/GuideView'
import { Layout } from '../components/Layout'
import { TopicNotes } from '../components/TopicNotes'
import { AITutor } from '../components/AITutor'
import { TopicSnapshot } from '../components/TopicSnapshot'
import { hasPractice } from '../content/practice'
import { recordEngagementEvent } from '../lib/engagement'
import { getVisualLearningResource } from '../content/visualResources'

export function Topic() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const fromToday = location.state?.fromToday === true
  const { getTopicProgress } = useProgress()
  const { canAttemptQuiz, count: hearts } = useHearts()

  const topic = id ? getTopicById(id) : undefined

  useEffect(() => {
    if (topic) recordEngagementEvent({ type: 'topicVisited', topicId: topic.id })
  }, [topic])

  if (!topic) {
    return <Layout title="Lesson unavailable" back="/curriculum" backLabel="Curriculum"><div className="p-8 text-center text-slate-400">Topic not found.</div></Layout>
  }

  const progress = getTopicProgress(topic.id)
  const hasGuide = !topic.guide.startsWith('<!--')
  const guideTitle = topic.guide.match(/^\s*#\s+([^\r\n]+)\r?\n/)
  const guideMarkdown = guideTitle?.[1].trim() === topic.title
    ? topic.guide.slice(guideTitle[0].length).trimStart()
    : topic.guide
  const showPractice = hasPractice(topic.id)
  const visualResourceId = topic.unit === 8 || ['time-space-complexity', 'recursion-mental-model'].includes(topic.id)
    ? 'byte-sized-algorithms'
    : [9, 10, 13].includes(topic.unit)
      ? 'designed-to-scale'
      : null
  const visualResource = getVisualLearningResource(visualResourceId)
  const curriculumParams = typeof location.state?.curriculumSearch === 'string'
    ? new URLSearchParams(location.state.curriculumSearch)
    : new URLSearchParams({ unit: String(topic.unit) })
  const curriculumPath = `/curriculum?${curriculumParams.toString()}`

  // Extract reading time from guide (looks for "~N min" in second line)
  const readingTimeMatch = topic.guide.match(/~(\d+)\s*min/)
  const readingTime = readingTimeMatch ? parseInt(readingTimeMatch[1]) : null

  return (
    <Layout title={topic.title} back={fromToday ? '/' : curriculumPath} backLabel={fromToday ? 'Today' : 'Curriculum'}>
      <main className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="topic-unit-label">{UNIT_LABELS[topic.unit]}</span>
          {readingTime && (
            <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full flex items-center gap-1">
              📖 ~{readingTime} min read
            </span>
          )}
          {progress.status === 'learned' && (
            <span className="text-emerald-400 text-xs font-bold bg-emerald-900/40 px-2 py-1 rounded-full">✓ Learned</span>
          )}
        </div>
        <h1 className="topic-heading">{topic.title}</h1>
        <p className="topic-summary">{topic.summary}</p>
        <nav id="lesson-activities" className="topic-actions" aria-label="Lesson activities" tabIndex={-1}>
          {showPractice && (
            <Link to={`/practice/${topic.id}`} state={location.state} className="navigation-button">
              <Terminal size={16} aria-hidden="true" /> Practice
            </Link>
          )}
          <Link to={`/flashcards/${topic.id}`} state={location.state} className="navigation-button">
            <Layers size={16} aria-hidden="true" /> Flashcards
          </Link>
          <Link to={`/project/${topic.id}`} state={location.state} className="navigation-button">
            <Brain size={16} aria-hidden="true" /> Project
          </Link>
          {canAttemptQuiz() ? (
            <Link to={`/quiz/${topic.id}`} state={location.state} className="navigation-button navigation-button--primary">
              Take quiz <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : (
            <button type="button" disabled className="navigation-button">Quiz · No hearts ({hearts}/5)</button>
          )}
        </nav>
        <TopicSnapshot topic={topic} />
        <RelatedGuides topic={topic.id} />
        {visualResource && (
          <Link
            className="topic-visual-companion"
            to={`/visual-lab?resource=${visualResource.id}`}
            state={{ fromTopic: topic.id, curriculumSearch: curriculumParams.toString(), fromToday }}
          >
            <span className="topic-visual-companion__icon" aria-hidden="true">
              {visualResource.id === 'byte-sized-algorithms' ? <Binary size={20} /> : <Boxes size={20} />}
            </span>
            <span className="topic-visual-companion__copy">
              <span>Visual companion</span>
              <strong>{visualResource.title}</strong>
              <small>Build intuition here, then return for hands-on practice.</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        )}
        {hasGuide ? (
          <GuideView markdown={guideMarkdown} />
        ) : (
          <div className="bg-slate-800 rounded-2xl p-8 text-center text-slate-400">
            <BookOpen size={32} className="mx-auto mb-3 opacity-40" />
            <p>Guide coming soon for this topic.</p>
          </div>
        )}

        <a href="#lesson-activities" className="app-context-link">
          <ArrowUp size={17} aria-hidden="true" /> Lesson activities
        </a>
        <TopicNotes topicId={topic.id} />
        <AITutor topicGuide={topic.guide} topicTitle={topic.title} />
      </main>
    </Layout>
  )
}
