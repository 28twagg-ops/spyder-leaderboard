import { describe, expect, it } from 'vitest'
import { getWeekBrief, weekBriefs } from './weekBriefs'
import { maternalUrgentSigns } from './urgentSigns'
import { articleVideos, mayPublishVisual } from './visualCatalog'

describe('Stage 9 content coverage', () => {
  it('provides a source-linked draft brief for both subjects across all 40 weeks', () => {
    const signs = new Set(maternalUrgentSigns.map(s => s.id))
    for (let week = 1; week <= 40; week++) {
      const brief = getWeekBrief(week)!
      expect(brief).toBeDefined()
      expect(brief.happening.mother.length).toBeGreaterThan(0)
      expect(brief.happening.baby.length).toBeGreaterThan(0)
      expect(brief.questions.length).toBeGreaterThan(0)
      expect(brief.evidence.length).toBeGreaterThan(0)
      for (const point of [...brief.happening.mother, ...brief.happening.baby, ...brief.notice, ...brief.evidence]) {
        expect(Boolean(point.source || point.to)).toBe(true)
      }
      expect(brief.callSignIds.every(id => signs.has(id))).toBe(true)
      if (week < 16) expect(brief.callSignIds).not.toContain('movement')
    }
    expect(getWeekBrief(0)).toBeUndefined()
    expect(getWeekBrief(41)).toBeUndefined()
    expect(getWeekBrief(22)).toBe(weekBriefs[22])
  })
  it('uses only contextual, externally linked video references and preserves the release lock', () => {
    for (const id of ['016','020','027','028','032','034','036','043','044']) {
      const videos = articleVideos('EV-ART-' + id)
      expect(videos.length).toBeGreaterThan(0)
      for (const {record,note,url} of videos) {
        expect(url.startsWith('https://')).toBe(true)
        expect(note.length).toBeGreaterThan(0)
        expect(mayPublishVisual(record)).toBe(false)
      }
    }
    expect(articleVideos('EV-ART-001')).toEqual([])
  })
})
