import { createHash } from 'node:crypto'
import { makePairingCode, openPairingCode } from '../src/lib/syllabusCloudWire.ts'

const [endpoint, mode] = process.argv.slice(2)
if (mode === '--hash') {
  const chunks = []
  for await (const chunk of process.stdin) chunks.push(chunk)
  const { token } = await openPairingCode(Buffer.concat(chunks).toString().trim())
  process.stdout.write(createHash('sha256').update(token).digest('hex'))
} else {
  if (!endpoint) throw new Error('Provide the deployed sync worker URL.')
  process.stdout.write(makePairingCode(endpoint))
}
