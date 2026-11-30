import { describe, expect, it } from 'vitest'
import publicationGate from './imported/publication_gate.json'
import { HELD_SOURCE_OR_OUTCOME_IDS, isSourceIdentifierQuarantined, isSourceOrOutcomeHeld } from './researchGate'

describe('master-ledger holds reach the app gate', () => {
  it.each(['CS5-022', 'CS5-023', 'I1-B03-004', 'I1-B03-005', 'RP001', 'PED-FERTILITY-HOLD'])('holds %s', (id) => {
    expect(isSourceOrOutcomeHeld(id)).toBe(true)
  })

  it('keeps every ledger source ID in the held set', () => {
    expect(publicationGate.ledger_source_holds.length).toBeGreaterThanOrEqual(18)
    for (const id of publicationGate.ledger_source_holds) expect(HELD_SOURCE_OR_OUTCOME_IDS.has(id)).toBe(true)
  })

  it('quarantines retracted records without a source ID by PubMed ID, DOI or URL', () => {
    expect(publicationGate.ledger_quarantined_sources.length).toBeGreaterThanOrEqual(4)
    for (const value of ['pmid:37073619', '10.1111/aogs.14553', 'https://pubmed.ncbi.nlm.nih.gov/37073619/', 'pmid:24132976', 'pmid:30459099', 'pmid:25372774']) {
      expect(isSourceIdentifierQuarantined(value)).toBe(true)
    }
    expect(isSourceIdentifierQuarantined('pmid:1')).toBe(false)
    expect(isSourceIdentifierQuarantined('')).toBe(false)
  })
})
