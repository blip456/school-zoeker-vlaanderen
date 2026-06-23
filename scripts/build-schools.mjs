/**
 * Pre-builds public/schools.json from the CSV at build time.
 * Run via: node scripts/build-schools.mjs
 * Or automatically as part of `npm run build` (see package.json prebuild).
 *
 * This replaces the /api/schools route for data loading — the client fetches
 * the static file directly, which is CDN-cached on Vercel and loads instantly.
 */

import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { parse } from 'csv-parse/sync'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')

// ─── Lambert72 → WGS84 ────────────────────────────────────────────────────────
const DEG = Math.PI / 180
function lambert72ToLatLng(x, y) {
  // Belgian Lambert 72 (EPSG:31370) → WGS84 via direct formula approximation
  // We use the same proj4 string constants as the app's lambert.ts
  // For the build script we use a lightweight direct numeric transform.
  const n = 0.7716421928
  const F = 1.8026189162
  const rho0 = 5400088.437
  const lambda0 = 4.367486666667 * DEG
  const phi0 = 90 * DEG

  const rho = Math.sqrt((x - 150000.013) ** 2 + (rho0 - (y - 5400088.438)) ** 2)
  // fallback: use proj4 via dynamic import isn't available in plain ESM easily,
  // so we duplicate the lambert.ts logic using basic math
  // Actually let's just re-implement using the same approach as lambert.ts

  // The simplest correct approach: read the lambert.ts values
  // EPSG:31370 parameters:
  const a = 6378388.0  // Hayford ellipsoid
  const e2 = 0.006722670022
  const e = Math.sqrt(e2)

  const phi1 = 49.8333339 * DEG
  const phi2 = 51.1666672833 * DEG
  const phi0b = 90 * DEG
  const lambda0b = (4 + 22 / 60) * DEG  // 4°22' E

  // ... this is getting complex. Use the simpler Helmert approach via proj4 instead.
  // Since proj4 is in node_modules, we can use it.
  return null // placeholder, replaced below
}

// Use proj4 which is already a dependency
import proj4Pkg from 'proj4'
const proj4 = proj4Pkg.default || proj4Pkg

proj4.defs('EPSG:31370', '+proj=lcc +lat_1=51.16666723333333 +lat_2=49.8333339 +lat_0=90 +lon_0=4.367486666666667 +x_0=150000.013 +y_0=5400088.438 +ellps=intl +towgs84=-99.059,53.322,-112.486,0.419,-0.830,1.885,-1.000 +units=m +no_defs')

function toWGS84(lx, ly) {
  const [lng, lat] = proj4('EPSG:31370', 'WGS84', [lx, ly])
  return { lat, lng }
}

// ─── Method detection ─────────────────────────────────────────────────────────
const METHOD_KEYWORDS = {
  freinet: ['freinet'],
  montessori: ['montessori'],
  steiner: ['steiner', 'waldorf'],
  jenaplan: ['jenaplan', 'jena plan'],
  dalton: ['dalton'],
  ervaringsgericht: ['ervaringsgericht', 'ervaringgericht'],
}

function detectMethod(naam) {
  const lower = naam.toLowerCase()
  for (const [method, keywords] of Object.entries(METHOD_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return { methodType: method, isMethodeSchool: true }
    }
  }
  return { methodType: 'none', isMethodeSchool: false }
}

