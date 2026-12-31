import { ArrowRight, CheckCircle2, Circle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getDailyQuestCompletion } from '../lib/engagement'

export function DailyMission() {
  const daily = getDailyQuestCompletion()

  return (
    <Layout title="Daily goals" back="/" backLabel="Today">
      <main className="navigation-page">
        <header className="navigation-page__heading">
          <h1>Daily goals</h1>
          <p>{daily.completed} of {daily.total} complete</p>
        </header>
        <ul className="navigation-panel navigation-list">
          {daily.quests.map((quest) => {
            const complete = quest.count >= quest.target
            const Icon = complete ? CheckCircle2 : Circle
            return (
              <li key={quest.id}>
                <Link to={quest.route} className="navigation-row">
                  <span className="navigation-row__icon"><Icon size={20} aria-hidden="true" /></span>
                  <span className="navigation-row__copy">
                    <strong>{quest.title}{complete && <span className="sr-only"> (complete)</span>}</strong>
                    <span>{quest.description}</span>
                  </span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ul>
      </main>
    </Layout>
  )
}
