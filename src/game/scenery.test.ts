import { afterEach, describe, expect, it, vi } from 'vitest'
import { remove, set } from '../lib/storage'
import { campaign, readJade } from './jade'
import { discover, readDiscoveries, scenery } from './scenery'

afterEach(() => {
  vi.restoreAllMocks()
  remove('jadeDiscoveries')
})

describe('Valley scenery', () => {
  it('provides three distinct, named interactions per valley inside the painting', () => {
    const ids = new Set<string>()
    for (const { id } of campaign.routes) {
      const sites = scenery[id]
      expect(sites).toHaveLength(3)
      expect(new Set(sites.map(s => s.name)).size).toBe(3)
      for (const site of sites) {
        expect(ids.has(site.id)).toBe(false)
        ids.add(site.id)
        expect(site.x > 0 && site.x < 1 && site.y > 0 && site.y < 1).toBe(true)
        expect(['light', 'petals', 'ripple']).toContain(site.effect)
        expect(site.action && site.prompt && site.result).toBeTruthy()
        expect(site.result).not.toBe(site.prompt)
      }
    }
  })

  it('remembers discoveries without counting repeated actions or altering the journey', () => {
    const original = readJade()
    const found = discover(new Set(), scenery.bellvine[0])
    const next = discover(found, scenery.silk[2])
    discover(next, scenery.bellvine[0])
    expect(found.size).toBe(1)
    expect(readDiscoveries()).toEqual(new Set([scenery.bellvine[0].id, scenery.silk[2].id]))
    expect(readJade()).toEqual(original)
  })

  it('ignores unknown and invalid saved details', () => {
    set('jadeDiscoveries', [null, 'unknown', scenery.crane[0].id, scenery.crane[0].id])
    expect([...readDiscoveries()]).toEqual([scenery.crane[0].id])
    set('jadeDiscoveries', 19)
    expect(readDiscoveries().size).toBe(0)
  })

  it('keeps discoveries available for play if storage is full', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota exceeded') })
    const found = discover(new Set(), scenery.veiled[1])
    expect(found.has(scenery.veiled[1].id)).toBe(true)
  })
})
