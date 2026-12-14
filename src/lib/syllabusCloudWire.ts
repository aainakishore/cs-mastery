const prefix = 'CSM1.'
const encoder = new TextEncoder()
const associatedData = encoder.encode('CS Mastery syllabus sync v1')
const base64url = /^[A-Za-z0-9_-]+$/

function encode(bytes: Uint8Array): string {
  return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))
    .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

function decode(value: string): Uint8Array<ArrayBuffer> {
  if (!base64url.test(value)) throw new Error('Invalid syllabus sync code.')
  return Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), char => char.charCodeAt(0))
}

type Pairing = { url: string; key: string }

function normalizeEndpoint(input: string) {
  const url = new URL(input)
  const local = ['localhost', '127.0.0.1'].includes(url.hostname) && url.protocol === 'http:'
  if ((!local && url.protocol !== 'https:') || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('The sync server must use a root HTTPS address.')
  }
  return url.origin
}

export function makePairingCode(url: string): string {
  return prefix + encode(encoder.encode(JSON.stringify({
    url: normalizeEndpoint(url), key: encode(crypto.getRandomValues(new Uint8Array(32))),
  })))
}

export async function openPairingCode(code: string) {
  if (!code.startsWith(prefix) || code.length > 1024) throw new Error('Invalid syllabus sync code.')
  const pairing = JSON.parse(new TextDecoder().decode(decode(code.slice(prefix.length)))) as Pairing
  const root = decode(pairing.key)
  if (root.length !== 32) throw new Error('Invalid syllabus sync key.')
  const derive = async (label: string) => crypto.subtle.digest('SHA-256', new Uint8Array([
    ...root, ...encoder.encode(label),
  ]))
  const token = encode(new Uint8Array(await derive('csm-syllabus-relay-v1')))
  const encryptionKey = await crypto.subtle.importKey(
    'raw', await derive('csm-syllabus-encryption-v1'), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'],
  )
  return { url: normalizeEndpoint(pairing.url), token, encryptionKey }
}

export async function sealSyllabus(plaintext: string, key: CryptoKey): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: associatedData }, key, encoder.encode(plaintext))
  return encode(iv) + '.' + encode(new Uint8Array(encrypted))
}

export async function unsealSyllabus(ciphertext: string, key: CryptoKey): Promise<string> {
  const parts = ciphertext.split('.')
  if (parts.length !== 2 || parts[0].length !== 16) throw new Error('The sync server returned an invalid file.')
  const value = await crypto.subtle.decrypt({
    name: 'AES-GCM', iv: decode(parts[0]), additionalData: associatedData,
  }, key, decode(parts[1]))
  return new TextDecoder('utf-8', { fatal: true }).decode(value)
}
