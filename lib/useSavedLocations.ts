'use client'

import { useState, useEffect } from 'react'
import type { SavedLocation } from './types'

const STORAGE_KEY = 'school-finder-locations'

export function useSavedLocations() {
  const [locations, setLocations] = useState<SavedLocation[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setLocations(JSON.parse(stored))
    } catch {
      // ignore
    }
  }, [])

  function save(locations: SavedLocation[]) {
    setLocations(locations)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(locations))
  }

  function addLocation(loc: SavedLocation) {
    save([...locations, loc])
  }

  function removeLocation(id: string) {
    save(locations.filter((l) => l.id !== id))
  }

  function updateLocation(id: string, partial: Partial<SavedLocation>) {
    save(locations.map((l) => (l.id === id ? { ...l, ...partial } : l)))
  }

  return { locations, addLocation, removeLocation, updateLocation }
}
