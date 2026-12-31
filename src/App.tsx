import { startAutomaticSyllabusSync } from './lib/syllabusCloud'
import { BrowserRouter, HashRouter, Routes, Route, useLocation, Link } from 'react-router-dom'
import { useEffect, useRef, useState, Component, lazy, Suspense, type ReactNode } from 'react'
import { ProgressProvider, useProgress } from './state/ProgressContext'
import { HeartsProvider } from './state/HeartsContext'
import { BreakModal } from './components/BreakModal'
import { AchievementToast } from './components/AchievementToast'
import { RewardToast } from './components/RewardToast'
import { RewardBurst } from './components/RewardBurst'

import { Today } from './routes/Today'

import { getSettings, clearAll } from './lib/storage'
import type { Achievement } from './lib/achievements'
import { setLastPath } from './lib/engagement'
import { REWARD_EVENT_NAME, type RewardNotice } from './lib/rewards'

const Router=import.meta.env.MODE==='ios'?HashRouter:BrowserRouter
const JadeStory=lazy(()=>import('./routes/JadeStory').then(m=>({default:m.JadeCircuit})))
const JadeCircuit=lazy(()=>import('./routes/JadeCircuit').then(m=>({default:m.JadeCircuit})))
const Home=lazy(()=>import('./routes/Home').then(m=>({default:m.Home})))
const Mastery=lazy(()=>import('./routes/Mastery').then(m=>({default:m.Mastery})))
const Syllabus=lazy(()=>import('./routes/Syllabus').then(m=>({default:m.Syllabus})))
const VisualLabs=lazy(()=>import('./routes/VisualLabs').then(m=>({default:m.VisualLabs})))
const Topic=lazy(()=>import('./routes/Topic').then(m=>({default:m.Topic})))
const Quiz=lazy(()=>import('./routes/Quiz').then(m=>({default:m.Quiz})))
const Result=lazy(()=>import('./routes/Result').then(m=>({default:m.Result})))
const Project=lazy(()=>import('./routes/Project').then(m=>({default:m.Project})))
const Review=lazy(()=>import('./routes/Review').then(m=>({default:m.Review})))
const AdaptiveReview=lazy(()=>import('./routes/AdaptiveReview').then(m=>({default:m.AdaptiveReview})))
const Engineering=lazy(()=>import('./routes/Engineering').then(m=>({default:m.Engineering})))
const Interview=lazy(()=>import('./routes/Interview').then(m=>({default:m.Interview})))
const Flashcards=lazy(()=>import('./routes/Flashcards').then(m=>({default:m.Flashcards})))
const Settings=lazy(()=>import('./routes/Settings').then(m=>({default:m.Settings})))
const DeviceSettings=lazy(()=>import('./routes/DeviceSettings').then(m=>({default:m.DeviceSettings})))
const MindMapRoute=lazy(()=>import('./routes/MindMapRoute').then(m=>({default:m.MindMapRoute})))
const Stats=lazy(()=>import('./routes/Stats').then(m=>({default:m.Stats})))
const Practice=lazy(()=>import('./routes/Practice').then(m=>({default:m.Practice})))
const SundayBoss=lazy(()=>import('./routes/SundayBoss').then(m=>({default:m.SundayBoss})))
const DailyMission=lazy(()=>import('./routes/DailyMission').then(m=>({default:m.DailyMission})))
const Comeback=lazy(()=>import('./routes/Comeback').then(m=>({default:m.Comeback})))
const MistakeNotebook=lazy(()=>import('./routes/MistakeNotebook').then(m=>({default:m.MistakeNotebook})))
const WeaknessDrill=lazy(()=>import('./routes/WeaknessDrill').then(m=>({default:m.WeaknessDrill})))

const BREAK_INTERVAL_MS = 20 * 60 * 1000 // 20 minutes of VISIBLE use

