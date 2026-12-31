import {
  ArrowRight, BarChart3, BookOpenCheck, Dumbbell, FlaskConical, Map, Mountain, Settings, Trophy,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Layout } from '../components/Layout'

const groups = [
  {
    label: 'Explore',
    items: [
      { to: '/jade-circuit', icon: Mountain, title: 'Jade Circuit', detail: 'Explore six valleys and solve engineering trials' },
      { to: '/visual-lab', icon: FlaskConical, title: 'Visual Lab', detail: 'Interactive algorithm and system design guides' },
      { to: '/mindmap', icon: Map, title: 'Mind Map', detail: 'See how lessons connect' },
    ],
  },
  {
    label: 'Practice and progress',
    items: [
      { to: '/mistakes', icon: BookOpenCheck, title: 'Mistake Notebook', detail: 'Review questions you missed' },
      { to: '/weakness-drill', icon: Dumbbell, title: 'Weakness Drill', detail: 'Practise concepts you find difficult' },
      { to: '/boss', icon: Trophy, title: 'Sunday Boss', detail: 'Try the weekly challenge' },
      { to: '/stats', icon: BarChart3, title: 'Progress', detail: 'See lesson completion and quiz results' },
      { to: '/settings', icon: Settings, title: 'Settings', detail: 'Manage preferences and saved progress' },
    ],
  },
]

export function More() {
  return (
    <Layout title="More">
      <main className="navigation-page">
        <header className="navigation-page__heading"><h1>More</h1></header>
        {groups.map(({ label, items }) => (
          <section className="curriculum-group" key={label} aria-label={label}>
            <h2>{label}</h2>
            <ul className="navigation-panel navigation-list">
              {items.map(({ to, icon: Icon, title, detail }) => (
                <li key={to}>
                  <Link to={to} className="navigation-row">
                    <span className="navigation-row__icon"><Icon size={20} aria-hidden="true" /></span>
                    <span className="navigation-row__copy"><strong>{title}</strong><span>{detail}</span></span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </Layout>
  )
}
