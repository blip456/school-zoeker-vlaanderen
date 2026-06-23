'use client'

import { useState, useMemo } from 'react'
import type { School, SavedLocation, MethodType } from '@/lib/types'
import { METHOD_INFO } from '@/lib/methodInfo'

const TYPE_COLORS: Record<string, string> = {
  '111': '#3b82f6',
  '211': '#10b981',
  '111-211': '#8b5cf6',
}
const TYPE_LABELS: Record<string, string> = {
  '111': 'Kleuter',
  '211': 'Lager',
  '111-211': 'K+L',
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

interface SchoolListProps {
  schools: School[]
  savedLocations: SavedLocation[]
  shortlist: string[]
  onToggleShortlist: (key: string) => void
  onSchoolClick: (school: School) => void
}

type SortKey = 'naam' | 'gemeente' | 'dist' | 'type'

export default function SchoolList({
  schools,
  savedLocations,
  shortlist,
  onToggleShortlist,
  onSchoolClick,
}: SchoolListProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('naam')
  const [sortAsc, setSortAsc] = useState(true)
  const [page, setPage] = useState(0)
  const PAGE_SIZE = 50

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((a) => !a)
    else { setSortKey(key); setSortAsc(true); setPage(0) }
  }

  const sorted = useMemo(() => {
    const withDist = schools.map((s) => ({
      school: s,
      key: `${s.schoolnummer}-${s.intern_vplnummer}`,
      distances: savedLocations.map((loc) => ({
        label: loc.label,
        km: haversineKm(loc.lat, loc.lng, s.lat, s.lng),
      })),
    }))

    return withDist.sort((a, b) => {
      let cmp = 0
      if (sortKey === 'naam') cmp = a.school.naam.localeCompare(b.school.naam)
      else if (sortKey === 'gemeente') cmp = a.school.gemeente.localeCompare(b.school.gemeente)
      else if (sortKey === 'type') cmp = a.school.hoofdstructuren.localeCompare(b.school.hoofdstructuren)
      else if (sortKey === 'dist' && savedLocations.length > 0) {
        const da = a.distances[0]?.km ?? Infinity
        const db = b.distances[0]?.km ?? Infinity
        cmp = da - db
      }
      return sortAsc ? cmp : -cmp
    })
  }, [schools, savedLocations, sortKey, sortAsc])

  const paginated = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE)

  function SortBtn({ col, label }: { col: SortKey; label: string }) {
    const active = sortKey === col
    return (
      <button
        onClick={() => toggleSort(col)}
        className={`text-left text-xs font-semibold uppercase tracking-wide whitespace-nowrap ${active ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
      >
        {label} {active ? (sortAsc ? '▲' : '▼') : ''}
      </button>
    )
  }

  const shortlistCount = shortlist.length

  return (
    <div
      className={`absolute bottom-0 left-0 right-0 z-[999] bg-white border-t border-gray-200 shadow-2xl transition-all duration-300 ${isOpen ? 'h-80' : 'h-10'}`}
    >
      {/* Toggle bar */}
      <button
        onClick={() => setIsOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 h-10 text-sm font-medium text-gray-700 hover:bg-gray-50 border-b border-gray-200"
      >
        <span className="flex items-center gap-2">
          <span>📋</span>
          <span>Lijst ({schools.length.toLocaleString()} scholen)</span>
          {shortlistCount > 0 && (
            <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
              {shortlistCount} in shortlist
            </span>
          )}
        </span>
        <span className="text-gray-400">{isOpen ? '▼' : '▲'}</span>
      </button>

      {isOpen && (
        <div className="flex flex-col h-[calc(100%-2.5rem)] overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_120px_80px_repeat(auto-fill,90px)_60px_40px] gap-x-3 px-4 py-2 bg-gray-50 border-b border-gray-200 flex-shrink-0 min-w-0 overflow-x-auto">
            <SortBtn col="naam" label="Naam" />
            <SortBtn col="gemeente" label="Gemeente" />
            <SortBtn col="type" label="Type" />
            {savedLocations.map((loc) => (
              <SortBtn key={loc.id} col="dist" label={`↔ ${loc.label}`} />
            ))}
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Net</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide"></span>
          </div>

          {/* Rows */}
          <div className="flex-1 overflow-y-auto overflow-x-auto">
            {paginated.map(({ school, key, distances }) => (
              <div
                key={key}
                className="grid grid-cols-[1fr_120px_80px_repeat(auto-fill,90px)_60px_40px] gap-x-3 px-4 py-2 border-b border-gray-100 hover:bg-gray-50 cursor-pointer items-center text-sm min-w-0"
                style={{ gridTemplateColumns: `1fr 120px 80px ${savedLocations.map(() => '90px').join(' ')} 80px 40px` }}
                onClick={() => onSchoolClick(school)}
              >
                <div className="truncate">
                  <span className="text-gray-900">{school.naam}</span>
                  {school.isMethodeSchool && (
                    <span
                      className="ml-1.5 px-1.5 py-0.5 rounded text-xs text-white"
                      style={{ background: METHOD_INFO[school.methodType as Exclude<MethodType, 'none'>]?.color }}
                    >
                      {METHOD_INFO[school.methodType as Exclude<MethodType, 'none'>]?.label}
                    </span>
                  )}
                </div>
                <div className="text-gray-500 truncate text-xs">{school.gemeente} {school.postcode}</div>
                <div>
                  <span
                    className="px-1.5 py-0.5 rounded text-xs text-white whitespace-nowrap"
                    style={{ background: TYPE_COLORS[school.hoofdstructuren] || '#6b7280' }}
                  >
                    {TYPE_LABELS[school.hoofdstructuren] || school.hoofdstructuren}
                  </span>
                </div>
                {distances.map((d) => (
                  <div key={d.label} className="text-xs text-gray-600 whitespace-nowrap">
                    {d.km.toFixed(1)} km
                  </div>
                ))}
                <div className="text-xs text-gray-400 truncate">
                  {school.net.replace('Gemeenschapsonderwijs', 'GO!').replace('Vrij gesubsidieerd onderwijs', 'Vrij').replace('Officieel gesubsidieerd onderwijs', 'Off.')}
                </div>
                <div>
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleShortlist(key) }}
                    className={`text-lg leading-none transition-colors ${shortlist.includes(key) ? 'text-amber-400' : 'text-gray-200 hover:text-amber-300'}`}
                    title={shortlist.includes(key) ? 'Verwijder uit shortlist' : 'Voeg toe aan shortlist'}
                  >
                    ★
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 px-4 py-2 border-t border-gray-200 flex-shrink-0">
              <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="text-sm px-2 py-1 rounded hover:bg-gray-100 disabled:opacity-40">←</button>
              <span className="text-xs text-gray-500">{page + 1} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1} className="text-sm px-2 py-1 rounded hover:bg-gray-100 disabled:opacity-40">→</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
