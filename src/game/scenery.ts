import { get, set } from '../lib/storage'
import data from './scenery.json'

export interface Detail {
  id: string
  name: string
  x: number
  y: number
  effect: 'light' | 'petals' | 'ripple'
  action: string
  prompt: string
  result: string
}

// Coordinates refer to the visible 21:15 garden crop, including in close-ups.
export const scenery = data as Record<string, Detail[]>
const known = new Set(Object.values(scenery).flat().map(detail => detail.id))
const key = 'jadeDiscoveries'

export function readDiscoveries() {
  const saved = get<unknown>(key)
  return new Set<string>(Array.isArray(saved) ? saved.filter(id => known.has(id)) : [])
}

export function discover(found: Set<string>, detail: Detail) {
  const next = new Set(found).add(detail.id)
  try { set(key, [...next]) } catch { /* The scene still works in a private session. */ }
  return next
}
