# Everwell automated retrieval
Run the GitHub Actions workflow **Everwell evidence retrieval** on main. Its first push is configured to trigger a run; manual runs accept limit=0 for all pending retrieval groups or a positive count. Refresh=true rechecks previously retrieved groups. The workflow is isolated to Everwell and writes only retrieval-results/; the root workflow file is required by GitHub Actions.

Locally, from this directory, run:
```sh
python retrieve_evidence.py --self-test
python retrieve_evidence.py --limit 500
python retrieve_evidence.py
```

The script checks all 1,437 IDs against the ledger, groups by PMID/DOI/URL, fetches PubMed XML in chunks of 100, uses Europe PMC fallback and Crossref, extracts candidate grant and COI fields, correction relationships, trial registry identifiers, and open full-text disclosure locators. It uses retries, rate limiting, per-group atomic JSON checkpoints, and a summary. No credentials are needed for public endpoints. Only public identifiers are submitted. Full-text copyright is respected by storing disclosure locators and hashes rather than full article text. URL-only groups, media claims, and visual reuse permissions require manual verification.

**Important:** metadata retrieval is not a completed appraisal. Missing grants, disclosures, corrections or sponsor information do not establish absence. Exact metadata matches still need archived title/version comparison. Review the original disclosure sections, adjudicate cohort overlap and formal bias, verify contradictions and clinical safety, trace media claims, and check asset-specific licensing. The script never edits the master ledger or grants publication, reuse, or clinical approval. All prior holds remain in force.

If a workflow fails or times out, inspect its logs/artifacts and retry. Successfully saved metadata groups are skipped on normal reruns; unresolved groups are retried. Refresh can be used to update stale metadata or retry supplemental sources for already retrieved groups. A workflow run may consume GitHub Actions minutes, subject to account quota and repository settings. No scheduled runs are configured.
