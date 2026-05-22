// ============================================================================
//  TerminalPractice  —  React component that shows a "real" terminal UI and
//  routes every typed command through the in-browser simulator.
//  ----------------------------------------------------------------------------
//  For non-React readers:
//   - `useState`  is React's "remember this value across re-renders" tool.
//   - `useEffect` runs side-effects (auto-scrolling, telling the parent we're
//      done) AFTER React paints.
//   - `useRef`    grabs DOM elements so we can imperatively focus the input
//      or scroll the log to the bottom.
//   - The component owns 3 pieces of state:
//        fs       — the entire virtual filesystem + env, see terminalSim.ts
//        lines    — the on-screen scroll-back buffer (every output line)
//        done     — the Set of challenge IDs the user has solved
//   - When the user presses Enter, `runCommand` clones the fs, executes the
//     line, appends new output lines, and re-evaluates each unfinished
//     challenge against the post-command state.
// ============================================================================

import { useState, useRef, useEffect, useCallback } from 'react'
import { execute, makeStarterFs, prompt, type FsState } from '../lib/terminalSim'
import { checkChallenge, type Lab } from '../content/practice'

interface Props {
  lab: Lab                                  // which lab (challenges + setup) to run
  onComplete?: (completedIds: string[]) => void  // callback so parent can save progress
}

type Line =
  | { kind: 'prompt'; text: string }
  | { kind: 'input'; text: string }
  | { kind: 'output'; text: string }
  | { kind: 'success'; text: string }
  | { kind: 'system'; text: string }

