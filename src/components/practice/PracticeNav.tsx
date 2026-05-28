// ============================================================================
//  PracticeNav.tsx
//  Shared navigation footer used by every Practice component.
//  Solves the iPhone "stuck on one challenge" problem:
//    • Prev / Next buttons (always visible, even on small screens)
//    • "Next unsolved" jump button — biggest help when shuffling around
//    • "Back to topic" exits the practice mode cleanly
//    • "All done" celebration panel appears once every challenge is solved
//
//  The host component owns the state (activeIdx, done set, length); we just
//  render the controls and call back when the user navigates.
// ============================================================================
import { useNavigate, useParams } from 'react-router-dom'

interface Props {
  activeIdx: number
  total: number
  doneIds: Set<string>
  challengeIds: string[]
  onPick: (i: number) => void
}

export function PracticeNav({ activeIdx, total, doneIds, challengeIds, onPick }: Props) {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const allDone = doneIds.size >= total && total > 0

  function nextUnsolved() {
    for (let off = 1; off <= total; off++) {
      const i = (activeIdx + off) % total
      if (!doneIds.has(challengeIds[i])) { onPick(i); return }
    }
    // none left → just jump to next
    onPick((activeIdx + 1) % total)
  }

  return (
    <div className="space-y-2 pb-4">
      {allDone && (
        <div className="rounded-2xl p-4 text-center"
          style={{ background: '#10b98120', color: '#10b981', border: '2px solid #10b981' }}>
          <div className="text-2xl mb-1">🎉</div>
          <div className="text-sm font-bold mb-1">All challenges solved!</div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Tap below to head to the quiz, or revisit any challenge.
          </div>
        </div>
      )}

      {/* Prev / Next pager — always-visible nav so users on iPhone can move
          forward without scrolling back up to the chip row. */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onPick(Math.max(0, activeIdx - 1))}
          disabled={activeIdx === 0}
          className="flex-1 py-3 rounded-lg text-sm font-bold disabled:opacity-40 touch-manipulation"
          style={{ background: 'var(--bg-card2, #111827)', color: 'var(--text-primary, #ffffff)', border: '1px solid var(--border, #374151)', minHeight: 44 }}
        >
          ← Prev
        </button>
        <button
          type="button"
          onClick={nextUnsolved}
          className="flex-1 py-3 rounded-lg text-sm font-bold touch-manipulation"
          style={{ background: '#6366f1', color: '#fff', minHeight: 44 }}
        >
          Next unsolved ⇢
        </button>
        <button
          type="button"
          onClick={() => onPick(Math.min(total - 1, activeIdx + 1))}
          disabled={activeIdx === total - 1}
          className="flex-1 py-3 rounded-lg text-sm font-bold disabled:opacity-40 touch-manipulation"
          style={{ background: 'var(--bg-card2, #111827)', color: 'var(--text-primary, #ffffff)', border: '1px solid var(--border, #374151)', minHeight: 44 }}
        >
          Next →
        </button>
      </div>

      {/* Exit row */}
      <button
        type="button"
        onClick={() => navigate(`/topic/${id ?? ''}`)}
        onTouchEnd={(e) => { e.preventDefault(); navigate(`/topic/${id ?? ''}`) }}
        className="w-full py-3 rounded-lg text-sm font-bold touch-manipulation"
        style={{ background: 'var(--bg-card2, #111827)', color: 'var(--text-muted, #9ca3af)', border: '1px solid var(--border, #374151)', minHeight: 44 }}
      >
        ⤴ Back to topic
      </button>
    </div>
  )
}

