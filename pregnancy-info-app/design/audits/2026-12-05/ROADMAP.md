# Everwell living roadmap and evidence policy
2026-12-05 · Proposed decision gates · [Audit](AUDIT.md) · [Benchmark library](BENCHMARK.md) · [Mockups](MOCKUPS.md)

## Mission

Everwell investigates where bias can change a conclusion and makes that assessment understandable. Pregnancy and parenting are the subjects through which readers use it. The goal of a weekly read, article or comparison is to help the person recognize what is relevant, learn what the evidence can support and find what remains unresolved.

## Publication and clinical release blockers

1. **Health safety.** Preserve existing holds, urgent language and care pathways. Review time-sensitive content, contested safety entries, medications/nutrients, urgent search and stage-specific caveats with qualified reviewers. Keep harm signals visible for qualified review regardless of sponsorship. Track retractions, dependencies, quote accuracy, jurisdiction, current guidance and dates. A study with a commercial sponsor can still identify a safety signal worth reviewing.
2. **Decision rankings.** Clinical eligibility is outside the current preference score. Validate every proxy and rule, encode explicit constraints, document typical-use estimates at their original sources, assess vulnerable-use paths, and require qualified approval and reader comprehension before wider release.
3. **Clinical approval and research integrity.** Clinical review flags on all 52 audited app articles are false. The audit checks display and source traceability, with no scientific signoff. Keep release gates, draft labels, asset rights and owner approval. Check private preview access against the existing public Pages test origin and owner policy. Review any public owner-test link separately; noindex is not access control.
4. **Device and regression gates.** Reproduce the seven failing assertions and distinguish intended expectation updates from regressions. Complete physical iPhone Safari/Home Screen install, upgrade, reconnect, offline and VoiceOver before a wider rollout.

## Ledger verified

