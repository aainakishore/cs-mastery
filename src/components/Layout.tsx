import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  Ellipsis,
  Home,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react'
import { XPBar } from './XPBar'
import { StreakFlame } from './StreakFlame'
import { HeartsBar } from './HeartsBar'

const ACTIVE_KEY = 'csm:activeMs'
const BREAK_INTERVAL_MS = 20 * 60 * 1000

function useActiveMinutes() {
  const [pct, setPct] = useState(0)
  const [minutes, setMinutes] = useState(0)

  useEffect(() => {
    const tick = () => {
      try {
        const stored = parseInt(localStorage.getItem(ACTIVE_KEY) ?? '0', 10) || 0
        setMinutes(Math.floor(stored / 60000))
        setPct(Math.min(100, (stored / BREAK_INTERVAL_MS) * 100))
      } catch {
        // Storage can be unavailable in privacy modes. The meter is optional UI.
      }
    }

    tick()
    const id = setInterval(tick, 5000)
    return () => clearInterval(id)
  }, [])

  return { pct, minutes }
}

interface LayoutProps {
  children: ReactNode
  title?: string
  back?: string
  backLabel?: string
  backState?: unknown
  hideNav?: boolean
}

interface NavItem {
  path: string
  label: string
  icon: LucideIcon
  sections: string[]
}

const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Today', icon: Home, sections: ['mission', 'comeback'] },
  { path: '/curriculum', label: 'Curriculum', icon: BookOpen, sections: ['topic', 'practice', 'quiz', 'result', 'project', 'flashcards'] },
  { path: '/review', label: 'Review', icon: RotateCcw, sections: [] },
  { path: '/more', label: 'More', icon: Ellipsis, sections: ['visual-lab', 'mindmap', 'stats', 'settings', 'mistakes', 'weakness-drill', 'boss'] },
]

function PrimaryNav({ className }: { className: string }) {
  const location = useLocation()
  const section = location.pathname.split('/')[1]

  return (
    <nav className={className} aria-label="Primary navigation">
      <div className="app-dock__inner">
        {NAV_ITEMS.map(({ path, label, icon: Icon, sections }) => {
          const isPage = location.pathname === path
          const isActive = isPage || sections.includes(section)
          return (
            <Link
              key={path}
              to={path}
              className={`app-dock__item${isActive ? ' is-active' : ''}`}
              aria-current={isPage ? 'page' : isActive ? 'location' : undefined}
            >
              <Icon size={19} strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export function Layout({ children, title, back, backLabel = 'Back', backState, hideNav }: LayoutProps) {
  const location = useLocation()
  const { pct, minutes } = useActiveMinutes()

  return (
    <div className="app-shell">
      <a className="app-skip-link" href="#app-content">Skip to content</a>
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-brand-wrap">
            <Link to="/" className="app-brand" aria-label="CS Mastery, Today">
              <span className="app-brand__mark" aria-hidden="true">CS</span>
              <span className="app-brand__copy">
                <strong>CS Mastery</strong>
                {title && title !== 'CS Mastery' && <span>{title}</span>}
              </span>
            </Link>
          </div>

          {!hideNav && <PrimaryNav className="app-desktop-nav" />}

          <div className="app-header__metrics" aria-label="Learning status">
            <XPBar />
            <StreakFlame />
            <HeartsBar />
          </div>
        </div>

        <div className="app-focus-meter" aria-label={`${minutes} of 20 active minutes`}>
          <div className="app-focus-meter__label">
            <span>Focus cycle</span>
            <span>{minutes}m / 20m</span>
          </div>
          <div className="app-focus-meter__track">
            <div
              className={`app-focus-meter__fill${pct > 80 ? ' is-near-break' : ''}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </header>

      <div id="app-content" className={`app-page${hideNav ? ' app-page--no-nav' : ''}`} tabIndex={-1}>
        {back && (
          <div className="app-page__context">
            <Link
              to={back}
              state={backState ?? (back.startsWith('/topic/') ? location.state : undefined)}
              className="app-context-link"
            >
              <ArrowLeft size={17} aria-hidden="true" />
              {backLabel}
            </Link>
          </div>
        )}
        {children}
      </div>

      {!hideNav && <PrimaryNav className="app-dock" />}
    </div>
  )
}
