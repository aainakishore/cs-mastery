// ============================================================================
//  practiceStore.ts  —  single source of truth for ALL practice progress.
//  ----------------------------------------------------------------------------
//  Every completed challenge ever solved by the user is kept here, keyed by
//  topic id, so that:
//    1. Refreshing the page never loses progress.
//    2. Opening the topic in a new tab shows the same completion ticks.
//    3. Switching labs inside a terminal topic doesn't reset other labs.
//    4. Practice components MERGE their work with what's already saved
//       instead of overwriting (the bug was: completing one challenge wrote
//       only THAT id to localStorage and nuked the rest).
//
//  Storage layout
//    csm:practice:<topicId>           → { completed: string[] }
//    csm:practice:<topicId>:labs      → { [labId]: string[] }   (terminal only)
//
//  We also fire a `storage` event-like custom event so listeners in the same
//  tab can react (the real `storage` event only fires across tabs).
// ============================================================================

const TOPIC_KEY     = (tid: string) => `csm:practice:${tid}`
const LAB_KEY       = (tid: string) => `csm:practice:${tid}:labs`
const SAME_TAB_EVT  = 'csm:practice-changed'

interface TopicProgress { completed: string[] }
type LabProgress = Record<string, string[]>

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try { return JSON.parse(raw) as T } catch { return fallback }
}

// ---------------------------------------------------------------------------
// Per-topic completed set
// ---------------------------------------------------------------------------
export function loadCompleted(topicId: string): Set<string> {
  if (typeof localStorage === 'undefined') return new Set()
  const data = safeParse<TopicProgress>(localStorage.getItem(TOPIC_KEY(topicId)), { completed: [] })
  return new Set(data.completed ?? [])
}

export function saveCompleted(topicId: string, ids: Set<string> | string[]) {
  if (typeof localStorage === 'undefined') return
  const list = Array.isArray(ids) ? Array.from(new Set(ids)) : Array.from(ids)
  try {
    localStorage.setItem(TOPIC_KEY(topicId), JSON.stringify({ completed: list }))
    dispatchEvent(new CustomEvent(SAME_TAB_EVT, { detail: { topicId } }))
  } catch { /* quota / private mode → ignore */ }
}

/** MERGE the given ids with whatever is already saved.  This is the safe
 *  call to use from inside any practice component — completing one challenge
 *  never erases the others. */
export function addCompleted(topicId: string, ids: Iterable<string>) {
  const cur = loadCompleted(topicId)
  let changed = false
  for (const id of ids) {
    if (!cur.has(id)) { cur.add(id); changed = true }
  }
  if (changed) saveCompleted(topicId, cur)
  return cur
}

// ---------------------------------------------------------------------------
// Per-lab terminal progress (Linux / Git / Docker / K8s / CI-CD / PyCharm / AWS)
// ---------------------------------------------------------------------------
export function loadLabProgress(topicId: string): LabProgress {
  if (typeof localStorage === 'undefined') return {}
  return safeParse<LabProgress>(localStorage.getItem(LAB_KEY(topicId)), {})
}

export function setLabDone(topicId: string, labId: string, ids: Iterable<string>) {
  const all = loadLabProgress(topicId)
  const next = Array.from(new Set([...(all[labId] ?? []), ...ids]))   // MERGE, never shrink
  if (next.length === (all[labId]?.length ?? 0)) return all
  all[labId] = next
  try {
    localStorage.setItem(LAB_KEY(topicId), JSON.stringify(all))
    dispatchEvent(new CustomEvent(SAME_TAB_EVT, { detail: { topicId } }))
  } catch { /* ignore */ }
  // Also bubble into the flat per-topic set so the parent summary stays in sync.
  addCompleted(topicId, next)
  return all
}

/** Total unique challenge ids solved across every lab of a terminal topic. */
export function loadLabFlatCompleted(topicId: string): Set<string> {
  const all = loadLabProgress(topicId)
  const out = new Set<string>()
  for (const v of Object.values(all)) for (const id of v) out.add(id)
  // Also pull in any non-lab ids that might be in the flat key already.
  for (const id of loadCompleted(topicId)) out.add(id)
  return out
}

// ---------------------------------------------------------------------------
// Cross-tab + same-tab subscription helper
// ---------------------------------------------------------------------------
export function subscribePracticeChanges(topicId: string, cb: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (!e.key) return
    if (e.key === TOPIC_KEY(topicId) || e.key === LAB_KEY(topicId)) cb()
  }
  const onSameTab = (e: Event) => {
    const tid = (e as CustomEvent).detail?.topicId
    if (!tid || tid === topicId) cb()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener(SAME_TAB_EVT, onSameTab as EventListener)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(SAME_TAB_EVT, onSameTab as EventListener)
  }
}

