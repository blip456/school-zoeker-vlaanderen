import Papa from 'papaparse'
import { lambert72ToLatLng } from './lambert'
import type { School, SchoolType, MethodType } from './types'

const METHOD_KEYWORDS: Record<MethodType, string[]> = {
  freinet: ['freinet'],
  montessori: ['montessori'],
  steiner: ['steiner', 'waldorf'],
  jenaplan: ['jenaplan', 'jena plan'],
  dalton: ['dalton'],
  ervaringsgericht: ['ervaringsgericht', 'ervaringgericht'],
  none: [],
}

function detectMethod(naam: string): { methodType: MethodType; isMethodeSchool: boolean } {
  const lower = naam.toLowerCase()
  for (const [method, keywords] of Object.entries(METHOD_KEYWORDS) as [MethodType, string[]][]) {
    if (method === 'none') continue
    if (keywords.some((kw) => lower.includes(kw))) {
      return { methodType: method, isMethodeSchool: true }
    }
  }
  return { methodType: 'none', isMethodeSchool: false }
}

export function parseSchoolsFromCsv(csvText: string): School[] {
  const result = Papa.parse(csvText, {
    header: true,
    delimiter: ';',
    skipEmptyLines: true,
  })

  const schools: School[] = []

  for (const row of result.data as Record<string, string>[]) {
    const lx = parseFloat(row['lx'])
    const ly = parseFloat(row['ly'])

    let lat = 0, lng = 0
    if (!isNaN(lx) && !isNaN(ly) && lx !== 0 && ly !== 0) {
      const coords = lambert72ToLatLng(lx, ly)
      if (coords.lat >= 49 && coords.lat <= 52 && coords.lng >= 2 && coords.lng <= 7) {
        lat = coords.lat
        lng = coords.lng
      }
    }

    const { methodType, isMethodeSchool } = detectMethod(row['naam'] || '')

    schools.push({
      schoolnummer: row['schoolnummer'] || '',
      intern_vplnummer: row['intern_vplnummer'] || '',
      net: row['net'] || '',
      naam: row['naam'] || '',
      hoofdzetel: row['hoofdzetel']?.toLowerCase() === 'true',
      adres: row['adres'] || '',
      straat: row['straat'] || '',
      huisnummer: row['huisnummer'] || '',
      busnummer: row['busnummer'] || '',
      postcode: row['postcode'] || '',
      gemeente: row['gemeente'] || '',
      niscode: row['niscode'] || '',
      provinciecode: row['provinciecode'] || '',
      provincie: row['provincie'] || '',
      telefoon: row['telefoon'] || '',
      email: row['e-mail'] || '',
      website: row['website'] || '',
      beheerder: row['beheerder(s)'] || '',
      begindatum: row['begindatum'] || '',
      einddatum: row['einddatum'] || '',
      statusErkenning: row['status erkenning'] || '',
      bestuurId: row['bestuur'] || '',
      bestuurNaam: null,
      scholengemeenschapId: row['scholengemeenschap'] || '',
      scholengemeenschapNaam: null,
      clbId: row['clb'] || '',
      clbNaam: null,
      taalstelsel: row['taalstelsel'] || '',
      hoofdstructuren: (row['ingerichte hoofdstructuren'] || '111') as SchoolType,
      aanmelden: row['aanmelden']?.toLowerCase() === 'ja',
      lat,
      lng,
      methodType,
      isMethodeSchool,
    })
  }

  return schools
}