export function TerminalPractice({ lab, onComplete }: Props) {
  const [fs, setFs] = useState<FsState>(() => {
    const s = makeStarterFs()
    lab.setup?.(s)
    return s
  })
  const [lines, setLines] = useState<Line[]>([
    { kind: 'system', text: `Welcome! Type \`help\` to see commands. Press ↑/↓ for history.` },
  ])
  const [input, setInput] = useState('')
  const [histIdx, setHistIdx] = useState<number | null>(null)
  const [done, setDone] = useState<Set<string>>(new Set())
  const [showHint, setShowHint] = useState<Record<string, boolean>>({})

  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // auto-scroll on new lines
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [lines])

  // notify parent of completion changes
  useEffect(() => {
    onComplete?.([...done])
  }, [done, onComplete])

  // focus input on click anywhere in terminal
  const focusInput = () => inputRef.current?.focus()

  const runCommand = useCallback((cmd: string) => {
    const promptText = prompt(fs)
    setLines(prev => [...prev, { kind: 'prompt', text: promptText }, { kind: 'input', text: cmd }])

    // Special UI command: clear
    if (cmd.trim() === 'clear') {
      setLines([{ kind: 'system', text: '— terminal cleared —' }])
      return
    }
    if (cmd.trim() === 'reset') {
      const newFs = makeStarterFs()
      lab.setup?.(newFs)
      setFs(newFs)
      setLines([{ kind: 'system', text: '— filesystem reset —' }])
      return
    }

    // Clone fs so React notices change
    const cloned: FsState = JSON.parse(JSON.stringify(fs))
    const { output, trimmedLine } = execute(cloned, cmd)
    if (output) setLines(prev => [...prev, { kind: 'output', text: output }])

    // Check challenges
    const newlyDone = new Set(done)
    let progressed = false
    for (const ch of lab.challenges) {
      if (newlyDone.has(ch.id)) continue
      if (checkChallenge(ch, trimmedLine, output, cloned)) {
        newlyDone.add(ch.id)
        progressed = true
        setLines(prev => [...prev, { kind: 'success', text: `✅ Challenge complete: ${ch.prompt}` }])
      }
    }
    if (progressed) setDone(newlyDone)
    setFs(cloned)
  }, [fs, lab, done])

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    runCommand(input)
    setInput('')
    setHistIdx(null)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (fs.history.length === 0) return
      const newIdx = histIdx === null ? fs.history.length - 1 : Math.max(0, histIdx - 1)
      setHistIdx(newIdx)
      setInput(fs.history[newIdx])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx === null) return
      const newIdx = histIdx + 1
      if (newIdx >= fs.history.length) { setHistIdx(null); setInput(''); return }
      setHistIdx(newIdx)
      setInput(fs.history[newIdx])
    } else if (e.key === 'Tab') {
      e.preventDefault()
      // simple tab completion: complete file/dir names from cwd
      const parts = input.split(' ')
      const last = parts[parts.length - 1]
      if (!last) return
      const dirPath = last.includes('/') ? last.slice(0, last.lastIndexOf('/') + 1) : ''
      const stub = last.includes('/') ? last.slice(last.lastIndexOf('/') + 1) : last
      // resolve dir
      const absDir = (dirPath.startsWith('/') ? dirPath : fs.cwd + '/' + dirPath).replace(/\/+/g, '/')
      const cleanDir = absDir.endsWith('/') ? absDir.slice(0, -1) : absDir
      const dirPathParts = (cleanDir || '/').split('/').filter(Boolean)
      let cur = fs.root
      for (const p of dirPathParts) {
        const n = cur.children[p]
        if (!n || n.type !== 'dir') return
        cur = n
      }
      const matches = Object.keys(cur.children).filter(n => n.startsWith(stub))
      if (matches.length === 1) {
        parts[parts.length - 1] = dirPath + matches[0]
        setInput(parts.join(' '))
      }
    }
  }

  const total = lab.challenges.length
  const completed = done.size
  const pct = total > 0 ? (completed / total) * 100 : 0

  return (
    <div className="flex flex-col gap-4">
      {/* Progress + challenges sidebar/header */}
      <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
            {lab.title}
          </h3>
          <span className="text-xs font-bold" style={{ color: pct === 100 ? '#10b981' : 'var(--text-muted)' }}>
            {completed} / {total} done
          </span>
        </div>
        <div className="w-full rounded-full h-2 mb-3" style={{ background: 'var(--border)' }}>
          <div
            className="h-2 rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, background: pct === 100 ? '#10b981' : '#6366f1' }}
          />
        </div>

        {/* Challenges list */}
        <div className="space-y-2">
          {lab.challenges.map((ch, i) => {
            const isDone = done.has(ch.id)
            const showH = showHint[ch.id]
            return (
              <div
                key={ch.id}
                className="rounded-lg p-2.5 transition-all"
                style={{
                  background: isDone ? 'rgba(16, 185, 129, 0.10)' : 'var(--bg-card2)',
                  border: `1px solid ${isDone ? '#10b981' : 'var(--border)'}`,
                  opacity: isDone ? 0.75 : 1,
                }}
              >
                <div className="flex items-start gap-2">
                  <span className="text-sm font-bold mt-0.5" style={{ color: isDone ? '#10b981' : 'var(--text-muted)' }}>
                    {isDone ? '✓' : `${i + 1}.`}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm" style={{ color: 'var(--text-primary)', textDecoration: isDone ? 'line-through' : 'none' }}>
                      {ch.prompt}
                    </p>
                    {ch.hint && (
                      <div className="mt-1">
                        {showH ? (
                          <div className="text-xs mt-1 px-2 py-1 rounded" style={{ background: '#fbbf2418', color: '#f59e0b', border: '1px solid #fbbf2440' }}>
                            💡 {ch.hint}
                          </div>
                        ) : (
                          !isDone && (
                            <button
                              onClick={() => setShowHint(s => ({ ...s, [ch.id]: true }))}
                              className="text-xs underline"
                              style={{ color: 'var(--text-subtle)' }}
                            >
                              Show hint
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {pct === 100 && (
          <div className="mt-3 p-3 rounded-lg text-center text-sm font-bold"
            style={{ background: '#10b98120', color: '#10b981', border: '1px solid #10b98140' }}>
            🎉 All challenges complete! Great work.
          </div>
        )}
      </div>

      {/* Terminal */}
      <div
        onClick={focusInput}
        className="rounded-2xl overflow-hidden font-mono text-sm cursor-text"
        style={{ background: '#0d1117', border: '1px solid #30363d' }}
      >
        {/* Terminal title bar */}
        <div className="flex items-center gap-2 px-3 py-1.5 border-b" style={{ background: '#161b22', borderColor: '#30363d' }}>
          <span className="w-3 h-3 rounded-full" style={{ background: '#ff5f56' }} />
          <span className="w-3 h-3 rounded-full" style={{ background: '#ffbd2e' }} />
          <span className="w-3 h-3 rounded-full" style={{ background: '#27c93f' }} />
          <span className="ml-2 text-xs text-slate-500">{fs.user}@{fs.host} — bash</span>
          <button
            onClick={(e) => { e.stopPropagation(); runCommand('reset') }}
            className="ml-auto text-xs px-2 py-0.5 rounded hover:bg-slate-700"
            style={{ color: '#94a3b8' }}
          >
            ↺ reset
          </button>
        </div>

        {/* Terminal body */}
        <div
          ref={scrollRef}
          className="p-3 overflow-y-auto"
          style={{ height: 360, color: '#e6edf3' }}
        >
          {lines.map((ln, i) => {
            switch (ln.kind) {
              case 'prompt':
                return (
                  <div key={i} className="whitespace-pre-wrap">
                    <span style={{ color: '#7ee787' }}>{ln.text}</span>
                  </div>
                )
              case 'input':
                return <span key={i}>{ln.text}{'\n'}</span>
              case 'output':
                return <pre key={i} className="whitespace-pre-wrap" style={{ color: '#e6edf3' }}>{ln.text}</pre>
              case 'success':
                return <div key={i} className="font-bold py-0.5" style={{ color: '#7ee787' }}>{ln.text}</div>
              case 'system':
                return <div key={i} className="italic py-0.5" style={{ color: '#6e7681' }}>{ln.text}</div>
            }
          })}

          {/* Active input line */}
          <form onSubmit={onSubmit} className="flex">
            <span style={{ color: '#7ee787' }}>{prompt(fs)}</span>
            <input
              ref={inputRef}
              autoFocus
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              className="flex-1 bg-transparent border-none outline-none ml-1 font-mono text-sm"
              style={{ color: '#e6edf3', caretColor: '#7ee787' }}
            />
          </form>
        </div>
      </div>
    </div>
  )
}

