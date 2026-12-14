import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { readSyllabusCredits, subscribeToSyllabusCredits, syllabusCreditTarget } from '../lib/syllabusCredits'

const card = { background: 'var(--bg-card)', border: '1px solid var(--border)' }
const muted = { color: 'var(--text-muted)' }
type Item = ReturnType<typeof readSyllabusCredits>['tracks'][number]['checklist'][number]

function action(item: Item) {
  if (item.finished) return 'Review'
  if (item.kind === 'assessment') return item.inProgress ? 'Update evidence' : 'Open assessment'
  return item.inProgress ? 'Continue' : 'Start'
}

export function SyllabusCreditChecklist() {
  const [report, setReport] = useState(readSyllabusCredits)
  useEffect(() => {
    const refresh = () => setReport(readSyllabusCredits())
    const unsubscribe = subscribeToSyllabusCredits(refresh)
    refresh()
    return unsubscribe
  }, [])

  return (
    <section className="mt-5 space-y-4" aria-labelledby="syllabus-jade-title">
      <header className="rounded-xl p-4" style={card}>
        <h2 className="text-xl font-semibold" id="syllabus-jade-title">Syllabus jade coins · {report.total} / {syllabusCreditTarget}</h2>
        <p className="mt-2 text-sm" style={muted}>
          This checklist shows the exercises and assessments that can earn coins in CS Mastery. Status includes saved work and any progress you’ve merged from another device.
          An exercise can earn one coin. Assessments and exercises share each skill’s allowance, and each track contributes up to its PDF minimum.
        </p>
        <Link to="/device" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
          Sync Mac and iPhone
        </Link>
      </header>
      <div className="grid gap-3">
        {report.tracks.map(track => {
          const done = track.checklist.filter(item => item.finished).length
          const next = track.next
          return (
            <section key={track.id} className="rounded-xl p-4" style={card} aria-label={track.title}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="font-semibold">{track.title}</h3>
                <span className="text-sm tabular-nums">{track.coins}/{track.minimum} coins · {done}/{track.checklist.length} complete</span>
              </div>
              {next ? (
                <div className="mt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide" style={muted}>
                    {track.coins >= track.minimum ? 'Target met · Optional next step' : 'Do next'}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
                    <p className="text-sm font-semibold">{next.title}</p>
                    <Link className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
                      to={next.href} aria-label={`${action(next)} ${next.title}`}>{action(next)}</Link>
                  </div>
                  <p className="text-sm" style={muted}>{next.evidence}</p>
                </div>
              ) : <p className="mt-2 text-sm" style={muted}>All available items complete.</p>}
              <details className="mt-2">
                <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold underline underline-offset-4">
                  View all {track.checklist.length} items
                </summary>
                <ul className="divide-y divide-slate-500/30">
                  {track.checklist.map(item => (
                    <li key={item.id} className="flex flex-wrap items-start justify-between gap-x-3 py-3">
                      <div className="min-w-0 flex-1 basis-48">
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="mt-1 text-xs" style={muted}>
                          {item.finished ? 'Complete' : item.inProgress ? 'Needs qualifying evidence' : 'Not started'}
                          {' · '}{item.kind === 'assessment' ? `Assessment · up to ${item.limit} coins` : '1 coin eligible'}
                          {!item.finished && item.potential === 0 && ' · Skill or track allowance filled'}
                        </p>
                        <p className="mt-1 text-xs" style={muted}>{item.evidence}</p>
                      </div>
                      <Link className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
                        to={item.href} aria-label={`${action(item)} ${item.title}`}>{action(item)}</Link>
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          )
        })}
      </div>
    </section>
  )
}
