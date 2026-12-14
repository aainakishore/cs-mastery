import data from './jade-curriculum.json'
import { get, set } from '../lib/storage'

export type Point = [number, number]
export type Response =
  | { kind: 'exact'; expected: string; aliases: string[] }
  | { kind: 'number'; expected: number; units: string[] }
  | { kind: 'range'; start: number; end: number }
  | { kind: 'rubric'; criteria: string[] }

export interface Chapter {
  id: string
  location: string
  host: string
  scene: string
  sprite: string
  dialogue: string
  consequence: string
  opening?: string
  reply?: string
  module: string
  track: string
  coins: number
  level: string
  technique: string
  title: string
  setup: string
  question: string
  response: Response
  hints: string[]
  walkthrough: string
  practice: string
  checks: string[]
  minutes: number
  trace?: number[]
  leetcode?: { number: number; title: string; slug: string; note: string }
}

export interface Story {
  id: string
  name: string
  lead: string
  intro: string
  atlas: string
  closing: string
  sprite: string
  terrain: string[]
  spawn: Point
  landmarks: Point[]
  chapters: Chapter[]
  endings: { title: string; action: string; epilogue: string }[]
}

export const campaign = data as {
  routes: Story[]
  tracks: { id: string; name: string; coins: number }[]
  milestones: { week: number; coins: number; topic: string }[]
  reviews: { days: number; task: string }[]
}

export const target = campaign.tracks.reduce((sum, track) => sum + track.coins, 0)
export const chapters = campaign.routes.flatMap(story => story.chapters)

export interface Journey {
  position: Point
  stage: number
  briefed: boolean
  ending: number | null
}

export interface Completion {
  date: number
  method: 'Typed answer' | 'Rubric self-review' | 'LeetCode · self-reported'
}

export interface JadeSave {
  journeys: Record<string, Journey>
  completions: Record<string, Completion>
}

const storageKey = 'jadeCircuit'
const changeEvent = 'csm:jade-change'

export function readJade(): JadeSave {
  const saved = get<Partial<JadeSave>>(storageKey)
  const journeys: JadeSave['journeys'] = {}
  for (const story of campaign.routes) {
    const entry = saved?.journeys?.[story.id]
    if (entry && Array.isArray(entry.position) && entry.position.length === 2 &&
        entry.position.every(Number.isInteger) && isWalkable(story, entry.position) &&
        Number.isInteger(entry.stage) && entry.stage >= 0 && entry.stage <= story.chapters.length) {
      const ending = entry.stage === story.chapters.length && Number.isInteger(entry.ending) &&
        story.endings[entry.ending!] ? entry.ending : null
      journeys[story.id] = { position: entry.position, stage: entry.stage, briefed: entry.briefed === true, ending }
    }
  }
  const completions: JadeSave['completions'] = {}
  for (const chapter of chapters) {
    const entry = saved?.completions?.[chapter.id]
    if (entry && typeof entry.date === 'number' && Number.isFinite(entry.date) &&
        ['Typed answer', 'Rubric self-review', 'LeetCode · self-reported'].includes(entry.method)) {
      completions[chapter.id] = { date: entry.date, method: entry.method }
    }
  }
  return { journeys, completions }
}

export function saveJade(save: JadeSave): void {
  try { set(storageKey, save) } catch { return }
  window.dispatchEvent(new Event(changeEvent))
}

export function subscribeToJade(onChange: () => void): () => void {
  window.addEventListener(changeEvent, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(changeEvent, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function newJourney(story: Story): Journey {
  return { position: story.spawn, stage: 0, briefed: false, ending: null }
}

export function nearby(story: Story, [x, y]: Point): number {
  return story.landmarks.findIndex(([tx, ty]) => Math.abs(x - tx) + Math.abs(y - ty) <= 1)
}

export function objective(story: Story, journey: Journey): number {
  return journey.ending === null ? Math.min(journey.stage, story.chapters.length - 1) : -1
}

export function canOpen(story: Story, journey: Journey): boolean {
  return journey.ending === null && nearby(story, journey.position) === objective(story, journey) &&
    (journey.briefed || journey.stage === story.chapters.length)
}

export function isWalkable(story: Story, [x, y]: Point): boolean {
  const tile = story.terrain[y]?.[x]
  return (tile === ' ' || tile === '.') && !story.landmarks.some(([tx, ty]) => x === tx && y === ty)
}

export function step(story: Story, position: Point, delta: Point): Point {
  const target: Point = [position[0] + delta[0], position[1] + delta[1]]
  return isWalkable(story, target) ? target : position
}

export function finishScroll(story: Story, save: JadeSave, completion: Completion): JadeSave {
  const current = save.journeys[story.id]
  if (!current || !canOpen(story, current)) return save
  const chapter = story.chapters[current.stage]
  if (!chapter) return save
  return {
    journeys: { ...save.journeys, [story.id]: { ...current, stage: current.stage + 1, briefed: false } },
    completions: save.completions[chapter.id] ? save.completions : { ...save.completions, [chapter.id]: completion },
  }
}

export function coins(completions: JadeSave['completions'], track?: string): number {
  return chapters.reduce((sum, chapter) => sum + (completions[chapter.id] && (!track || chapter.track === track) ? chapter.coins : 0), 0)
}

export function addDays(time: number, days: number): Date {
  const date = new Date(time)
  date.setDate(date.getDate() + days)
  return date
}

export function answerMatches(rule: Response, input: string): boolean {
  const value = input.trim().toLowerCase().replace(/\.$/, '')
  switch (rule.kind) {
    case 'rubric': return false
    case 'range': {
      const match = /^(?:posts\s+)?[[(]?\s*(\d+)\s*(?:[-–—,]|\bto\b|\bthrough\b)\s*(\d+)\s*[\])]?\s*$/.exec(value)
      return match !== null && Number(match[1]) === rule.start && Number(match[2]) === rule.end
    }
    case 'number':
      return value === String(rule.expected) || rule.units.some(unit =>
        value === `${rule.expected} ${unit.toLowerCase()}` || value === `${unit.toLowerCase()} ${rule.expected}`)
    case 'exact': {
      if (/(^|[^a-z0-9])[-−]\d/i.test(value)) return false
      const canonical = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}%/.]/gu, '')
      return [rule.expected, ...rule.aliases].some(expected => canonical(expected) === canonical(value))
    }
  }
}

export function submissionLink(input: string, slug: string): string | null {
  try {
    const url = new URL(input.trim())
    if (url.protocol !== 'https:' || !['leetcode.com', 'www.leetcode.com'].includes(url.hostname) ||
        url.username || url.password || url.port) return null
    const parts = url.pathname.split('/').filter(Boolean)
    const id = parts.pop()
    const prefix = parts.join('/')
    if (!id || !/^\d+$/.test(id) || (prefix !== 'submissions/detail' && prefix !== `problems/${slug}/submissions`)) return null
    url.search = ''
    url.hash = ''
    return url.toString()
  } catch { return null }
}

export const art = (filename: string) => `${import.meta.env.BASE_URL}jade/${filename}`
