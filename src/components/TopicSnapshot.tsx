import type { Topic } from '../content/schema'

export function TopicSnapshot({ topic }: { topic: Topic }) {
  const tiers = [
    { label: 'Recall', done: topic.flashcards.length > 0 },
    { label: 'Understand', done: topic.questions.some((q) => q.type === 'shortAnswer') },
    { label: 'Apply', done: Boolean(topic.practice) },
    { label: 'Analyze', done: Boolean(topic.analyze?.items.length) },
    { label: 'Evaluate', done: Boolean(topic.evaluate?.items.length) },
    { label: 'Create', done: topic.project.checklist.length > 0 },
  ]

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {tiers.map((tier) => (
        <div
          key={tier.label}
          className="rounded-xl px-3 py-2 text-xs"
          style={{
            background: tier.done ? '#10b98114' : 'var(--bg-card)',
            border: `1px solid ${tier.done ? '#10b98155' : 'var(--border)'}`,
            color: tier.done ? '#86efac' : 'var(--text-muted)',
          }}
        >
          <span className="font-bold">{tier.done ? '✓' : '•'}</span> {tier.label}
        </div>
      ))}
    </div>
  )
}
