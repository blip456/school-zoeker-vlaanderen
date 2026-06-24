'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import type { FilterState, MethodType, SchoolCategory, SavedLocation, School } from '@/lib/types'
import { getSchoolCategory } from '@/lib/types'
import type { InstOption } from '@/app/page'
import { METHOD_INFO } from '@/lib/methodInfo'
import { CATEGORY_COLOR, CATEGORY_LABEL } from '@/lib/schoolMeta'

interface Suggestion {
  displayName: string
  lat: number
  lng: number
}

interface FilterPanelProps {
  filters: FilterState
  onFiltersChange: (f: FilterState) => void
  availableNets: string[]
  availableProvincies: string[]
  availableSchoolcomms: InstOption[]
  availableBesturen: InstOption[]
  schoolCount: number
  totalCount: number
  schoolsForCountBase: School[]
  savedLocations: SavedLocation[]
  onAddLocation: (label: string, address: string, coords?: { lat: number; lng: number }) => Promise<void>
  onRemoveLocation: (id: string) => void
  isAddingLocation: boolean
  onProximitySearch: (address: string, radius: number, coords?: { lat: number; lng: number }) => Promise<void>
  proximityCenter: { lat: number; lng: number } | null
  proximityRadius: number
  onProximityRadiusChange: (r: number) => void
  onClearProximity: () => void
  isSearchingProximity: boolean
  activeProximityLabel: string
  onClose: () => void
}

function toggle<T>(arr: T[], val: T): T[] {
  return arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val]
}

const ALL_CATEGORIES: SchoolCategory[] = ['gewoon-kleuter', 'gewoon-lager', 'gewoon-beide', 'buitengewoon']
const ALL_METHODS = Object.keys(METHOD_INFO) as Exclude<MethodType, 'none'>[]
const RADIUS_OPTIONS = [5, 10, 15, 20, 30]

function shortenAddress(displayName: string): string {
  const parts = displayName.split(', ')
  return parts.slice(0, Math.min(4, parts.length - 1)).join(', ')
}

