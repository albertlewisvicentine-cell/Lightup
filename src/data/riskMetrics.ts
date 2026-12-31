import type { LangCode } from '../types.ts';

export type RiskScope = 'national' | 'county' | 'impound';

export interface BarSeriesPoint {
  label: string;
  value: number;
  unit?: string;
}

export interface RiskStatCard {
  metric: string;
  label: Record<LangCode, string>;
  context: Record<LangCode, string>;
  sourceLabel: string;
  sourceUrl: string;
}

export interface BehaviorFactor {
  id: string;
  title: Record<LangCode, string>;
  pattern: Record<LangCode, string>;
  risk: Record<LangCode, string>;
  prevention: Record<LangCode, string>;
}

/**
 * Grounded public data compiled from:
 * - U.S. CPSC National Electronic Injury Surveillance System (NEISS), 2017–2024
 * - San Diego County Emergency Department & Trauma Center reports (2024)
 * - Rady Children's Hospital pediatric e-bike trauma tracking (2021–2025)
 * - California Assembly Bill 875 & Chula Vista Municipal Code Ch. 10.73 (2025)
 */
export const CPSC_EBIKE_ED_SERIES: BarSeriesPoint[] = [
  { label: '2022', value: 26800 },
  { label: '2023', value: 37600 },
  { label: '2024', value: 59200 },
];

export const CPSC_ALL_MICROMOBILITY_SERIES: BarSeriesPoint[] = [
  { label: '2017', value: 37300 },
  { label: '2024', value: 149100 },
];

export const RADY_PEDIATRIC_TRAUMA_SERIES: BarSeriesPoint[] = [
  { label: '2021', value: 3 },
  { label: '2025', value: 262 },
];

