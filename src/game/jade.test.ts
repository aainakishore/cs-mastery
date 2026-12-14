import { describe, expect, it } from 'vitest'
import {
  answerMatches, campaign, canOpen, coins, finishScroll, isWalkable, nearby, newJourney,
  objective, step, submissionLink, target, type JadeSave, type Point, type Story,
} from './jade'

const directions: Point[] = [[0, -1], [-1, 0], [0, 1], [1, 0]]

function walkTo(story: Story, start: Point, landmark: number): Point {
  const queue = [start]
  const seen = new Set([start.join(',')])
  for (const at of queue) {
    if (nearby(story, at) === landmark) return at
    for (const direction of directions) {
      const next = step(story, at, direction)
      const key = next.join(',')
      if (!seen.has(key)) {
        seen.add(key)
        queue.push(next)
      }
    }
  }
  throw new Error(`No path to ${story.chapters[landmark].location}`)
}

describe('Jade Circuit', () => {
  const earned = { date: 1, method: 'Typed answer' } as const

  it('reaches every objective and awards exactly 51 coins, once per scroll', () => {
    let save: JadeSave = { journeys: {}, completions: {} }
    for (const story of campaign.routes) {
      expect(story.endings).toHaveLength(2)
      expect(story.terrain.every(row => row.length === story.terrain[0].length)).toBe(true)
      let journey = newJourney(story)
      expect(isWalkable(story, journey.position)).toBe(true)
      for (const index of story.chapters.keys()) {
        const position = walkTo(story, journey.position, index)
        expect(objective(story, journey)).toBe(index)
        expect(canOpen(story, { ...journey, position, briefed: false })).toBe(false)
        save.journeys[story.id] = { ...journey, position, briefed: true }
        save = finishScroll(story, save, earned)
        journey = save.journeys[story.id]
        expect(journey.stage).toBe(index + 1)
      }
      expect(canOpen(story, journey)).toBe(true)
      expect(finishScroll(story, save, earned)).toBe(save)
      expect(canOpen(story, { ...journey, ending: 0 })).toBe(false)
      expect(canOpen(story, { ...journey, ending: 1 })).toBe(false)

      const savedCompletion = save.completions[story.chapters[0].id]
      save.journeys[story.id] = { ...newJourney(story), position: walkTo(story, story.spawn, 0), briefed: true }
      save = finishScroll(story, save, { ...earned, date: 2 })
      expect(save.completions[story.chapters[0].id]).toBe(savedCompletion)
    }
    expect(Object.keys(save.completions)).toHaveLength(20)
    expect(coins(save.completions)).toBe(target)
    expect(target).toBe(51)
    for (const track of campaign.tracks) expect(coins(save.completions, track.id)).toBe(track.coins)
  })

  it('checks typed results and accepts only LeetCode submission-detail URLs', () => {
    expect(answerMatches({ kind: 'range', start: 2, end: 4 }, '[2, 4]')).toBe(true)
    expect(answerMatches({ kind: 'range', start: 2, end: 4 }, '4 to 2')).toBe(false)
    expect(answerMatches({ kind: 'exact', expected: 'A → B', aliases: [] }, 'A, B')).toBe(true)
    expect(answerMatches({ kind: 'number', expected: 7, units: ['coins'] }, '7 coins')).toBe(true)
    expect(submissionLink('https://leetcode.com/problems/two-sum/submissions/123/', 'two-sum')).toBeTruthy()
    expect(submissionLink('https://leetcode.com.example.org/submissions/detail/123/', 'two-sum')).toBe(null)
    expect(submissionLink('https://leetcode.com/problems/three-sum/submissions/123/', 'two-sum')).toBe(null)
  })
})