function InstFilterSection({
  label, options, selected, onToggle, onClear,
}: {
  label: string
  options: InstOption[]
  selected: string[]
  onToggle: (id: string) => void
  onClear: () => void
}) {
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(false)
  const filtered = search.trim()
    ? options.filter((o) => o.naam.toLowerCase().includes(search.toLowerCase()))
    : options

  return (
    <div>
      <button onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between text-xs font-semibold text-gray-700 uppercase tracking-wide py-1 rounded hover:bg-gray-50 select-none active:bg-transparent cursor-pointer">
        <span>{label}</span>
        <span className="flex items-center gap-1.5">
          {selected.length > 0 && (
            <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{selected.length}</span>
          )}
          <span className="text-gray-400 text-[10px]">{expanded ? '▲' : '▼'}</span>
        </span>
      </button>
      {expanded && (
        <div className="mt-1.5 space-y-1.5">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder={`Zoek ${label.toLowerCase()}...`}
            className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
          {selected.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {selected.map((id) => {
                const opt = options.find((o) => o.id === id)
                return (
                  <span key={id} className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded-full max-w-full">
                    <span className="truncate max-w-[160px]">{opt?.naam ?? id}</span>
                    <button onClick={() => onToggle(id)} className="flex-shrink-0 hover:text-blue-600 font-bold">×</button>
                  </span>
                )
              })}
              <button onClick={onClear} className="text-[10px] text-gray-400 hover:text-red-500 underline">wis alles</button>
            </div>
          )}
          <div className="max-h-44 overflow-y-auto border border-gray-200 rounded-md divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <p className="text-xs text-gray-400 px-2 py-2">Geen resultaten</p>
            ) : (
              filtered.map((opt) => (
                <label key={opt.id} className={`flex items-center gap-2 px-2 py-1.5 cursor-pointer hover:bg-gray-50 ${selected.includes(opt.id) ? 'bg-blue-50' : ''}`}>
                  <input type="checkbox" checked={selected.includes(opt.id)} onChange={() => onToggle(opt.id)} className="rounded flex-shrink-0" />
                  <span className="text-xs text-gray-700 flex-1 leading-snug">{opt.naam}</span>
                  <span className="text-[10px] text-gray-400 flex-shrink-0">{opt.count}</span>
                </label>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function FilterPanel({
  filters,
  onFiltersChange,
  availableNets,
  availableProvincies,
  availableSchoolcomms,
  availableBesturen,
  schoolCount,
  totalCount,
  schoolsForCountBase,
  savedLocations,
  onAddLocation,
  onRemoveLocation,
  isAddingLocation,
  onProximitySearch,
  proximityCenter,
  proximityRadius,
  onProximityRadiusChange,
  onClearProximity,
  isSearchingProximity,
  activeProximityLabel,
  onClose,
}: FilterPanelProps) {
  const [newLocLabel, setNewLocLabel] = useState('')
  const [newLocAddress, setNewLocAddress] = useState('')
  const [newLocCoords, setNewLocCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [addingLocation, setAddingLocation] = useState(false)
  const [expandedMethod, setExpandedMethod] = useState<MethodType | null>(null)

  // Autocomplete for saved location address input
  const [locSuggestions, setLocSuggestions] = useState<Suggestion[]>([])
  const [showLocSuggestions, setShowLocSuggestions] = useState(false)
  const [isFetchingLocSuggestions, setIsFetchingLocSuggestions] = useState(false)
  const locDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isSelectingLocRef = useRef(false)
  const locInputRef = useRef<HTMLInputElement>(null)
  const locSuggestionsRef = useRef<HTMLDivElement>(null)

  // Proximity address input
  const [proximityAddr, setProximityAddr] = useState('')
  const [localRadius, setLocalRadius] = useState(proximityRadius)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false)
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number } | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isSelectingRef = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  // Per-section count pools: each applies all OTHER dimension filters so counts stay meaningful
  const poolForCategories = useMemo(() =>
    schoolsForCountBase
      .filter((s) => filters.nets.length === 0 || filters.nets.includes(s.net))
      .filter((s) => filters.provincies.length === 0 || filters.provincies.includes(s.provincie)),
    [schoolsForCountBase, filters.nets, filters.provincies])

  const poolForMethods = useMemo(() =>
    schoolsForCountBase
      .filter((s) => filters.categories.length === 0 || filters.categories.includes(getSchoolCategory(s.hoofdstructuren)))
      .filter((s) => filters.nets.length === 0 || filters.nets.includes(s.net))
      .filter((s) => filters.provincies.length === 0 || filters.provincies.includes(s.provincie)),
    [schoolsForCountBase, filters.categories, filters.nets, filters.provincies])

  const poolForNets = useMemo(() =>
    schoolsForCountBase
      .filter((s) => filters.categories.length === 0 || filters.categories.includes(getSchoolCategory(s.hoofdstructuren)))
      .filter((s) => filters.provincies.length === 0 || filters.provincies.includes(s.provincie)),
    [schoolsForCountBase, filters.categories, filters.provincies])

  const poolForProvincies = useMemo(() =>
    schoolsForCountBase
      .filter((s) => filters.categories.length === 0 || filters.categories.includes(getSchoolCategory(s.hoofdstructuren)))
      .filter((s) => filters.nets.length === 0 || filters.nets.includes(s.net)),
    [schoolsForCountBase, filters.categories, filters.nets])

  // Debounced autocomplete for saved location address
  useEffect(() => {
    if (isSelectingLocRef.current) { isSelectingLocRef.current = false; return }
    if (locDebounceRef.current) clearTimeout(locDebounceRef.current)
    setNewLocCoords(null)
    if (newLocAddress.length < 2) { setLocSuggestions([]); setShowLocSuggestions(false); return }
    locDebounceRef.current = setTimeout(async () => {
      setIsFetchingLocSuggestions(true)
      try {
        const res = await fetch(`/api/geocode-suggest?q=${encodeURIComponent(newLocAddress)}`)
        const data: Suggestion[] = await res.json()
        setLocSuggestions(data)
        setShowLocSuggestions(data.length > 0)
      } catch { setLocSuggestions([]) }
      finally { setIsFetchingLocSuggestions(false) }
    }, 300)
  }, [newLocAddress])

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (
        locInputRef.current && !locInputRef.current.contains(e.target as Node) &&
        locSuggestionsRef.current && !locSuggestionsRef.current.contains(e.target as Node)
      ) setShowLocSuggestions(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function selectLocSuggestion(s: Suggestion) {
    isSelectingLocRef.current = true
    setNewLocAddress(shortenAddress(s.displayName))
    setNewLocCoords({ lat: s.lat, lng: s.lng })
    setShowLocSuggestions(false)
    setLocSuggestions([])
  }

  useEffect(() => { setLocalRadius(proximityRadius) }, [proximityRadius])

  useEffect(() => {
    if (isSelectingRef.current) { isSelectingRef.current = false; return }
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setSelectedCoords(null)
    if (proximityAddr.length < 2) { setSuggestions([]); setShowSuggestions(false); return }
    debounceRef.current = setTimeout(async () => {
      setIsFetchingSuggestions(true)
      try {
        const res = await fetch(`/api/geocode-suggest?q=${encodeURIComponent(proximityAddr)}`)
        const data: Suggestion[] = await res.json()
        setSuggestions(data)
        setShowSuggestions(data.length > 0)
      } catch { setSuggestions([]) }
      finally { setIsFetchingSuggestions(false) }
    }, 300)
  }, [proximityAddr])

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (
        inputRef.current && !inputRef.current.contains(e.target as Node) &&
        suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)
      ) setShowSuggestions(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function selectSuggestion(s: Suggestion) {
    isSelectingRef.current = true
    setProximityAddr(shortenAddress(s.displayName))
    setSelectedCoords({ lat: s.lat, lng: s.lng })
    setShowSuggestions(false)
    setSuggestions([])
  }

  async function handleAddressSearch() {
    if (!proximityAddr.trim()) return
    await onProximitySearch(proximityAddr.trim(), localRadius, selectedCoords ?? undefined)
  }

  async function handleAddLocation() {
    if (!newLocAddress.trim() || !newLocLabel.trim()) return
    await onAddLocation(newLocLabel.trim(), newLocAddress.trim(), newLocCoords ?? undefined)
    setNewLocLabel('')
    setNewLocAddress('')
    setNewLocCoords(null)
    setAddingLocation(false)
  }

  async function handleActivateSavedLocation(loc: SavedLocation) {
    await onProximitySearch(loc.label, localRadius, { lat: loc.lat, lng: loc.lng })
  }

  const set = (partial: Partial<FilterState>) => onFiltersChange({ ...filters, ...partial })

  const netLabel = (net: string) =>
    net.replace('Gemeenschapsonderwijs', 'GO!')
      .replace('Vrij gesubsidieerd onderwijs', 'Vrij gesubsidieerd')
      .replace('Officieel gesubsidieerd onderwijs', 'Officieel gesubsidieerd')

  return (
    <div className="bg-white h-full flex flex-col shadow-lg border-r border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0 flex items-start justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Scholen Vlaanderen</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            <span className="font-semibold text-blue-600">{schoolCount.toLocaleString()}</span>
            {' '}van {totalCount.toLocaleString()} vestigingen
          </p>
        </div>
        <button
          onClick={onClose}
          className="sm:hidden flex-shrink-0 mt-0.5 w-7 h-7 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors"
          aria-label="Sluit filters"
        >
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-5">

          {/* ── 1. Mijn locaties ──────────────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Mijn locaties</label>
            <div className="space-y-1.5">
              {savedLocations.length === 0 && !addingLocation && (
                <p className="text-xs text-gray-400 italic">Nog geen locaties opgeslagen.</p>
              )}
              {savedLocations.map((loc) => {
                const isActive = proximityCenter !== null && activeProximityLabel === loc.label
                return (
                  <div key={loc.id}
                    className={`flex items-center gap-2 rounded-md border px-2 py-1.5 cursor-pointer transition-colors ${
                      isActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                    onClick={() => isActive ? (onClearProximity(), setProximityAddr('')) : handleActivateSavedLocation(loc)}>
                    <span className={`text-sm flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400'}`}>📍</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">{loc.label}</div>
                      <div className="text-xs text-gray-400 truncate">{loc.address}</div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); onRemoveLocation(loc.id) }}
                      className="text-gray-300 hover:text-red-400 flex-shrink-0 text-sm">✕</button>
                  </div>
                )
              })}
              {addingLocation ? (
                <div className="space-y-1.5 pt-1">
                  <input type="text" placeholder="Label (bv. Thuis)" value={newLocLabel}
                    onChange={(e) => setNewLocLabel(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <div className="relative">
                    <input ref={locInputRef} type="text" placeholder="Adres of postcode"
                      value={newLocAddress}
                      onChange={(e) => setNewLocAddress(e.target.value)}
                      onFocus={() => locSuggestions.length > 0 && setShowLocSuggestions(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { setShowLocSuggestions(false); handleAddLocation() }
                        if (e.key === 'Escape') setShowLocSuggestions(false)
                      }}
                      className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pr-7" />
                    {isFetchingLocSuggestions && (
                      <span className="absolute right-2 top-2 w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    )}
                    {showLocSuggestions && locSuggestions.length > 0 && (
                      <div ref={locSuggestionsRef}
                        className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg overflow-hidden">
                        {locSuggestions.map((s, i) => (
                          <button key={i}
                            onMouseDown={(e) => { e.preventDefault(); selectLocSuggestion(s) }}
                            className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-blue-50 border-b border-gray-100 last:border-0 leading-snug">
                            <span className="text-gray-400 mr-1.5">📍</span>
                            {shortenAddress(s.displayName)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleAddLocation}
                      disabled={isAddingLocation || !newLocLabel.trim() || !newLocAddress.trim()}
                      className="flex-1 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50">
                      {isAddingLocation ? 'Zoeken...' : 'Opslaan'}
                    </button>
                    <button onClick={() => setAddingLocation(false)}
                      className="px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded-md hover:bg-gray-50">Annuleer</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setAddingLocation(true)}
                  className="w-full py-1.5 border border-dashed border-gray-300 text-gray-500 text-sm rounded-md hover:border-blue-400 hover:text-blue-500 transition-colors">
                  + Locatie toevoegen
                </button>
              )}
            </div>
          </div>

          {/* ── 2. Zoeken op afstand ──────────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">
              Zoeken op afstand
            </label>

            {proximityCenter ? (
              /* Active state */
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-blue-700 bg-blue-50 border border-blue-400 rounded-full">
                  <span>📍</span>
                  <span className="font-medium">{activeProximityLabel}</span>
                  <button onClick={() => { onClearProximity(); setProximityAddr('') }}
                    className="ml-0.5 text-blue-400 hover:text-blue-700 font-bold leading-none" title="Wis">✕</button>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Straal aanpassen:</p>
                  <div className="flex gap-1">
                    {RADIUS_OPTIONS.map((r) => (
                      <button key={r} onClick={() => onProximityRadiusChange(r)}
                        className={`flex-1 py-1.5 text-xs rounded-md border font-medium transition-colors ${
                          proximityRadius === r ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600'
                        }`}>
                        {r}km
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Input state — address OR saved location */
              <div className="space-y-2">
                {/* Saved location shortcuts */}
                {savedLocations.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Kies locatie:</p>
                    <div className="flex flex-wrap gap-1">
                      {savedLocations.map((loc) => (
                        <button key={loc.id}
                          onClick={() => handleActivateSavedLocation(loc)}
                          className="flex items-center gap-1 px-2.5 py-1 text-xs bg-gray-100 hover:bg-blue-100 hover:text-blue-700 text-gray-700 rounded-full border border-gray-200 hover:border-blue-300 transition-colors">
                          <span>📍</span>{loc.label}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-2 mb-1">Of typ een adres:</p>
                  </div>
                )}

                {/* Address autocomplete */}
                <div className="relative">
                  <input ref={inputRef} type="text"
                    placeholder="Postcode of straat, gemeente..."
                    value={proximityAddr}
                    onChange={(e) => setProximityAddr(e.target.value)}
                    onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') { setShowSuggestions(false); handleAddressSearch() }
                      if (e.key === 'Escape') setShowSuggestions(false)
                    }}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pr-7"
                  />
                  {isFetchingSuggestions && (
                    <span className="absolute right-2 top-2.5 w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  )}
                  {showSuggestions && suggestions.length > 0 && (
                    <div ref={suggestionsRef}
                      className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg overflow-hidden">
                      {suggestions.map((s, i) => (
                        <button key={i}
                          onMouseDown={(e) => { e.preventDefault(); selectSuggestion(s) }}
                          className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-blue-50 border-b border-gray-100 last:border-0 leading-snug">
                          <span className="text-gray-400 mr-1.5">📍</span>
                          {shortenAddress(s.displayName)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Radius */}
                <div className="flex gap-1">
                  {RADIUS_OPTIONS.map((r) => (
                    <button key={r} onClick={() => setLocalRadius(r)}
                      className={`flex-1 py-1 text-xs rounded-md border transition-colors ${
                        localRadius === r ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600'
                      }`}>
                      {r}km
                    </button>
                  ))}
                </div>

                <button onClick={handleAddressSearch}
                  disabled={isSearchingProximity || !proximityAddr.trim()}
                  className="w-full py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  {isSearchingProximity ? 'Zoeken...' : 'Zoek scholen in de buurt'}
                </button>
              </div>
            )}
          </div>

          {/* ── 3. Naam zoeken ────────────────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Zoeken op naam</label>
            <input type="text" placeholder="Naam of gemeente..." value={filters.searchQuery}
              onChange={(e) => set({ searchQuery: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          {/* ── 4. Onderwijstype ──────────────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Onderwijstype</label>
            <div className="space-y-1.5">
              {ALL_CATEGORIES.map((cat) => {
                const count = poolForCategories.filter((s) => getSchoolCategory(s.hoofdstructuren) === cat).length
                return (
                  <label key={cat} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={filters.categories.includes(cat)}
                      onChange={() => set({ categories: toggle(filters.categories, cat) })} className="rounded" />
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: CATEGORY_COLOR[cat] }} />
                    <span className="text-sm text-gray-700 flex-1">{CATEGORY_LABEL[cat]}</span>
                    <span className="text-xs text-gray-400 flex-shrink-0">{count}</span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* ── 5. Methodescholen ─────────────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Methodescholen</label>
            <div className="space-y-1">
              {ALL_METHODS.map((method) => {
                const info = METHOD_INFO[method]
                const isExpanded = expandedMethod === method
                const count = poolForMethods.filter((s) => s.isMethodeSchool && s.methodType === method).length
                return (
                  <div key={method}>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-2 flex-1 cursor-pointer">
                        <input type="checkbox" checked={filters.methods.includes(method)}
                          onChange={() => set({ methods: toggle(filters.methods, method as MethodType) })} className="rounded flex-shrink-0" />
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: info.color }} />
                        <span className="text-sm text-gray-700">{info.label}</span>
                      </label>
                      <span className="text-xs text-gray-400">{count}</span>
                      <button onClick={() => setExpandedMethod(isExpanded ? null : method)}
                        className="w-5 h-5 flex items-center justify-center rounded-full border border-gray-300 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-colors flex-shrink-0 text-[11px] font-bold select-none"
                        title="Meer info">
                        ⓘ
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="mt-1.5 ml-7 p-2.5 bg-gray-50 rounded-md border border-gray-200 text-xs space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium text-gray-700 italic flex-1">&ldquo;{info.tagline}&rdquo;</p>
                          <button onClick={() => setExpandedMethod(null)}
                            className="flex-shrink-0 w-4 h-4 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors text-[10px] font-bold">
                            ✕
                          </button>
                        </div>
                        <p className="text-gray-600 leading-relaxed">{info.description}</p>
                        <ul className="space-y-0.5">
                          {info.keyPrinciples.map((p) => (
                            <li key={p} className="flex gap-1.5 text-gray-600">
                              <span className="text-gray-400 flex-shrink-0">·</span>{p}
                            </li>
                          ))}
                        </ul>
                        <p className="text-gray-500 border-t border-gray-200 pt-1.5">
                          <span className="font-medium">Geschikt voor: </span>{info.suitedFor}
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* ── 6. Onderwijsnet ───────────────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Onderwijsnet</label>
            <div className="space-y-1.5">
              {availableNets.map((net) => {
                const count = poolForNets.filter((s) => s.net === net).length
                return (
                  <label key={net} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={filters.nets.includes(net)}
                      onChange={() => set({ nets: toggle(filters.nets, net) })} className="rounded" />
                    <span className="text-sm text-gray-700 flex-1">{netLabel(net)}</span>
                    <span className="text-xs text-gray-400 flex-shrink-0">{count}</span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* ── 7. Provincie ──────────────────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Provincie</label>
            <div className="space-y-1.5">
              {availableProvincies.map((prov) => {
                const count = poolForProvincies.filter((s) => s.provincie === prov).length
                return (
                  <label key={prov} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={filters.provincies.includes(prov)}
                      onChange={() => set({ provincies: toggle(filters.provincies, prov) })} className="rounded" />
                    <span className="text-sm text-gray-700 flex-1">{prov}</span>
                    <span className="text-xs text-gray-400 flex-shrink-0">{count}</span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* ── 8. Scholengemeenschap ─────────────────────────────────── */}
          <div>
            <InstFilterSection label="Scholengemeenschap" options={availableSchoolcomms}
              selected={filters.scholengemeenschapIds}
              onToggle={(id) => set({ scholengemeenschapIds: toggle(filters.scholengemeenschapIds, id) })}
              onClear={() => set({ scholengemeenschapIds: [] })} />
          </div>

          {/* ── 9. Bestuur ────────────────────────────────────────────── */}
          <div>
            <InstFilterSection label="Bestuur" options={availableBesturen}
              selected={filters.bestuurIds}
              onToggle={(id) => set({ bestuurIds: toggle(filters.bestuurIds, id) })}
              onClear={() => set({ bestuurIds: [] })} />
          </div>

          {/* ── 10. Opties ────────────────────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Opties</label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={filters.showOnlyHoofdzetel}
                onChange={(e) => set({ showOnlyHoofdzetel: e.target.checked })} className="rounded" />
              <span className="text-sm text-gray-700">Enkel hoofdzetels</span>
            </label>
          </div>

          {/* ── Reset ─────────────────────────────────────────────────── */}
          <button
            onClick={() => onFiltersChange({
              categories: [], methods: [], nets: [], provincies: [],
              scholengemeenschapIds: [], bestuurIds: [],
              searchQuery: '', proximityLocationId: null, proximityRadius: 10, showOnlyHoofdzetel: false,
            })}
            className="w-full py-2 px-4 border border-gray-300 text-gray-600 text-sm rounded-md hover:bg-gray-50 transition-colors">
            Alle filters wissen
          </button>
        </div>
      </div>
    </div>
  )
}
