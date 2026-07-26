// ============================================================================
//  SolutionJudgePractice.tsx  —  Evaluate-tier activity
//
//  Presents one or more solution-judge items.  The student reads 2+ candidate
//  solutions, selects the best one, and (when requiresJustification is true)
//  provides a written justification.  The choice is auto-graded; the
//  justification is keyword-graded for partial credit.
// ============================================================================
import { useState } from 'react'
import type { SolutionJudgeJson, SolutionJudgeItem } from '../../content/schema'

interface Props {
  data: SolutionJudgeJson
  topicTitle: string
}

const MIN_JUSTIFY_WORDS = 15

// ---- Keyword grader for justification (mirrors scorer.ts scoreShortAnswer) ----
function gradeJustification(
  item: SolutionJudgeItem,
  text: string,
): { earned: number; passed: boolean } {
  if (!item.justificationCriteria?.length) return { earned: 100, passed: true }
  const lower = text.toLowerCase()
  const earned = item.justificationCriteria.reduce((sum, c) => {
    const hit = c.keywords.some((kw) => lower.includes(kw.toLowerCase()))
    return sum + (hit ? c.weight : 0)
  }, 0)
  return { earned, passed: earned >= 70 }
}

// ---- Single item component ----
function JudgeItem({
  item,
  onDone,
}: {
  item: SolutionJudgeItem
  onDone: () => void
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [justify, setJustify] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  const wordCount = justify.trim().split(/\s+/).filter(Boolean).length
  const choiceCorrect = submitted && selectedId === item.correctChoiceId
  const justResult = submitted && item.requiresJustification
    ? gradeJustification(item, justify)
    : null

  function submit() {
    const errs: string[] = []
    if (!selectedId) errs.push('Please select a solution.')
    if (item.requiresJustification && wordCount < MIN_JUSTIFY_WORDS) {
      errs.push(`Please write at least ${MIN_JUSTIFY_WORDS} words to justify your choice.`)
    }
    if (errs.length) { setErrors(errs); return }
    setErrors([])
    setSubmitted(true)
    if (selectedId === item.correctChoiceId) onDone()
  }

  return (
    <div className="space-y-3">
      {/* Prompt */}
      <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>{item.prompt}</p>

        {/* Criteria chips */}
        {item.criteria.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Evaluate by:</span>
            {item.criteria.map((c) => (
              <span
                key={c}
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: 'var(--bg-card2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
              >
                {c}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Candidate cards */}
      <div className="grid gap-3 grid-cols-1">
        {item.candidates.map((c) => {
          const isSelected = selectedId === c.id
          const isCorrect = submitted && c.id === item.correctChoiceId
          const isWrong = submitted && isSelected && c.id !== item.correctChoiceId

          let borderColor = 'var(--border)'
          if (isCorrect && submitted) borderColor = '#10b98180'
          else if (isWrong) borderColor = '#ef444480'
          else if (isSelected && !submitted) borderColor = '#6366f1'

          return (
            <button
              key={c.id}
              type="button"
              disabled={submitted}
              onClick={() => !submitted && setSelectedId(c.id)}
              className="text-left rounded-2xl p-3 transition-all"
              style={{
                background: isSelected ? '#6366f118' : '#0d1117',
                border: `2px solid ${borderColor}`,
                cursor: submitted ? 'default' : 'pointer',
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{
                    background: isCorrect && submitted ? '#10b98120' : (isSelected ? '#6366f120' : '#ffffff10'),
                    color: isCorrect && submitted ? '#10b981' : (isSelected ? '#818cf8' : '#94a3b8'),
                    border: `1px solid ${isCorrect && submitted ? '#10b98140' : (isSelected ? '#6366f140' : '#ffffff20')}`,
                  }}
                >
                  {isCorrect && submitted ? '✓ Best' : c.label}
                </span>
                {isWrong && <span className="text-xs" style={{ color: '#ef4444' }}>✗ Not optimal</span>}
              </div>
              <pre
                className="text-xs whitespace-pre-wrap font-mono leading-relaxed"
                style={{ color: '#e6edf3' }}
              >
                {c.content}
              </pre>
            </button>
          )
        })}
      </div>

      {/* Justification textarea */}
      {item.requiresJustification && !submitted && (
        <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          <div
            className="px-3 py-1.5 flex items-center justify-between text-xs"
            style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}
          >
            <span>Justify your choice (min {MIN_JUSTIFY_WORDS} words)</span>
            <span style={{ color: wordCount >= MIN_JUSTIFY_WORDS ? '#10b981' : 'var(--text-muted)' }}>
              {wordCount} words
            </span>
          </div>
          <textarea
            value={justify}
            onChange={(e) => setJustify(e.target.value)}
            placeholder="Explain why this solution is best for the given constraints…"
            className="w-full p-3 outline-none font-sans text-sm resize-none"
            style={{ background: 'var(--bg-card2)', color: 'var(--text-primary)', minHeight: 120 }}
          />
        </div>
      )}

      {/* Validation errors */}
      {errors.length > 0 && (
        <div className="rounded-xl p-3 text-xs space-y-1" style={{ background: '#ef444410', border: '1px solid #ef444440', color: '#ef4444' }}>
          {errors.map((e) => <div key={e}>{e}</div>)}
        </div>
      )}

      {/* Submit */}
      {!submitted && (
        <button
          type="button"
          onClick={submit}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl text-sm font-bold"
        >
          Submit judgment →
        </button>
      )}

      {/* Post-submit feedback */}
      {submitted && (
        <div className="space-y-3">
          <div
            className="rounded-xl p-4"
            style={{
              background: choiceCorrect ? '#10b98110' : '#ef444410',
              border: `1px solid ${choiceCorrect ? '#10b98140' : '#ef444440'}`,
            }}
          >
            <div
              className="font-bold text-sm mb-1"
              style={{ color: choiceCorrect ? '#10b981' : '#ef4444' }}
            >
              {choiceCorrect ? '✅ Correct choice!' : '❌ Not the optimal choice'}
            </div>
            {justResult && (
              <div className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
                Justification score: <strong style={{ color: justResult.passed ? '#10b981' : '#f59e0b' }}>
                  {Math.round(justResult.earned)}%
                </strong>
                {!justResult.passed && ' — try to address more of the key criteria'}
              </div>
            )}
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.explanation}</p>
          </div>

          {/* Justification criteria breakdown */}
          {submitted && item.justificationCriteria && item.justificationCriteria.length > 0 && (
            <div className="rounded-xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div className="text-xs font-bold mb-2" style={{ color: 'var(--text-muted)' }}>
                Justification criteria
              </div>
              {item.justificationCriteria.map((c) => {
                const hit = c.keywords.some((kw) => justify.toLowerCase().includes(kw.toLowerCase()))
                return (
                  <div key={c.id} className="flex items-center gap-2 text-xs mb-1">
                    <span style={{ color: hit ? '#10b981' : '#ef4444' }}>{hit ? '✓' : '✗'}</span>
                    <span style={{ color: 'var(--text-primary)' }}>{c.concept}</span>
                    <span className="ml-auto" style={{ color: 'var(--text-muted)' }}>{c.weight} pts</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ---- Main component ----
export function SolutionJudgePractice({ data, topicTitle }: Props) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [done, setDone] = useState<Set<number>>(new Set())

  const pct = data.items.length ? (done.size / data.items.length) * 100 : 0

  function pick(i: number) {
    setActiveIdx(i)
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚖️</span>
            <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              Evaluate · {topicTitle}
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

      <JudgeItem
        key={activeIdx}
        item={data.items[activeIdx]}
        onDone={() => setDone((prev) => new Set([...prev, activeIdx]))}
      />
    </div>
  )
}
