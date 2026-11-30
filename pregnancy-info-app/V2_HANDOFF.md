# Everwell version 2 — handoff checklist

Work in progress for Everwell 2.0.0. The hard parts are done and committed on branch
`everwell-v2-wip` (commit a386279). Everything below is routine. Do the steps in order and
tick them off. When every box is ticked, fold anything still useful into `CURRENT_TRANSFER.md`
and delete this file.

## Where things are

- Worktree: `C:\Users\28twa\Documents\everwell-review`, branch `everwell-v2-wip` (tracks origin).
- App: `pregnancy-info-app/app` (React 19, Vite, Vitest). Node and npm are installed; `node_modules` is present.
- Version 1 is preserved as tag `everwell-v1` plus a GitHub release. The live site still runs version 1
  until step 6.
- Do not touch `C:\Users\28twa\Documents\spyder-leaderboard` (the owner's main checkout has uncommitted files).

## Already done (do not redo)

- `/urgent`: all 15 CDC HEAR HER warning signs, quoted word for word, plus tap-to-call 911, 988 and
  1-833-TLC-MAMA. Entry points are in Explore, Settings and search. There is deliberately no Home banner.
- `/safety` and `/safety/:id` ("Is it safe?"): 25 answers, each a verbatim quote from FoodSafety.gov,
  CDC, FDA or the CDC Yellow Book. All 220 quoted passages were checked against the live pages on Nov 29, 2026.
- Reader mode: archived AI material and review status are hidden unless Settings → Reading options →
  "Show research and review details" is on.
- Week 22 "This week in brief" (`src/data/weekBriefs.ts`, `src/components/WeekBrief.tsx`).
- Home "This week" card (`src/components/ThisWeekCard.tsx`).
- The contraception ranking is opt-in and the "podium" wording is gone.
- Master-ledger holds are wired into the app gate (`scripts/sync-research.mjs`, `src/data/researchGate.ts`,
  `src/data/ledgerHolds.test.ts`).
- The 200 copied week routes are now 5 guarded routes in `src/App.tsx`. Birth control search is lazy-loaded.
  The version label reads "Version 2".
- Verified locally: `tsc -b`, oxlint (4 old warnings remain), vitest 450/450, `npm run build` including the
  media and privacy checks.

## Rules (do not break)

- Never force-push. Never reset or blanket-merge `main` and `everwell-iphone-preview` into each other.
  `main` gets docs and research only.
- Keep the "Is it safe?" and urgent-sign wording verbatim. If you change a quote, re-check it against the
  source page first. Do not add app-written verdicts such as "safe" or "avoid" badges.
- Keep the Morning Stone theme and short plain headings. Use pills only for selection. Do not add a Home
  urgent banner.
- No paid services, analytics, cloud sync or new external requests. No personal data in Git.
- Do not claim device testing or clinical review happened.
- PowerShell: commit with `git commit -F <file>`. A `-m` message containing double quotes gets split
  into fragments that git reads as file names.

## 0. Confirm two phone numbers (quick)

- [x] Two help lines in `helpLines` (`src/data/urgentSigns.ts`) were written from memory rather than taken
  from a fetched page. Confirm them on the official sites and fix the file if either differs:
  - 988 Suicide & Crisis Lifeline, call or text 988: https://988lifeline.org
  - National Maternal Mental Health Hotline, 1-833-TLC-MAMA (1-833-852-6262), call or text:
    https://mchb.hrsa.gov/national-maternal-mental-health-hotline

  Confirmed 2026-11-29 against both sites; no file change needed. TLC-MAMA expands to 852-6262.

  The other numbers (1-800-QUIT-NOW, SAMHSA 1-800-662-HELP, MotherToBaby 1-866-626-6847) come from the
  CDC pages cited in the app.

## 1. Add tests (easy)

Put new tests next to the code. Run each new file with `npx --no-install vitest run <file>`.

- [x] `src/data/urgentSigns.test.ts`
  - Assert `maternalUrgentSigns` has 15 unique ids and `URGENT_SOURCE.url` starts with `https://www.cdc.gov/`.
  - Every `helpLines[].href` starts with `tel:`.
  - `mentionsWarningSign` returns true for "fewer kicks", "bad headache" and "swollen face", and false for
    "stretch marks", "prenatal vitamins" and "".
- [x] `src/data/safetyLookup.test.ts`
  - Ids are unique, every entry has at least one quote, and every `source.url` is https on foodsafety.gov,
    cdc.gov or fda.gov.
  - `searchSafety` returns these first results:
    - "can i eat sushi while pregnant" → `sushi`
    - "coffee" → `caffeine`
    - "tylenol" → `acetaminophen`
    - "is brie safe" → `cheese`
    - "smoked salmon" → `smoked-seafood`
  - `searchSafety("breast milk")` returns `[]`, and so does `searchSafety("")`.
- [x] `src/pages/SafetyPage.test.tsx`, rendering `<MemoryRouter initialEntries={[...]}><App/></MemoryRouter>`
  as the other page tests do:
  - `/safety` shows the heading "Is it safe?" and the text "25 of 25 questions".
  - Typing "coffee" in "Search safety questions" leaves "Coffee, tea and caffeine" visible.
  - `/safety/acetaminophen` shows the heading "Acetaminophen (Tylenol)", a source link with
    `target="_blank"` and a link to `/urgent`.
  - `/safety/nope` shows "Topic not found".
- [x] Search tests (add to `src/findability.test.tsx`). Render `/library`, type in "Search articles", and check:
  - "fewer kicks" shows a link "Some symptoms need medical care right away" pointing to `/urgent`.
  - "sushi" shows the region "Is it safe? results" with a link to `/safety/sushi`.
  - "stretch marks" shows no urgent link.
- [x] Home card test:
  - Store `{"pregnancyDueDate":"YYYY-MM-DD","pregnancyDateSource":"due-date"}` in localStorage key
    `everwell.local.prefs.v1`, with the date set about 18 weeks after today as a local date.
  - Render `/` and expect a heading matching `/This week · Week/` and the text "About the size of a".
  - With no date, that heading is absent.
- [x] Week brief test:
  - `/timeline/week/22?subject=baby` shows the heading "This week in brief", "Questions for your next visit"
    and a link "All warning signs and call options".
  - `/timeline/week/23` shows no "This week in brief".
- [x] Route guard test: `/timeline/week/41/mother/skin` and `/timeline/week/0/baby/anything` show "Page not found".
- [x] Settings test: tick "Show research and review details", then open `/research/EV-ART-001` and expect
  "Archived AI summary for comparison".
- [ ] Optional: move `readLedgerHolds` from `scripts/sync-research.mjs` into `scripts/ledger-holds.mjs`
  (exported, taking a parsed ledger). Test that a hold with neither `id` nor any `pmid`, `url` or
  `known_aliases` throws. Skipped for now; existing `ledgerHolds.test.ts` already covers the gate.

## 2. Search synonyms (easy, but run the search tests)

Edit the `aliases` map in `src/data/topicSearch.ts`. Search the articles first
(`rg -i constipation src/data/imported/articles.json`) so each word goes to the article that actually covers it.

- [x] EV-ART-024 (maternal warning signs): add "headache", "severe headache", "blurry vision",
  "vision changes", "swollen hands", "swollen face", "preeclampsia", "reduced fetal movement",
  "fewer kicks", "baby not moving", "fluid leaking", "chest pain", "shortness of breath".
- [x] EV-ART-021 (labor): add "epidural", "labor pain relief", "pain relief in labor".
- [x] EV-ART-018 (skin): add "itchy skin", "itching", "itchy belly".
- [x] Constipation: skipped. The only article that mentions it is EV-ART-051 (toddler toilet learning);
  aliasing pregnancy constipation there would misroute people. No pregnancy constipation article exists yet.
- [x] Run `npx --no-install vitest run src/data src/findability.test.tsx`. If an existing expected ranking
  breaks, remove the alias that caused it rather than editing the expected result. (132 tests passed.)

## 3. Visual check in a browser (easy)

Run `npm run dev` in `pregnancy-info-app/app` (prints a localhost URL). Check at 390×844 in Morning Stone,
then switch themes in Settings → Appearance:

- [ ] Home without a due date, and with one (Settings → due date). Check the "This week" card and the
  three small links above the disclaimer.
- [ ] `/safety`: the list, category pills, one opened answer, and `/safety/acetaminophen`.
- [ ] `/urgent`: call buttons fit on one row each, and the sign list reads well.
- [ ] `/timeline/week/22?subject=baby`: the "This week in brief" section sits under the size card.
- [ ] `/settings`: the Reading options toggles.
- [ ] `/contraception`: the opt-in card, then turn it on. There should be no inner scrollbars.
- [ ] Search for "fewer kicks" and for "sushi".
- [ ] Fix CSS only in the v2 block at the end of `src/index.css` if something overlaps or has poor contrast.
  Save screenshots for the owner.

## 4. Optional cleanups (easy)

- [ ] Fix the 4 `only-export-components` lint warnings by moving non-component exports out of
  `src/components/EditorialArticle.tsx` (lines 7, 21) and `src/components/Week22Reading.tsx` (lines 5, 16)
  into small helper or data modules.
- [ ] `src/data/syntheticContent.ts` still exports the three old placeholder `urgentSigns`, which no screen
  uses now. Delete them only if `rg urgentSigns src` shows no other user.

## 5. Docs (easy)

- [ ] `pregnancy-info-app/CHANGELOG.md`: add a "2.0.0 — 2026-11-29" entry. Summarize the commit message of
  a386279 and the list above.
- [ ] `pregnancy-info-app/CURRENT_TRANSFER.md`: add a short "Version 2 checkpoint" covering what changed,
  that v1 is tag `everwell-v1`, the new routes (`/safety`, `/safety/:id`), the two new local preferences
  (`showReviewDetails`, `showPreferenceRanking`, both off by default), and that the governance rules are unchanged.
- [ ] Mirror those two docs to `main` as a docs-only commit, from a fresh worktree:
  `git worktree add -B main-docs-v2 ..\everwell-main-docs origin/main`, copy the two files, commit,
  `git push origin main-docs-v2:main`. This must be a fast-forward. Never force-push.

## 6. Release version 2 (last; only when everything above passes)

- [ ] In `pregnancy-info-app/app` run `npm run validate:research`, `npx --no-install oxlint`,
  `npx --no-install vitest run` and `npm run build`. All must pass. `git status` should show no stray changes.
- [ ] Commit, then delete this file in a final commit (or fold it into `CURRENT_TRANSFER.md`).
- [ ] Deploy by fast-forwarding the preview branch: `git push origin everwell-v2-wip:everwell-iphone-preview`.
  If git says it is not a fast-forward, stop and ask the owner.
- [ ] Watch the "Everwell Pages" workflow (`gh run list --branch everwell-iphone-preview`, then
  `gh run watch <id>`) until it succeeds.
- [ ] Open https://28twagg-ops.github.io/spyder-leaderboard/everwell/ and confirm:
  - The Home footer reads "Version 2 · build …" and Settings → App updates shows 2.0.0.
  - `/safety` and `/urgent` load.
- [ ] Tag and release: `git tag -a everwell-v2 -m "Everwell version 2"`, `git push origin everwell-v2`,
  then `gh release create everwell-v2 --title "Everwell version 2" --notes-file <file with the changelog entry>`.
  Optionally run `npm run build:portable` and attach `dist-portable/Everwell.html` renamed to `Everwell-v2.html`.
- [ ] Report to the owner what was verified and what was not (no device testing, no clinical review).
