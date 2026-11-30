import { describe, expect, it } from 'vitest'
import { safetyEntries, searchSafety } from './safetyLookup'

const allowedHosts = ['foodsafety.gov', 'cdc.gov', 'fda.gov']

describe('is it safe lookup', () => {
  it('keeps unique entries with at least one quoted answer from a US public-health host', () => {
    expect(new Set(safetyEntries.map((entry) => entry.id)).size).toBe(safetyEntries.length)
    for (const entry of safetyEntries) {
      expect(entry.quotes.length).toBeGreaterThan(0)
      expect(entry.source.url.startsWith('https://')).toBe(true)
      expect(allowedHosts.some((host) => entry.source.url.includes(host))).toBe(true)
    }
  })

  it.each([
    ['can i eat sushi while pregnant', 'sushi'],
    ['coffee', 'caffeine'],
    ['tylenol', 'acetaminophen'],
    ['is brie safe', 'cheese'],
    ['smoked salmon', 'smoked-seafood'],
  ] as const)('ranks %s to %s first', (query, id) => {
    expect(searchSafety(query)[0]?.id).toBe(id)
  })

  it.each(['breast milk', ''])('returns no safety match for %s', (query) => {
    expect(searchSafety(query)).toEqual([])
  })
})
