import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { getTopicById } from '../content'
import { syllabusGuides } from '../content/syllabusGuides'
import { RelatedGuides, SyllabusGuides } from './SyllabusGuides'

describe('syllabus guides', () => {
  it('pairs every prompt with a lesson and a unique deep link', () => {
    expect(new Set(syllabusGuides.map(guide => guide.url)).size).toBe(syllabusGuides.length)
    expect(syllabusGuides.filter(guide => guide.source === 'notes')).toHaveLength(28)
    for (const guide of syllabusGuides) {
      expect(getTopicById(guide.topic), guide.topic).toBeDefined()
      expect(guide.exercise.length).toBeGreaterThan(20)
      if (guide.source === 'notes') {
        expect(guide.url).toMatch(/^https:\/\/github\.com\/liquidslr\/system-design-notes\/tree\/main\/\d{2}\.%20/)
      } else {
        expect(guide.url).toMatch(/^https:\/\/cs-lab-by-mridul\.vercel\.app\/#\/[a-z]+\/[\w-]+\/1$/)
      }
    }
    expect(syllabusGuides.find(g => g.title === '27. Digital Wallet')?.url).toContain('27.%20%20Digital%20Wallet')
  })

  it('filters, reveals more, and links a specific animation to its local lesson', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    const host = document.createElement('div')
    const root = createRoot(host)
    try {
      act(() => root.render(<MemoryRouter><SyllabusGuides /></MemoryRouter>))
      const items = () => host.querySelectorAll('li').length
      const click = (text: string) => act(() =>
        Array.from(host.querySelectorAll('button')).find(button => button.textContent?.includes(text))!.click())
      expect(items()).toBe(5)
      click('Show 5 more')
      expect(items()).toBe(10)
      click('CS Lab')
      expect(items()).toBe(5)
      const input = host.querySelector('input')!
      act(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'Round-robin')
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
      expect(items()).toBe(1)
      expect(host.querySelector('li a[target="_blank"]')?.getAttribute('href')).toBe('https://cs-lab-by-mridul.vercel.app/#/os/round-robin/1')
      expect(host.querySelector('li a:not([target])')?.getAttribute('href')).toBe('/topic/linux-essentials')
      click('System Design Notes')
      expect(items()).toBe(0)
      click('clear search')
      expect(items()).toBe(5)
    } finally {
      act(() => root.unmount())
      vi.unstubAllGlobals()
    }
  })

  it('matches a requirement separately from a lesson and omits empty groups', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    const host = document.createElement('div')
    const root = createRoot(host)
    try {
      act(() => root.render(<RelatedGuides requirement="design-reliability" />))
      expect(host.textContent).toContain('Rate Limiter')
      expect(host.textContent).toContain('Notification System')
      act(() => root.render(<RelatedGuides topic="rate-limiting" />))
      expect(host.textContent).toContain('Rate Limiter')
      expect(host.textContent).not.toContain('Notification System')
      act(() => root.render(<RelatedGuides topic="unknown" />))
      expect(host.childNodes.length).toBe(0)
    } finally {
      act(() => root.unmount())
      vi.unstubAllGlobals()
    }
  })
})