[Canonical Stage 7 ledger](https://github.com/28twagg-ops/spyder-leaderboard/blob/main/pregnancy-info-app/research/development/evidence-audit/stage-07/MASTER_LEDGER.json), blob `fc06842abe558fea218aa036423aa6f4352c4cd1`, checked directly on Dec 5. It reports **1,437 inventory records, 1,432 partial external audit records, five pending without new external audit, 85 deep appraisals started, two full external appraisals, 22 hold entries and zero visual reuse approvals**. Preliminary screening was attempted on 1,437 records. Partial checks, fully appraised records and pending records are bookkeeping statuses, not unique studies or completed clinical reviews. Distinct IDs and archived cohort candidates are not unique study counts. The ledger also reports 488 unknown/pending funding in the 667-record expansion (not across the entire 1,437). This is distinct from the [runtime inventory reported in Stage 9](https://github.com/28twagg-ops/spyder-leaderboard/blob/434a4b99711270e43dd1a257a47a668e6183910a/pregnancy-info-app/STAGE_9_PRODUCT_COMPLETION.md), which has 770 source records and 217 article-linked source IDs across 52 articles. No agreed sponsored-share ratio is verified. Indexed hits, funding text extraction, source-link resolution and AI appraisals cannot serve as completed human or clinical review.

## How Everwell should assess and display evidence

- Pre-register the question, population, intervention/exposure, comparators, outcomes, time horizon, geography/language and search dates. Search credible international indexes/registers and primary sources, include other languages where translation and context can be assessed, and deliberately seek nulls, replication and harms.
- Reconcile article IDs, versions, duplicate papers and shared cohorts. Keep counts explicitly labelled as records, unique study families where verified, screened, fully appraised, eligible independent and withheld. Report the rationale for exclusions and use a common denominator for every published breakdown. Keep unknown, mixed, disputed and absent disclosures distinct.
- For conclusion-driving benefit/effectiveness, screen for a direct commercial stake in the outcome and for sponsor involvement, ownership, relevant conflicts, design, execution, attrition, selective reporting, comparator, population, replication and applicability. Direct-stake research remains in the transparent inventory and outside independent synthesis and recommendations. Unknown funding remains unresolved until traced. Independent sponsorship, third-party authorship and international origin confer no automatic reliability.
- Show full evidence scope, reasons for exclusion and meaningful disagreements. Distinguish an independently appraised conclusion from the manufacturer claim, funded study finding and guideline statement. When useful, a separate “What did industry-funded studies find?” comparison can indicate agreement, disagreement or inability to compare, with citations and matching criteria. Use respectful neutral language about sponsor roles. Keep conclusions unchanged by the presence or absence of a section.
- Record insufficient and unvetted topics in a gap register. Withhold action recommendations where conclusion-driving evidence falls short. Preserve discordant evidence and harm separately for clinical review. Use media/historical/traditional records as discovery or context and annotate applicability and limits. Lack of documented disproof cannot support a safety or effectiveness claim.
- Preserve the evidence data even when the page chooses a compact presentation. On a page with fully comparable counts, a chart with direct labels and a text/table equivalent is one candidate. When material records or funding status are unresolved, a text scope note often reads more honestly. Test readers' interpretation. Never attach an inferred motive or unverified 84/16 or potty-training number to an example.

### Article example wording

**No independent conclusion yet.** “We found sources about this question. We have not finished checking study methods or who paid for the research, so Everwell is withholding a recommendation.”

An optional **How we reviewed this** section can identify the searched scope, latest completed review date, unresolved funding and duplicate handling, what qualified for synthesis, uncertainty, known safety signals, and sources. When comparisons are meaningful, a distinct **What did industry-funded studies find?** section can state “These studies used different definitions of success, which prevents a direct comparison” only after verifying methods. Keep any company statement separately attributed. No verified facts about potty training are asserted by those examples.

### Initial evidence-gap register

| Gap | Evidence owner and checkpoint |
| --- | --- |
| Topics with incomplete independent appraisal | Research lead adds per-topic inventory/families, appraisals, independence status and missing corroboration. Editorial copies contain an honest unvetted state until a named reviewer signs off. |
| Contraception combined-pill source trail | Research lead traces country, cohort, follow-up, edition, typical/perfect use definitions, exposure, study funding and conflicts. Clinical reviewer inspects eligibility and harm. Keep CDC and NHS notices separate if original inputs are still missing. |
| Potty-training proposed counts or causal stories | Research lead defines population and outcome, verifies records, sources, sponsor role and alternative explanations. Show placeholders or omit all proposed numbers until corroborated. |
| Contradictory and held records | Evidence reviewer traces corrections/retractions and dependence of downstream estimates. Clinical reviewer evaluates safety even where sponsor stake excludes benefit synthesis. |
| Contextual visuals and videos | Editorial/rights reviewer records exact rights, source, accessibility and applicability. Clinical review checks whether descriptions could imply unsupported guidance. |

## Sequenced checklist

Effort bands are planning estimates for one implementer, excluding independent/clinical review wait time. Small is 0.5–2 days, medium is 3–5 days, large is 1–2 weeks. Clinical and evidence work is topic-dependent.

| Sequence | Deliverable and effort | Status and acceptance |
| --- | --- | --- |
| 0 | Baseline benchmark, route inventory and current captures · complete | Recorded sources and mobile task names; 7,198 route/state checks and representative captures with scope limitations. Phase, week, article, settings and tool findings trace to visual evidence. |
| 1 | Pick a weekly pilot treatment · decision from Tyler | Review A/B/C at weeks 8, 22, 36. Keep shell, theme and art. Choose treatment or combination based on what a reader can learn and a click actually delivers. No app build before owner approval. |
| 2 | Lower-week template and linked short reader pilot · medium | After approval, author reviewed content for three sample weeks covering Mother and Baby. User can scan headline, identify what they'll learn, see the relevant sources, and return to the same week/subject. Validate long source titles, 200% text and no orphan pages. Keep urgent access. |
| 3 | Home and date/return · medium | Same-device test due date and manual age with DST, midnight progression, reload, foreground, edits, date removal, phase change and invalid values. Place one current action above the fold if the pilot confirms it. No account or analytics additions. |
| 4 | Article and provenance shared template · medium UI, large or longer research | Establish two end-to-end examples with sufficient and insufficient independent evidence states. Record full inventory, eligibility, funding disclosure, disagreements, consulted sources and safety. Test a visual only when it improves the reader's ability to answer a question. Owner approves expression of the mission, reviewer approves claims. |
| 5 | Contraception separate discovery and prototype · medium; validation separate | Validate staged requirements, preferences, result logic, uncertainty, first-year estimates and trace, reset and session behavior. Test “What changed?”, “What does the score measure?” and “What source says that?” Clinical or provenance gaps block launch. Owner approves flow before implementation. |
| 6 | Roll out by shared template, then stage-specific reviews · large | Reuse the proven lower-week and reader patterns across remaining weeks, tracks and age periods. Check weeks 4–12 and 36–40 individually for depth, clarity and local applicability. Promote only qualified material. Consolidate duplicate links by actual user task evidence. |
| 7 | Acceptance and release review · medium plus review | Resolve targeted tests, physical iPhone/Safari/VoiceOver, contrast and install/update/offline. Confirm rights, qualified clinical approval, privacy behavior, release access and rollback. Any publish or deploy requires separate owner approval. |

## Bounded iteration and owner decisions

Benchmark → inspect actual build → compare three pilot treatments → Tyler chooses or combines → refine mockup → accept visual and editorial intent → separately authorize implementation if desired. Research gaps and contraception test design can continue independently within authorized scope. Tyler decides visual direction, any changes to the existing navigation, product language for publication, and whether another implementation or release task is authorized.
