import { Link } from 'react-router-dom'
import { BookOpen, Brain, ChartNoAxesCombined, ChevronRight, CircuitBoard, Compass, Laptop, LibraryBig, Map, MessageSquare, Settings } from 'lucide-react'
import './learning-directory.css'

const groups = [
  {
    name: 'Practice and review',
    tools: [
      { to: '/review', name: 'Recall lab', description: 'Review concepts due today with spaced repetition.', icon: Brain },
      { to: '/visual-labs', name: 'Visual labs', description: 'Step through algorithms and watch how the data changes.', icon: CircuitBoard },
      { to: '/engineering', name: 'Engineering lab', description: 'Work through production scenarios and design decisions.', icon: Laptop },
      { to: '/interview', name: 'Interview practice', description: 'Practice explaining your choices with a structured prompt.', icon: MessageSquare },
    ],
  },
  {
    name: 'Plan your learning',
    tools: [
      { to: '/syllabus', name: 'Syllabus', description: 'Follow the study roadmap from foundations to advanced topics.', icon: Compass },
      { to: '/library', name: 'Topic library', description: 'Browse lessons, examples, and exercises by subject.', icon: LibraryBig },
      { to: '/mindmap', name: 'Concept map', description: 'See how topics connect and find what to learn first.', icon: Map },
      { to: '/mastery', name: 'Mastery', description: 'See which skills have practice evidence and which need work.', icon: BookOpen },
    ],
  },
  {
    name: 'Progress and settings',
    tools: [
      { to: '/stats', name: 'Study stats', description: 'Review your activity and progress over time.', icon: ChartNoAxesCombined },
      { to: '/device', name: 'Device and backups', description: 'Check offline availability and move your saved progress.', icon: Laptop },
      { to: '/settings', name: 'Settings', description: 'Change your theme and study preferences.', icon: Settings },
    ],
  },
]

export function LearningDirectory({ due }: { due: number }) {
  return (
    <nav aria-labelledby="learning-tools-title" id="learning-tools" className="csm-guide">
      <h2 id="learning-tools-title" tabIndex={-1}>Find your next step</h2>
      <p>Start with today’s practice, then pick a tool for what you want to learn.</p>
      {groups.map(group => (
        <section key={group.name}>
          <h3>{group.name}</h3>
          <ul>{group.tools.map(({ to, name, description, icon: Icon }) => (
            <li key={to}><Link className="csm-tool" to={to}>
              <span className="csm-tool-icon"><Icon size={18} aria-hidden="true" /></span>
              <span><strong>{name}{to === '/review' && due > 0 && <small>{due} due</small>}</strong><span>{description}</span></span>
              <ChevronRight size={15} aria-hidden="true" />
            </Link></li>
          ))}</ul>
        </section>
      ))}
    </nav>
  )
}
