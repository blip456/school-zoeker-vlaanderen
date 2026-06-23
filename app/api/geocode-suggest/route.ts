import { NextResponse } from 'next/server'

function shorten(displayName: string): string {
  const parts = displayName.split(', ')
  return parts.slice(0, Math.min(4, parts.length - 1)).join(', ')
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')?.trim()
  if (!q || q.length < 2) return NextResponse.json([])

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q + ', Belgium')}&format=json&limit=8&countrycodes=be&addressdetails=1`
    const res = await fetch(url, {
      headers: { 'User-Agent': 'SchoolFinder/1.0 yoran.broodcooren@inthepocket.com' },
    })
    const data = await res.json()
    const seen = new Set<string>()
    const suggestions: { displayName: string; lat: number; lng: number }[] = []

    for (const item of data as Record<string, unknown>[]) {
      const raw = item.display_name as string
      const label = shorten(raw)
      // Deduplicate by the visible label — same label = same place to the user
      if (seen.has(label.toLowerCase())) continue
      seen.add(label.toLowerCase())
      suggestions.push({
        displayName: raw,
        lat: parseFloat(item.lat as string),
        lng: parseFloat(item.lon as string),
      })
      if (suggestions.length >= 5) break
    }

    return NextResponse.json(suggestions)
  } catch {
    return NextResponse.json([])
  }
}
