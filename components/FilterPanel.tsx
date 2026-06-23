'use client'

import { useState } from 'react'
import type { FilterState, MethodType, SchoolType, SavedLocation } from '@/lib/types'
import { METHOD_INFO } from '@/lib/methodInfo'

interface FilterPanelProps {
  filters: FilterState
  onFiltersChange: (f: FilterState) => void
  availableNets: string[]
  availableProvincies: string[]
  schoolCount: number
  totalCount: number
  savedLocations: SavedLocation[]
  onAddLocation: (label: string, address: string) => Promise<void>
  onRemoveLocation: (id: string) => void
  isAddingLocation: boolean
}

function toggle<T>(arr: T[], val: T): T[] {
  return arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val]
}

const TYPE_META: Record<SchoolType, { label: string; color: string }> = {
  '111': { label: 'Kleuteronderwijs (111)', color: '#3b82f6' },
  '211': { label: 'Lageronderwijs (211)', color: '#10b981' },
  '111-211': { label: 'Kleuter + Lager (111-211)', color: '#8b5cf6' },
}

const ALL_TYPES: SchoolType[] = ['111', '211', '111-211']
const ALL_METHODS = Object.keys(METHOD_INFO) as Exclude<MethodType, 'none'>[]

export default function FilterPanel({
  filters,
  onFiltersChange,
  availableNets,
  availableProvincies,
  schoolCount,
  totalCount,
  savedLocations,
  onAddLocation,
  onRemoveLocation,
  isAddingLocation,
}: FilterPanelProps) {
  const [newLocLabel, setNewLocLabel] = useState('')
  const [newLocAddress, setNewLocAddress] = useState('')
  const [expandedMethod, setExpandedMethod] = useState<MethodType | null>(null)
  const [addingLocation, setAddingLocation] = useState(false)

  const set = (partial: Partial<FilterState>) => onFiltersChange({ ...filters, ...partial })

  const netLabel = (net: string) =>
    net
      .replace('Gemeenschapsonderwijs', 'GO!')
      .replace('Vrij gesubsidieerd onderwijs', 'Vrij gesubsidieerd')
      .replace('Officieel gesubsidieerd onderwijs', 'Officieel gesubsidieerd')

  async function handleAddLocation() {
    if (!newLocAddress.trim() || !newLocLabel.trim()) return
    await onAddLocation(newLocLabel.trim(), newLocAddress.trim())
    setNewLocLabel('')
    setNewLocAddress('')
    setAddingLocation(false)
  }

  return (
    <div className="bg-white h-full flex flex-col shadow-lg border-r border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
        <h1 className="text-lg font-bold text-gray-900">Scholen Vlaanderen</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          <span className="font-semibold text-blue-600">{schoolCount.toLocaleString()}</span>
          {' '}van {totalCount.toLocaleString()} vestigingen
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-5">

          {/* Search */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Zoeken</label>
            <input
              type="text"
              placeholder="Naam of gemeente..."
              value={filters.searchQuery}
              onChange={(e) => set({ searchQuery: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Saved locations */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">
              Mijn locaties
            </label>
            <div className="space-y-1.5">
              {savedLocations.map((loc) => (
                <div key={loc.id} className={`flex items-center gap-2 rounded-md border px-2 py-1.5 cursor-pointer transition-colors ${
                  filters.proximityLocationId === loc.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                  onClick={() => set({ proximityLocationId: filters.proximityLocationId === loc.id ? null : loc.id })}
                >
                  <span className="text-sm">📍</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-800 truncate">{loc.label}</div>
                    <div className="text-xs text-gray-400 truncate">{loc.address}</div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); onRemoveLocation(loc.id) }}
                    className="text-gray-300 hover:text-red-400 flex-shrink-0 text-sm"
                  >✕</button>
                </div>
              ))}

              {addingLocation ? (
                <div className="space-y-1.5 pt-1">
                  <input
                    type="text"
                    placeholder="Label (bv. Thuis)"
                    value={newLocLabel}
                    onChange={(e) => setNewLocLabel(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Adres of postcode"
                    value={newLocAddress}
                    onChange={(e) => setNewLocAddress(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddLocation()}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddLocation}
                      disabled={isAddingLocation || !newLocLabel.trim() || !newLocAddress.trim()}
                      className="flex-1 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isAddingLocation ? 'Zoeken...' : 'Opslaan'}
                    </button>
                    <button
                      onClick={() => setAddingLocation(false)}
                      className="px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded-md hover:bg-gray-50"
                    >Annuleer</button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setAddingLocation(true)}
                  className="w-full py-1.5 border border-dashed border-gray-300 text-gray-500 text-sm rounded-md hover:border-blue-400 hover:text-blue-500 transition-colors"
                >
                  + Locatie toevoegen
                </button>
              )}
            </div>

            {filters.proximityLocationId && (
              <div className="mt-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600">Straal: {filters.proximityRadius} km</span>
                </div>
                <input
                  type="range" min={1} max={50} value={filters.proximityRadius}
                  onChange={(e) => set({ proximityRadius: parseInt(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>
            )}
          </div>

          {/* Onderwijstype */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Onderwijstype</label>
            <div className="space-y-1.5">
              {ALL_TYPES.map((type) => (
                <label key={type} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.types.includes(type)}
                    onChange={() => set({ types: toggle(filters.types, type) })}
                    className="rounded"
                  />
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: TYPE_META[type].color }} />
                  <span className="text-sm text-gray-700">{TYPE_META[type].label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Methodescholen */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">
              Methodescholen
            </label>
            <div className="space-y-1">
              {ALL_METHODS.map((method) => {
                const info = METHOD_INFO[method]
                const isExpanded = expandedMethod === method
                return (
                  <div key={method}>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={filters.methods.includes(method)}
                        onChange={() => set({ methods: toggle(filters.methods, method as MethodType) })}
                        className="rounded flex-shrink-0"
                      />
                      <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: info.color }} />
                      <span className="text-sm text-gray-700 flex-1">{info.label}</span>
                      <button
                        onClick={() => setExpandedMethod(isExpanded ? null : method)}
                        className="text-gray-400 hover:text-blue-500 text-xs px-1"
                        title="Meer info"
                      >
                        {isExpanded ? '▲' : 'ℹ'}
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="mt-1.5 ml-7 p-2.5 bg-gray-50 rounded-md border border-gray-200 text-xs space-y-2">
                        <p className="font-medium text-gray-700 italic">&ldquo;{info.tagline}&rdquo;</p>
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

          {/* Onderwijsnet */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Onderwijsnet</label>
            <div className="space-y-1.5">
              {availableNets.map((net) => (
                <label key={net} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.nets.includes(net)}
                    onChange={() => set({ nets: toggle(filters.nets, net) })}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">{netLabel(net)}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Provincie */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Provincie</label>
            <div className="space-y-1.5">
              {availableProvincies.map((prov) => (
                <label key={prov} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.provincies.includes(prov)}
                    onChange={() => set({ provincies: toggle(filters.provincies, prov) })}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">{prov}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Opties */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Opties</label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.showOnlyHoofdzetel}
                onChange={(e) => set({ showOnlyHoofdzetel: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm text-gray-700">Enkel hoofdzetels</span>
            </label>
          </div>

          {/* Reset */}
          <button
            onClick={() => onFiltersChange({
              types: [],
              methods: [],
              nets: [],
              provincies: [],
              searchQuery: '',
              proximityLocationId: null,
              proximityRadius: 5,
              showOnlyHoofdzetel: false,
            })}
            className="w-full py-2 px-4 border border-gray-300 text-gray-600 text-sm rounded-md hover:bg-gray-50 transition-colors"
          >
            Alle filters wissen
          </button>
        </div>
      </div>
    </div>
  )
}
