import { useMemo, useState } from 'react'

export function AITutor({ topicGuide, topicTitle }: { topicGuide: string; topicTitle: string }) {
  const [open, setOpen] = useState(false)
  const prompts = useMemo(() => {
    const headings = [...topicGuide.matchAll(/^##+\s+(.+)$/gm)].map((match) => match[1]).slice(0, 3)
    return [
      `Explain ${topicTitle} with a tiny example.`,
      `Quiz me on ${headings[0] ?? topicTitle}.`,
      `What is the biggest beginner mistake in ${topicTitle}?`,
    ]
  }, [topicGuide, topicTitle])

  return (
    <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-sm font-bold text-indigo-200">AI tutor prompts</span>
        <span className="text-slate-400">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="mt-3 space-y-2">
          {prompts.map((prompt) => (
            <div key={prompt} className="rounded-xl bg-slate-900/70 px-3 py-2 text-xs text-slate-200">
              {prompt}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
