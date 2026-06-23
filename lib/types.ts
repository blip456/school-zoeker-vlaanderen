export type SchoolType = '111' | '211' | '111-211'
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
  types: SchoolType[]
  methods: MethodType[]
  nets: string[]
  provincies: string[]
  searchQuery: string
  proximityLocationId: string | null
  proximityRadius: number
  showOnlyHoofdzetel: boolean
}
