/**
 * One-time script to fetch institution names (bestuur, scholengemeenschap, CLB)
 * from data-onderwijs.vlaanderen.be and save them as public/institutions.json
 *
 * Run once:  node scripts/fetch-institutions.mjs
 * Re-run whenever: the CSV data is updated
 */

import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { parse } from 'csv-parse/sync'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')

// Parse CSV to collect all unique institution IDs
const csvText = readFileSync(join(ROOT, 'public', 'vestigingsplaatsen-van-basisscholen.csv'), 'utf-8')
const rows = parse(csvText, { delimiter: ';', columns: true, bom: true, relax_column_count: true })

const allIds = new Set()
for (const row of rows) {
  if (row['bestuur']) allIds.add(row['bestuur'].trim())
  if (row['scholengemeenschap']) allIds.add(row['scholengemeenschap'].trim())
  if (row['clb']) allIds.add(row['clb'].trim())
}

const ids = [...allIds].filter(Boolean)
console.log(`Found ${ids.length} unique institution IDs to resolve`)

// Check if a partial result already exists (so we can resume)
let existing = {}
try {
  existing = JSON.parse(readFileSync(join(ROOT, 'public', 'institutions.json'), 'utf-8'))
  console.log(`Resuming — already have ${Object.keys(existing).length} names cached`)
} catch {
  // start fresh
}

const remaining = ids.filter((id) => !existing[id])
console.log(`Fetching ${remaining.length} remaining...`)

// Fetch institution name from HTML page
async function fetchName(id) {
  const url = `https://data-onderwijs.vlaanderen.be/onderwijsaanbod/instelling.aspx?sn=${id}`
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'SchoolFinder/1.0 (one-time data fetch)' },
      signal: AbortSignal.timeout(10000),
    })
    const html = await res.text()
    // Name is the first fichedata div inside fichetabel
    // Pattern: <div id="fichetabel"><div class="ficherij"><div class="fichelabel">naam</div><div class="fichedata">NAME</div>
    const match = html.match(/id="fichetabel"[^>]*>.*?class="fichedata">([^<]+)</)
    return match ? match[1].trim() : null
  } catch {
    return null
  }
}

// Process in batches of 8 concurrent requests (polite rate-limiting)
const BATCH = 8
const result = { ...existing }
let done = 0

for (let i = 0; i < remaining.length; i += BATCH) {
  const batch = remaining.slice(i, i + BATCH)
  const names = await Promise.all(batch.map(fetchName))

  for (let j = 0; j < batch.length; j++) {
    if (names[j]) result[batch[j]] = names[j]
  }
  done += batch.length

  // Save progress after each batch (so we can resume if interrupted)
  writeFileSync(join(ROOT, 'public', 'institutions.json'), JSON.stringify(result, null, 2))

  const pct = Math.round((done / remaining.length) * 100)
  process.stdout.write(`\r${done}/${remaining.length} (${pct}%) — last: ${names.filter(Boolean).pop() || 'n/a'}      `)

  // Small pause between batches to be respectful
  await new Promise((r) => setTimeout(r, 300))
}

console.log(`\nDone! Resolved ${Object.keys(result).length} institution names`)
console.log(`Saved to public/institutions.json`)
