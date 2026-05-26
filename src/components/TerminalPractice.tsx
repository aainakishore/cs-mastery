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

// ---------------------------------------------------------------------------
// PROPS
// ---------------------------------------------------------------------------
interface Props {
  lab: Lab                                  // which lab (challenges + setup) to run
  initialDone?: string[]                    // ids the learner has already solved in this lab
  onComplete?: (completedIds: string[]) => void  // callback so parent can save progress
}

// Each "line" we print to the scroll-back buffer is one of these tagged shapes.
// We render each `kind` with a different colour/style.  This is called a
// "discriminated union" in TypeScript — the compiler narrows the type based
// on the `kind` string.
type Line =
  | { kind: 'prompt'; text: string }   // the green prompt line, e.g.  student@host:~$
  | { kind: 'input'; text: string }    // what the user typed (echoed back)
  | { kind: 'output'; text: string }   // command output (stdout + stderr)
  | { kind: 'success'; text: string }  // green "✅ challenge complete" banner
  | { kind: 'system'; text: string }   // grey italic system messages ("— cleared —")

export function TerminalPractice({ lab, initialDone, onComplete }: Props) {
  // -------------------------------------------------------------------------
  //  STATE
  //  - fs        : the entire virtual machine (root, cwd, env, history…).
  //                We re-create a starter FS once and let the optional
  //                lab.setup() seed any extra files/dirs the lab needs.
  //  - lines     : the printed scroll-back buffer.
  //  - input     : the text in the active input box (controlled component).
  //  - histIdx   : where we are in the up-arrow history walk (null = bottom).
  //  - done      : the Set of challenge ids the user has already solved.
  //  - showHint  : per-challenge map of "did the user click 'Show hint' yet?".
  // -------------------------------------------------------------------------
  const [fs, setFs] = useState<FsState>(() => {
    const s = makeStarterFs()   // default `/etc`, `/home/student`, `/var/log`…
    lab.setup?.(s)              // lab-specific seed files (if any)
    return s
  })
  const [lines, setLines] = useState<Line[]>([
    { kind: 'system', text: `Welcome! Type \`help\` to see commands. Press ↑/↓ for history.` },
  ])
  const [input, setInput] = useState('')
  const [histIdx, setHistIdx] = useState<number | null>(null)
  const [done, setDone] = useState<Set<string>>(() => new Set(initialDone ?? []))
  const [showHint, setShowHint] = useState<Record<string, boolean>>({})

  // Refs are React's way to grab a DOM element imperatively.  We need them so
  // we can scroll the buffer to the bottom on new output and focus the input
  // when the user clicks anywhere on the terminal area.
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef  = useRef<HTMLInputElement>(null)

  // After EVERY render where `lines` changed, push the scroll position to the
  // bottom — same behaviour as a real terminal.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [lines])

  // When `done` changes, tell the parent (Practice.tsx) so it can persist
  // progress to localStorage.  Spreading the Set into an array gives a plain
  // string[] that's easy to JSON-stringify.
  useEffect(() => {
    onComplete?.([...done])
  }, [done, onComplete])

  // Clicking anywhere on the terminal should focus the hidden input.  Real
  // terminals always have a focused cursor — this mimics that.
  const focusInput = () => inputRef.current?.focus()

  // -------------------------------------------------------------------------
  //  runCommand — the heart of the component.  Runs one line through the
  //  simulator, prints output, and checks every unfinished challenge.
  //  We wrap it in useCallback so its identity is stable across renders.
  // -------------------------------------------------------------------------
  const runCommand = useCallback((cmd: string) => {
    // 1. Echo the prompt + the user's input into the scroll-back.
    const promptText = prompt(fs)
    setLines(prev => [...prev, { kind: 'prompt', text: promptText }, { kind: 'input', text: cmd }])

    // 2. Two UI-only shortcuts that don't go through the simulator at all:
    //    - "clear" wipes the visible scroll-back (but keeps the FS intact).
    //    - "reset" throws away the FS and re-seeds the lab from scratch —
    //      useful if the learner totally borked their files.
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

    // 3. Clone the FS with JSON round-trip so React sees a brand-new object
    //    reference and re-renders.  Mutating the existing fs in place would
    //    silently update memory but skip the re-render.
    const cloned: FsState = JSON.parse(JSON.stringify(fs))

    // 4. Run the command through the simulator.  It returns the merged
    //    stdout+stderr + the actual trimmed line we should grade against.
    const { output, trimmedLine } = execute(cloned, cmd)
    if (output) setLines(prev => [...prev, { kind: 'output', text: output }])

    // 5. Grade every UNFINISHED challenge against the new state.  If a
    //    challenge passes, mark it done and print a green ✅ banner.
    const newlyDone = new Set(done)
    let progressed = false
    for (const ch of lab.challenges) {
      if (newlyDone.has(ch.id)) continue   // already solved → skip
      if (checkChallenge(ch, trimmedLine, output, cloned)) {
        newlyDone.add(ch.id)
        progressed = true
        setLines(prev => [...prev, { kind: 'success', text: `✅ Challenge complete: ${ch.prompt}` }])
      }
    }
    if (progressed) setDone(newlyDone)
    setFs(cloned)
  }, [fs, lab, done])

  // Pressing Enter in the input box.  preventDefault stops the form from
  // doing a page-reload; then we hand the line off to runCommand and clear
  // the input + reset history walk.
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    runCommand(input)
    setInput('')
    setHistIdx(null)
  }

  // -------------------------------------------------------------------------
  //  Keyboard shortcuts:
  //    ↑ / ↓  — walk through the command history (like bash)
  //    Tab    — auto-complete the last word against children of the cwd
  // -------------------------------------------------------------------------
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (fs.history.length === 0) return
      // First press: jump to the most-recent entry.  Subsequent presses
      // move backwards in time.
      const newIdx = histIdx === null ? fs.history.length - 1 : Math.max(0, histIdx - 1)
      setHistIdx(newIdx)
      setInput(fs.history[newIdx])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx === null) return
      // Walk forward; if we go past the newest entry, drop back to an
      // empty input box (mirrors bash behaviour).
      const newIdx = histIdx + 1
      if (newIdx >= fs.history.length) { setHistIdx(null); setInput(''); return }
      setHistIdx(newIdx)
      setInput(fs.history[newIdx])
    } else if (e.key === 'Tab') {
      e.preventDefault()
      // ------- simple Tab completion -------
      // 1. Take the LAST whitespace-separated word from the input.
      const parts = input.split(' ')
      const last  = parts[parts.length - 1]
      if (!last) return
      // 2. Split that word into a "directory portion" (everything up to and
      //    including the final slash) and a "stub" (what we're completing).
      //      "src/comp"  →  dirPath="src/", stub="comp"
      //      "myfile"    →  dirPath="",      stub="myfile"  → completes in cwd
      const dirPath = last.includes('/') ? last.slice(0, last.lastIndexOf('/') + 1) : ''
      const stub    = last.includes('/') ? last.slice(last.lastIndexOf('/') + 1) : last
      // 3. Build the absolute path to that directory so we can look it up
      //    in fs.root.children…
      const absDir   = (dirPath.startsWith('/') ? dirPath : fs.cwd + '/' + dirPath).replace(/\/+/g, '/')
      const cleanDir = absDir.endsWith('/') ? absDir.slice(0, -1) : absDir
      const dirPathParts = (cleanDir || '/').split('/').filter(Boolean)
      let cur = fs.root
      for (const p of dirPathParts) {
        const n = cur.children[p]
        if (!n || n.type !== 'dir') return    // path doesn't exist / not a dir
        cur = n
      }
      // 4. Find children whose names start with the stub.  If exactly one
      //    matches, fill it in; if zero or many match, do nothing (real
      //    shells ring the bell — we just stay silent).
      const matches = Object.keys(cur.children).filter(n => n.startsWith(stub))
      if (matches.length === 1) {
        parts[parts.length - 1] = dirPath + matches[0]
        setInput(parts.join(' '))
      }
    }
  }

  // Progress maths used by the sidebar header.
  const total = lab.challenges.length
  const completed = done.size
  const pct = total > 0 ? (completed / total) * 100 : 0

  // -------------------------------------------------------------------------
  //  RENDER
  //  Two big pieces stacked vertically:
  //    1. The "challenges sidebar" — title, progress bar, checklist of every
  //       challenge in the lab (with hint buttons).
  //    2. The actual terminal — macOS chrome (3 traffic lights) + the
  //       scroll-back buffer + an input line at the bottom.
  // -------------------------------------------------------------------------
  return (
    <div className="flex flex-col gap-4">
      {/* ─── 1. Progress + challenges sidebar (renders ABOVE the terminal) ─── */}
      <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        {/* Header row: lab title on the left, "X / Y done" badge on the right */}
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

      {/* ─── 2. The terminal itself ──────────────────────────────────────── */}
      <div
        onClick={focusInput}
        className="rounded-2xl overflow-hidden font-mono text-sm cursor-text"
        style={{ background: '#0d1117', border: '1px solid #30363d' }}
      >
        {/* Terminal title bar — three macOS traffic lights + a small "reset" button */}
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

        {/* Terminal body — fixed-height scrolling area.  Every Line in the
            buffer is rendered with a different style based on its `kind`. */}
        <div
          ref={scrollRef}
          className="p-3 overflow-y-auto"
          style={{ height: 360, color: '#e6edf3' }}
        >
          {lines.map((ln, i) => {
            switch (ln.kind) {
              case 'prompt':
                // The green "student@host:~$ " prefix line.
                return (
                  <div key={i} className="whitespace-pre-wrap">
                    <span style={{ color: '#7ee787' }}>{ln.text}</span>
                  </div>
                )
              case 'input':
                // The command the user typed (echoed back).  We append a
                // newline so the next output line starts on its own row.
                return <span key={i}>{ln.text}{'\n'}</span>
              case 'output':
                // <pre> preserves whitespace exactly, which matters for
                // `ls`, `cat`, ASCII tables, etc.
                return <pre key={i} className="whitespace-pre-wrap" style={{ color: '#e6edf3' }}>{ln.text}</pre>
              case 'success':
                // Green "✅ Challenge complete" banner.
                return <div key={i} className="font-bold py-0.5" style={{ color: '#7ee787' }}>{ln.text}</div>
              case 'system':
                // Grey italic system message ("— terminal cleared —").
                return <div key={i} className="italic py-0.5" style={{ color: '#6e7681' }}>{ln.text}</div>
            }
          })}

          {/* Active input line — invisible <form> wrapping the text input so
              Enter submits naturally and accessibility tools see a form. */}
          <form onSubmit={onSubmit} className="flex">
            <span style={{ color: '#7ee787' }}>{prompt(fs)}</span>
            <input
              ref={inputRef}
              autoFocus
              spellCheck={false}      // don't underline typos in commands
              autoCapitalize="off"    // mobile keyboards: no auto-Caps
              autoCorrect="off"       // mobile keyboards: no auto-correct
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}   // ↑ / ↓ history + Tab completion
              className="flex-1 bg-transparent border-none outline-none ml-1 font-mono text-sm"
              style={{ color: '#e6edf3', caretColor: '#7ee787' }}
            />
          </form>
        </div>
      </div>
    </div>
  )
}

