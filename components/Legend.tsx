'use client'

import { useState } from 'react'
import { CATEGORY_COLOR, CATEGORY_LABEL } from '@/lib/schoolMeta'
import { METHOD_INFO } from '@/lib/methodInfo'

export default function Legend() {
  const [open, setOpen] = useState(false)

  return (
    <div className="absolute bottom-6 right-4 z-[1000] bg-white rounded-lg shadow-lg border border-gray-200 text-xs">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 w-full px-3 py-2 font-semibold text-gray-700 rounded-lg select-none"
      >
        <span>Legenda</span>
        <span className={`ml-auto text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}>▲</span>
      </button>
      {open && (
        <div className="px-3 pb-3 space-y-3 border-t border-gray-100 pt-2">
          <div>
            <div className="font-semibold text-gray-500 uppercase tracking-wide mb-1.5 text-[10px]">Onderwijstype</div>
            {(Object.entries(CATEGORY_COLOR) as [string, string][]).map(([cat, color]) => (
              <div key={cat} className="flex items-center gap-2 mb-1">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }} />
                <span className="text-gray-700">{CATEGORY_LABEL[cat]}</span>
              </div>
            ))}
          </div>
          <div>
            <div className="font-semibold text-gray-500 uppercase tracking-wide mb-1.5 text-[10px]">Methodescholen</div>
            {(Object.values(METHOD_INFO)).map((m) => (
              <div key={m.label} className="flex items-center gap-2 mb-1">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: m.color }} />
                <span className="text-gray-700">{m.label}</span>
              </div>
            ))}
          </div>
          <div className="text-gray-400 pt-1 border-t border-gray-100">Grotere pin = hoofdzetel</div>
        </div>
      )}
    </div>
  )
}
