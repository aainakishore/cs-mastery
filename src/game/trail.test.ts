import { describe, expect, it } from 'vitest'
import { campaign, nearby, step } from './jade'
import { courtyard, trailTo } from './trail'

describe.each(campaign.routes)('Painted atlas · $name', story => {
  it('leads to every host without walking through blocked cells', () => {
    let from = story.spawn
    for (const index of story.chapters.keys()) {
      for (const target of trailTo(story, from, index)) {
        const dx = target[0] - from[0], dy = target[1] - from[1]
        expect(Math.abs(dx) + Math.abs(dy)).toBe(1)
        expect(step(story, from, [dx, dy])).toEqual(target)
        from = target
      }
      expect(nearby(story, from)).toBe(index)
      expect(trailTo(story, from, index)).toEqual([])
    }
  })
})

describe.each(campaign.routes)('Exploring $name', story => {
  it('maps every projected point back to the same destination', () => {
    const { project, ground } = courtyard(story)
    story.terrain.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) expect(ground(...project([x, y]))).toEqual([x, y])
    })
  })

  it('walks to open ground, stops before walls, and handles a tap on the current spot', () => {
    const target = story.spawn
    const from = trailTo(story, target, 1).at(-1)!
    expect(trailTo(story, from, target).at(-1)).toEqual(target)
    expect(trailTo(story, target, target)).toEqual([])
    expect(trailTo(story, target, [0, 0]).at(-1)).toEqual([1, 1])
  })
})
