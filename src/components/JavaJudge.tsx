import { useEffect, useRef, useState } from 'react'
import { JAVA_STARTERS, runJava } from '../lib/javaJudge'
import type { JudgeResult } from '../lib/javaJudge'

interface Props {
  problemId: number
  source: string
  onStarter: (source: string) => void
  onResult: (result: JudgeResult, source: string) => void
  result: JudgeResult | null
}
export function JavaJudge({ problemId, source, onStarter, onResult, result }: Props) {
  const mobile = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [setupOpen, setSetupOpen] = useState(false)
  const current = useRef<AbortController | null>(null)
  useEffect(() => () => current.current?.abort(), [])
  async function run() {
    const controller = new AbortController()
    current.current = controller
    setBusy(true)
    setError('')
    try {
      const evaluated = await runJava(problemId, source, controller.signal)
      if (!controller.signal.aborted) onResult(evaluated, source)
    } catch (err) {
      if (!controller.signal.aborted) setError('Could not reach the local judge. Start Docker and the Python judge on this device. Your draft is safe. ' + (err instanceof Error ? err.message : ''))
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  return (
    <section className="space-y-3 rounded-lg border border-slate-500 p-3">
      <div className="flex flex-wrap gap-2 items-center">
        <button type="button" disabled={mobile || busy || !source.trim()} className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-50" onClick={run}>{busy ? 'Compiling and testing…' : 'Run Java tests'}</button>
        {!source.trim() && <button type="button" className="underline text-sm" onClick={() => onStarter(JAVA_STARTERS[problemId] ?? '')}>Insert method stub</button>}
        <button type="button" className="underline text-sm" aria-expanded={setupOpen} onClick={() => setSetupOpen(!setupOpen)}>Local judge setup</button>
      </div>
      {mobile && <p className="text-sm">Local Docker tests run on Mac only. Copy the code or transfer progress from Device setup; use LeetCode for daily DSA.</p>}
      {setupOpen && <div className="text-sm space-y-2">
        <p>On your Mac, install and start Docker Desktop, clone this repository and run:</p>
        <pre className="whitespace-pre-wrap">docker pull eclipse-temurin:21-jdk{'\n'}python3 judge/server.py</pre>
        <p>Allow local-network access if your browser asks. If the hosted site blocks loopback requests, run the local dev app at localhost:5173. iPhone: edit drafts, but run tests on your Mac. Daily DSA can use external LeetCode.</p>
        <a className="underline" href="https://github.com/aainakishore/cs-mastery/blob/main/judge/README.md" target="_blank" rel="noreferrer">Full setup and limitations</a>
      </div>}
      {error && <p role="alert" className="text-sm">{error}</p>}
      {result && <div aria-live="polite" className="space-y-2 text-sm">
        <p className="font-semibold">{result.passed}/{result.total} cases passed · {result.status.replaceAll('_', ' ')}</p>
        {result.cases.map(c => <details key={c.label}>
          <summary>{c.label}: {c.status.replaceAll('_', ' ')}</summary>
          {c.expected !== undefined && <p>Expected: {c.expected}</p>}
          {c.actual !== undefined && <p>Actual: {c.actual}</p>}
          {c.detail && <pre className="whitespace-pre-wrap break-words">{c.detail}</pre>}
        </details>)}
        <p>Tests check correctness on these inputs, not complexity or whether you worked independently.</p>
      </div>}
    </section>
  )
}
