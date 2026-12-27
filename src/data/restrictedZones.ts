export type RestrictedZoneSeverity = 'impound' | 'restricted';
export type RestrictedZoneArea = 'national_city' | 'chula_vista' | 'imperial_beach' | 'coronado';

export interface RestrictedZoneDef {
  id: string;
  area: RestrictedZoneArea;
  severity: RestrictedZoneSeverity;
  city: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  sourceUrl: string;
  sourceLabel: string;
}

/**
 * Approximate restricted riding and impound/confiscation risk ("no-fly") zones
 * across National City, Chula Vista, Imperial Beach, and the connected Coronado
 * bay corridor. Always obey posted street, park, and perimeter signage.
 */
export const RESTRICTED_ZONES: RestrictedZoneDef[] = [
  // National City
  {
    id: 'naval_base_sd',
    area: 'national_city',
    severity: 'impound',
    city: 'National City / San Diego',
    lat: 32.6848,
    lng: -117.1300,
    radiusMeters: 950,
    sourceUrl: 'https://www.cnic.navy.mil/regions/cnrsw/installations/navbase_san_diego.html',
    sourceLabel: 'Federal Military Property',
  },
  {
    id: 'nc_kimball_plaza',
    area: 'national_city',
    severity: 'restricted',
    city: 'National City',
    lat: 32.6780,
    lng: -117.0965,
    radiusMeters: 350,
    sourceUrl: 'https://www.nationalcityca.gov/',
    sourceLabel: 'National City Code / CVC',
  },

  // Chula Vista
  {
    id: 'chula_vista_3rd_ave',
    area: 'chula_vista',
    severity: 'restricted',
    city: 'Chula Vista',
    lat: 32.6413,
    lng: -117.0800,
    radiusMeters: 420,
    sourceUrl: 'https://www.chulavistaca.gov/',
    sourceLabel: 'CVMC Ch. 10.73',
  },
  {
    id: 'chula_vista_otay_ranch',
    area: 'chula_vista',
    severity: 'restricted',
    city: 'Chula Vista',
    lat: 32.6213,
    lng: -116.9709,
    radiusMeters: 320,
    sourceUrl: 'https://www.chulavistaca.gov/',
    sourceLabel: 'CVMC Ch. 10.73 / Private Plaza',
  },

  // Imperial Beach
  {
    id: 'nolf_imperial_beach',
    area: 'imperial_beach',
    severity: 'impound',
    city: 'Imperial Beach',
    lat: 32.5633,
    lng: -117.1117,
    radiusMeters: 800,
    sourceUrl: 'https://www.cnic.navy.mil/regions/cnrsw/installations/navbase_coronado.html',
    sourceLabel: 'Active Navy Airfield',
  },
  {
    id: 'ib_pier_boardwalk',
    area: 'imperial_beach',
    severity: 'restricted',
    city: 'Imperial Beach',
    lat: 32.5796,
    lng: -117.1349,
    radiusMeters: 260,
    sourceUrl: 'https://www.imperialbeachca.gov/',
    sourceLabel: 'IB Municipal Code',
  },
  {
    id: 'tijuana_estuary_border',
    area: 'imperial_beach',
    severity: 'restricted',
    city: 'Imperial Beach / Border',
    lat: 32.5533,
    lng: -117.1300,
    radiusMeters: 850,
    sourceUrl: 'https://www.parks.ca.gov/?page_id=664',
    sourceLabel: 'CA State Parks / Border Area',
  },

  // Connected North Corridor (Coronado via Silver Strand)
  {
    id: 'nab_coronado',
    area: 'coronado',
    severity: 'impound',
    city: 'Coronado',
    lat: 32.6755,
    lng: -117.1606,
    radiusMeters: 700,
    sourceUrl: 'https://www.cnic.navy.mil/regions/cnrsw/installations/navbase_coronado.html',
    sourceLabel: 'Federal Military Property',
  },
  {
    id: 'coronado_promenade',
    area: 'coronado',
    severity: 'restricted',
    city: 'Coronado',
    lat: 32.6809,
    lng: -117.1784,
    radiusMeters: 380,
    sourceUrl: 'https://www.coronado.ca.us/',
    sourceLabel: 'Coronado Municipal Code',
  },
];
