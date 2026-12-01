# Everwell Stage 9 — professional completion checkpoint
Date: 2026-12-01. Baseline preview: 6cc90e75200b42c7e4c024d8c3529f62ba9c045d. Working branch: everwell-stage9-cleanup. No deployment or changes to main/preview authorized by this checkpoint.

## Verified inventory and scope
- Preview exactly matched Claude's audited commit when checked. Main and preview have diverged (main 261 commits ahead and 124 behind at the time of comparison); do not blanket merge them. Comparison file listing capped at 300.
- Runtime sync metadata imports 770 source records, 311 outcomes, 403 nutrient rows, 52 articles, 52 actions, 52 FAQs, 28 family phases, 40 gestational rows and 217 source links. Metadata also records 18 source IDs held and four quarantined records from the evidence-audit ledger. These counts are not independent-study or completed-appraisal counts.
- Parsed all 52 imported articles and source links: 217 distinct article source IDs; all 217 resolve to a source-link record. All 52 articles are flagged clinical_review=false. Matching an ID is not verification of a citation or proof that it supports a claim.
- The reported 1,437-record expanded inventory is not reconciled to the runtime catalog; retain all holds and separately crosswalk main's expanded inventory before promotion.
- weeklyFeatures.ts supports all 40 weeks and both subjects. WeekBrief is mounted for every week, but weekBriefs.ts defines only week 22. This confirms a missing summary layer, not an absence of underlying week content. Inspect the full content before authoring new week briefs.
- The article page previously hid existing plain-language summaries and routine safety information behind collapsible controls, and rendered a generic topic diagram. Existing content was not merely 80 words per article.
- Contraception ranking uses a conservative lower-bound weighted feature score, including a graded effectiveness utility. Default weights are unequal. Ranking above a more effective method is mathematically plausible, not proof of a bug. An explicit below-1% filter already exists. Preserve owner-selected weighting behavior until its intended semantics and test cases are reviewed.

## Changes in this branch
- Home: remove compact build/update diagnostics; keep version and update controls in Settings. No service worker logic changed.
- Core research articles: replace repetitive topic map and hidden summary with visible existing plain-language research text; move nonurgent safety context outside the source disclosure; retain visible urgent section, source links, archived review-only content, draft status, related articles, bookmarks and reference visuals. No new clinical claims or approval.
- Ranker: explain example starting weights and tradeoffs; show the existing first-year typical-use estimate in the top-match rows, separately from compatibility score. No changes to scoring, weights, data, filters or medical eligibility.
- Preserve Morning Stone, typography, navigation, no-account design, clinical flags and source holds.

## Verification status
Source inspection and GitHub commits only. The current environment cannot clone the repository over network (DNS failure); no build, lint, unit tests, screenshots, live preview, iOS or accessibility tests performed on this branch. Claude's 475 passing tests refer to baseline only. Do not merge or deploy until the checks below pass. Existing reader/navigation tests may intentionally expect the old expandable article UI; update assertions only where the expected behavior is intentionally changed, preserve other regression tests.

## Next batch (in order)
- [ ] Run npm ci, npm test, npm run lint and npm run build; inspect existing reader and navigation regression tests; add coverage for visible summary and safety, archived content remaining gated, typical-use estimates in top matches, and update controls in Settings.
- [ ] Verify all 52 article routes after changes, including urgent article behavior and source/visual links; compare mobile screenshots to baseline.
- [ ] Inspect both tabs across all 40 weeks, then author unique source-backed week briefs with stage-specific wording. Do not copy week-22 fetal-movement guidance to early pregnancy; preserve visible urgent signs, explicit draft status and approved references.
- [ ] Reconcile expanded inventory against source index, outcomes, visual rights and hold ledger; calculate distinct linked, appraised, excluded and actually surfaced records separately.
- [ ] Verify acetaminophen and other contested safety entries against original dated sources; obtain qualified clinical review. Do not manufacture balance or remove existing cautions.
- [ ] Expand preconception preparation (including multi-year and paternal context), postpartum recovery and infant content; build from existing research before adding sources.
- [ ] Refine articles with specific licensed visuals and inline evidence, cross-links, short summaries and optional deeper reading.
- [ ] Measure accessibility, contrast, touch targets, scrolling, bundle sizes and real-device Safari behavior. Verify deployment access expectations separately; noindex is not access control.
- [ ] Rerun independent audit after fixes; no public launch until clinical and licensing gates are resolved.

## Batch 2 — weekly coverage and contextual educational media (2026-12-01)
- Inspected the weekly feature inventory: all 40 week records include distinct mother and baby topics. Implemented compact draft briefs on both tabs for all weeks through existing source-linked feature descriptions, existing evidence questions, tailored visit questions and selected CDC warning signs. The original week 22 brief remains unchanged as data. Removed the redundant research-question accordion. These are a first-pass presentation layer, not 39 fully researched week-22-equivalent articles. Later expansion requires source appraisal and qualified review.
- Existing visual catalog contains seven video references, previously mostly confined to the library. Added contextual Watch & learn cards in nine articles (016, 020, 027, 028, 032, 034, 036, 043, 044), covering seven distinct catalog video resources: NHS prenatal/postnatal yoga, UCLH pelvic floor, Leeds diastasis, ESNEFT postnatal physiotherapy, Global Health Media breastfeeding, NICHD safe sleep, and CDC milestones.
- Checked publisher pages for NHS yoga, UCLH pelvic floor, Leeds diastasis, ESNEFT postnatal physiotherapy, NICHD safe sleep and CDC milestones. Global Health Media direct page returned 403; publisher's YouTube listing wjt-Ashodw8 and independent resource listing confirm the video exists. Used the publisher playback link. No full video playback or clinical clearance claimed. 
- Links open only on explicit selection. No embedded third-party player, remote thumbnails, download, clipping, rehosting or weakening of CSP/privacy protections. Exact reuse permission and accessibility require separate review.
- Additional promising candidate: https://www.uclh.nhs.uk/our-services/find-service/womens-health-1/maternity-services/your-pregnancy/pregnancy-fit-tips (publisher page checked; pelvic floor and abdominal exercise videos; not yet integrated). Prioritize specific short clips, subtitles, transcripts, applicability, and a rights/clinical screening ledger over bulk video additions.
- Added data-level Vitest coverage for all 40 briefs, source links, warning sign IDs, preserved Week 22 data and article video references. Tests are written, not run. No preview deployment or merge.
