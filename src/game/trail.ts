import { nearby, step, type Point, type Story } from './jade'

const offsets: Point[] = [[0, -1], [1, 0], [0, 1], [-1, 0]]

// The paving narrows near the far wall. Keep the tap transform and drawing
// transform together so they agree at every depth, including in close-up.
export function courtyard(story: Story) {
  const width = story.terrain[0].length
  const height = story.terrain.length
  const horizon = ({ veiled: 0.5, secondDawn: 0.355, bellvine: 0.45 } as Record<string, number>)[story.id] ?? 0.4
  function bounds(depth: number) {
    const left = 0.17 + 0.12 * Math.max(0, 1 - depth / 0.8)
    const bank = story.id === 'bellvine' ? 0.055 * depth : 0
    return { left, span: 1 - 2 * left - bank }
  }
  function project([x, y]: Point): Point {
    const depth = (y + 0.74) / height
    const { left, span } = bounds(depth)
    return [left + (x + 0.5) / width * span, horizon + depth * (0.91 - horizon)]
  }
  function ground(x: number, y: number): Point {
    const depth = Math.min(1, Math.max(0, (y - horizon) / (0.91 - horizon)))
    const { left, span } = bounds(depth)
    return [Math.max(0, Math.min(width - 1, Math.floor((x - left) / span * width))),
      Math.max(0, Math.floor(depth * height - 0.24))]
  }
  return { project, ground }
}

// Resolve a host, or the closest walkable spot to a tap, using the same
// collision rules as the arrow keys. The start is never part of the result.
export function trailTo(story: Story, from: Point, destination: number | Point): Point[] {
  const queue = [from]
  const parents = new Map<string, Point | null>([[from.join(), null]])
  let closest = from
  let distance = Infinity
  for (const point of queue) {
    const gap = typeof destination === 'number'
      ? (nearby(story, point) === destination ? 0 : Infinity)
      : Math.hypot(point[0] - destination[0], point[1] - destination[1])
    if (gap < distance) {
      closest = point
      distance = gap
      if (gap === 0) break
    }
    for (const delta of offsets) {
      const next = step(story, point, delta)
      if (parents.has(next.join())) continue
      parents.set(next.join(), point)
      queue.push(next)
    }
  }
  const path: Point[] = []
  let cursor: Point | null = closest
  while (cursor && cursor !== from) {
    path.push(cursor)
    cursor = parents.get(cursor.join()) ?? null
  }
  return path.reverse()
}
