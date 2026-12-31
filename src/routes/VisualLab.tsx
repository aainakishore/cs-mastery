import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Binary, Boxes, Clock3, CloudOff } from 'lucide-react'
import { Layout } from '../components/Layout'
import { getTopicById, UNIT_LABELS } from '../content'
import { getVisualLearningResource, visualLearningResources } from '../content/visualResources'

function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine)

  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  return isOnline
}

export function VisualLab() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const active = getVisualLearningResource(searchParams.get('resource')) ?? visualLearningResources[0]
  const fromTopic = typeof location.state?.fromTopic === 'string'
    ? getTopicById(location.state.fromTopic)
    : undefined
  const fromToday = location.state?.fromToday === true
  const isOnline = useOnlineStatus()

  return (
    <Layout
      title="Visual Lab"
      back={fromTopic ? `/topic/${fromTopic.id}` : fromToday ? '/' : '/more'}
      backLabel={fromTopic ? 'Back to lesson' : fromToday ? 'Today' : 'More'}
      backState={location.state}
    >
      <main className="navigation-page">
        <header className="navigation-page__heading">
          <h1>Visual Lab</h1>
          <p>Choose a guide to open its interactive lessons in a new tab.</p>
        </header>
        <nav className="visual-lab-picker" aria-label="Visual guides">
          {visualLearningResources.map((resource) => {
            const Icon = resource.id === 'byte-sized-algorithms' ? Binary : Boxes
            const selected = resource.id === active.id
            return (
              <Link
                key={resource.id}
                to={`?resource=${resource.id}`}
                state={location.state}
                replace
                className={`navigation-button${selected ? ' is-selected' : ''}`}
                aria-current={selected ? 'page' : undefined}
              >
                <Icon size={19} aria-hidden="true" /> {resource.title}
              </Link>
            )
          })}
        </nav>

        <section className="navigation-panel visual-lab-guide" aria-labelledby="visual-lab-guide-title">
          <div className="visual-lab-guide__intro">
            <p className="topic-unit-label">{active.eyebrow}</p>
            <h2 id="visual-lab-guide-title">{active.title}</h2>
            <p>{active.description}</p>
            <div className="visual-lab-guide__facts">
              <span><Clock3 size={15} aria-hidden="true" /> {active.duration}</span>
              <span>{active.level}</span>
            </div>
            {isOnline ? (
              <a
                className="navigation-button navigation-button--primary"
                href={active.launchUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open interactive guide <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            ) : (
              <p className="visual-lab-offline" role="status">
                <CloudOff size={20} aria-hidden="true" /> Reconnect to open this external guide.
              </p>
            )}
          </div>

          <div className="visual-lab-guide__related">
            <h3>Related units</h3>
            <ul>
              {active.relatedUnits.map((unit) => (
                <li key={unit}>
                  <Link to={`/curriculum?unit=${unit}`}>{UNIT_LABELS[unit]}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </Layout>
  )
}
