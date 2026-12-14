import { useState, useSyncExternalStore } from 'react'
import {
  connectSyllabusCloud, disconnectSyllabusCloud, getSyllabusCloudStatus, getSyllabusPairing, subscribeSyllabusCloud,
} from '../lib/syllabusCloud'

const button = 'rounded-lg border border-slate-500 min-h-11 px-3 py-2 text-sm font-semibold disabled:opacity-50'

export function AutomaticSyllabusSync() {
  const paired = useSyncExternalStore(subscribeSyllabusCloud, getSyllabusPairing)
  const status = useSyncExternalStore(subscribeSyllabusCloud, getSyllabusCloudStatus)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function connect() {
    setBusy(true)
    setError('')
    try {
      await connectSyllabusCloud(code)
      setCode('')
      setMessage('This device is paired.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not connect to the syllabus sync service.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-3 rounded-xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      aria-labelledby="automatic-syllabus-title">
      <h2 className="text-lg font-semibold" id="automatic-syllabus-title">Automatic syllabus sync</h2>
      <p className="text-sm">Use the same private pairing code on your Mac and iPhone. While CS Mastery is open and online, it syncs completed syllabus exercises and assessment statuses.</p>
      {paired ? <>
        <p className="text-sm" role="status">
          {status.phase === 'syncing' ? 'Syncing…' : status.phase === 'waiting' ? status.message
            : status.at ? `Last synced at ${status.at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`
              : 'Paired. Waiting for the first sync.'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button className={button} onClick={async () => {
            setError('')
            try { await navigator.clipboard.writeText(paired); setMessage('Pairing code copied.') }
            catch { setError('Could not copy the pairing code. Use your original code on the other device.') }
          }}>Copy pairing code</button>
          <button className={button} onClick={() => {
            try { disconnectSyllabusCloud(); setMessage('This device is disconnected.'); setError('') }
            catch { setError('Could not disconnect automatic sync.') }
          }}>Disconnect this device</button>
        </div>
      </> : <form className="space-y-2" onSubmit={event => { event.preventDefault(); void connect() }}>
        <label className="block text-sm">Private pairing code
          <input className="mt-1 block w-full rounded-lg border border-slate-500 p-2 text-base" type="password"
            value={code} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={1200}
            onChange={event => setCode(event.target.value)} />
        </label>
        <button className={button + ' bg-teal-700 text-white'} type="submit" disabled={!code.trim() || busy}>
          {busy ? 'Connecting…' : 'Pair this device'}
        </button>
      </form>}
      {message && <p className="text-sm" role="status">{message}</p>}
      {error && <p className="text-sm" role="alert">{error}</p>}
    </section>
  )
}
