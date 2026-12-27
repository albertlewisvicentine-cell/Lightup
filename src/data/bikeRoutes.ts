export type SouthBayArea = 'national_city' | 'chula_vista' | 'imperial_beach' | 'connector';

export interface BikeRouteDef {
  id: string;
  area: SouthBayArea;
  color: string;
  dashed?: boolean;
  path: Array<{ lat: number; lng: number }>;
  distanceLabel: string;
  surfaceLabel: 'protected_path' | 'mixed_lane' | 'connector';
}

/**
 * Common South Bay bicycle corridors separated by city (National City,
 * Chula Vista, Imperial Beach) plus the key inter-city connector links.
 * Coordinates are grounded in verified transit stations, parks, and
 * trailhead intersections returned via search grounding.
 */
export const BIKE_ROUTES: BikeRouteDef[] = [
  // National City
  {
    id: 'nc_harbor_civic',
    area: 'national_city',
    color: '#0284c7',
    distanceLabel: '2.6 mi',
    surfaceLabel: 'mixed_lane',
    path: [
      { lat: 32.6848, lng: -117.1300 }, // 32nd St / Naval Base perimeter
      { lat: 32.6784, lng: -117.0990 }, // Civic Center Drive
      { lat: 32.6623, lng: -117.1074 }, // 24th Street Station
      { lat: 32.6506, lng: -117.1111 }, // Pepper Park waterfront
    ],
  },
  {
    id: 'nc_sweetwater_plaza',
    area: 'national_city',
    color: '#0369a1',
    distanceLabel: '3.1 mi',
    surfaceLabel: 'protected_path',
    path: [
      { lat: 32.6781, lng: -117.0992 }, // Highland Ave & Plaza Blvd
      { lat: 32.6596, lng: -117.0939 }, // Sweetwater Square / Highland corridor
      { lat: 32.6560, lng: -117.0658 }, // Westfield Plaza Bonita
      { lat: 32.6535, lng: -117.0620 }, // Sweetwater Bikeway East trailhead
    ],
  },

  // Chula Vista
  {
    id: 'cv_bayfront_marina',
    area: 'chula_vista',
    color: '#0f766e',
    distanceLabel: '1.9 mi',
    surfaceLabel: 'protected_path',
    path: [
      { lat: 32.6390, lng: -117.0991 }, // Bayfront / E St Station
      { lat: 32.6335, lng: -117.0980 }, // Chula Vista Marina
      { lat: 32.6278, lng: -117.1083 }, // Main St & Bay Blvd
      { lat: 32.6256, lng: -117.1064 }, // Bayside Park
      { lat: 32.6223, lng: -117.1001 }, // Bayfront Park
    ],
  },
  {
    id: 'cv_third_ave_e_st',
    area: 'chula_vista',
    color: '#0d9488',
    distanceLabel: '1.7 mi',
    surfaceLabel: 'mixed_lane',
    path: [
      { lat: 32.6432, lng: -117.0807 }, // Third Ave & H St
      { lat: 32.6413, lng: -117.0800 }, // Third Ave Village
      { lat: 32.6421, lng: -117.0925 }, // E St & Broadway
      { lat: 32.6390, lng: -117.0991 }, // Bayfront / E St Station
    ],
  },
  {
    id: 'cv_transit_spine',
    area: 'chula_vista',
    color: '#115e59',
    distanceLabel: '2.1 mi',
    surfaceLabel: 'mixed_lane',
    path: [
      { lat: 32.6390, lng: -117.0991 }, // Bayfront / E St Station
      { lat: 32.6295, lng: -117.0950 }, // H Street Station
      { lat: 32.6155, lng: -117.0900 }, // Palomar Street Station
    ],
  },

  // Imperial Beach
  {
    id: 'ib_palm_seacoast',
    area: 'imperial_beach',
    color: '#4f46e5',
    distanceLabel: '3.2 mi',
    surfaceLabel: 'mixed_lane',
    path: [
      { lat: 32.5841, lng: -117.0838 }, // Palm Ave & Hollister St
      { lat: 32.5857, lng: -117.1166 }, // 9th St & Palm Ave
      { lat: 32.5857, lng: -117.1197 }, // 7th St & Palm Ave
      { lat: 32.5807, lng: -117.1332 }, // IB Blvd & Seacoast Dr
      { lat: 32.5796, lng: -117.1349 }, // Imperial Beach Pier
    ],
  },
  {
    id: 'ib_silver_strand',
    area: 'imperial_beach',
    color: '#4338ca',
    distanceLabel: '7.5 mi',
    surfaceLabel: 'protected_path',
    path: [
      { lat: 32.5857, lng: -117.1197 }, // 7th St & Palm Ave (IB trailhead)
      { lat: 32.6363, lng: -117.1428 }, // Silver Strand State Beach
      { lat: 32.6809, lng: -117.1784 }, // Coronado shore edge
    ],
  },

  // Inter-City Connectors (How All 3 Areas Connect)
  {
    id: 'conn_nc_to_cv',
    area: 'connector',
    color: '#7c3aed',
    dashed: true,
    distanceLabel: '3.6 mi',
    surfaceLabel: 'connector',
    path: [
      { lat: 32.6535, lng: -117.0620 }, // Sweetwater Bikeway East (Plaza Bonita)
      { lat: 32.6596, lng: -117.1034 }, // Sweetwater Rd & 24th St
      { lat: 32.6506, lng: -117.1111 }, // Pepper Park (National City)
      { lat: 32.6365, lng: -117.1140 }, // Sweetwater River mouth
      { lat: 32.6390, lng: -117.0991 }, // Bayfront / E St Station (Chula Vista)
    ],
  },
  {
    id: 'conn_cv_to_ib',
    area: 'connector',
    color: '#9333ea',
    dashed: true,
    distanceLabel: '3.9 mi',
    surfaceLabel: 'connector',
    path: [
      { lat: 32.6223, lng: -117.1001 }, // Bayfront Park (Chula Vista)
      { lat: 32.6155, lng: -117.0900 }, // Palomar St Station (Chula Vista)
      { lat: 32.5841, lng: -117.0838 }, // Palm Ave & Hollister (IB entry)
      { lat: 32.5857, lng: -117.1166 }, // 9th St & Palm Ave (Imperial Beach)
    ],
  },
  {
    id: 'conn_ib_estuary',
    area: 'connector',
    color: '#6d28d9',
    dashed: true,
    distanceLabel: '3.4 mi',
    surfaceLabel: 'connector',
    path: [
      { lat: 32.5857, lng: -117.1166 }, // 9th St & Palm Ave (IB)
      { lat: 32.5841, lng: -117.0838 }, // Hollister & Palm Ave corridor
      { lat: 32.5533, lng: -117.1300 }, // Tijuana River Estuary perimeter
    ],
  },
];

export const AREA_VIEWPORTS: Record<SouthBayArea | 'all', { lat: number; lng: number; zoom: number }> = {
  all: { lat: 32.625, lng: -117.095, zoom: 12 },
  national_city: { lat: 32.668, lng: -117.098, zoom: 13 },
  chula_vista: { lat: 32.631, lng: -117.085, zoom: 13 },
  imperial_beach: { lat: 32.583, lng: -117.117, zoom: 13 },
  connector: { lat: 32.615, lng: -117.105, zoom: 12 },
};
