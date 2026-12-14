import { useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { readSyllabusCoinTotal, subscribeToSyllabusCredits, syllabusCreditTarget } from '../lib/syllabusCredits'
import './jade-coin-link.css'

export function JadeCoinLink() {
  const balance = useSyncExternalStore(subscribeToSyllabusCredits, readSyllabusCoinTotal)

  return (
    <Link className="csm-jade-balance" to="/syllabus"
      aria-label={`Syllabus · ${balance} of ${syllabusCreditTarget} jade coins`}>
      <span className="csm-jade-balance-icon" aria-hidden="true">玉</span>
      <span><strong>{balance} / {syllabusCreditTarget}</strong><small>Jade coins</small></span>
    </Link>
  )
}
