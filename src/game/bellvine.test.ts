import { afterEach, describe, expect, it } from 'vitest'
import { cluesFound, pick, trialAnswer, trialFeedback } from './bellvine'
import { campaign, chooseEnding, finishScroll, nearby, newJourney, readJade, saveJade, type JadeSave } from './jade'
import { scenery } from './scenery'
import { trailTo } from './trail'
import { remove } from '../lib/storage'

const story = campaign.routes.find(route => route.id === 'bellvine')!
const [passes, bells, reeds] = story.chapters

afterEach(() => remove('jadeCircuit'))

describe('Bellvine Hollow', () => {
  it('marks only the first repeated pass and the earliest strong enough bell', () => {
    expect(passes.trace!.filter((_, i) => !trialFeedback(passes, [i]))).toEqual([7])
    expect(trialAnswer(passes, [4])).toBe('true, index 4')
    expect(trialFeedback(passes, [2])).toContain('first use')
    expect(bells.trace!.map((_, i) => i).filter(i => !trialFeedback(bells, [i]))).toEqual([1])
    expect(trialFeedback(bells, [0])).toContain('faint')
    expect(trialFeedback(bells, [2])).toContain('left')
  })

  it('grades both ends of the range, including an equally short later signal', () => {
    const choices = []
    for (let i = 0; i < reeds.trace!.length; i++) {
      for (let j = i; j < reeds.trace!.length; j++) {
        if (!trialFeedback(reeds, [i,j])) choices.push([i,j])
      }
    }
    expect(choices).toEqual([[1, 3]])
    expect(pick([3], 1, true)).toEqual([1, 3])
    expect(pick([1, 3], 0, true)).toEqual([0])
    expect(trialAnswer(reeds, [1])).toBe('')
    expect(trialAnswer(reeds, [1, 3])).toBe('2–4')
    expect(trialFeedback(reeds, [3, 5])).toContain('earlier')
    expect(trialFeedback(reeds, [0, 6])).toContain('shorter')
    expect(trialFeedback(reeds, [0, 1])).toContain('fades')
  })

  it('unlocks the memory only for the three local discoveries', () => {
    const found = new Set(scenery.silk.map(detail => detail.id))
    expect(cluesFound(found)).toBe(0)
    for (const detail of scenery.bellvine) found.add(detail.id)
    expect(cluesFound(found)).toBe(3)
  })

  it('plays all scrolls, reloads between them, revisits the choice and preserves the collection on replay', () => {
    const first = newJourney(story)
    expect(chooseEnding(story, first, 0)).toBe(first)
    let save: JadeSave = { journeys: { bellvine: first }, completions: {} }
    for (const [index, chapter] of story.chapters.entries()) {
      const journey = save.journeys.bellvine
      const position = trailTo(story, journey.position, index).at(-1)!
      expect(nearby(story, position)).toBe(index)
      save.journeys.bellvine = { ...journey, position, briefed: true }
      saveJade(finishScroll(story, save, { date: 51, method: 'Interactive trial' }))
      save = readJade()
      expect(save.journeys.bellvine.stage).toBe(index + 1)
      expect(save.completions[chapter.id].method).toBe('Interactive trial')
    }
    let journey = save.journeys.bellvine
    expect(chooseEnding(story, journey, 2)).toBe(journey)
    journey = chooseEnding(story, journey, 0)
    expect(journey.ending).toBe(0)
    journey = chooseEnding(story, journey, 1)
    expect(journey.ending).toBe(1)
    save.journeys.bellvine = newJourney(story, journey)
    saveJade(save)
    expect(readJade().journeys.bellvine).toMatchObject({ ending: null, stage: 0, seenEndings: [0, 1] })
    expect(Object.keys(readJade().completions)).toHaveLength(3)
  })

  it('imports a legacy ending and drops corrupt history', () => {
    const entry = { ...newJourney(story), stage: 3, ending: 1 }
    for (const seenEndings of [undefined, [91, -1, 1, 1]]) {
      saveJade({ journeys: { bellvine: { ...entry, seenEndings } }, completions: {} })
      expect(readJade().journeys.bellvine.seenEndings).toEqual([1])
    }
  })
})

