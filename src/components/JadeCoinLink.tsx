import { useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { coins, readJade, subscribeToJade, target } from '../game/jade'
import './jade-coin-link.css'

const getBalance = () => coins(readJade().completions)

export function JadeCoinLink() {
  const balance = useSyncExternalStore(subscribeToJade, getBalance)

  return (
    <Link className="csm-jade-balance" to="/jade-circuit"
      aria-label={`Jade Circuit · ${balance} of ${target} jade coins`}>
      <span className="csm-jade-balance-icon" aria-hidden="true">玉</span>
      <span><strong>{balance} / {target}</strong><small>Jade coins</small></span>
    </Link>
  )
}
