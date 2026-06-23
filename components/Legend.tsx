'use client'

import { useState } from 'react'

const TYPES = [
  { color: '#3b82f6', label: 'Kleuteronderwijs (111)' },
  { color: '#10b981', label: 'Lageronderwijs (211)' },
  { color: '#8b5cf6', label: 'Kleuter + Lager (111-211)' },
]

const METHODS = [
  { color: '#ef4444', label: 'Freinet' },
  { color: '#f97316', label: 'Montessori' },
  { color: '#eab308', label: 'Steiner / Waldorf' },
  { color: '#06b6d4', label: 'Jenaplan' },
  { color: '#ec4899', label: 'Dalton' },
  { color: '#84cc16', label: 'Ervaringsgericht' },
]

export default function Legend() {
  const [open, setOpen] = useState(true)

  return (
    <div className="absolute bottom-6 right-4 z-[1000] bg-white rounded-lg shadow-lg border border-gray-200 text-xs">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full px-3 py-2 font-semibold text-gray-700 hover:bg-gray-50 rounded-lg"
      >
        <span>Legenda</span>
        <span className="ml-auto text-gray-400">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="px-3 pb-3 space-y-3 border-t border-gray-100 pt-2">
          <div>
            <div className="font-semibold text-gray-500 uppercase tracking-wide mb-1.5 text-[10px]">Onderwijstype</div>
            {TYPES.map((t) => (
              <div key={t.label} className="flex items-center gap-2 mb-1">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: t.color }} />
                <span className="text-gray-700">{t.label}</span>
              </div>
            ))}
          </div>
          <div>
            <div className="font-semibold text-gray-500 uppercase tracking-wide mb-1.5 text-[10px]">Methodescholen</div>
            {METHODS.map((m) => (
              <div key={m.label} className="flex items-center gap-2 mb-1">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: m.color }} />
                <span className="text-gray-700">{m.label}</span>
              </div>
            ))}
          </div>
          <div className="text-gray-400 pt-1 border-t border-gray-100">
            Grotere pin = hoofdzetel
          </div>
        </div>
      )}
    </div>
  )
}
