import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { campaign, newJourney, saveJade } from '../game/jade'
import { remove } from '../lib/storage'
import { JadeCircuit } from './JadeCircuit'

const story = campaign.routes.find(story => story.id === 'bellvine')!

it.each(story.chapters.map((chapter, index) => ({ chapter, index })))(
  'keeps Yue Fen in the recap, replay and art at $chapter.location',
  ({ chapter, index }) => {
    const host = document.createElement('div')
    const root = createRoot(host)
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    const originalModal = HTMLDialogElement.prototype.showModal
    const originalClose = HTMLDialogElement.prototype.close
    HTMLDialogElement.prototype.showModal = function () { this.open = true }
    HTMLDialogElement.prototype.close = function () { this.open = false }
    try {
      saveJade({ journeys: { bellvine: { ...newJourney(story), stage: 3 } }, completions: {} })
      act(() => root.render(<MemoryRouter><JadeCircuit /></MemoryRouter>))
      const click = (text: string) => {
        const btn = [...host.querySelectorAll('button')].find(b => b.textContent?.trim() === text)
        expect(btn, text).toBeDefined()
        act(() => btn!.click())
      }
      const scene = () => host.querySelector<HTMLImageElement>('dialog img')?.src.split('/').pop()
      const current = 'Encounter-' + index + '.jpg'
      click(chapter.location)
      expect(scene()).toBe(current)
      click('Replay scene')
      expect(scene()).toBe(current)
      click('Faces')
      click('Next panel')
      expect(host.querySelector('dialog strong')?.textContent).toBe('Yue Fen')
      expect(host.querySelector<HTMLElement>('[data-yue] span')?.style.backgroundImage).toContain('Motion-bellvine.png')
      click('Scene art')
      expect(scene()).toBe(current)
      click('Original sketch')
      expect(scene()).toBe(chapter.scene)
      click('Conversation')
      click('Scene art')
      expect(scene()).toBe(current)
    } finally {
      act(() => root.unmount())
      HTMLDialogElement.prototype.showModal = originalModal
      HTMLDialogElement.prototype.close = originalClose
      vi.unstubAllGlobals()
      remove('jadeCircuit')
    }
  },
)
