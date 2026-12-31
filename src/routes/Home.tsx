import { ArrowRight, BarChart3, BookOpen, ChevronDown, FlaskConical, ListChecks, RotateCcw, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { NudgeBanner } from '../components/NudgeBanner'
import { getTopicById, topics, UNIT_LABELS } from '../content'
import {
  getDailyQuestCompletion, getLastPath, getWeeklyChestStatus, getWeeklyLeagueStatus,
} from '../lib/engagement'
import { getTopMisconceptionsThisWeek } from '../lib/learning'
import { getLearningAnalyticsSummary } from '../lib/learningAnalytics'
import { showRewardNotice } from '../lib/rewards'
import { getDueTopicIds } from '../lib/scheduler'
import { useProgress } from '../state/ProgressContext'

const activityLabels: Record<string, string> = {
  topic: 'Continue lesson',
  practice: 'Resume practice',
  quiz: 'Return to quiz',
  flashcards: 'Return to flashcards',
  project: 'Return to project',
}

export function Home() {
  const {
    getTopicProgress, reviewSchedules, flashcardSchedules, freezeTokens,
    weeklyChestClaimedWeek, claimWeeklyChest,
  } = useProgress()
  const [activity, topicId] = (getLastPath() ?? '').split('/').slice(1)
  const lastTopic = topicId ? getTopicById(topicId) : undefined
  const returning = Boolean(lastTopic && activityLabels[activity] && getTopicProgress(lastTopic.id).status !== 'locked')
  const nextTopic = returning ? lastTopic : topics.find((topic) => getTopicProgress(topic.id).status === 'available')
  const nextPath = nextTopic ? `/${returning ? activity : 'topic'}/${nextTopic.id}` : '/curriculum'
  const due = getDueTopicIds(reviewSchedules).length + getDueTopicIds(flashcardSchedules).length
  const daily = getDailyQuestCompletion()
  const learned = topics.filter((topic) => getTopicProgress(topic.id).status === 'learned').length
  const weeklyLeague = getWeeklyLeagueStatus()
  const weeklyChest = getWeeklyChestStatus(weeklyChestClaimedWeek)
  const misconceptions = getTopMisconceptionsThisWeek(3)
  const analytics = getLearningAnalyticsSummary(7)

  return (
    <Layout title="CS Mastery">
      <main className="navigation-page today-page">
        <header className="navigation-page__heading today-heading">
          <h1>Today</h1>
          <Link to="/stats" className="today-progress">{learned}/{topics.length} lessons learned</Link>
        </header>

        <div className="today-grid">
          <section className="navigation-panel today-next" aria-labelledby="next-lesson">
            <span className="navigation-row__icon"><BookOpen size={22} aria-hidden="true" /></span>
            <p className="today-next__label">{returning ? 'Last studied' : 'Suggested lesson'}</p>
            <h2 id="next-lesson">{nextTopic?.title ?? 'Explore the curriculum'}</h2>
            {nextTopic && <p className="today-next__unit">{UNIT_LABELS[nextTopic.unit]}</p>}
            <p className="today-next__summary">{nextTopic?.summary ?? 'Revisit a lesson or pick a topic to review.'}</p>
            <div className="today-next__actions">
              <Link to={nextPath} state={{ fromToday: true }} className="navigation-button navigation-button--primary">
                {returning ? activityLabels[activity] : nextTopic ? 'Start lesson' : 'Browse curriculum'}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              {nextTopic && <Link to="/curriculum" className="navigation-button">Browse curriculum</Link>}
            </div>
          </section>

          <ul className="navigation-panel navigation-list today-shortcuts">
            <li>
              <Link to="/review" className="navigation-row">
                <span className="navigation-row__icon"><RotateCcw size={20} aria-hidden="true" /></span>
                <span className="navigation-row__copy">
                  <strong>Review</strong>
                  <span>{due ? `${due} ${due === 1 ? 'item' : 'items'} due` : 'Nothing due right now'}</span>
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link to="/mission" className="navigation-row">
                <span className="navigation-row__icon"><ListChecks size={20} aria-hidden="true" /></span>
                <span className="navigation-row__copy">
                  <strong>Daily goals</strong>
                  <span>{daily.completed} of {daily.total} complete</span>
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link to="/visual-lab" state={{ fromToday: true }} className="navigation-row">
                <span className="navigation-row__icon"><FlaskConical size={20} aria-hidden="true" /></span>
                <span className="navigation-row__copy">
                  <strong>Visual Lab</strong>
                  <span>Algorithms and system design guides</span>
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>

        <Link className="today-valley" to="/jade-circuit" aria-label="Play Jade Circuit">
          <img src={`${import.meta.env.BASE_URL}jade/Cover-bellvine.jpg`} alt="" />
          <span>Six valleys · 20 scrolls</span>
          <strong>Jade Circuit</strong>
          <span>Play the story <ArrowRight size={17} aria-hidden="true" /></span>
        </Link>

        <NudgeBanner />

        <details className="navigation-panel today-details" open={weeklyChest.unlocked || undefined}>
          <summary><Trophy size={19} aria-hidden="true" /> Weekly challenge <ChevronDown size={17} aria-hidden="true" /></summary>
          <div className="today-details__body">
            <p>{weeklyLeague.tier} · {weeklyLeague.points} points · {freezeTokens} freeze tokens</p>
            {weeklyLeague.nextTierAt && <p>{weeklyLeague.nextTierAt - weeklyLeague.points} points to the next tier</p>}
            <div className="today-next__actions">
              <Link to="/boss" className="navigation-button">Sunday Boss</Link>
              <button
                type="button"
                disabled={!weeklyChest.unlocked}
                className="navigation-button"
                onClick={() => {
                  const reward = claimWeeklyChest()
                  if (!reward) return
                  showRewardNotice({
                    icon: '🎁',
                    title: `${reward.rarity} Chest`,
                    message: `+${reward.xp} XP${reward.freezeTokens ? ` and +${reward.freezeTokens} freeze tokens` : ''}`,
                  })
                }}
              >
                {weeklyChest.unlocked ? 'Open weekly chest' : weeklyChest.claimed ? 'Chest claimed' : 'Chest locked'}
              </button>
            </div>
          </div>
        </details>

        <details className="navigation-panel today-details">
          <summary><BarChart3 size={19} aria-hidden="true" /> Learning insights <ChevronDown size={17} aria-hidden="true" /></summary>
          <div className="today-details__body">
            <h2>Last 7 days</h2>
            <p>Average time to first correct answer: {analytics.avgTimeToFirstCorrectSec ? `${analytics.avgTimeToFirstCorrectSec}s` : 'Not enough data yet'}</p>
            {misconceptions.length > 0 && (
              <p>Most missed concepts: {misconceptions.map(({ tag, count }) => `${tag} (${count})`).join(', ')}</p>
            )}
            {analytics.correctionRateByTag.length > 0 && (
              <ul>
                {analytics.correctionRateByTag.slice(0, 3).map(({ tag, rate }) => (
                  <li key={tag}>{tag}: {Math.round(rate * 100)}% corrected</li>
                ))}
              </ul>
            )}
            <div className="today-next__actions">
              <Link to="/mistakes" className="navigation-button">Mistake Notebook</Link>
              <Link to="/weakness-drill" className="navigation-button">Weakness Drill</Link>
            </div>
          </div>
        </details>
      </main>
    </Layout>
  )
}