export const RISK_STATS_BY_SCOPE: Record<RiskScope, RiskStatCard[]> = {
  national: [
    {
      metric: '+120.9%',
      label: {
        en: 'U.S. e-bike ER visits (2022–2024)',
        es: 'Visitas a urgencias por e-bike en EE. UU.',
        tl: 'Pagbisita sa ER dahil sa e-bike sa U.S.',
      },
      context: {
        en: 'Estimated visits rose from 26,800 in 2022 to 59,200 in 2024 across CPSC hospitals.',
        es: 'De 26,800 visitas estimadas en 2022 a 59,200 en 2024 según hospitales de la CPSC.',
        tl: 'Tumaas mula 26,800 noong 2022 tungo sa 59,200 noong 2024 ayon sa CPSC.',
      },
      sourceLabel: 'U.S. CPSC NEISS',
      sourceUrl: 'https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Micromobility-Information-Center',
    },
    {
      metric: '149,100',
      label: {
        en: 'All micromobility ER visits (2024)',
        es: 'Total de urgencias por micromovilidad (2024)',
        tl: 'Kabuuang ER visits sa micromobility (2024)',
      },
      context: {
        en: 'Up from 37,300 in 2017 (~698,500 cumulative visits across 2017–2024).',
        es: 'Desde 37,300 en 2017 (~698,500 visitas acumuladas entre 2017 y 2024).',
        tl: 'Mula 37,300 noong 2017 (~698,500 kabuuang pagbisita mula 2017–2024).',
      },
      sourceLabel: 'U.S. CPSC Report',
      sourceUrl: 'https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Micromobility-Information-Center',
    },
    {
      metric: '20.5%',
      label: {
        en: 'Involved motor vehicle collisions',
        es: 'Involucraron choque con automóvil',
        tl: 'Kinasangkutan ng banggaan sa sasakyan',
      },
      context: {
        en: 'Over 18% of injuries also involved head or neck trauma, heavily linked to skipped helmets.',
        es: 'Más del 18% fueron traumas de cabeza o cuello, asociados al no uso de casco.',
        tl: 'Mahigit 18% ang pinsala sa ulo o leeg, kadalasang walang suot na helmet.',
      },
      sourceLabel: 'CPSC / CDC Analysis',
      sourceUrl: 'https://www.cdc.gov/',
    },
  ],
  county: [
    {
      metric: '865',
      label: {
        en: 'San Diego County ER visits (2024)',
        es: 'Visitas a urgencias en el condado (2024)',
        tl: 'ER visits sa San Diego County (2024)',
      },
      context: {
        en: 'Recorded e-bike emergency department visits across San Diego County hospitals in 2024.',
        es: 'Visitas registradas por accidentes de e-bike en hospitales de San Diego County en 2024.',
        tl: 'Naitalang pagbisita sa ER sa mga ospital ng San Diego County noong 2024.',
      },
      sourceLabel: 'KPBS / County Health',
      sourceUrl: 'https://www.kpbs.org/',
    },
    {
      metric: '186',
      label: {
        en: 'Local hospitalizations (2024)',
        es: 'Hospitalizaciones locales (2024)',
        tl: 'Lokal na na-ospital (2024)',
      },
      context: {
        en: 'Trauma centers also logged 294 severe e-bike injuries in 2024 (+54% over 2023).',
        es: 'Los centros de trauma registraron 294 lesiones graves en 2024 (+54% frente a 2023).',
        tl: '294 malulubhang pinsala sa trauma centers noong 2024 (+54% kumpara sa 2023).',
      },
      sourceLabel: 'San Diego Trauma Data',
      sourceUrl: 'https://inewsource.org/',
    },
    {
      metric: '3 → 262',
      label: {
        en: 'Pediatric trauma cases (2021 → 2025)',
        es: 'Traumas pediátricos (2021 → 2025)',
        tl: 'Pediatric trauma cases (2021 → 2025)',
      },
      context: {
        en: 'Annual youth e-bike trauma activations at Rady Children’s Hospital, peaking around ages 11–14.',
        es: 'Casos anuales en Rady Children’s Hospital, concentrados entre los 11 y 14 años.',
        tl: 'Mga kaso bawat taon sa Rady Children’s Hospital, pinakamarami sa edad 11–14.',
      },
      sourceLabel: 'SD County News Center',
      sourceUrl: 'https://www.countynewscenter.com/',
    },
  ],
  impound: [
    {
      metric: '48 hr',
      label: {
        en: 'Minimum impound hold (CA AB 875)',
        es: 'Retención mínima en corralón (AB 875)',
        tl: 'Minimum na impound hold (CA AB 875)',
      },
      context: {
        en: 'Applies to unlicensed out-of-class "e-motos" over 20 mph and Class 3 riders under age 16.',
        es: 'Aplica a "e-motos" fuera de clase sin licencia y a menores de 16 en e-bikes Clase 3.',
        tl: 'Para sa out-of-class "e-motos" na walang lisensya at Class 3 rider na wala pang 16.',
      },
      sourceLabel: 'CA LegInfo — AB 875',
      sourceUrl: 'https://leginfo.legislature.ca.gov/',
    },
    {
      metric: '16+ yrs',
      label: {
        en: 'Minimum legal age for Class 3',
        es: 'Edad mínima legal para Clase 3',
        tl: 'Minimum na edad para sa Class 3',
      },
      context: {
        en: 'Class 3 pedal-assist (up to 28 mph) requires a helmet for riders of all ages and prohibits sidewalk riding.',
        es: 'Clase 3 (hasta 28 mph) exige casco a cualquier edad y prohíbe circular por banquetas.',
        tl: 'Kailangan ng helmet sa lahat ng edad at bawal sa bangketa ang Class 3 (hanggang 28 mph).',
      },
      sourceLabel: 'CA DMV',
      sourceUrl: 'https://www.dmv.ca.gov/portal/handbook/motorcycle-handbook/two-wheel-vehicle-operation/',
    },
    {
      metric: '$25–$250',
      label: {
        en: 'Local municipal citation range',
        es: 'Rango local de multas municipales',
        tl: 'Lokal na multa ng lungsod',
      },
      context: {
        en: 'Chula Vista enacted stricter e-bike rules (Aug 2025); tow/storage fees and safety courses may apply on release.',
        es: 'Chula Vista endureció normas en agosto 2025; se suman grúa, almacenaje y curso de seguridad.',
        tl: 'Mas mahigpit na ordinansa sa Chula Vista (Ago 2025); may dagdag na tow fee at safety course.',
      },
      sourceLabel: 'Chula Vista CVMC 10.73',
      sourceUrl: 'https://www.chulavistaca.gov/',
    },
  ],
};

