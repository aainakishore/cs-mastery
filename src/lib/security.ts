import { get, set } from './storage'

export interface AuditEvent {
  id: string
  at: string
  kind: string
  detail?: string
}

export class SafeParseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SafeParseError'
  }
}

const AUDIT_KEY = 'auditLog'
const RATE_KEY = 'rateLimits'

export function safeHref(href?: string): string {
  if (!href) return '#'
  const trimmed = href.trim()
  if (/^(https?:|mailto:|tel:|#|\/)/i.test(trimmed)) return trimmed
  return '#'
}

export function safeJsonParse(text: string, options: { maxBytes?: number } = {}): unknown {
  const maxBytes = options.maxBytes ?? 1024 * 1024
  if (new Blob([text]).size > maxBytes) {
    throw new SafeParseError('JSON exceeds size limit')
  }
  try {
    return JSON.parse(text)
  } catch {
    throw new SafeParseError('Malformed JSON')
  }
}

export function checksum(text: string): string {
  let hash = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

export function getAuditLog(): AuditEvent[] {
  return get<AuditEvent[]>(AUDIT_KEY) ?? []
}

export function appendAuditEvent(event: Omit<AuditEvent, 'id' | 'at'>): void {
  const next = [
    { ...event, id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, at: new Date().toISOString() },
    ...getAuditLog(),
  ].slice(0, 100)
  set(AUDIT_KEY, next)
}

export function clearAuditLog(): void {
  set(AUDIT_KEY, [])
}

export function consumeRate(key: string, limit: number, windowMs = 60_000): boolean {
  const now = Date.now()
  const rates = get<Record<string, number[]>>(RATE_KEY) ?? {}
  const recent = (rates[key] ?? []).filter((ts) => now - ts < windowMs)
  if (recent.length >= limit) {
    rates[key] = recent
    set(RATE_KEY, rates)
    return false
  }
  rates[key] = [...recent, now]
  set(RATE_KEY, rates)
  return true
}
