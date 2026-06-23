import { getSchoolCategory } from './types'

export const CATEGORY_COLOR: Record<string, string> = {
  'gewoon-kleuter': '#3b82f6',   // blue
  'gewoon-lager':   '#10b981',   // green
  'gewoon-beide':   '#8b5cf6',   // purple
  'buitengewoon':   '#f97316',   // orange
}

export const CATEGORY_LABEL: Record<string, string> = {
  'gewoon-kleuter': 'Kleuteronderwijs',
  'gewoon-lager':   'Lageronderwijs',
  'gewoon-beide':   'Kleuter + Lager',
  'buitengewoon':   'Buitengewoon onderwijs',
}

export const CATEGORY_SHORT: Record<string, string> = {
  'gewoon-kleuter': 'Kleuter',
  'gewoon-lager':   'Lager',
  'gewoon-beide':   'Kleuter + Lager',
  'buitengewoon':   'BuO',
}

export function typeColor(hoofdstructuren: string): string {
  return CATEGORY_COLOR[getSchoolCategory(hoofdstructuren)] ?? '#6b7280'
}

export function typeLabel(hoofdstructuren: string): string {
  return CATEGORY_LABEL[getSchoolCategory(hoofdstructuren)] ?? hoofdstructuren
}

export function typeShort(hoofdstructuren: string): string {
  return CATEGORY_SHORT[getSchoolCategory(hoofdstructuren)] ?? hoofdstructuren
}
