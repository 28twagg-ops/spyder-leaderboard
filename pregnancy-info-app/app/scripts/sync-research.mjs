/**
 * Sync stage-09/10 research JSON/JSONL into the app data package.
 * Does not promote clinical publication; preserves draft + hold metadata.
 */
import fs from 'node:fs'
import { prepareDisplayData } from './prepare-display-data.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const appRoot = path.resolve(__dirname, '..')
const researchRoot = path.resolve(appRoot, '..', 'research')
const outDir = path.join(appRoot, 'src', 'data', 'imported')

const jsonFiles = [
  ['staged-completion/stage-08/ASSET_CATALOG.json', 'visual_catalog.json'],
  ['staged-completion/stage-09/ARTICLES.json', 'articles.json'],
  ['staged-completion/stage-09/ACTIONS.json', 'actions.json'],
  ['staged-completion/stage-09/FAQ.json', 'faq.json'],
  ['staged-completion/stage-09/TIMELINE.json', 'timeline.json'],
  ['staged-completion/stage-09/GESTATIONAL_WEEKS.json', 'gestational_weeks.json'],
  ['staged-completion/stage-09/SOURCE_LINKS.json', 'source_links.json'],
  ['staged-completion/stage-09/ROUTINES.json', 'routines.json'],
  ['staged-completion/stage-10/PUBLICATION_GATE.json', 'publication_gate.json'],
  ['staged-completion/stage-10/CONSOLIDATED_IMPORT.json', 'consolidated_import.json'],
]

const jsonlFiles = [
  ['staged-completion/stage-10/SOURCE_INDEX.jsonl', 'source_index.json'],
  ['staged-completion/stage-10/OUTCOMES.jsonl', 'outcomes.json'],
  ['staged-completion/stage-10/NUTRIENTS.jsonl', 'nutrients.json'],
]

const summary = {
  synced_at: new Date().toISOString(),
  integration_mode: 'research_draft_navigation',
  clinical_publication: false,
  archived_ai_conclusions_are_guidance: false,
  chart_publication: false,
  files: [],
}

const ledgerRel = 'development/evidence-audit/stage-07/MASTER_LEDGER.json'

function writeSynced(outName, sourceRel, parsed, rawBytes) {
  const dest = path.join(outDir, outName)
  const text = JSON.stringify(parsed)
  if (!fs.existsSync(dest) || fs.readFileSync(dest, 'utf8') !== text) fs.writeFileSync(dest, text)
  summary.files.push({
    source: sourceRel,
    output: outName,
    bytes: rawBytes ?? Buffer.byteLength(text),
    records: Array.isArray(parsed) ? parsed.length : undefined,
  })
  console.log('synced', outName, Array.isArray(parsed) ? `(${parsed.length})` : '')
}

// Preflight every required input before replacing any cached output.
// Missing or malformed research must stop pretest/prebuild rather than
// silently retaining a previous snapshot or reporting a fresh sync.
function readRequired(rel, outName, jsonl = false) {
  const src = path.join(researchRoot, rel)
  if (!fs.existsSync(src)) {
    throw new Error(`Required research input missing: ${rel}`)
  }
  // Windows checkouts may carry CRLF; normalize so outputs match CI byte for byte.
  const raw = fs.readFileSync(src, 'utf8').replace(/\r\n/g, '\n')
  let parsed
  try {
    parsed = jsonl
      ? raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => JSON.parse(line))
      : JSON.parse(raw)
  } catch (error) {
    throw new Error(`Invalid research input: ${rel}`, { cause: error })
  }
  const objectInput = outName === 'publication_gate.json' || outName === 'consolidated_import.json'
  if (objectInput ? (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) : (!Array.isArray(parsed) || parsed.length === 0)) {
    throw new Error(`Unexpected or empty research input: ${rel}`)
  }
  if (outName === 'publication_gate.json') {
    if (typeof parsed.default !== 'string' || !parsed.default.startsWith('BLOCK_ALL_') ||
        !Array.isArray(parsed.source_exclusions) ||
        !Array.isArray(parsed.source_or_outcome_review_blocks) ||
        parsed.clinical_review !== false) {
      throw new Error('Publication gate is missing required draft-only safety metadata')
    }
  }
  return { rel, outName, parsed, bytes: Buffer.byteLength(raw) }
}

// Every master-ledger hold must reach the app gate. Holds without a source ID are
// kept by PubMed ID, DOI or URL; a hold with no identifier at all stops the sync.
function readLedgerHolds() {
  const src = path.join(researchRoot, ledgerRel)
  if (!fs.existsSync(src)) throw new Error(`Required research input missing: ${ledgerRel}`)
  let ledger
  try {
    ledger = JSON.parse(fs.readFileSync(src, 'utf8'))
  } catch (error) {
    throw new Error(`Invalid research input: ${ledgerRel}`, { cause: error })
  }
  if (!Array.isArray(ledger?.holds) || ledger.holds.length === 0) throw new Error('Master ledger is missing its holds list')
  const ids = new Set()
  const quarantined = []
  for (const hold of ledger.holds) {
    if (typeof hold?.id === 'string' && hold.id.trim()) {
      ids.add(hold.id.trim())
      continue
    }
    const r = hold?.record ?? {}
    const identifiers = [...new Set([
      r.pmid && `pmid:${r.pmid}`,
      r.original_pmid && `pmid:${r.original_pmid}`,
      r.url,
      r.original_url,
      ...(Array.isArray(r.known_aliases) ? r.known_aliases : []),
    ].filter((value) => typeof value === 'string' && value.trim()).map((value) => value.trim()))]
    if (!identifiers.length) throw new Error(`Master ledger hold has neither an ID nor a source identifier: ${hold?.path ?? 'unknown path'}`)
    quarantined.push({ identifiers, status: String(r.status ?? 'quarantined'), origin: String(hold.path ?? '') })
  }
  return { ids: [...ids].sort(), quarantined }
}

const inputs = [
  ...jsonFiles.map(([rel, outName]) => readRequired(rel, outName)),
  ...jsonlFiles.map(([rel, outName]) => readRequired(rel, outName, true)),
]
const ledgerHolds = readLedgerHolds()
const prepared=prepareDisplayData(inputs)
summary.display_projection=prepared.diagnostics
summary.ledger_holds = { source: ledgerRel, source_ids: ledgerHolds.ids.length, quarantined_records: ledgerHolds.quarantined.length }
fs.mkdirSync(outDir, { recursive: true })
for (const { rel, outName, parsed, bytes } of prepared.inputs) {
  const output = outName === 'publication_gate.json'
    ? { ...parsed, ledger_source_holds: ledgerHolds.ids, ledger_quarantined_sources: ledgerHolds.quarantined }
    : parsed
  writeSynced(outName, rel, output, bytes)
}

const metaPath = path.join(outDir, 'sync_meta.json')
const comparable = (meta) => JSON.stringify({ ...meta, synced_at: null })
let previous = null
try {
  previous = JSON.parse(fs.readFileSync(metaPath, 'utf8'))
} catch {
  previous = null
}
if (previous && comparable(previous) === comparable(summary)) {
  console.log('sync_meta.json unchanged')
} else {
  fs.writeFileSync(metaPath, JSON.stringify(summary, null, 2))
  console.log('wrote sync_meta.json')
}
