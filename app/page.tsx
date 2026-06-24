'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState, useMemo } from 'react'
import type { School, FilterState, MethodType, SavedLocation } from '@/lib/types'
import { getSchoolCategory } from '@/lib/types'
import FilterPanel from '@/components/FilterPanel'
import Legend from '@/components/Legend'
import SchoolDetail from '@/components/SchoolDetail'
import SchoolList from '@/components/SchoolList'
import ComparePanel from '@/components/ComparePanel'
import { useSavedLocations } from '@/lib/useSavedLocations'

const SchoolMap = dynamic(() => import('@/components/SchoolMap'), { ssr: false })

const DEFAULT_FILTERS: FilterState = {
  categories: [],
  methods: [],
  nets: [],
  provincies: [],
  scholengemeenschapIds: [],
  bestuurIds: [],
  searchQuery: '',
  proximityLocationId: null,
  proximityRadius: 10,
  showOnlyHoofdzetel: false,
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

export interface InstOption { id: string; naam: string; count: number }

export default function Home() {
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null)
  const [isAddingLocation, setIsAddingLocation] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shortlist, setShortlist] = useState<string[]>([])
  const [showCompare, setShowCompare] = useState(false)
  const [proximityCenter, setProximityCenter] = useState<{ lat: number; lng: number } | null>(null)
  const [proximityRadius, setProximityRadius] = useState(10)
  const [activeProximityLabel, setActiveProximityLabel] = useState('')
  const [isSearchingProximity, setIsSearchingProximity] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)

  const { locations: savedLocations, addLocation, removeLocation } = useSavedLocations()

  useEffect(() => {
    fetch('/schools.json')
      .then((r) => r.json())
      .then((data) => { setSchools(data); setLoading(false) })
      .catch(() => { setError('Kon scholen niet laden'); setLoading(false) })
  }, [])

  const availableNets = useMemo(() => [...new Set(schools.map((s) => s.net))].sort(), [schools])
  const availableProvincies = useMemo(
    () => [...new Set(schools.map((s) => s.provincie))].filter(Boolean).sort(),
    [schools]
  )

  const activeLocation = savedLocations.find((l) => l.id === filters.proximityLocationId) ?? null

  // Base pool for faceted counts: only non-dimension filters (proximity, search, hoofdzetel)
  // so each dimension's counts stay meaningful regardless of what's selected in other dimensions
  const schoolsForCountBase = useMemo(() => {
    let result = schools
    if (filters.showOnlyHoofdzetel)
      result = result.filter((s) => s.hoofdzetel)
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase()
      result = result.filter((s) =>
        s.naam.toLowerCase().includes(q) ||
        s.gemeente.toLowerCase().includes(q) ||
        s.postcode.includes(q) ||
        s.adres.toLowerCase().includes(q)
      )
    }
    if (proximityCenter && proximityRadius > 0)
      result = result.filter((s) => haversineKm(proximityCenter.lat, proximityCenter.lng, s.lat, s.lng) <= proximityRadius)
    else if (activeLocation && filters.proximityRadius > 0)
      result = result.filter((s) => haversineKm(activeLocation.lat, activeLocation.lng, s.lat, s.lng) <= filters.proximityRadius)
    return result
  }, [schools, filters, activeLocation, proximityCenter, proximityRadius])

  // Apply all filters except scholengemeenschap/bestuur — used to drive those two lists
  const schoolsBeforeInstFilters = useMemo(() => {
    let result = schools

    if (filters.categories.length > 0)
      result = result.filter((s) => filters.categories.includes(getSchoolCategory(s.hoofdstructuren)))
    if (filters.methods.length > 0)
      result = result.filter((s) => s.isMethodeSchool && filters.methods.includes(s.methodType as MethodType))
    if (filters.nets.length > 0)
      result = result.filter((s) => filters.nets.includes(s.net))
    if (filters.provincies.length > 0)
      result = result.filter((s) => filters.provincies.includes(s.provincie))
    if (filters.showOnlyHoofdzetel)
      result = result.filter((s) => s.hoofdzetel)
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase()
      result = result.filter((s) =>
        s.naam.toLowerCase().includes(q) ||
        s.gemeente.toLowerCase().includes(q) ||
        s.postcode.includes(q) ||
        s.adres.toLowerCase().includes(q)
      )
    }
    if (proximityCenter && proximityRadius > 0)
      result = result.filter((s) => haversineKm(proximityCenter.lat, proximityCenter.lng, s.lat, s.lng) <= proximityRadius)
    else if (activeLocation && filters.proximityRadius > 0)
      result = result.filter((s) => haversineKm(activeLocation.lat, activeLocation.lng, s.lat, s.lng) <= filters.proximityRadius)

    return result
  }, [schools, filters, activeLocation, proximityCenter, proximityRadius])

  const filteredSchools = useMemo(() => {
    let result = schoolsBeforeInstFilters
    if (filters.scholengemeenschapIds.length > 0)
      result = result.filter((s) => filters.scholengemeenschapIds.includes(s.scholengemeenschapId))
    if (filters.bestuurIds.length > 0)
      result = result.filter((s) => filters.bestuurIds.includes(s.bestuurId))
    return result
  }, [schoolsBeforeInstFilters, filters.scholengemeenschapIds, filters.bestuurIds])

  // Available scholengemeenschappen / besturen from pre-inst-filtered schools, sorted by count desc
  const availableSchoolcomms = useMemo<InstOption[]>(() => {
    const counts = new Map<string, { naam: string; count: number }>()
    for (const s of schoolsBeforeInstFilters) {
      if (!s.scholengemeenschapId) continue
      const entry = counts.get(s.scholengemeenschapId)
      if (entry) entry.count++
      else counts.set(s.scholengemeenschapId, { naam: s.scholengemeenschapNaam ?? s.scholengemeenschapId, count: 1 })
    }
    return [...counts.entries()]
      .map(([id, { naam, count }]) => ({ id, naam, count }))
      .sort((a, b) => b.count - a.count || a.naam.localeCompare(b.naam))
  }, [schoolsBeforeInstFilters])

  const availableBesturen = useMemo<InstOption[]>(() => {
    const counts = new Map<string, { naam: string; count: number }>()
    for (const s of schoolsBeforeInstFilters) {
      if (!s.bestuurId) continue
      const entry = counts.get(s.bestuurId)
      if (entry) entry.count++
      else counts.set(s.bestuurId, { naam: s.bestuurNaam ?? s.bestuurId, count: 1 })
    }
    return [...counts.entries()]
      .map(([id, { naam, count }]) => ({ id, naam, count }))
      .sort((a, b) => b.count - a.count || a.naam.localeCompare(b.naam))
  }, [schoolsBeforeInstFilters])

  async function handleAddLocation(label: string, address: string, coords?: { lat: number; lng: number }) {
    setIsAddingLocation(true)
    setError(null)
    try {
      let resolved = coords
      if (!resolved) {
        const res = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`)
        if (!res.ok) throw new Error('Adres niet gevonden')
        resolved = await res.json()
      }
      const loc: SavedLocation = { id: `${Date.now()}`, label, address, lat: resolved!.lat, lng: resolved!.lng }
      addLocation(loc)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Fout bij zoeken')
    } finally {
      setIsAddingLocation(false)
    }
  }

  async function handleProximitySearch(address: string, radius: number, coords?: { lat: number; lng: number }) {
    setIsSearchingProximity(true)
    setError(null)
    try {
      let resolvedCoords = coords
      if (!resolvedCoords) {
        const res = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`)
        if (!res.ok) throw new Error('Adres niet gevonden')
        resolvedCoords = await res.json()
      }
      setProximityCenter(resolvedCoords!)
      setProximityRadius(radius)
      setActiveProximityLabel(address)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Fout bij zoeken')
    } finally {
      setIsSearchingProximity(false)
    }
  }

  function handleClearProximity() {
    setProximityCenter(null)
    setActiveProximityLabel('')
  }

  function toggleShortlist(key: string) {
    setShortlist((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key])
  }

  const shortlistSchools = useMemo(
    () => shortlist.map((key) => {
      const [nr, vpl] = key.split('-')
      return schools.find((s) => s.schoolnummer === nr && s.intern_vplnummer === vpl)
    }).filter(Boolean) as School[],
    [shortlist, schools]
  )

  const activeFilterCount =
    filters.categories.length + filters.methods.length + filters.nets.length +
    filters.provincies.length + filters.scholengemeenschapIds.length + filters.bestuurIds.length +
    (filters.searchQuery.trim() ? 1 : 0) + (filters.showOnlyHoofdzetel ? 1 : 0) +
    (proximityCenter ? 1 : 0)

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* Mobile backdrop */}
      {filterOpen && (
        <div
          className="fixed inset-0 z-[1000] bg-black/40 sm:hidden"
          onClick={() => setFilterOpen(false)}
        />
      )}

      {/* Sidebar — fixed overlay on mobile, in-flow on desktop */}
      <div className={[
        'fixed inset-y-0 left-0 z-[1001] w-80 h-full overflow-hidden flex flex-col',
        'transition-transform duration-300 ease-in-out',
        filterOpen ? 'translate-x-0' : '-translate-x-full',
        'sm:relative sm:inset-auto sm:w-72 sm:flex-shrink-0 sm:z-auto sm:!translate-x-0 sm:transition-none',
      ].join(' ')}>
        <FilterPanel
          filters={filters}
          onFiltersChange={setFilters}
          availableNets={availableNets}
          availableProvincies={availableProvincies}
          availableSchoolcomms={availableSchoolcomms}
          availableBesturen={availableBesturen}
          schoolCount={filteredSchools.length}
          totalCount={schools.length}
          schoolsForCountBase={schoolsForCountBase}
          savedLocations={savedLocations}
          onAddLocation={handleAddLocation}
          onRemoveLocation={removeLocation}
          isAddingLocation={isAddingLocation}
          onProximitySearch={handleProximitySearch}
          proximityCenter={proximityCenter}
          proximityRadius={proximityRadius}
          onProximityRadiusChange={setProximityRadius}
          onClearProximity={handleClearProximity}
          isSearchingProximity={isSearchingProximity}
          activeProximityLabel={activeProximityLabel}
          onClose={() => setFilterOpen(false)}
        />
      </div>

      <div className="flex-1 relative overflow-hidden">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-50">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-600">Scholen laden...</p>
            </div>
          </div>
        )}
        {error && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1002] bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm shadow">
            {error}
            <button onClick={() => setError(null)} className="ml-2 text-red-400 hover:text-red-600">✕</button>
          </div>
        )}
        {!loading && (
          <SchoolMap
            schools={filteredSchools}
            savedLocations={savedLocations}
            activeLocationId={filters.proximityLocationId}
            proximityRadius={proximityCenter ? proximityRadius : filters.proximityRadius}
            proximityCenter={proximityCenter}
            onSchoolClick={setSelectedSchool}
            shortlist={shortlist}
          />
        )}
        <Legend />
        {/* Top toolbar — 3-col grid keeps center badge truly centred */}
        {!loading && (
          <div className="absolute top-4 left-4 right-4 z-[1000] grid grid-cols-[1fr_auto_1fr] items-center">
            {/* Left cell: empty */}
            <div />

            {/* Centre cell: always centred */}
            <div className="flex gap-2">
              <div className="bg-white rounded-lg shadow border border-gray-200 px-3 py-1.5 text-sm text-gray-700">
                <span className="font-semibold text-blue-600">{filteredSchools.length.toLocaleString()}</span>
                <span className="text-gray-500"> / {schools.length.toLocaleString()} vestigingen</span>
              </div>
              {shortlist.length > 0 && (
                <button onClick={() => setShowCompare(true)}
                  className="bg-amber-500 hover:bg-amber-600 text-white rounded-lg shadow px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors">
                  <span>★</span>
                  <span>Vergelijk {shortlist.length}</span>
                </button>
              )}
            </div>

            {/* Right cell: filter button on mobile, empty on desktop */}
            <div className="flex justify-end">
              <button
                onClick={() => setFilterOpen(true)}
                className="sm:hidden flex items-center gap-1.5 bg-white rounded-lg shadow border border-gray-200 px-3 py-1.5 text-sm text-gray-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M6 8h12M9 12h6" />
                </svg>
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="bg-blue-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        )}
        {selectedSchool && (
          <SchoolDetail school={selectedSchool} onClose={() => setSelectedSchool(null)}
            shortlist={shortlist} onToggleShortlist={toggleShortlist} savedLocations={savedLocations} />
        )}
        {!loading && (
          <SchoolList schools={filteredSchools} savedLocations={savedLocations}
            shortlist={shortlist} onToggleShortlist={toggleShortlist} onSchoolClick={setSelectedSchool} />
        )}
        {showCompare && (
          <ComparePanel schools={shortlistSchools} savedLocations={savedLocations}
            onRemove={(key) => toggleShortlist(key)}
            onClearAll={() => { setShortlist([]); setShowCompare(false) }}
            onClose={() => setShowCompare(false)}
            onSchoolClick={setSelectedSchool} />
        )}
      </div>
    </div>
  )
}