// ---- Active-time tracker ----
// Measures real wall-clock time the tab is visible.
// Persists to localStorage so it survives page reloads.
// Pauses automatically when tab is hidden or phone screen locks.
const ACTIVE_KEY = 'csm:activeMs'
const SESSION_START_KEY = 'csm:sessionStart'

function getStoredActiveMs(): number {
  try { return parseInt(localStorage.getItem(ACTIVE_KEY) ?? '0', 10) || 0 } catch { return 0 }
}
function saveActiveMs(ms: number) {
  try { localStorage.setItem(ACTIVE_KEY, String(ms)) } catch { /* ignore */ }
}

class ErrorBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null }
  static getDerivedStateFromError(e: Error) { return { error: e.message } }
  render() {
    if (this.state.error) {
      return (
        <div style={{ background: '#020617', color: '#f87171', padding: 32, fontFamily: 'monospace', minHeight: '100vh' }}>
          <h2>App crashed 💥</h2>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 13 }}>{this.state.error}</pre>
          <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
            <button
              onClick={() => { this.setState({ error: null }); window.location.href = '/cs-mastery/' }}
              style={{ background: '#4f46e5', color: '#fff', padding: '8px 16px', border: 'none', borderRadius: 8, cursor: 'pointer' }}
            >
              ← Go home (keep progress)
            </button>
            <button
              onClick={() => { if(window.confirm('Delete ALL local study data? This cannot be undone without a backup.')){clearAll(); window.location.reload()} }}
              style={{ background: '#7f1d1d', color: '#fca5a5', padding: '8px 16px', border: '1px solid #991b1b', borderRadius: 8, cursor: 'pointer' }}
            >
              Reset app data &amp; reload
            </button>
          </div>
          <p style={{ marginTop: 12, color: '#94a3b8', fontSize: 12 }}>
            "Go home" preserves all your progress. Only use reset as a last resort.
          </p>
        </div>
      )
    }
    return this.props.children
  }
}

