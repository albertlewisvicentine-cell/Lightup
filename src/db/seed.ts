import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  announcements,
  announcementTranslations,
  contentItems,
  hazardReports,
  qrCodes,
  scans,
  shops,
  trainingModules,
  trainingQuestions,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeedData(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      console.error('Seed check error:', err);
    });
  }
  await seedPromise;
}

async function runSeed(): Promise<void> {
  // 1. Multilingual official safety content_items
  const contentSeeds: Array<{
    key: string;
    lang: 'en' | 'es' | 'tl';
    text: string;
    sourceUrl: string;
    reviewedBy: string;
    reviewedAt: string;
    reviewDue: string;
  }> = [
    // California riding laws
    {
      key: 'law.ebike_classes',
      lang: 'en',
      text: 'California defines three e-bike classes: Class 1 (pedal-assist to 20 mph), Class 2 (throttle-assist to 20 mph), and Class 3 (pedal-assist to 28 mph; riders must be 16+ and wear a helmet).',
      sourceUrl: 'https://www.dmv.ca.gov/portal/handbook/motorcycle-handbook/two-wheel-vehicle-operation/',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'law.ebike_classes',
      lang: 'es',
      text: 'California define tres clases de bicicletas eléctricas: Clase 1 (asistencia al pedaleo hasta 20 mph), Clase 2 (acelerador hasta 20 mph) y Clase 3 (asistencia hasta 28 mph; mayores de 16 años y casco obligatorio).',
      sourceUrl: 'https://www.dmv.ca.gov/portal/handbook/motorcycle-handbook/two-wheel-vehicle-operation/',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'law.ebike_classes',
      lang: 'tl',
      text: 'May tatlong klase ng e-bike sa California: Class 1 (pedal-assist hanggang 20 mph), Class 2 (throttle hanggang 20 mph), at Class 3 (pedal-assist hanggang 28 mph; edad 16+ at kailangang magsuot ng helmet).',
      sourceUrl: 'https://www.dmv.ca.gov/portal/handbook/motorcycle-handbook/two-wheel-vehicle-operation/',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    // Helmet safety
    {
      key: 'helmet.fit_rule',
      lang: 'en',
      text: 'Riders under 18 must wear a properly fitted helmet on bicycles, scooters, and e-bikes. All Class 3 e-bike riders of any age must wear a helmet. Use the 2-2-2 check: two fingers above the brow, straps form a V under each ear, and only two fingers fit under the chin strap.',
      sourceUrl: 'https://www.chp.ca.gov/programs-services/programs/california-motorcyclist-safety/bicycle-safety',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'helmet.fit_rule',
      lang: 'es',
      text: 'Los menores de 18 años deben usar casco bien ajustado en bicicletas, patinetes y e-bikes. Todo ciclista de Clase 3 debe usar casco sin importar la edad. Regla 2-2-2: dos dedos sobre la frente, correas en V bajo las orejas y dos dedos bajo la barbilla.',
      sourceUrl: 'https://www.chp.ca.gov/programs-services/programs/california-motorcyclist-safety/bicycle-safety',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'helmet.fit_rule',
      lang: 'tl',
      text: 'Ang mga rider na wala pang 18 taong gulang ay kailangang magsuot ng maayos na helmet. Lahat ng gumagamit ng Class 3 e-bike ay obligado ring mag-helmet. Gamitin ang 2-2-2 check: dalawang daliri sa itaas ng kilay, hugis V sa ilalim ng tainga, at dalawang daliri sa baba.',
      sourceUrl: 'https://www.chp.ca.gov/programs-services/programs/california-motorcyclist-safety/bicycle-safety',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    // Sidewalk & roadway guidance
    {
      key: 'road.right_of_way',
      lang: 'en',
      text: 'Ride in the same direction as traffic, obey all stop signs and signals, and yield to pedestrians in crosswalks. Check local city ordinances in Chula Vista, National City, and Imperial Beach regarding sidewalk riding in business districts.',
      sourceUrl: 'https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/sharing-the-road/',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'road.right_of_way',
      lang: 'es',
      text: 'Circule en el mismo sentido del tráfico, respete altos y semáforos, y ceda el paso a los peatones. Consulte las ordenanzas de Chula Vista, National City e Imperial Beach sobre el uso de banquetas en zonas comerciales.',
      sourceUrl: 'https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/sharing-the-road/',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'road.right_of_way',
      lang: 'tl',
      text: 'Sumunod sa daloy ng trapiko, igalang ang mga stop sign at traffic light, at magbigay-daan sa mga pedestrian. Suriin ang lokal na ordinansa sa Chula Vista, National City, at Imperial Beach tungkol sa pagsakay sa sidewalk.',
      sourceUrl: 'https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/sharing-the-road/',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    // Visibility & night riding
    {
      key: 'night.lighting',
      lang: 'en',
      text: 'When riding after dark, California Vehicle Code requires a white front headlight visible from 300 feet, a red rear reflector (rear blinking or steady red light strongly recommended), and side/pedal reflectors.',
      sourceUrl: 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?sectionNum=21201.&lawCode=VEH',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'night.lighting',
      lang: 'es',
      text: 'De noche, el Código Vehicular de California exige una luz delantera blanca visible a 300 pies, un reflector rojo trasero (se recomienda luz roja fija o intermitente) y reflectores laterales y en pedales.',
      sourceUrl: 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?sectionNum=21201.&lawCode=VEH',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'night.lighting',
      lang: 'tl',
      text: 'Kapag madilim, kailangan sa batas ng California ang puting ilaw sa harap na nakikita mula 300 talampakan, pulang reflector sa likod (inirerekomenda ang pulang ilaw), at side/pedal reflectors.',
      sourceUrl: 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?sectionNum=21201.&lawCode=VEH',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    // Battery safety
    {
      key: 'battery.ul_charging',
      lang: 'en',
      text: 'Only use manufacturer-approved chargers and UL 2849 / UL 2271 certified battery packs. Charge away from bedrooms and exit doors, stop charging once full, and never charge a swollen, dropped, or wet battery.',
      sourceUrl: 'https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Micromobility-Information-Center',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'battery.ul_charging',
      lang: 'es',
      text: 'Use únicamente cargadores aprobados por el fabricante y baterías certificadas UL 2849 / UL 2271. Cargue lejos de dormitorios y salidas, desconecte al completar la carga y nunca cargue una batería dañada o mojada.',
      sourceUrl: 'https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Micromobility-Information-Center',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'battery.ul_charging',
      lang: 'tl',
      text: 'Gumamit lamang ng aprubadong charger at UL 2849 / UL 2271 certified na baterya. Mag-charge malayo sa pinto at kuwarto, tanggalin kapag puno na, at huwag mag-charge ng namamaga o basang baterya.',
      sourceUrl: 'https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Micromobility-Information-Center',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    // Insurance awareness
    {
      key: 'insurance.basics',
      lang: 'en',
      text: 'Standard auto insurance generally does not cover e-bike collisions. Check whether your homeowners or renters policy covers theft and liability for Class 1–3 e-bikes, or explore dedicated micro-mobility coverage.',
      sourceUrl: 'https://www.insurance.ca.gov/01-consumers/105-type/95-guides/',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'insurance.basics',
      lang: 'es',
      text: 'El seguro de auto común no suele cubrir colisiones en bicicleta eléctrica. Revise si su póliza de vivienda o alquiler incluye robo y responsabilidad civil para e-bikes Clase 1–3, o considere una póliza especializada.',
      sourceUrl: 'https://www.insurance.ca.gov/01-consumers/105-type/95-guides/',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
    {
      key: 'insurance.basics',
      lang: 'tl',
      text: 'Karaniwang hindi sakop ng auto insurance ang mga aksidente sa e-bike. Suriin kung sakop ng homeowners o renters policy ang pagnanakaw at pananagutan para sa Class 1–3 e-bikes, o isaalang-alang ang dedikadong insurance.',
      sourceUrl: 'https://www.insurance.ca.gov/01-consumers/105-type/95-guides/',
      reviewedBy: 'ClearRide Pilot Team',
      reviewedAt: '2026-12-01',
      reviewDue: '2027-06-01',
    },
  ];

  for (const item of contentSeeds) {
    await db
      .insert(contentItems)
      .values(item)
      .onConflictDoNothing({ target: [contentItems.key, contentItems.lang] });
  }

  // 2. Shops: Pilot kiosk (active/opted-in) + grounded South Bay bike shop outreach prospects (NOT official participants until opt-in)
  const existingShops = await db
    .select({ id: shops.id, slug: shops.slug, name: shops.name, address: shops.address })
    .from(shops);
  const existingBySlug = new Map(existingShops.map((s) => [s.slug, s]));

  let pilotShopId: string | null = existingBySlug.get('southbay-pilot-hub')?.id ?? null;

  if (!pilotShopId) {
    const [inserted] = await db
      .insert(shops)
      .values({
        name: 'SouthBay ClearRide Pilot Kiosk',
        slug: 'southbay-pilot-hub',
        city: 'Chula Vista',
        languages: ['en', 'es', 'tl'],
        status: 'active',
        listingOptIn: true,
        optedInAt: new Date(),
      })
      .onConflictDoNothing()
      .returning({ id: shops.id });
    pilotShopId = inserted?.id ?? null;
  }

  const outreachShopSeeds: Array<{
    name: string;
    slug: string;
    address: string;
    city: string;
    phone: string | null;
    website: string | null;
    languages: Array<'en' | 'es' | 'tl'>;
  }> = [
    // National City
    {
      name: 'The Twisted Spoke',
      slug: 'the-twisted-spoke-national-city',
      address: '2720 E Plaza Blvd, Suite P, National City, CA 91950',
      city: 'National City',
      phone: '(619) 512-1181',
      website: 'https://thetwistedspoke.com',
      languages: ['en', 'es'],
    },
    {
      name: 'Walmart Supercenter (Bike Dept.)',
      slug: 'walmart-bike-dept-national-city',
      address: '1200 Highland Ave, National City, CA 91950',
      city: 'National City',
      phone: '(619) 336-0395',
      website: 'https://www.walmart.com',
      languages: ['en', 'es', 'tl'],
    },
    // Chula Vista
    {
      name: 'Bicycle Warehouse (Chula Vista)',
      slug: 'bicycle-warehouse-chula-vista-prospect',
      address: '3513 Main St, Chula Vista, CA 91911',
      city: 'Chula Vista',
      phone: '(619) 498-4900',
      website: 'https://bicyclewarehouse.com',
      languages: ['en', 'es'],
    },
    {
      name: 'Edge Cycle',
      slug: 'edge-cycle-chula-vista',
      address: '851 Showroom Pl, Unit 107, Chula Vista, CA 91914',
      city: 'Chula Vista',
      phone: '(619) 431-3724',
      website: 'https://edge-cycle.com',
      languages: ['en', 'es'],
    },
    {
      name: 'Riding 5 (Chula Vista)',
      slug: 'riding-5-chula-vista',
      address: 'Broadway, Chula Vista, CA 91911',
      city: 'Chula Vista',
      phone: '(619) 879-5941',
      website: 'https://riding5.com',
      languages: ['en', 'es'],
    },
    // Imperial Beach
    {
      name: 'IB Bikes',
      slug: 'ib-bikes-imperial-beach',
      address: '10 Evergreen Ave, Unit D, Imperial Beach, CA 91932',
      city: 'Imperial Beach',
      phone: '(619) 227-7734',
      website: 'https://ibbikes.com',
      languages: ['en', 'es'],
    },
    {
      name: 'The Bicycle Parlor (Mobile Bike Shop)',
      slug: 'the-bicycle-parlor-mobile',
      address: 'Mobile service — Imperial Beach, Chula Vista & South Bay',
      city: 'Imperial Beach',
      phone: null,
      website: 'https://thebicycleparlor.com',
      languages: ['en', 'es'],
    },
    {
      name: '2 Wheels Cycling Boutique',
      slug: '2-wheels-cycling-boutique-ib',
      address: '536 13th St, Ste 8, Imperial Beach, CA 91932',
      city: 'Imperial Beach',
      phone: '(619) 621-6007',
      website: null,
      languages: ['en'],
    },
    // Nearby / Serving All 3 Areas
    {
      name: 'Trek Bicycle South Bay',
      slug: 'trek-south-bay-prospect',
      address: '3901 Bonita Rd, Bonita, CA 91902',
      city: 'Bonita',
      phone: '(619) 216-9123',
      website: 'https://www.trekbikes.com',
      languages: ['en', 'es'],
    },
  ];

  for (const prospect of outreachShopSeeds) {
    const existing = existingBySlug.get(prospect.slug);
    if (!existing) {
      await db
        .insert(shops)
        .values({
          name: prospect.name,
          slug: prospect.slug,
          address: prospect.address,
          city: prospect.city,
          phone: prospect.phone,
          website: prospect.website,
          languages: prospect.languages,
          status: 'invited',
          listingOptIn: false,
        })
        .onConflictDoNothing();
    } else if (!existing.address || existing.name.includes('Outreach Example')) {
      // Backfill grounded contact metadata without overwriting manual status/listingOptIn changes
      await db
        .update(shops)
        .set({
          name: prospect.name,
          address: prospect.address,
          city: prospect.city,
          phone: prospect.phone,
          website: prospect.website,
          languages: prospect.languages,
        })
        .where(eq(shops.id, existing.id));
    }
  }

  // 3. Seed QR codes & anonymous sample scans for pilot kiosk
  if (pilotShopId) {
    const qrDefs = [
      { slug: 'pilot-ebike', label: 'Countertop Display — E-Bike Onboarding', category: 'e-bike', defaultLang: 'en' as const },
      { slug: 'pilot-helmet', label: 'Helmet Fit Card — Family Checkout', category: 'kids', defaultLang: 'es' as const },
      { slug: 'pilot-general', label: 'Bayshore Law Guide — Poster', category: 'general', defaultLang: 'tl' as const },
    ];

    for (const def of qrDefs) {
      const existing = await db.select({ id: qrCodes.id }).from(qrCodes).where(eq(qrCodes.slug, def.slug));
      let qrId = existing[0]?.id;
      if (!qrId) {
        const [created] = await db
          .insert(qrCodes)
          .values({
            shopId: pilotShopId,
            slug: def.slug,
            label: def.label,
            category: def.category,
            defaultLang: def.defaultLang,
            targetPath: '/start',
            active: true,
          })
          .onConflictDoNothing()
          .returning({ id: qrCodes.id });
        qrId = created?.id;
        if (qrId) {
          const sampleScans: Array<{ qrId: string; lang: 'en' | 'es' | 'tl'; device: string; referrerKind: string }> =
            def.slug === 'pilot-ebike'
              ? [
                  { qrId, lang: 'en', device: 'mobile', referrerKind: 'qr' },
                  { qrId, lang: 'es', device: 'mobile', referrerKind: 'qr' },
                  { qrId, lang: 'en', device: 'mobile', referrerKind: 'qr' },
                  { qrId, lang: 'tl', device: 'desktop', referrerKind: 'direct' },
                ]
              : [
                  { qrId, lang: def.defaultLang, device: 'mobile', referrerKind: 'qr' },
                  { qrId, lang: 'en', device: 'mobile', referrerKind: 'qr' },
                ];
          await db.insert(scans).values(sampleScans);
        }
      }
    }

    // Seed published announcement with translations
    const existingAnn = await db.select({ id: announcements.id }).from(announcements).limit(1);
    if (existingAnn.length === 0) {
      const [ann] = await db
        .insert(announcements)
        .values({
          shopId: pilotShopId,
          status: 'published',
          startsAt: new Date(),
          reviewNote: 'Pilot orientation announcement approved.',
        })
        .returning({ id: announcements.id });
      if (ann) {
        await db.insert(announcementTranslations).values([
          {
            announcementId: ann.id,
            lang: 'en',
            title: 'Free Helmet Fit Check & Quick Law Briefing',
            body: 'Scan any ClearRide QR card at participating pilot stations for California Class 1–3 e-bike guidance, battery charging checklists, and South Bay corridor alerts.',
          },
          {
            announcementId: ann.id,
            lang: 'es',
            title: 'Revisión de Casco y Guía Rápida de Leyes',
            body: 'Escanee cualquier tarjeta QR ClearRide en los puntos piloto para consultar la guía de bicicletas eléctricas Clase 1–3 en California y alertas locales de South Bay.',
          },
          {
            announcementId: ann.id,
            lang: 'tl',
            title: 'Libreng Pagsuri ng Helmet at Gabay sa Batas',
            body: 'I-scan ang anumang ClearRide QR card sa mga pilot station para sa gabay sa California Class 1–3 e-bike, tamang pag-charge ng baterya, at mga lokal na abiso sa South Bay.',
          },
        ]);
      }
    }
  }

  // 4. Seed pilot community hazard reports (generic public corridors, clearly labeled)
  const existingHazards = await db.select({ count: sql<number>`count(*)::int` }).from(hazardReports);
  if ((existingHazards[0]?.count ?? 0) === 0) {
    await db.insert(hazardReports).values([
      {
        title: 'Temporary lane narrowing near Bayshore Bikeway segment',
        description: 'Pilot sample notice: watch for construction cones and reduced shoulder width along the Chula Vista bayfront corridor. Disembark or yield where marked.',
        category: 'construction',
        city: 'Chula Vista',
        locationLabel: 'Bayfront / J Street Corridor',
        lat: 32.6264,
        lng: -117.0992,
        lang: 'en',
        status: 'published',
        severity: 'moderate',
        reporterName: 'ClearRide Pilot Coordinator',
      },
      {
        title: 'Evening lighting inspection requested on Civic Center path',
        description: 'Pilot sample alert: reduced visibility reported after sunset between streetlamps. Riders are strongly encouraged to use a 300-foot front white light and rear red light.',
        category: 'alert',
        city: 'National City',
        locationLabel: 'National City Marina Corridor',
        lat: 32.6681,
        lng: -117.1056,
        lang: 'en',
        status: 'published',
        severity: 'moderate',
        reporterName: 'Community Volunteer',
      },
      {
        title: 'Coastal crosswind & sand drift caution',
        description: 'Pilot sample notice: blowing sand can accumulate along oceanfront multi-use path turns near Seacoast Drive. Slow down before braking.',
        category: 'hazard',
        city: 'Imperial Beach',
        locationLabel: 'Seacoast Drive Coastal Path',
        lat: 32.5797,
        lng: -117.1319,
        lang: 'en',
        status: 'published',
        severity: 'low',
        reporterName: 'South Bay Rider Feedback',
      },
      {
        title: 'Pothole near crosswalk approach awaiting review',
        description: 'Submitted sample report demonstrating the community moderation queue prior to map publication.',
        category: 'hazard',
        city: 'Chula Vista',
        locationLabel: 'Third Avenue & E Street',
        lat: 32.6368,
        lng: -117.0794,
        lang: 'en',
        status: 'pending',
        severity: 'high',
        reporterName: 'Resident Submission',
      },
    ]);
  }

  // 5. Seed retail employee training modules & quiz questions
  const moduleSeeds = [
    {
      titleKey: 'E-Bike Class Identification (CA DMV)',
      sortOrder: 1,
      questions: [
        {
          promptKey: 'Which e-bike class requires riders of all ages in California to wear a helmet and be at least 16 years old?',
          options: [
            { key: 'Class 1 (20 mph pedal-assist)', correct: false },
            { key: 'Class 2 (20 mph throttle-assist)', correct: false },
            { key: 'Class 3 (28 mph pedal-assist)', correct: true },
          ],
        },
        {
          promptKey: 'What is the maximum assisted speed for Class 1 and Class 2 e-bikes in California?',
          options: [
            { key: '20 mph', correct: true },
            { key: '28 mph', correct: false },
            { key: '35 mph', correct: false },
          ],
        },
      ],
    },
    {
      titleKey: 'Point-of-Sale Battery & Night Visibility Safety',
      sortOrder: 2,
      questions: [
        {
          promptKey: 'Which safety certification should staff highlight when reviewing lithium-ion e-bike electrical systems?',
          options: [
            { key: 'UL 2849 / UL 2271', correct: true },
            { key: 'EPA Tier 4', correct: false },
            { key: 'FCC Part 90', correct: false },
          ],
        },
        {
          promptKey: 'Under California Vehicle Code, how far ahead must a front white headlight be visible when riding after dark?',
          options: [
            { key: '50 feet', correct: false },
            { key: '150 feet', correct: false },
            { key: '300 feet', correct: true },
          ],
        },
      ],
    },
    {
      titleKey: 'ClearRide Retail Listing & Opt-In Policy',
      sortOrder: 3,
      questions: [
        {
          promptKey: 'When is a bicycle retailer publicly listed as an official participating partner on SouthBay ClearRide?',
          options: [
            { key: 'Automatically upon outreach email', correct: false },
            { key: 'Only after explicitly opting in to participate', correct: true },
            { key: 'After any customer scans a brochure', correct: false },
          ],
        },
      ],
    },
  ];

  for (const mod of moduleSeeds) {
    let modRow = (
      await db.select({ id: trainingModules.id }).from(trainingModules).where(eq(trainingModules.titleKey, mod.titleKey))
    )[0];
    if (!modRow) {
      const [inserted] = await db
        .insert(trainingModules)
        .values({ titleKey: mod.titleKey, sortOrder: mod.sortOrder })
        .onConflictDoNothing()
        .returning({ id: trainingModules.id });
      modRow = inserted;
    }
    if (modRow) {
      for (let i = 0; i < mod.questions.length; i++) {
        const q = mod.questions[i];
        await db
          .insert(trainingQuestions)
          .values({
            moduleId: modRow.id,
            promptKey: q.promptKey,
            options: q.options,
            sortOrder: i + 1,
          })
          .onConflictDoNothing({ target: trainingQuestions.promptKey });
      }
    }
  }
}
