# Everwell Stage 7 — master completion checklist

Updated 2026-11-28, checkpoint 70. Source of truth: MASTER_LEDGER.json. This is a completion-first execution plan, not a clinical release checklist alone.

## Inventory and progress

- [x] Reconcile 1,437 original IDs (770 baseline + 667 expansions).
- [x] Assign archival dispositions to every ID.
- [x] Attempt preliminary external screening on all IDs: 1,432 partial checks and five unresolved.
- [x] Generate 1,368 retrieval groups; keep record-level distinctions.
- [x] Generate a prioritized per-record completion queue and dimension gap inventory (see COMPLETION_QUEUE.json).
- [ ] Resolve five outstanding source identity/access cases (M02, M10, G003, DR028, MED3-B02-033), or document exact failed routes and retain exclusion/hold.
- [ ] Close the 83 in-progress detailed appraisals before opening routine new ones; high-risk integrity exceptions first.
- [ ] Complete remaining 1,352 not-started detailed appraisals. At checkpoint 70, two of 1,437 are fully appraised according to ledger; 1,435 remain incomplete.

## Required checks per record (all 12)

- [ ] Identity/version: title, authors, publisher, DOI/PMID/registry, version/date, full-text scope.
- [ ] Cohort overlap: exact publication aliases, shared trial participants, follow-ups, shared controls, review membership; no double-counting.
- [ ] Funding/in-kind: grants, products, equipment, financial support; differentiate disclosed none, not applicable and unknown.
- [ ] Commercial interests: author/institution relationships, patents, consulting, employment, product affiliation.
- [ ] Sponsor role: design, recruitment, analysis, data ownership, publication/writing control.
- [ ] Methodological bias: design-specific appraisal; randomization, confounding, missingness, endpoint validity, selective reporting, precision; formal RoB 2/ROBINS-I/AMSTAR 2 only where actually completed.
- [ ] Retractions/corrections: publisher and index integrity checks, versions, expressions of concern; identify affected pooled outcomes and check sensitivity analyses.
- [ ] Contradictory evidence: outcome/population/formulation-specific comparison, negative and independent international evidence; no causal inference from association.
- [ ] Clinical safety: risk groups, contraindications, adverse events, uncertainty, red flags and appropriate clinician review; no automated release.
- [ ] Media trace: exact media identity, transcript/timestamps, translation, claim-to-source trace, sponsor and rights when applicable.
- [ ] Visual rights: specific asset, accuracy, license owner/terms/attribution and third-party exclusions; publisher policy is insufficient.
- [ ] Article applicability: exact article IDs, claim and outcome support, applicability boundaries and exclusion rationale.

## Workstream order

- [ ] Priority 0: retractions, explicit clinical holds and unresolved access/identity; verify dependent reviews before effect use.
- [ ] Priority 1: finish existing detailed appraisals using only missing dimensions, not repeat general screening.
- [ ] Priority 2: remaining contradictory-evidence inventory; preserve outcomes and disagreements.
- [ ] Priority 3: remaining baseline, international, traditional and underpublished research; equal standards and source-type-specific appraisal.
- [ ] Priority 4: media and visual assets; assess exact source-level claims and reuse rights.
- [ ] Reconcile final article crosswalk and audit all existing app claims; no unsupported or held claims released.
- [ ] Independently validate counts, unique IDs, evidence locators, source-specific risk-of-bias judgments, and preservation of holds. Record inaccessible sources separately from completed appraisals.
- [ ] Human clinical review and visual rights sign-off separately; keep publication and automation disabled until authorization.

## Completion gate

A record is fully appraised only when all applicable dimensions have evidence-backed verified status or justified not-applicable status and no unresolved dimension. A blocked source remains incomplete even when its exclusion is documented. Queue classification is conservative text triage, not new scientific verification; even notes without obvious gap terms need confirmation. Reuse only demonstrably shared evidence and retain original IDs. Do not interpret the queue as clinical approval. Use current main ledger blob SHA; GitHub contents endpoint may return empty for files over 1 MiB, so fetch the blob by SHA instead. Commit audit evidence, queue and ledger consistently; regenerate queue after substantive changes.
