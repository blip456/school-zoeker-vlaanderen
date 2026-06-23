'use client'

import React, { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Circle, useMap } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import L from 'leaflet'
import type { School, MethodType, SavedLocation } from '@/lib/types'
import { typeColor } from '@/lib/schoolMeta'
import { METHOD_INFO } from '@/lib/methodInfo'

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function createIcon(school: School, inShortlist = false) {
  const color = school.isMethodeSchool
    ? METHOD_INFO[school.methodType as Exclude<MethodType, 'none'>]?.color ?? '#6b7280'
    : typeColor(school.hoofdstructuren)

  const size = school.hoofdzetel ? 28 : 20
  const border = school.hoofdzetel ? 3 : 2
  const star = inShortlist
    ? `<text x="${size / 2}" y="${size * 0.62}" text-anchor="middle" font-size="${size * 0.55}" fill="white">★</text>`
    : ''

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
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function createClusterIcon(cluster: any) {
  const count = cluster.getChildCount()
  const size = count > 100 ? 44 : count > 20 ? 36 : 28
  return L.divIcon({
    html: `<div style="width:${size}px;height:${size}px;background:rgba(59,130,246,0.85);border:3px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:${size < 36 ? 11 : 13}px;font-weight:700;color:white;box-shadow:0 2px 6px rgba(0,0,0,0.3)">${count}</div>`,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

function FlyToLocation({ location }: { location: { lat: number; lng: number } | null }) {
  const map = useMap()
  useEffect(() => {
    if (location) map.flyTo([location.lat, location.lng], 13, { animate: true, duration: 1.5 })
  }, [location, map])
  return null
}

interface SchoolMapProps {
  schools: School[]
  savedLocations: SavedLocation[]
  activeLocationId: string | null
  proximityRadius: number
  proximityCenter: { lat: number; lng: number } | null
  onSchoolClick: (school: School) => void
  shortlist: string[]
}

export default function SchoolMap({
  schools,
  savedLocations,
  activeLocationId,
  proximityRadius,
  proximityCenter,
  onSchoolClick,
  shortlist,
}: SchoolMapProps) {
  const activeLocation = savedLocations.find((l) => l.id === activeLocationId) ?? null

  return (
    <MapContainer center={[51.1, 4.4]} zoom={9} className="h-full w-full" preferCanvas={true}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MarkerClusterGroup
        chunkedLoading
        iconCreateFunction={createClusterIcon}
        maxClusterRadius={60}
        disableClusteringAtZoom={14}
        spiderfyOnMaxZoom={true}
        showCoverageOnHover={false}
      >
        {schools.map((school) => {
          const key = `${school.schoolnummer}-${school.intern_vplnummer}`
          const inShortlist = shortlist.includes(key)
          return (
            <Marker
              key={key}
              position={[school.lat, school.lng]}
              icon={createIcon(school, inShortlist)}
              eventHandlers={{ click: () => onSchoolClick(school) }}
            />
          )
        })}
      </MarkerClusterGroup>

      {/* Saved location markers + radius circles */}
      {savedLocations.map((loc) => (
        <React.Fragment key={loc.id}>
          {activeLocationId === loc.id && (
            <Circle center={[loc.lat, loc.lng]} radius={proximityRadius * 1000}
              color="#3b82f6" fillColor="#3b82f6" fillOpacity={0.07} weight={2} />
          )}
          <Marker position={[loc.lat, loc.lng]} icon={L.divIcon({
            html: `<div style="background:#1d4ed8;border:3px solid white;border-radius:6px;padding:2px 5px;white-space:nowrap;font-size:11px;font-weight:600;color:white;box-shadow:0 2px 6px rgba(0,0,0,0.35)">${loc.label}</div>`,
            className: '', iconSize: undefined, iconAnchor: [0, 10],
          })} />
        </React.Fragment>
      ))}

      {/* Quick proximity search circle */}
      {proximityCenter && (
        <>
          <Circle center={[proximityCenter.lat, proximityCenter.lng]} radius={proximityRadius * 1000}
            color="#3b82f6" fillColor="#3b82f6" fillOpacity={0.07} weight={2} />
          <Marker position={[proximityCenter.lat, proximityCenter.lng]} icon={L.divIcon({
            html: `<div style="width:12px;height:12px;background:#3b82f6;border:3px solid white;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,0.4)"></div>`,
            className: '', iconSize: [12, 12], iconAnchor: [6, 6],
          })} />
          <FlyToLocation location={proximityCenter} />
        </>
      )}

      {activeLocation && <FlyToLocation location={activeLocation} />}
    </MapContainer>
  )
}
