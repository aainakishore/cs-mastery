import { useEffect, useState } from 'react'
import { Trash2, Volume2, VolumeX, Sun, Moon, Shield, Unlock } from 'lucide-react'
import { resetProgress } from '../lib/sync'
import { Link } from 'react-router-dom'
import { useProgress } from '../state/ProgressContext'
import { Layout } from '../components/Layout'
import { getSettings, setSettings, unlockAllTopics } from '../lib/storage'
import type { AppSettings } from '../content/schema'
import { getLearnerTitle } from '../lib/progression'
import { getAuditLog, clearAuditLog, type AuditEvent } from '../lib/security'

export function Settings() {
  const { xp, streak, topicProgress, freezeTokens } = useProgress()
  const learnedCount = topicProgress.filter((p) => p.status === 'learned').length
  const learner = getLearnerTitle(xp)

  const [settings, setLocalSettings] = useState<AppSettings>(() => getSettings())

  const updateSetting = <K extends keyof AppSettings>(key: K, val: AppSettings[K]) => {
    const next = { ...settings, [key]: val }
    setLocalSettings(next)
    setSettings(next)
    // Apply theme immediately
    if (key === 'theme') {
      document.documentElement.classList.toggle('light-mode', val === 'light')
    }
  }

   const handleReset = () => {
     if (confirm('Reset ALL progress? This cannot be undone unless you exported first.')) {
       resetProgress()
     }
   }

   const handleUnlockAll = () => {
     if (confirm('Unlock all topics? Your progress will be preserved.')) {
       unlockAllTopics()
       alert('All topics are now unlocked!')
     }
   }

  // ── Security panel state ──────────────────────────────────────────────
  const [auditLog, setAuditLog] = useState<AuditEvent[]>([])
  const [allowPublicAI, setAllowPublicAI] = useState<boolean>(() => {
    try { return localStorage.getItem('csm:allowPublicAIUrl') === '1' } catch { return false }
  })

  useEffect(() => {
    setAuditLog(getAuditLog())
    const id = setInterval(() => setAuditLog(getAuditLog()), 5000)
    return () => clearInterval(id)
  }, [])

  const toggleAllowPublicAI = () => {
    const next = !allowPublicAI
    setAllowPublicAI(next)
    try {
      if (next) localStorage.setItem('csm:allowPublicAIUrl', '1')
      else localStorage.removeItem('csm:allowPublicAIUrl')
    } catch { /* ignore */ }
  }

  const handleClearAudit = () => {
    if (confirm('Clear the security audit log?')) {
      clearAuditLog()
      setAuditLog([])
    }
  }

  return (
    <Layout title="Settings" back="/">
      <div className="w-full px-4 py-6 lg:px-8">
        <div className="max-w-2xl mx-auto space-y-6">
        {/* Stats */}
        <div className="rounded-2xl p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div>
            <div className="text-2xl font-black text-indigo-300">{xp}</div>
            <div className="text-xs text-slate-400">Total XP</div>
          </div>
          <div>
            <div className="text-2xl font-black text-orange-300">{streak.count}</div>
            <div className="text-xs text-slate-400">Day streak</div>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-300">{learnedCount}</div>
            <div className="text-xs text-slate-400">Topics learned</div>
          </div>
          <div>
            <div className="text-2xl font-black text-cyan-300">{freezeTokens}</div>
            <div className="text-xs text-slate-400">Freeze tokens</div>
          </div>
        </div>
        <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <p className="text-xs uppercase tracking-wider font-bold text-violet-300">Learner identity</p>
          <p className="text-lg font-black text-white mt-1">Level {learner.level} - {learner.title}</p>
          <p className="text-xs text-slate-400 mt-1">
            {learner.nextXp ? `${Math.max(0, learner.nextXp - xp)} XP to next title` : 'Maximum title reached'}
          </p>
        </div>

        {/* Preferences */}
        <div className="rounded-2xl p-5 space-y-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h3 className="font-bold text-slate-200">Preferences</h3>

          {/* Sound toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {settings.sound ? <Volume2 size={18} className="text-indigo-400" /> : <VolumeX size={18} className="text-slate-500" />}
              <div>
                <div className="text-sm text-slate-200 font-medium">Sound effects</div>
                <div className="text-xs text-slate-500">Coin, correct, wrong, fanfare</div>
              </div>
            </div>
            <button
              onClick={() => updateSetting('sound', !settings.sound)}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.sound ? 'bg-indigo-600' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${settings.sound ? 'left-6' : 'left-0.5'}`} />
            </button>
          </div>

          {/* Animations toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg">✨</span>
              <div>
                <div className="text-sm text-slate-200 font-medium">Animations</div>
                <div className="text-xs text-slate-500">Confetti, celebrations</div>
              </div>
            </div>
            <button
              onClick={() => updateSetting('animations', !settings.animations)}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.animations ? 'bg-indigo-600' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${settings.animations ? 'left-6' : 'left-0.5'}`} />
            </button>
          </div>

          {/* Theme toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {settings.theme === 'dark' ? <Moon size={18} className="text-indigo-400" /> : <Sun size={18} className="text-yellow-400" />}
              <div>
                <div className="text-sm text-slate-200 font-medium">Theme</div>
                <div className="text-xs text-slate-500">{settings.theme === 'dark' ? 'Dark mode' : 'Light mode'}</div>
              </div>
            </div>
            <button
              onClick={() => updateSetting('theme', settings.theme === 'dark' ? 'light' : 'dark')}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.theme === 'light' ? 'bg-yellow-500' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${settings.theme === 'light' ? 'left-6' : 'left-0.5'}`} />
            </button>
          </div>

          <div className="space-y-2"><Link to="/device" className="block underline font-semibold">Device, offline updates, reminders &amp; backups</Link><p className="text-sm text-slate-400">Use native Reminders or Calendar for alerts when closed. Review backup conflicts before transferring progress.</p></div>
        </div>

        {/* Security */}
        <div className="rounded-2xl p-5 space-y-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-emerald-400" />
            <h3 className="font-bold text-slate-200">Security &amp; privacy</h3>
          </div>
          <ul className="text-xs text-slate-400 space-y-1">
            <li>• Content Security Policy blocks external scripts.</li>
            <li>• Markdown rendering disables raw HTML.</li>
            <li>• Backups use checksum, namespaced keys, preview and size limits. Not authentication.</li>
            <li>• AI tutor calls are rate-limited and stripped of injection prefixes.</li>
            <li>• Local AI URL is restricted to loopback/LAN by default.</li>
          </ul>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-200 font-medium">Allow public AI URL</div>
              <div className="text-xs text-slate-500">Only enable when you trust the remote endpoint.</div>
            </div>
            <button
              onClick={toggleAllowPublicAI}
              className={`w-12 h-6 rounded-full transition-colors relative ${allowPublicAI ? 'bg-amber-600' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${allowPublicAI ? 'left-6' : 'left-0.5'}`} />
            </button>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider font-bold text-slate-400">Audit log</p>
              <button onClick={handleClearAudit} className="text-xs text-slate-500 hover:text-slate-300">Clear</button>
            </div>
            {auditLog.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No events recorded yet.</p>
            ) : (
              <ul className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                {auditLog.slice(0, 20).map((event, idx) => (
                  <li key={idx} className="text-[11px] text-slate-300 flex justify-between gap-2">
                    <span className="truncate">
                      <span className={`mr-1 font-semibold ${
                        event.kind.startsWith('security') ? 'text-rose-400'
                        : event.kind.startsWith('ai.blocked') ? 'text-amber-400'
                        : 'text-indigo-300'
                      }`}>{event.kind}</span>
                      <span className="text-slate-500">{event.detail ?? ''}</span>
                    </span>
                    <span className="text-slate-600 shrink-0">{new Date(event.at).toLocaleTimeString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

         {/* Danger zone */}
         <div className="bg-red-950/40 border border-red-800 rounded-2xl p-5 space-y-3">
           <h3 className="font-bold text-red-300">Danger zone</h3>
           <button onClick={handleUnlockAll} className="w-full flex items-center justify-center gap-2 bg-amber-700 hover:bg-amber-600 text-white py-3 rounded-xl font-semibold">
             <Unlock size={16} /> Unlock all topics
           </button>
           <button onClick={handleReset} className="w-full flex items-center justify-center gap-2 bg-red-700 hover:bg-red-600 text-white py-3 rounded-xl font-semibold">
             <Trash2 size={16} /> Reset all progress
           </button>
         </div>

        <div className="text-center text-xs" style={{ color: 'var(--text-subtle)' }}>CS Mastery v1.0 — No network. No accounts. 100% local.</div>

        </div>{/* end max-w-2xl */}
      </div>{/* end w-full */}
    </Layout>
  )
}

