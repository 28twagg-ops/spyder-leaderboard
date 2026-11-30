# Changelog

## 2.0.0 — 2026-11-29

Version 2 keeps everything in version 1 (tag `everwell-v1`) and adds the following.

- Urgent page (`/urgent`): all 15 CDC HEAR HER warning signs, verbatim, with source and date; tap-to-call 911, 988 and 1-833-TLC-MAMA (call or text). Quiet entry points in Explore, Settings and search; warning terms in search pin a link to it. There is no Home banner.
- "Is it safe?" lookup (`/safety`, `/safety/:id`): 25 questions answered only with word-for-word quotes from FoodSafety.gov, CDC, FDA and the CDC Yellow Book, each with source and date. Everwell adds no verdict of its own. Search shows matching answers.
- Reader mode: archived AI summaries, draft actions, FAQ and review status are hidden unless "Show research and review details" is turned on in Settings.
- Week 22 "This week in brief" and a Home "This week" card with the produce size.
- Birth control preference ranking is opt-in (off by default); "podium" wording and nested scroll areas removed.
- Master-ledger holds from main now flow into the publication gate (CS5-022, CS5-023, I1-B03-004, I1-B03-005 held; four ID-less retracted or flagged records quarantined by PubMed ID, DOI or URL). The sync fails closed if a hold cannot be identified.
- Search synonyms for common symptom wording (for example "fewer kicks", "swollen hands", "epidural").
- Engineering: 200 copied week routes collapsed into 5 guarded routes (weeks 1-40 only); birth-control search lazy-loaded (main bundle 1.22 MB to 968 KB); CRLF-safe sync; non-component exports moved out of component files (lint now clean); unused placeholder urgent signs removed; version label "Version 2" in Settings.
- Checked: TypeScript build, oxlint (0 warnings), 475 tests in 31 files, production build with media and privacy checks. Browser-checked at 390 px wide in the Cursor browser only. Not device-tested and not clinically reviewed.

## Application Stage 8 · 27 November 2026

Fixed the TypeScript build, excluded development anatomy assets from production, bundled licensed fonts, corrected urgent-topic links, collapsed archived interpretations, and repaired mobile pagination and enlarged-text wrapping. [Execution report](STAGE_08_TEST_REPORT.md) · [Continuation and run commands](STAGE_08_CONTINUATION.md)


## 0.3.0 — 2026-11-27

- Body-map SVG with accessible list twin on Explore
- Offline/online freshness banner with research sync timestamp
- Evidence browser for 311 outcomes + 403 nutrient rows (charts/dosing still blocked)
- Clinical review packaging doc + independent appraisal ledger scaffold
- Final software milestone push candidate (human clinical/device gates remain)

## 0.2.0 — 2026-11-27

- Integrated stage-09/10 research inventory into the app (52 articles, 52 actions, 52 FAQs, 28 phases, 40 gestational weeks, 217 source links, 9 routines)
- Added `npm run sync:research` gated import pipeline
- Wired Today / Timeline / Explore / Research / Library to real staged drafts
- Kept fail-closed rules: curated AI text is navigation/comparison only; no clinical recommendations or automation

## 0.1.0 — 2026-11-26

- Initial Everwell private prototype under `pregnancy-info-app/app/`
- Vite + React + TypeScript PWA scaffold with Home Screen install help
- Synthetic educational screens: Today, Timeline, Explore, Research, Library
- Fail-closed publication gate utilities and tests
- Architecture and design documentation
