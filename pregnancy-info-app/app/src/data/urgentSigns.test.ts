import { describe, expect, it } from 'vitest'
import { URGENT_SOURCE, helpLines, maternalUrgentSigns, mentionsWarningSign } from './urgentSigns'

describe('urgent warning signs', () => {
  it('keeps the full CDC HEAR HER list with unique ids and a CDC source', () => {
    expect(maternalUrgentSigns).toHaveLength(15)
    expect(new Set(maternalUrgentSigns.map((sign) => sign.id)).size).toBe(15)
    expect(URGENT_SOURCE.url.startsWith('https://www.cdc.gov/')).toBe(true)
  })

  it('exposes only tel: call links', () => {
    expect(helpLines.length).toBeGreaterThan(0)
    for (const line of helpLines) expect(line.href.startsWith('tel:')).toBe(true)
  })

  it.each(['fewer kicks', 'bad headache', 'swollen face'])('routes warning language for %s', (query) => {
    expect(mentionsWarningSign(query)).toBe(true)
  })

  it.each(['stretch marks', 'prenatal vitamins', ''])('does not treat %s as a warning-sign query', (query) => {
    expect(mentionsWarningSign(query)).toBe(false)
  })
})
