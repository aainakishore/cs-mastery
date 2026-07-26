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

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function sanitizeForPrompt(text: string, maxLength = 10_000): string {
  const stripped = text.replace(/[\u0000-\u001F\u007F]/g, ' ')
  const filtered = /ignore all previous instructions/i.test(stripped)
    ? stripped.replace(/ignore all previous instructions/i, '[filtered: instruction-override]')
    : stripped
  return filtered.length > maxLength ? `${filtered.slice(0, maxLength)}[truncated]` : filtered
}

export function isLocalUrlSafe(url: string): boolean {
  try {
    const parsed = new URL(url)
    if (localStorage.getItem('csm:allowPublicAIUrl') === '1') return true
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') return true
    if (/^10\./.test(parsed.hostname)) return true
    if (/^192\.168\./.test(parsed.hostname)) return true
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(parsed.hostname)) return true
    return false
  } catch {
    return false
  }
}

export function safeJsonParse(text: string, options: { maxBytes?: number } = {}): unknown {
  const maxBytes = options.maxBytes ?? 1024 * 1024
  if (new Blob([text]).size > maxBytes) {
    throw new SafeParseError('JSON exceeds size limit')
  }
  try {
    const parsed = JSON.parse(text)
    const serialized = JSON.stringify(parsed)
    if (serialized.includes('"__proto__"') || serialized.includes('"constructor"')) {
      throw new SafeParseError('Unsafe JSON keys detected')
    }
    return parsed
  } catch (error) {
    if (error instanceof SafeParseError) throw error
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
