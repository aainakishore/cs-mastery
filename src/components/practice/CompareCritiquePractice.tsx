// ============================================================================
//  CompareCritiquePractice.tsx  —  Analyze-tier activity
//
//  Presents one or more compare / critique items.  The student reads two
//  approaches (or one flawed artifact) and writes a free-text analysis along
//  user-selected dimensions.  After submitting, the expected findings are
//  revealed alongside the explanation.
//
//  Grading:  choice-free — any response that is at least MIN_WORDS long is
//  accepted and the item is marked done.  The quality signal comes from the
//  student comparing their text against the expected findings displayed in the
//  post-submit panel.
// ============================================================================
import { useState } from 'react'
import type { CompareCritiqueJson } from '../../content/schema'

interface Props {
  data: CompareCritiqueJson
  topicTitle: string
}

const MIN_WORDS = 20

export function CompareCritiquePractice({ data, topicTitle }: Props) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [done, setDone] = useState<Set<number>>(new Set())
  const [response, setResponse] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [tooShort, setTooShort] = useState(false)

  const item = data.items[activeIdx]
  if (!item) return null

  const wordCount = response.trim().split(/\s+/).filter(Boolean).length

  function pick(i: number) {
    setActiveIdx(i)
    setResponse('')
    setSubmitted(false)
    setTooShort(false)
  }

  function submit() {
    if (wordCount < MIN_WORDS) {
      setTooShort(true)
      return
    }
    setTooShort(false)
    setSubmitted(true)
    setDone((prev) => new Set([...prev, activeIdx]))
  }

  const pct = data.items.length ? (done.size / data.items.length) * 100 : 0

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">🔬</span>
            <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              Analyze · {topicTitle}
            </h3>
          </div>
          <span className="text-xs font-bold" style={{ color: pct === 100 ? '#10b981' : 'var(--text-muted)' }}>
            {done.size} / {data.items.length}
          </span>
        </div>
        <div className="w-full rounded-full h-1.5 mb-2" style={{ background: 'var(--border)' }}>
          <div
            className="h-1.5 rounded-full transition-all"
            style={{ width: `${pct}%`, background: pct === 100 ? '#10b981' : '#6366f1' }}
          />
        </div>
        <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>{data.intro}</p>
        {data.items.length > 1 && (
          <div className="flex gap-1.5 flex-wrap">
            {data.items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => pick(i)}
                className="text-xs px-2.5 py-1 rounded-md font-bold"
                style={{
                  background: i === activeIdx ? '#6366f1' : (done.has(i) ? '#10b98120' : 'var(--bg-card2)'),
                  color: i === activeIdx ? '#fff' : (done.has(i) ? '#10b981' : 'var(--text-muted)'),
                  border: `1px solid ${i === activeIdx ? '#6366f1' : (done.has(i) ? '#10b98140' : 'var(--border)')}`,
                }}
              >
                {done.has(i) ? '✓' : i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Prompt */}
      <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 mb-2">
          <span
            className="text-xs font-bold px-2 py-0.5 rounded-full"
            style={{
              background: item.mode === 'compare' ? '#6366f120' : '#f59e0b20',
              color: item.mode === 'compare' ? '#818cf8' : '#f59e0b',
              border: `1px solid ${item.mode === 'compare' ? '#6366f140' : '#f59e0b40'}`,
            }}
          >
            {item.mode === 'compare' ? '⚖ Compare' : '🔍 Critique'}
          </span>
        </div>
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{item.prompt}</p>

        {/* Dimension chips */}
        {item.dimensions.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Consider:</span>
            {item.dimensions.map((d) => (
              <span
                key={d}
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: 'var(--bg-card2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
              >
                {d}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Option cards */}
      <div className={`grid gap-3 ${item.optionB ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
        <div className="rounded-2xl p-3" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
          <div
            className="text-xs font-bold mb-2 px-2 py-0.5 rounded-full inline-block"
            style={{ background: '#6366f120', color: '#818cf8', border: '1px solid #6366f140' }}
          >
            {item.optionA.label}
          </div>
          <pre
            className="text-xs whitespace-pre-wrap font-mono leading-relaxed"
            style={{ color: '#e6edf3' }}
          >
            {item.optionA.content}
          </pre>
        </div>

        {item.optionB && (
          <div className="rounded-2xl p-3" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
            <div
              className="text-xs font-bold mb-2 px-2 py-0.5 rounded-full inline-block"
              style={{ background: '#f59e0b20', color: '#f59e0b', border: '1px solid #f59e0b40' }}
            >
              {item.optionB.label}
            </div>
            <pre
              className="text-xs whitespace-pre-wrap font-mono leading-relaxed"
              style={{ color: '#e6edf3' }}
            >
              {item.optionB.content}
            </pre>
          </div>
        )}
      </div>

      {/* Response textarea */}
      {!submitted && (
        <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          <div
            className="px-3 py-1.5 flex items-center justify-between text-xs"
            style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}
          >
            <span>Your analysis (min {MIN_WORDS} words)</span>
            <span style={{ color: wordCount >= MIN_WORDS ? '#10b981' : 'var(--text-muted)' }}>
              {wordCount} words
            </span>
          </div>
          <textarea
            value={response}
            onChange={(e) => { setResponse(e.target.value); setTooShort(false) }}
            placeholder={
              item.mode === 'compare'
                ? 'Compare the two approaches across the dimensions above. Which is better in what scenario, and why?'
                : 'Identify weaknesses or issues in this code. What would you improve and why?'
            }
            className="w-full p-3 outline-none font-sans text-sm resize-none"
            style={{ background: 'var(--bg-card2)', color: 'var(--text-primary)', minHeight: 140 }}
          />
          {tooShort && (
            <div className="px-3 py-1.5 text-xs" style={{ background: '#ef444410', color: '#ef4444' }}>
              Please write at least {MIN_WORDS} words before submitting.
            </div>
          )}
          <div className="px-3 py-2" style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}>
            <button
              type="button"
              onClick={submit}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-1.5 rounded-lg text-sm font-bold"
            >
              Submit analysis →
            </button>
          </div>
        </div>
      )}

      {/* Post-submit: show findings + explanation */}
      {submitted && (
        <div className="space-y-3">
          <div className="rounded-2xl p-4" style={{ background: '#10b98110', border: '1px solid #10b98140' }}>
            <div className="font-bold text-sm mb-2" style={{ color: '#10b981' }}>✅ Analysis submitted</div>
            <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
              Check your response against the key points below.
            </p>
            <div className="space-y-1.5">
              {item.expectedFindings.map((f, i) => (
                <div
                  key={i}
                  className="flex gap-2 text-xs p-2 rounded-lg"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                >
                  <span style={{ color: '#10b981', flexShrink: 0 }}>→</span>
                  {f}
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-xl p-3 text-xs"
            style={{ background: '#6366f110', border: '1px solid #6366f140', color: 'var(--text-muted)' }}
          >
            <span className="font-bold" style={{ color: '#818cf8' }}>Explanation: </span>
            {item.explanation}
          </div>

          {/* Your response recap */}
          <div className="rounded-xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="text-xs font-bold mb-1" style={{ color: 'var(--text-muted)' }}>Your analysis</div>
            <p className="text-xs whitespace-pre-wrap" style={{ color: 'var(--text-primary)' }}>{response}</p>
          </div>

          {/* Next / redo buttons */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => pick(activeIdx)}
              className="px-4 py-2 rounded-lg text-sm font-bold"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
            >
              ↺ Redo
            </button>
            {activeIdx < data.items.length - 1 && (
              <button
                type="button"
                onClick={() => pick(activeIdx + 1)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg text-sm font-bold"
              >
                Next item →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
