'use client'

import React, { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import type { School, MethodType, SavedLocation } from '@/lib/types'

// Fix Leaflet default icon issue with Next.js
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const TYPE_COLORS: Record<string, string> = {
  '111': '#3b82f6',      // blue - kleuteronderwijs
  '211': '#10b981',      // green - lageronderwijs
  '111-211': '#8b5cf6',  // purple - both
}

const METHOD_COLORS: Record<MethodType, string> = {
  freinet: '#ef4444',
  montessori: '#f97316',
  steiner: '#eab308',
  jenaplan: '#06b6d4',
  dalton: '#ec4899',
  ervaringsgericht: '#84cc16',
  none: '',
}

const METHOD_LABELS: Record<MethodType, string> = {
  freinet: 'Freinet',
  montessori: 'Montessori',
  steiner: 'Steiner/Waldorf',
  jenaplan: 'Jenaplan',
  dalton: 'Dalton',
  ervaringsgericht: 'Ervaringsgericht',
  none: '',
}

function createIcon(school: School, inShortlist = false) {
  const color = school.isMethodeSchool
    ? METHOD_COLORS[school.methodType]
    : TYPE_COLORS[school.hoofdstructuren] || '#6b7280'

  const size = school.hoofdzetel ? 28 : 20
  const border = school.hoofdzetel ? 3 : 2

  const star = inShortlist ? `<text x="${size / 2}" y="${size * 0.62}" text-anchor="middle" font-size="${size * 0.55}" fill="white">★</text>` : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 1.4}" viewBox="0 0 ${size} ${size * 1.4}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - border / 2}" fill="${color}" stroke="white" stroke-width="${border}" opacity="0.9"/>
    <path d="M${size / 2} ${size * 1.35} L${size * 0.35} ${size * 0.85} L${size * 0.65} ${size * 0.85} Z" fill="${color}" opacity="0.9"/>
    ${star}
  </svg>`

  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [size, size * 1.4],
    iconAnchor: [size / 2, size * 1.4],
    popupAnchor: [0, -size * 1.4],
  })
}

function FlyToLocation({ location }: { location: { lat: number; lng: number } | null }) {
  const map = useMap()
  useEffect(() => {
    if (location) {
      map.flyTo([location.lat, location.lng], 13, { animate: true, duration: 1.5 })
    }
  }, [location, map])
  return null
}

interface SchoolMapProps {
  schools: School[]
  savedLocations: SavedLocation[]
  activeLocationId: string | null
  proximityRadius: number
  onSchoolClick: (school: School) => void
  shortlist: string[]
}

export default function SchoolMap({
  schools,
  savedLocations,
  activeLocationId,
  proximityRadius,
  onSchoolClick,
  shortlist,
}: SchoolMapProps) {
  const activeLocation = savedLocations.find((l) => l.id === activeLocationId) ?? null
  return (
    <MapContainer
      center={[51.1, 4.4]}
      zoom={9}
      className="h-full w-full"
      preferCanvas={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {schools.map((school) => {
        const key = `${school.schoolnummer}-${school.intern_vplnummer}`
        const inShortlist = shortlist.includes(key)
        return (
          <Marker
            key={key}
            position={[school.lat, school.lng]}
            icon={createIcon(school, inShortlist)}
            eventHandlers={{ click: () => onSchoolClick(school) }}
          >
            <Popup maxWidth={280} className="school-popup">
              <div className="text-sm space-y-1">
                <div className="font-semibold text-gray-900 text-base leading-tight">{school.naam}</div>
                <div className="text-gray-500 text-xs">{school.adres}</div>
                <div className="flex flex-wrap gap-1 mt-1">
                  <span className="px-1.5 py-0.5 rounded text-xs text-white"
                    style={{ background: TYPE_COLORS[school.hoofdstructuren] || '#6b7280' }}>
                    {school.hoofdstructuren === '111' ? 'Kleuter' : school.hoofdstructuren === '211' ? 'Lager' : 'Kleuter + Lager'}
                  </span>
                  {school.isMethodeSchool && (
                    <span className="px-1.5 py-0.5 rounded text-xs text-white"
                      style={{ background: METHOD_COLORS[school.methodType] }}>
                      {METHOD_LABELS[school.methodType]}
                    </span>
                  )}
                  <span className="px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-600">
                    {school.net.replace('Gemeenschapsonderwijs', 'GO!').replace('Vrij gesubsidieerd onderwijs', 'Vrij').replace('Officieel gesubsidieerd onderwijs', 'Officieel')}
                  </span>
                  {inShortlist && <span className="px-1.5 py-0.5 rounded text-xs bg-amber-100 text-amber-700">★ Shortlist</span>}
                </div>
                {school.telefoon && <div className="text-gray-600 text-xs">📞 {school.telefoon}</div>}
                {school.email && <div className="text-gray-600 text-xs">✉️ {school.email}</div>}
                {school.website && (
                  <a href={school.website.startsWith('http') ? school.website : `https://${school.website}`}
                    target="_blank" rel="noreferrer"
                    className="text-blue-600 text-xs hover:underline block">
                    🌐 {school.website}
                  </a>
                )}
                <a
                  href={`https://data-onderwijs.vlaanderen.be/onderwijsaanbod/bao/instelling?sn=${school.schoolnummer}`}
                  target="_blank" rel="noreferrer"
                  className="text-blue-600 text-xs hover:underline block mt-1"
                >
                  📎 Meer info op onderwijs.vlaanderen.be →
                </a>
              </div>
            </Popup>
          </Marker>
        )
      })}

      {/* Saved location markers + radius circles */}
      {savedLocations.map((loc) => (
        <React.Fragment key={loc.id}>
          {activeLocationId === loc.id && (
            <Circle
              center={[loc.lat, loc.lng]}
              radius={proximityRadius * 1000}
              color="#3b82f6"
              fillColor="#3b82f6"
              fillOpacity={0.07}
              weight={2}
            />
          )}
          <Marker
            position={[loc.lat, loc.lng]}
            icon={L.divIcon({
              html: `<div style="background:#1d4ed8;border:3px solid white;border-radius:6px;padding:2px 5px;white-space:nowrap;font-size:11px;font-weight:600;color:white;box-shadow:0 2px 6px rgba(0,0,0,0.35)">${loc.label}</div>`,
              className: '',
              iconSize: undefined,
              iconAnchor: [0, 10],
            })}
          />
        </React.Fragment>
      ))}

      {activeLocation && <FlyToLocation location={activeLocation} />}
    </MapContainer>
  )
}
