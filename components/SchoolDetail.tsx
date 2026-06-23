'use client'

import type { School, MethodType, SavedLocation } from '@/lib/types'
import { METHOD_INFO } from '@/lib/methodInfo'

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const TYPE_COLORS: Record<string, string> = {
  '111': '#3b82f6',
  '211': '#10b981',
  '111-211': '#8b5cf6',
}
const TYPE_LABELS: Record<string, string> = {
  '111': 'Kleuteronderwijs',
  '211': 'Lageronderwijs',
  '111-211': 'Kleuter + Lager',
}

interface SchoolDetailProps {
  school: School
  onClose: () => void
  shortlist: string[]
  onToggleShortlist: (key: string) => void
  savedLocations: SavedLocation[]
}

export default function SchoolDetail({ school, onClose, shortlist, onToggleShortlist, savedLocations }: SchoolDetailProps) {
  const key = `${school.schoolnummer}-${school.intern_vplnummer}`
  const inShortlist = shortlist.includes(key)
  const methodInfo = school.isMethodeSchool ? METHOD_INFO[school.methodType as Exclude<MethodType, 'none'>] : null

  return (
    <div className="absolute top-4 right-4 z-[1000] bg-white rounded-xl shadow-xl border border-gray-200 w-80 max-h-[80vh] overflow-y-auto">
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h2 className="font-bold text-gray-900 text-sm leading-tight">{school.naam}</h2>
          <div className="flex gap-1 flex-shrink-0">
            <button
              onClick={() => onToggleShortlist(key)}
              className={`text-xl leading-none transition-colors ${inShortlist ? 'text-amber-400' : 'text-gray-200 hover:text-amber-300'}`}
              title={inShortlist ? 'Verwijder uit shortlist' : 'Voeg toe aan shortlist'}
            >★</button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">✕</button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="px-2 py-0.5 rounded-full text-xs text-white font-medium"
            style={{ background: TYPE_COLORS[school.hoofdstructuren] || '#6b7280' }}>
            {TYPE_LABELS[school.hoofdstructuren] || school.hoofdstructuren}
          </span>
          {methodInfo && (
            <span className="px-2 py-0.5 rounded-full text-xs text-white font-medium"
              style={{ background: methodInfo.color }}>
              {methodInfo.label}
            </span>
          )}
          {school.hoofdzetel && (
            <span className="px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-800 font-medium">Hoofdzetel</span>
          )}
        </div>

        {/* Method info box */}
        {methodInfo && (
          <div className="mb-3 p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs">
            <p className="font-medium text-gray-700 italic mb-1">&ldquo;{methodInfo.tagline}&rdquo;</p>
            <p className="text-gray-600 leading-relaxed">{methodInfo.description}</p>
          </div>
        )}

        {/* Distances */}
        {savedLocations.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {savedLocations.map((loc) => (
              <div key={loc.id} className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs">
                <span>📍</span>
                <span className="font-medium">{loc.label}:</span>
                <span>{haversineKm(loc.lat, loc.lng, school.lat, school.lng).toFixed(1)} km</span>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2 text-sm">
          <Row icon="📍" label="Adres" value={school.adres} />
          <Row icon="🏛️" label="Net" value={school.net} />
          <Row icon="🗺️" label="Provincie" value={school.provincie} />
          {school.telefoon && <Row icon="📞" label="Telefoon" value={school.telefoon} />}
          {school.email && (
            <div className="flex gap-2">
              <span className="text-gray-400 flex-shrink-0">✉️</span>
              <div>
                <div className="text-xs text-gray-500">E-mail</div>
                <a href={`mailto:${school.email}`} className="text-blue-600 hover:underline text-xs">{school.email}</a>
              </div>
            </div>
          )}
          {school.website && (
            <div className="flex gap-2">
              <span className="text-gray-400 flex-shrink-0">🌐</span>
              <div>
                <div className="text-xs text-gray-500">Website</div>
                <a href={school.website.startsWith('http') ? school.website : `https://${school.website}`}
                  target="_blank" rel="noreferrer"
                  className="text-blue-600 hover:underline text-xs">{school.website}</a>
              </div>
            </div>
          )}
          {school.bestuurNaam && (
            <div className="flex gap-2">
              <span className="text-gray-400 flex-shrink-0">🏛️</span>
              <div>
                <div className="text-xs text-gray-500">Bestuur</div>
                <a
                  href={`https://data-onderwijs.vlaanderen.be/onderwijsaanbod/instelling.aspx?sn=${school.bestuurId}`}
                  target="_blank" rel="noreferrer"
                  className="text-blue-600 hover:underline text-xs"
                >{school.bestuurNaam}</a>
              </div>
            </div>
          )}
          {school.scholengemeenschapNaam && (
            <div className="flex gap-2">
              <span className="text-gray-400 flex-shrink-0">🏫</span>
              <div>
                <div className="text-xs text-gray-500">Scholengemeenschap</div>
                <a
                  href={`https://data-onderwijs.vlaanderen.be/onderwijsaanbod/instelling.aspx?sn=${school.scholengemeenschapId}`}
                  target="_blank" rel="noreferrer"
                  className="text-blue-600 hover:underline text-xs"
                >{school.scholengemeenschapNaam}</a>
              </div>
            </div>
          )}
          {school.clbNaam && (
            <div className="flex gap-2">
              <span className="text-gray-400 flex-shrink-0">🧑‍⚕️</span>
              <div>
                <div className="text-xs text-gray-500">CLB</div>
                <a
                  href={`https://data-onderwijs.vlaanderen.be/onderwijsaanbod/instelling.aspx?sn=${school.clbId}`}
                  target="_blank" rel="noreferrer"
                  className="text-blue-600 hover:underline text-xs"
                >{school.clbNaam}</a>
              </div>
            </div>
          )}
          {school.beheerder && <Row icon="👤" label="Beheerder" value={school.beheerder} />}
          <div className="flex gap-2">
            <span className="text-gray-400 flex-shrink-0">📋</span>
            <div>
              <div className="text-xs text-gray-500">Schoolnummer</div>
              <div className="flex items-center gap-2">
                <span className="text-gray-800 text-xs">{school.schoolnummer}</span>
                <a
                  href={`https://data-onderwijs.vlaanderen.be/onderwijsaanbod/bao/instelling?sn=${school.schoolnummer}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-600 hover:underline"
                >
                  Meer info →
                </a>
              </div>
            </div>
          </div>
          <Row icon="🗣️" label="Taalstelsel" value={school.taalstelsel} />
          <Row icon="🔔" label="Aanmelden"
            value={school.aanmelden ? 'Digitaal aanmelden verplicht' : 'Geen digitale aanmelding'} />
        </div>
      </div>
    </div>
  )
}

function Row({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="text-gray-400 flex-shrink-0">{icon}</span>
      <div>
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-gray-800 text-xs">{value}</div>
      </div>
    </div>
  )
}
