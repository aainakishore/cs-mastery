import { safeJsonParse } from './security'
import { get, set } from './storage'
import {
  calculateSyllabusCredits, mergeSyllabusProgress, normalizeSyllabusProgress, readSyllabusCredits, SHARED_SYLLABUS_KEY, type SyllabusProgress,
} from './syllabusCredits'
import { parseBackup } from './sync'
import { DAILY_ENGINEERING_KEY } from './dailyEngineering'
import { ENGINEERING_KEY } from './engineeringLab'
import { INTERVIEW_KEY } from './interviewEngine'
import { MASTERY_KEY } from './mastery'

const APP = 'cs-mastery-syllabus'
const MAX_BYTES = 64 * 1024
const MAX_BACKUP_BYTES = 8 * 1024 * 1024
const FILE_NAME = 'cs-mastery-syllabus.json'

export function makeSyllabusFile(): File {
  const progress = readSyllabusCredits().progress
  return new File([JSON.stringify({ app: APP, version: 1, progress }, null, 2)], FILE_NAME, { type: 'application/json' })
}

export function parseSyllabusFile(text: string): SyllabusProgress {
  const parsed = safeJsonParse(text, { maxBytes: MAX_BACKUP_BYTES }) as
    { app?: unknown; version?: unknown; progress?: Partial<SyllabusProgress> } | null
  if (parsed?.app === APP) {
    if (new Blob([text]).size > MAX_BYTES || parsed.version !== 1 || !Array.isArray(parsed.progress?.completed) ||
        !parsed.progress?.assessments || typeof parsed.progress.assessments !== 'object' ||
        Array.isArray(parsed.progress.assessments)) throw Error('Unsupported syllabus sync file.')
    return normalizeSyllabusProgress(parsed.progress)
  }
  const backup = parseBackup(text)
  return calculateSyllabusCredits({
    daily: backup[`csm:${DAILY_ENGINEERING_KEY}`]?.data,
    engineering: backup[`csm:${ENGINEERING_KEY}`]?.data,
    interview: backup[`csm:${INTERVIEW_KEY}`]?.data,
    mastery: backup[`csm:${MASTERY_KEY}`]?.data,
    shared: backup[`csm:${SHARED_SYLLABUS_KEY}`]?.data,
  }).progress
}

export async function mergeSyllabusFile(file: File) {
  if (file.size > MAX_BACKUP_BYTES) throw Error('Select a CS Mastery syllabus sync file or backup under 8 MiB.')
  const incoming = parseSyllabusFile(await file.text())
  const before = readSyllabusCredits()
  const shared = normalizeSyllabusProgress(get(SHARED_SYLLABUS_KEY))
  const merged = mergeSyllabusProgress(mergeSyllabusProgress(shared, before.progress), incoming)
  set(SHARED_SYLLABUS_KEY, merged)
  const after = readSyllabusCredits()
  return {
    total: after.total,
    added: after.progress.completed.filter(id => !before.progress.completed.includes(id)).length,
  }
}