function AppShell() {
  const { grantStreakBoost } = useProgress()
  const location = useLocation()
  const [showBreak, setShowBreak] = useState(false)
  const [pendingAchievement, setPendingAchievement] = useState<Achievement | null>(null)
  const [rewardNotice, setRewardNotice] = useState<RewardNotice | null>(null)
  const sessionStartRef = useRef<number | null>(null)
  useEffect(startAutomaticSyllabusSync, [])

  // Apply saved theme on mount
  useEffect(() => {
    const s = getSettings()
    document.documentElement.classList.toggle('light-mode', s.theme === 'light')
  }, [])

  // Keep track of the last legacy learning route.
  useEffect(() => {
    const path = location.pathname
    if (path.startsWith('/topic/') || path.startsWith('/quiz/') || path === '/review' || path.startsWith('/flashcards/')) {
      setLastPath(path)
    }
  }, [location.pathname])

  useEffect(() => {
    const onReward = (event: Event) => {
      const custom = event as CustomEvent<RewardNotice>
      if (custom.detail) setRewardNotice(custom.detail)
    }
    window.addEventListener(REWARD_EVENT_NAME, onReward)
    return () => window.removeEventListener(REWARD_EVENT_NAME, onReward)
  }, [])

  useEffect(() => {
    // Start counting when tab becomes visible, stop when hidden
    const startSession = () => {
      if (document.visibilityState === 'visible') {
        sessionStartRef.current = Date.now()
        try { localStorage.setItem(SESSION_START_KEY, String(sessionStartRef.current)) } catch { /* ignore */ }
      } else {
        // Tab hidden — flush elapsed time into storage
        if (sessionStartRef.current !== null) {
          const elapsed = Date.now() - sessionStartRef.current
          const prev = getStoredActiveMs()
          saveActiveMs(prev + elapsed)
          sessionStartRef.current = null
        }
      }
    }

    // Check every 30s if we've crossed 20 min of accumulated visible time
    const checkBreak = () => {
      if (document.visibilityState !== 'visible' || sessionStartRef.current === null) return
      const sessionElapsed = Date.now() - sessionStartRef.current
      const totalMs = getStoredActiveMs() + sessionElapsed
      if (totalMs >= BREAK_INTERVAL_MS && !showBreak) {
        setShowBreak(true)
        // Reset counter after triggering
        saveActiveMs(0)
        sessionStartRef.current = Date.now()
      }
    }

    // Kick off immediately if visible
    if (document.visibilityState === 'visible') {
      sessionStartRef.current = Date.now()
    }

    document.addEventListener('visibilitychange', startSession)
    const interval = setInterval(checkBreak, 30_000)

    return () => {
      document.removeEventListener('visibilitychange', startSession)
      clearInterval(interval)
      // Flush on unmount
      if (sessionStartRef.current !== null) {
        const elapsed = Date.now() - sessionStartRef.current
        saveActiveMs(getStoredActiveMs() + elapsed)
      }
    }
  }, [showBreak])

  return (
    <>
      {showBreak && location.pathname !== '/' && location.pathname !== '/mission' && !location.pathname.startsWith('/engineering') && location.pathname !== '/interview' && location.pathname !== '/review' && (
        <BreakModal
          onBoost={() => { grantStreakBoost(); setShowBreak(false) }}
          onDismiss={() => setShowBreak(false)}
        />
      )}
      <AchievementToast achievement={pendingAchievement} onDone={() => setPendingAchievement(null)} />
      <RewardToast reward={rewardNotice} onDone={() => setRewardNotice(null)} />
      <RewardBurst reward={rewardNotice} onDone={() => setRewardNotice(null)} />
      <Suspense fallback={<main className="p-6" role="status">Loading learning tool… <Link to="/" className="underline">Back to Today</Link></main>}>
      <Routes>
        <Route path="/" element={<Today />} />
        <Route path="/jade-circuit/story" element={<JadeStory homeURL="/jade-circuit" />} />
        <Route path="/jade-circuit" element={<JadeCircuit />} />
        <Route path="/visual-labs" element={<VisualLabs />} />
        <Route path="/visual-labs/:id" element={<VisualLabs />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/engineering" element={<Engineering />} />
        <Route path="/engineering/:id" element={<Engineering />} />
        <Route path="/syllabus" element={<Syllabus />} />
        <Route path="/mastery" element={<Mastery />} />
        <Route path="/library" element={<Home />} />
        <Route path="/mission" element={<Today />} />
        <Route path="/quests" element={<DailyMission />} />
        <Route path="/comeback" element={<Comeback />} />
        <Route path="/topic/:id" element={<Topic />} />
        <Route path="/quiz/:id" element={<Quiz />} />
        <Route path="/result/:id" element={<Result />} />
        <Route path="/project/:id" element={<Project />} />
        <Route path="/review" element={<AdaptiveReview />} />
        <Route path="/legacy-review" element={<Review />} />
        <Route path="/mistakes" element={<MistakeNotebook />} />
        <Route path="/weakness-drill" element={<WeaknessDrill />} />
        <Route path="/flashcards/:id" element={<Flashcards />} />
        <Route path="/device" element={<DeviceSettings />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/mindmap" element={<MindMapRoute />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/practice/:id" element={<Practice />} />
        <Route path="/boss" element={<SundayBoss />} />
        <Route path="*" element={<main className="p-6"><h1 className="text-xl font-semibold">Page not found</h1><Link to="/" className="underline">Back to Today</Link></main>} />
      </Routes>
      </Suspense>
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <ProgressProvider>
        <HeartsProvider>
          <Router basename={import.meta.env.MODE==='ios'?undefined:import.meta.env.BASE_URL}>
            <AppShell />
          </Router>
        </HeartsProvider>
      </ProgressProvider>
    </ErrorBoundary>
  )
}
