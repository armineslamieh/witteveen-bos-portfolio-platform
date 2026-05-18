import NL from '../assets/flags/NL.svg'
import SG from '../assets/flags/SG.svg'
import ID from '../assets/flags/ID.svg'
import BE from '../assets/flags/BE.svg'
import LV from '../assets/flags/LV.svg'
import PA from '../assets/flags/PA.svg'
import KZ from '../assets/flags/KZ.svg'
import GB from '../assets/flags/GB.svg'
import AE from '../assets/flags/AE.svg'

const FLAG_MAP: Record<string, string> = {
  NL,
  SG,
  ID,
  BE,
  LV,
  PA,
  KZ,
  GB,
  AE,
}

export const getFlagSrc = (isoOrCountryValue: string) => {
  // If passed an ISO code, return directly
  const iso = isoOrCountryValue.length === 2 ? isoOrCountryValue.toUpperCase() : undefined

  if (iso && FLAG_MAP[iso]) return FLAG_MAP[iso]

  // Otherwise try to find by country name mapping
  const nameToIso: Record<string, string> = {
    'Netherlands': 'NL',
    'Singapore': 'SG',
    'Indonesia': 'ID',
    'Belgium': 'BE',
    'Latvia': 'LV',
    'Panama': 'PA',
    'Kazakhstan': 'KZ',
    'United Kingdom': 'GB',
    'United Arab Emirates': 'AE',
  }

  const mapped = nameToIso[isoOrCountryValue]
  if (mapped && FLAG_MAP[mapped]) return FLAG_MAP[mapped]

  return ''
}
