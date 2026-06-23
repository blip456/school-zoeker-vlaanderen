import { NextResponse } from 'next/server'
import { readFileSync } from 'fs'
import { join } from 'path'
import { parseSchoolsFromCsv } from '@/lib/parseSchools'
import type { School } from '@/lib/types'

export const dynamic = 'force-dynamic'

let cache: School[] | null = null

async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address + ', Belgium')}&format=json&limit=1&countrycodes=be`
    const res = await fetch(url, { headers: { 'User-Agent': 'SchoolFinder/1.0' } })
    const data = await res.json()
    if (data.length) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
  } catch {
    // ignore
  }
  return null
}

export async function GET() {
  if (!cache) {
    const csvPath = join(process.cwd(), 'public', 'vestigingsplaatsen-van-basisscholen.csv')
    const csvText = readFileSync(csvPath, 'utf-8')
    const schools = parseSchoolsFromCsv(csvText)

    // Geocode schools that had 0,0 coordinates
    const missing = schools.filter((s) => s.lat === 0 && s.lng === 0)
    await Promise.all(
      missing.map(async (school) => {
        const coords = await geocodeAddress(school.adres)
        if (coords) {
          school.lat = coords.lat
          school.lng = coords.lng
        }
      })
    )

    cache = schools.filter((s) => s.lat !== 0 && s.lng !== 0)
  }
  return NextResponse.json(cache)
}
