import { get, remove, set, subscribeStoredKeys } from './storage'
import {
  mergeSyllabusProgress, normalizeSyllabusProgress, readSyllabusCredits,
  SHARED_SYLLABUS_KEY, subscribeToSyllabusCredits,
} from './syllabusCredits'
import { openPairingCode, sealSyllabus, unsealSyllabus } from './syllabusCloudWire'

export const SYLLABUS_PAIRING_KEY = 'syllabusCloudPairingV1'
const SYNC_STATUS_EVENT = 'csm:syllabus-cloud-status'
const POLL_INTERVAL = 15_000
const REQUEST_TIMEOUT = 15_000

type SyncStatus = { phase: 'idle' | 'syncing' | 'synced' | 'waiting'; at?: Date; message?: string }
let status: SyncStatus = { phase: 'idle' }

export const getSyllabusCloudStatus = () => status
export function getSyllabusPairing() {
  const code = get<unknown>(SYLLABUS_PAIRING_KEY)
  return typeof code === 'string' ? code : ''
}
export function subscribeSyllabusCloud(notify: () => void) {
  window.addEventListener(SYNC_STATUS_EVENT, notify)
  const unsubscribe = subscribeStoredKeys([SYLLABUS_PAIRING_KEY], notify)
  return () => { window.removeEventListener(SYNC_STATUS_EVENT, notify); unsubscribe() }
}

function report(next: SyncStatus) {
  status = next
  window.dispatchEvent(new Event(SYNC_STATUS_EVENT))
}

type Credentials = Awaited<ReturnType<typeof openPairingCode>>
function request(credentials: Credentials, signal: AbortSignal, headers: Record<string, string> = {}, body?: string) {
  return fetch(credentials.url + '/v1/syllabus', {
    method: body === undefined ? 'GET' : 'PUT',
    headers: { Authorization: 'Bearer ' + credentials.token, ...headers },
    body, signal, cache: 'no-store', credentials: 'omit', redirect: 'error',
  })
}

async function readRemote(credentials: Credentials, signal: AbortSignal) {
  const response = await request(credentials, signal)
  if (response.status === 401) throw new Error('This pairing code no longer matches the sync server.')
  if (!response.ok) throw new Error('The syllabus sync service is unavailable.')
  const revision = response.headers.get('ETag')
  if (!revision || !/^"\d+"$/.test(revision)) throw new Error('The sync server did not return a revision.')
  const ciphertext = await response.text()
  if (ciphertext.length > 32768 || (!ciphertext && revision !== '"0"')) throw new Error('Invalid remote syllabus data.')
  const data: unknown = ciphertext ? JSON.parse(await unsealSyllabus(ciphertext, credentials.encryptionKey)) : null
  if (ciphertext && (!data || typeof data !== 'object' || !('completed' in data) || !Array.isArray(data.completed) ||
      !('assessments' in data) || !data.assessments || typeof data.assessments !== 'object' || Array.isArray(data.assessments))) {
    throw new Error('Invalid remote syllabus progress.')
  }
  return { revision, progress: normalizeSyllabusProgress(data) }
}

export async function synchronizeSyllabus(code: string, signal: AbortSignal) {
  const credentials = await openPairingCode(code)
  for (let attempt = 0; attempt < 4; attempt++) {
    const { revision, progress: remote } = await readRemote(credentials, signal)
    const local = readSyllabusCredits().progress
    const merged = mergeSyllabusProgress(local, remote)
    const json = JSON.stringify(merged)
    if (json !== JSON.stringify(remote)) {
      const body = await sealSyllabus(json, credentials.encryptionKey)
      const result = await request(credentials, signal, { 'If-Match': revision, 'Content-Type': 'text/plain' }, body)
      if (result.status === 412) continue
      if (!result.ok) throw new Error('Could not save the syllabus changes to the sync service.')
    }
    if (signal.aborted || getSyllabusPairing() !== code) return
    const stored = normalizeSyllabusProgress(get(SHARED_SYLLABUS_KEY))
    const next = mergeSyllabusProgress(stored, remote)
    if (JSON.stringify(next) !== JSON.stringify(stored)) set(SHARED_SYLLABUS_KEY, next)
    return
  }
  throw new Error('The other device is saving progress. Sync will retry.')
}

export async function connectSyllabusCloud(input: string) {
  const code = input.replace(/\s+/g, '')
  const credentials = await openPairingCode(code).catch(() => { throw new Error('Paste a valid CS Mastery pairing code.') })
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT)
  try {
    await readRemote(credentials, controller.signal)
  } finally {
    window.clearTimeout(timeout)
  }
  set(SYLLABUS_PAIRING_KEY, code)
}

export function disconnectSyllabusCloud() {
  remove(SYLLABUS_PAIRING_KEY)
  report({ phase: 'idle' })
}

export function startAutomaticSyllabusSync() {
  let timer: number | undefined
  let pending = false
  let active: { code: string; controller: AbortController } | null = null
  let closed = false

  function schedule(delay = 400) {
    window.clearTimeout(timer)
    if (!closed && getSyllabusPairing() && document.visibilityState !== 'hidden') {
      timer = window.setTimeout(() => void run(), delay)
    }
  }

  async function run() {
    const code = getSyllabusPairing()
    if (!code || closed || document.visibilityState === 'hidden') return
    if (active) {
      pending = true
      return
    }
    if (!navigator.onLine) {
      report({ phase: 'waiting', at: status.at, message: 'Offline. Progress will sync when you reconnect.' })
      return
    }

    const controller = new AbortController()
    active = { code, controller }
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT)
    report({ phase: 'syncing', at: status.at })
    try {
      await synchronizeSyllabus(code, controller.signal)
      if (controller.signal.aborted) throw new Error('The sync service did not respond in time.')
      if (!closed && getSyllabusPairing() === code) report({ phase: 'synced', at: new Date() })
    } catch (error) {
      if (!closed && getSyllabusPairing() === code) report({
        phase: 'waiting', at: status.at,
        message: error instanceof Error ? error.message : 'Could not sync. Your progress is saved on this device.',
      })
    } finally {
      window.clearTimeout(timeout)
      active = null
      if (pending) { pending = false; schedule(100) }
      else schedule(POLL_INTERVAL)
    }
  }

  const wake = () => schedule(0)
  const changed = () => {
    if (active && active.code !== getSyllabusPairing()) active.controller.abort()
    wake()
  }
  const unsubscribeProgress = subscribeToSyllabusCredits(() => schedule())
  const unsubscribePairing = subscribeStoredKeys([SYLLABUS_PAIRING_KEY], changed)
  window.addEventListener('online', wake)
  window.addEventListener('pageshow', wake)
  window.addEventListener('focus', wake)
  document.addEventListener('visibilitychange', wake)
  wake()
  return () => {
    closed = true
    active?.controller.abort()
    window.clearTimeout(timer)
    unsubscribeProgress()
    unsubscribePairing()
    window.removeEventListener('online', wake)
    window.removeEventListener('pageshow', wake)
    window.removeEventListener('focus', wake)
    document.removeEventListener('visibilitychange', wake)
  }
}
