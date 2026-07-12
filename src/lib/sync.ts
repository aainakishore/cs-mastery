import { getAllEntries, set, clearAll } from './storage'
import { safeJsonParse, SafeParseError, checksum, appendAuditEvent, consumeRate } from './security'

interface StoredValue {
  data: unknown
  updatedAt: string
}

interface ExportEnvelope {
  app: 'cs-mastery'
  version: 1
  exportedAt: string
  checksum: string
  entries: Record<string, StoredValue>
}

const ALLOWED_KEY_PREFIX = 'csm:'
const MAX_ENTRIES = 1000
const MAX_IMPORT_BYTES = 4 * 1024 * 1024 // 4 MB

export function exportProgress(): void {
  const entries = getAllEntries()
  const envelope: Omit<ExportEnvelope, 'checksum'> = {
    app: 'cs-mastery',
    version: 1,
    exportedAt: new Date().toISOString(),
    entries: entries as Record<string, StoredValue>,
  }
  const canonical = JSON.stringify(envelope)
  const sealed: ExportEnvelope = {
    ...envelope,
    checksum: checksum(canonical),
  }
  const json = JSON.stringify(sealed, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const date = new Date().toISOString().slice(0, 10)
  const a = document.createElement('a')
  a.href = url
  a.download = `cs-mastery-progress-${date}.json`
  a.click()
  URL.revokeObjectURL(url)
  appendAuditEvent({ kind: 'progress.export', detail: `${Object.keys(entries).length} keys` })
}

function isValidStoredValue(value: unknown): value is StoredValue {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.updatedAt === 'string'
}

export async function importProgress(file: File): Promise<void> {
  if (!consumeRate('import.progress', 1)) {
    appendAuditEvent({ kind: 'security.violation', detail: 'import rate exceeded' })
    throw new Error('Too many imports in a short window. Please wait a few minutes and retry.')
  }
  if (!file) throw new Error('No file provided')
  if (file.size > MAX_IMPORT_BYTES) {
    appendAuditEvent({ kind: 'security.violation', detail: `import too large (${file.size} bytes)` })
    throw new Error('Import file is suspiciously large. Aborting.')
  }

  const text = await file.text()

  let parsed: unknown
  try {
    parsed = safeJsonParse(text, { maxBytes: MAX_IMPORT_BYTES })
  } catch (err) {
    appendAuditEvent({ kind: 'security.violation', detail: 'import json parse failed' })
    if (err instanceof SafeParseError) throw new Error(`Invalid export file: ${err.message}`)
    throw new Error('Invalid export file: could not parse JSON')
  }

  // Support both new envelope format and legacy flat format.
  let entries: Record<string, StoredValue>
  if (
    parsed &&
    typeof parsed === 'object' &&
    (parsed as ExportEnvelope).app === 'cs-mastery' &&
    typeof (parsed as ExportEnvelope).entries === 'object'
  ) {
    const envelope = parsed as ExportEnvelope
    const expectedChecksum = envelope.checksum
    const recomputed = checksum(
      JSON.stringify({
        app: envelope.app,
        version: envelope.version,
        exportedAt: envelope.exportedAt,
        entries: envelope.entries,
      }),
    )
    if (expectedChecksum && expectedChecksum !== recomputed) {
      appendAuditEvent({ kind: 'security.violation', detail: 'import checksum mismatch' })
      throw new Error('Export file integrity check failed (checksum mismatch).')
    }
    entries = envelope.entries
  } else if (parsed && typeof parsed === 'object') {
    entries = parsed as Record<string, StoredValue>
  } else {
    throw new Error('Invalid export file shape')
  }

  // Validate every key + value strictly.
  const keys = Object.keys(entries)
  if (keys.length > MAX_ENTRIES) {
    appendAuditEvent({ kind: 'security.violation', detail: `too many keys: ${keys.length}` })
    throw new Error('Too many entries in import file.')
  }

  for (const [k, v] of Object.entries(entries)) {
    if (!k.startsWith(ALLOWED_KEY_PREFIX)) {
      appendAuditEvent({ kind: 'security.violation', detail: `disallowed key: ${k}` })
      throw new Error(`Invalid key in import file: ${k}`)
    }
    if (!isValidStoredValue(v)) {
      throw new Error(`Invalid value for "${k}"`)
    }
  }

  // Merge: keep newer updatedAt per key.
  const existing = getAllEntries()
  let merged = 0
  for (const [k, incoming] of Object.entries(entries)) {
    const current = existing[k]
    if (!current || new Date(incoming.updatedAt) > new Date(current.updatedAt)) {
      const shortKey = k.startsWith('csm:') ? k.slice(4) : k
      set(shortKey, incoming.data)
      merged += 1
    }
  }

  appendAuditEvent({ kind: 'progress.import', detail: `${merged}/${keys.length} keys merged` })
}

export function resetProgress(): void {
  clearAll()
  appendAuditEvent({ kind: 'progress.reset' })
  window.location.reload()
}
