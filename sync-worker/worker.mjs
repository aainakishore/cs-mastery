const MAX_BYTES = 32768
const ROUTE = '/v1/syllabus'
const privateHeaders = { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' }

function reply(message, status, headers) {
  return new Response(message, { status, headers: { ...privateHeaders, ...headers } })
}

async function isAuthorized(request, expected) {
  const token = /^Bearer ([\w-]{43})$/.exec(request.headers.get('Authorization') ?? '')?.[1]
  if (!token || !/^[a-f0-9]{64}$/.test(expected ?? '')) return false
  const actual = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)))
  const expectedBytes = Uint8Array.from(expected.match(/../g), byte => Number.parseInt(byte, 16))
  let difference = 0
  for (let i = 0; i < actual.length; i++) difference |= actual[i] ^ expectedBytes[i]
  return difference === 0
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== ROUTE) return reply('Not found', 404)
    const origin = request.headers.get('Origin')
    const allowed = new Set(env.ALLOWED_ORIGINS.split(',').map(value => value.trim()))
    const cors = origin && allowed.has(origin) ? {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type, If-Match',
      'Access-Control-Expose-Headers': 'ETag',
      Vary: 'Origin',
    } : {}
    if (origin && !allowed.has(origin)) return reply('Origin not allowed', 403)
    if (request.method === 'OPTIONS') return reply(null, 204, cors)
    if (!['GET', 'PUT'].includes(request.method)) return reply('Method not allowed', 405, cors)
    if (!await isAuthorized(request, env.SYNC_TOKEN_HASH)) return reply('Invalid sync code', 401, cors)
    const result = await env.SYLLABUS.getByName('syllabus').fetch(request)
    const response = new Response(result.body, result)
    for (const [key, value] of Object.entries(cors)) response.headers.set(key, value)
    return response
  },
}

async function readCiphertext(request) {
  if (!request.body) return null
  const reader = request.body.getReader()
  const decoder = new TextDecoder()
  let size = 0
  let value = ''
  while (true) {
    const { value: chunk, done } = await reader.read()
    if (done) break
    size += chunk.length
    if (size > MAX_BYTES) {
      await reader.cancel()
      return null
    }
    value += decoder.decode(chunk, { stream: true })
  }
  value += decoder.decode()
  return /^[\w-]{16}\.[\w-]{22,}$/.test(value) ? value : null
}

export class SyllabusVault {
  constructor(ctx) {
    this.sql = ctx.storage.sql
    this.sql.exec('CREATE TABLE IF NOT EXISTS syllabus (slot INTEGER PRIMARY KEY CHECK (slot = 1), version INTEGER NOT NULL, ciphertext TEXT NOT NULL)')
  }

  async fetch(request) {
    if (request.method === 'GET') {
      const record = this.sql.exec('SELECT version, ciphertext FROM syllabus WHERE slot = 1').toArray()[0]
      return reply(record?.ciphertext ?? '', 200, { ETag: '"' + (record?.version ?? 0) + '"' })
    }
    const condition = /^"(\d+)"$/.exec(request.headers.get('If-Match') ?? '')
    if (!condition) return reply('Revision required', 428)
    const body = await readCiphertext(request)
    if (body === null) return reply('Invalid encrypted payload', 400)
    // A single synchronous SQL statement compares and updates the revision atomically.
    const version = Number(condition[1])
    if (!Number.isSafeInteger(version) || version >= Number.MAX_SAFE_INTEGER) return reply('Invalid revision', 400)
    const result = version === 0
      ? this.sql.exec('INSERT OR IGNORE INTO syllabus (slot, version, ciphertext) VALUES (1, 1, ?)', body)
      : this.sql.exec('UPDATE syllabus SET version = version + 1, ciphertext = ? WHERE slot = 1 AND version = ?', body, version)
    return result.rowsWritten === 1
      ? reply(null, 204, { ETag: '"' + (version + 1) + '"' })
      : reply('Revision changed', 412)
  }
}
