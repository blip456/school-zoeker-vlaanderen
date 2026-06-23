import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const address = searchParams.get('address')
  if (!address) return NextResponse.json({ error: 'No address provided' }, { status: 400 })

  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address + ', Belgium')}&format=json&limit=1&countrycodes=be`
  const res = await fetch(url, {
    headers: { 'User-Agent': 'SchoolFinder/1.0' },
  })
  const data = await res.json()

  if (!data.length) return NextResponse.json({ error: 'Address not found' }, { status: 404 })

  return NextResponse.json({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) })
}