export const CONSUMER_BEHAVIOR_FACTORS: BehaviorFactor[] = [
  {
    id: 'emoto_confusion',
    title: {
      en: 'Buying "e-motos" marketed as e-bikes',
      es: 'Comprar "e-motos" anunciadas como e-bikes',
      tl: 'Pagbili ng "e-moto" na ibinibenta bilang e-bike',
    },
    pattern: {
      en: 'Families order high-power throttle bikes online without checking pedal-assist class labels (Class 1–3) or wattage limits.',
      es: 'Familias compran bicicletas eléctricas potentes en línea sin verificar la etiqueta Clase 1–3 ni el límite de potencia.',
      tl: 'Bumibili online ng malalakas na throttle bike nang hindi sinusuri ang Class 1–3 label o limitasyon sa motor.',
    },
    risk: {
      en: 'Out-of-class devices travel at motorcycle speeds without registration, driving severe fractures and flatbed AB 875 impounds.',
      es: 'Superan velocidades legales sin registro ni seguro, causando fracturas graves e incautaciones bajo AB 875.',
      tl: 'Mabilis pa sa legal na limitasyon at walang rehistro—sanhi ng malalang bali at pag-impound sa ilalim ng AB 875.',
    },
    prevention: {
      en: 'Verify a permanent Class 1, 2, or 3 sticker (≤750W, working pedals) and UL 2849 certification before buying.',
      es: 'Verifique la etiqueta permanente Clase 1, 2 o 3 (≤750W, pedales funcionales) y certificación UL 2849 antes de comprar.',
      tl: 'Tiyakin ang permanenteng Class 1, 2, o 3 sticker (≤750W, gumaganang pedal) at UL 2849 bago bumili.',
    },
  },
  {
    id: 'youth_helmets_passengers',
    title: {
      en: 'Skipping helmets & carrying passengers',
      es: 'No usar casco o llevar pasajeros extra',
      tl: 'Hindi pagsuot ng helmet at pagsasakay ng pasahero',
    },
    pattern: {
      en: 'Teens ages 11–14 frequently share heavy e-bikes built for one rider or wear unbuckled helmets on short school runs.',
      es: 'Jóvenes de 11 a 14 años comparten e-bikes para una sola persona o viajan con cascos sueltos en trayectos cortos.',
      tl: 'Ang mga kabataang edad 11–14 ay madalas mag-angkas o hindi maayos na isinusuot ang helmet sa maikling biyahe.',
    },
    risk: {
      en: 'Extra weight lengthens stopping distances and amplifies head/neck injuries, which account for over 18% of ER visits.',
      es: 'El peso extra alarga el frenado y multiplica traumas de cabeza y cuello (más del 18% de urgencias).',
      tl: 'Humahaba ang pagpreno sa dagdag na bigat at tumataas ang pinsala sa ulo at leeg (mahigit 18% ng ER visits).',
    },
    prevention: {
      en: 'Use the 2-2-2 helmet strap check every ride and only carry passengers on factory-rated cargo/passenger seats.',
      es: 'Aplique la regla 2-2-2 del casco siempre y lleve pasajero solo en asientos diseñados de fábrica.',
      tl: 'Gawin ang 2-2-2 helmet check sa bawat biyahe at magsakay lamang kung may opisyal na upuan ang bike.',
    },
  },
  {
    id: 'sidewalk_speed',
    title: {
      en: 'High speed on sidewalks & driveways',
      es: 'Alta velocidad en banquetas y salidas',
      tl: 'Mabilis na pagpapatakbo sa bangketa at driveway',
    },
    pattern: {
      en: 'Riders bypass busy arterials like Palm Ave, Highland Ave, or Third Ave by riding quickly on business sidewalks.',
      es: 'Algunos ciclistas evitan avenidas ocupadas usando banquetas comerciales a gran velocidad.',
      tl: 'Umiiwas ang ilang rider sa abalang kalsada sa pamamagitan ng mabilis na pagsakay sa bangketa ng negosyo.',
    },
    risk: {
      en: 'Drivers backing out of driveways do not expect 20+ mph movement on sidewalks, raising crash and citation risk.',
      es: 'Los autos que salen de cocheras no esperan vehículos a 20+ mph en la banqueta, elevando choques y multas.',
      tl: 'Hindi inaasahan ng mga driver sa driveway ang 20+ mph sa bangketa, kaya tumataas ang banggaan at multa.',
    },
    prevention: {
      en: 'Use marked bike lanes and Bayshore/Sweetwater connectors; dismount and walk inside business-district plazas.',
      es: 'Use carriles ciclistas y conectores Bayshore/Sweetwater; baje y camine en zonas comerciales peatonales.',
      tl: 'Gamitin ang bike lane at Bayshore/Sweetwater connectors; bumaba at maglakad sa business-district sidewalks.',
    },
  },
];
