'use client'

import type { School, SavedLocation, MethodType } from '@/lib/types'
import { METHOD_INFO } from '@/lib/methodInfo'
import { typeColor, typeLabel } from '@/lib/schoolMeta'

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function netShort(net: string) {
  return net
    .replace('Gemeenschapsonderwijs', 'GO!')
    .replace('Vrij gesubsidieerd onderwijs', 'Vrij gesubsidieerd')
    .replace('Officieel gesubsidieerd onderwijs', 'Officieel gesubsidieerd')
}

interface ComparePanelProps {
  schools: School[]
  savedLocations: SavedLocation[]
  onRemove: (key: string) => void
  onClearAll: () => void
  onClose: () => void
  onSchoolClick: (school: School) => void
}

export default function ComparePanel({
  schools,
  savedLocations,
  onRemove,
  onClearAll,
  onClose,
  onSchoolClick,
}: ComparePanelProps) {
  if (schools.length === 0) return null

  const rows: { label: string; render: (s: School) => React.ReactNode }[] = [
    {
      label: 'Naam',
      render: (s) => (
        <button onClick={() => onSchoolClick(s)} className="font-semibold text-blue-600 hover:underline text-left text-sm leading-tight">
          {s.naam}
        </button>
      ),
    },
    { label: 'Adres', render: (s) => <span className="text-sm">{s.adres}</span> },
    {
      label: 'Type',
      render: (s) => (
        <span className="px-2 py-0.5 rounded-full text-xs text-white" style={{ background: typeColor(s.hoofdstructuren) }}>
          {typeLabel(s.hoofdstructuren)}
        </span>
      ),
    },
    {
      label: 'Methode',
      render: (s) => s.isMethodeSchool ? (
        <span className="px-2 py-0.5 rounded-full text-xs text-white" style={{ background: METHOD_INFO[s.methodType as Exclude<MethodType, 'none'>]?.color }}>
          {METHOD_INFO[s.methodType as Exclude<MethodType, 'none'>]?.label}
        </span>
      ) : <span className="text-xs text-gray-400">Traditioneel</span>,
    },
    { label: 'Net', render: (s) => <span className="text-sm">{netShort(s.net)}</span> },
    { label: 'Beheerder', render: (s) => <span className="text-sm">{s.beheerder || '—'}</span> },
    { label: 'Hoofdzetel', render: (s) => <span>{s.hoofdzetel ? '✓' : '—'}</span> },
    { label: 'Aanmelden', render: (s) => <span className={`text-sm ${s.aanmelden ? 'text-orange-600' : 'text-green-600'}`}>{s.aanmelden ? 'Digitaal aanmelden' : 'Vrije inschrijving'}</span> },
    { label: 'Telefoon', render: (s) => <span className="text-sm">{s.telefoon || '—'}</span> },
    {
      label: 'Website',
      render: (s) => s.website ? (
        <a href={s.website.startsWith('http') ? s.website : `https://${s.website}`} target="_blank" rel="noreferrer" className="text-blue-600 text-xs hover:underline">
          {s.website}
        </a>
      ) : <span className="text-sm text-gray-400">—</span>,
    },
    ...savedLocations.map((loc) => ({
      label: `↔ ${loc.label}`,
      render: (s: School) => (
        <span className="text-sm font-medium">
          {haversineKm(loc.lat, loc.lng, s.lat, s.lng).toFixed(1)} km
        </span>
      ),
    })),
  ]

  return (
    <div className="absolute inset-0 z-[1001] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 flex-shrink-0">
          <h2 className="font-bold text-gray-900">Scholen vergelijken</h2>
          <div className="flex items-center gap-3">
            <button onClick={onClearAll}
              className="text-xs text-gray-400 hover:text-red-500 underline transition-colors">
              Wis alles
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
          </div>
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide w-28 sticky left-0 bg-gray-50 z-10"></th>
                {schools.map((s, i) => (
                  <th key={i} className="px-4 py-2 text-left min-w-44">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs text-gray-700 font-semibold leading-tight">{s.naam}</span>
                      <button
                        onClick={() => onRemove(`${s.schoolnummer}-${s.intern_vplnummer}`)}
                        className="text-gray-300 hover:text-red-400 flex-shrink-0 text-sm"
                      >✕</button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide sticky left-0 bg-white whitespace-nowrap">
                    {row.label}
                  </td>
                  {schools.map((s, i) => (
                    <td key={i} className="px-4 py-2.5 align-top">
                      {row.render(s)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
