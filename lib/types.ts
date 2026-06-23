export type SchoolType = '111' | '211' | '111-211' | '121' | '221' | '121-221' | 'other'
export type SchoolCategory = 'gewoon-kleuter' | 'gewoon-lager' | 'gewoon-beide' | 'buitengewoon'

export function getSchoolCategory(hoofdstructuren: string): SchoolCategory {
  const isBuo = hoofdstructuren.includes('121') || hoofdstructuren.includes('221')
  if (isBuo) return 'buitengewoon'
  if (hoofdstructuren === '111') return 'gewoon-kleuter'
  if (hoofdstructuren === '211') return 'gewoon-lager'
  return 'gewoon-beide'
}
export type MethodType =
  | 'freinet'
  | 'montessori'
  | 'steiner'
  | 'jenaplan'
  | 'dalton'
  | 'ervaringsgericht'
  | 'none'

export interface School {
  schoolnummer: string
  intern_vplnummer: string
  net: string
  naam: string
  hoofdzetel: boolean
  adres: string
  straat: string
  huisnummer: string
  busnummer: string
  postcode: string
  gemeente: string
  niscode: string
  provinciecode: string
  provincie: string
  telefoon: string
  email: string
  website: string
  beheerder: string
  begindatum: string
  einddatum: string
  statusErkenning: string
  bestuurId: string
  bestuurNaam: string | null
  scholengemeenschapId: string
  scholengemeenschapNaam: string | null
  clbId: string
  clbNaam: string | null
  taalstelsel: string
  hoofdstructuren: SchoolType
  aanmelden: boolean
  lat: number
  lng: number
  methodType: MethodType
  isMethodeSchool: boolean
}

export interface SavedLocation {
  id: string
  label: string
  address: string
  lat: number
  lng: number
}

export interface FilterState {
  categories: SchoolCategory[]
  methods: MethodType[]
  nets: string[]
  provincies: string[]
  scholengemeenschapIds: string[]
  bestuurIds: string[]
  searchQuery: string
  proximityLocationId: string | null
  proximityRadius: number
  showOnlyHoofdzetel: boolean
}