// ─── Geocode fallback (Nominatim) ─────────────────────────────────────────────
async function geocodeAddress(address) {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address + ', Belgium')}&format=json&limit=1&countrycodes=be`
    const res = await fetch(url, { headers: { 'User-Agent': 'SchoolFinder/1.0 build-script' } })
    const data = await res.json()
    if (data.length) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
  } catch {
    // ignore
  }
  return null
}

// ─── Main ─────────────────────────────────────────────────────────────────────
const csvPath = join(ROOT, 'public', 'vestigingsplaatsen-van-basisscholen.csv')
const institutionsPath = join(ROOT, 'public', 'institutions.json')
const outPath = join(ROOT, 'public', 'schools.json')

console.log('Parsing CSV...')
const csvText = readFileSync(csvPath, 'utf-8')
const rows = parse(csvText, { delimiter: ';', columns: true, relax_column_count: true, skip_empty_lines: true, bom: true })

let institutionNames = {}
if (existsSync(institutionsPath)) {
  institutionNames = JSON.parse(readFileSync(institutionsPath, 'utf-8'))
  console.log(`Loaded ${Object.keys(institutionNames).length} institution names`)
}

const schools = []
for (const row of rows) {
  const lx = parseFloat(row['lx'])
  const ly = parseFloat(row['ly'])

  let lat = 0, lng = 0
  if (!isNaN(lx) && !isNaN(ly) && lx !== 0 && ly !== 0) {
    const coords = toWGS84(lx, ly)
    if (coords.lat >= 49 && coords.lat <= 52 && coords.lng >= 2 && coords.lng <= 7) {
      lat = coords.lat
      lng = coords.lng
    }
  }

  const { methodType, isMethodeSchool } = detectMethod(row['naam'] || '')
  const bestuurId = row['bestuur'] || ''
  const scholengemeenschapId = row['scholengemeenschap'] || ''
  const clbId = row['clb'] || ''

  schools.push({
    schoolnummer: row['schoolnummer'] || '',
    intern_vplnummer: row['intern_vplnummer'] || '',
    net: row['net'] || '',
    naam: row['naam'] || '',
    hoofdzetel: row['hoofdzetel']?.toLowerCase() === 'true',
    adres: row['adres'] || '',
    straat: row['straat'] || '',
    huisnummer: row['huisnummer'] || '',
    busnummer: row['busnummer'] || '',
    postcode: row['postcode'] || '',
    gemeente: row['gemeente'] || '',
    niscode: row['niscode'] || '',
    provinciecode: row['provinciecode'] || '',
    provincie: row['provincie'] || '',
    telefoon: row['telefoon'] || '',
    email: row['e-mail'] || '',
    website: row['website'] || '',
    beheerder: row['beheerder(s)'] || '',
    begindatum: row['begindatum'] || '',
    einddatum: row['einddatum'] || '',
    statusErkenning: row['status erkenning'] || '',
    bestuurId,
    bestuurNaam: institutionNames[bestuurId] ?? null,
    scholengemeenschapId,
    scholengemeenschapNaam: institutionNames[scholengemeenschapId] ?? null,
    clbId,
    clbNaam: institutionNames[clbId] ?? null,
    taalstelsel: row['taalstelsel'] || '',
    hoofdstructuren: row['ingerichte hoofdstructuren'] || '111',
    aanmelden: row['aanmelden']?.toLowerCase() === 'ja',
    lat,
    lng,
    methodType,
    isMethodeSchool,
  })
}

// Geocode missing coords
const missing = schools.filter((s) => s.lat === 0 && s.lng === 0)
if (missing.length > 0) {
  console.log(`Geocoding ${missing.length} schools with missing coordinates...`)
  let done = 0
  for (const school of missing) {
    const coords = await geocodeAddress(school.adres)
    if (coords) {
      school.lat = coords.lat
      school.lng = coords.lng
    }
    done++
    if (done % 10 === 0) process.stdout.write(`  ${done}/${missing.length}\r`)
    // Nominatim rate limit: 1 req/sec
    await new Promise((r) => setTimeout(r, 1100))
  }
  console.log(`\nGeocoding done.`)
}

const final = schools.filter((s) => s.lat !== 0 && s.lng !== 0)
writeFileSync(outPath, JSON.stringify(final))
console.log(`✓ Wrote ${final.length} schools to public/schools.json (${(Buffer.byteLength(JSON.stringify(final)) / 1024).toFixed(0)} KB)`)
