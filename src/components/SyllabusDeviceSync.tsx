import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { downloadFile, shareOrDownload } from '../lib/fileTransfer'
import { isNativeApp } from '../lib/nativePlatform'
import { makeSyllabusFile, mergeSyllabusFile } from '../lib/syllabusTransfer'

const card = { background: 'var(--bg-card)', border: '1px solid var(--border)' }
const muted = { color: 'var(--text-muted)' }
const button = 'rounded-lg border border-slate-500 px-3 py-2 min-h-11 text-sm font-semibold disabled:opacity-40'

export function SyllabusDeviceSync() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const importing = useRef(false)

  async function merge(file: File) {
    if (importing.current) return
    importing.current = true
    setBusy(true)
    setMessage('')
    setError('')
    try {
      const { added, total } = await mergeSyllabusFile(file)
      setMessage(`Merged ${added} new exercise${added === 1 ? '' : 's'}. Syllabus balance is ${total} jade coins. Save the merged file, then open it on your other device.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not merge syllabus progress.')
    } finally {
      importing.current = false
      setBusy(false)
    }
  }

  async function exportFile(download: boolean) {
    setError('')
    setMessage('')
    try {
      const file = makeSyllabusFile()
      if (download) {
        downloadFile(file)
        setMessage('Move the downloaded syllabus file to your iCloud Drive folder.')
      } else {
        const result = await shareOrDownload(file)
        if (result === 'shared') setMessage('Choose Save to Files and select your iCloud Drive folder, or AirDrop the file to your other device.')
        else if (result === 'downloaded') setMessage('Move the downloaded syllabus file to your iCloud Drive folder.')
        else setMessage('Share cancelled.')
      }
    } catch {
      setError('Could not share the syllabus file. Your saved progress is still on this device.')
    }
  }

  return (
    <section className="space-y-3 rounded-xl p-4" style={card} aria-labelledby="syllabus-sync-title">
      <h2 className="text-lg font-semibold" id="syllabus-sync-title">Sync syllabus progress</h2>
      <p className="text-sm">
        Use one syllabus file in iCloud Drive. The merge combines completed exercises and uses the latest status for each assessment.
      </p>
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        <li>On your first device, save the syllabus file to iCloud Drive.</li>
        <li>On your second device, choose that file below, then save the merged file over the shared copy.</li>
        <li>Open the merged file on the first device. After studying, merge the latest shared file before saving it again.</li>
      </ol>
      <label className="block text-sm font-semibold">
        Choose syllabus sync file
        <input type="file" accept=".json,application/json" disabled={busy} className="mt-2 block w-full text-sm"
          onChange={event => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) void merge(file)
          }} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button className={button + ' bg-teal-700 text-white'} disabled={busy}
          onClick={() => void exportFile(false)}>Share syllabus file</button>
        {!isNativeApp && <button className={button} disabled={busy}
          onClick={() => void exportFile(true)}>Download syllabus file</button>}
        <Link to="/syllabus" className="inline-flex min-h-11 items-center px-2 text-sm underline">View syllabus checklist</Link>
      </div>
      <p className="text-xs" style={muted}>
        File changes are manual. The file contains completion and assessment statuses. Drafts, code, and written notes stay on the device where you created them.
      </p>
      {message && <p className="text-sm" role="status">{message}</p>}
      {error && <p className="text-sm" role="alert">{error}</p>}
    </section>
  )
}
