import { describe, expect, it } from 'vitest'
import { delivery, ease, mouth } from './performance'
import { campaign } from './jade'

describe('dialogue timing', () => {
  it('opens and closes smoothly, rests at punctuation and holds the final expression', () => {
    const line = delivery('Now, look.')
    expect(line.lips(0)).toBe(0)
    expect(line.lips(.325)).toBeGreaterThan(.7)
    expect(line.lips(.6)).toBe(0)
    expect(line.expression(.6)).toBe(0)
    expect(line.expression(line.duration)).toBe(1)
    expect(line.lips(line.duration)).toBe(0)
    expect(ease(1, 1, 2)).toBe(0)
    expect(ease(1.5, 1, 2)).toBe(.5)
    expect(ease(3, 1, 2)).toBe(1)
  })
  it('keeps the archive on its original paintings and covers every other role', () => {
    for (const story of campaign.routes) {
      if (story.id === 'silk') {
        expect(story.chapters.every(c => /^Silk.*Painting\.jpg$/.test(c.scene))).toBe(true)
        expect(mouth[story.id]).toBeUndefined()
      } else expect(mouth[story.id]).toHaveLength(story.chapters.length + 1)
    }
  })
})
