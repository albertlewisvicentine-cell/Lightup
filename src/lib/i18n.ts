import type { LangCode } from '../types.ts';

export const LANG_LABELS: Record<LangCode, string> = {
  en: 'English',
  es: 'Español',
  tl: 'Tagalog',
};

export interface UiStrings {
  nav: {
    hub: string;
    map: string;
    kits: string;
    docs: string;
    portal: string;
    signIn: string;
    signOut: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    communities: string;
  };
  stats: {
    scans: string;
    qrCodes: string;
    alerts: string;
    kits: string;
  };
  pillars: {
    heading: string;
    subheading: string;
    sourceLabel: string;
    reviewedPrefix: string;
    items: Record<string, { title: string; tag: string }>;
  };
  announcements: {
    heading: string;
    empty: string;
  };
  roadmap: {
    heading: string;
    disclaimer: string;
    phases: Array<{ number: string; title: string; detail: string }>;
  };
  map: {
    heading: string;
    subheading: string;
    findShopsBtn: string;
    clearShopsBtn: string;
    reportTitle: string;
    reportHint: string;
    submitBtn: string;
    submittedMsg: string;
    activeAlerts: string;
    filterAll: string;
    filterConstruction: string;
    filterHazard: string;
    filterAlert: string;
    bikeLanesToggle: string;
    restrictedToggle: string;
    legendTitle: string;
    legendDedicated: string;
    legendBikeLane: string;
    legendFriendly: string;
    legendImpoundZone: string;
    legendRestrictedZone: string;
    zonesHeading: string;
    zonesSubheading: string;
    zoneBadgeImpound: string;
    zoneBadgeRestricted: string;
    zonePenaltyLabel: string;
    zoneFocusBtn: string;
    ab875Title: string;
    ab875Body: string;
    zonesDisclaimer: string;
    zones: Record<string, { title: string; rule: string; penalty: string }>;
    routesToggle: string;
    areaAll: string;
    areaNationalCity: string;
    areaChulaVista: string;
    areaImperialBeach: string;
    areaConnectors: string;
    legendNc: string;
    legendCv: string;
    legendIb: string;
    legendConnector: string;
    routesHeading: string;
    routesSubheading: string;
    howConnectHeading: string;
    howConnectBody: string;
    routeConnectionLabel: string;
    routeSafetyLabel: string;
    surfaceProtected: string;
    surfaceMixed: string;
    surfaceConnector: string;
    routes: Record<string, { title: string; streets: string; connection: string; tip: string }>;
  };
  kits: {
    heading: string;
    subheading: string;
    downloadBtn: string;
    previewQrBtn: string;
    printBtn: string;
    items: Array<{
      id: 'countertop' | 'helmet_card' | 'law_guide' | 'poster' | 'employee_sheet';
      slug: string;
      title: string;
      description: string;
      format: string;
    }>;
  };
  docs: {
    heading: string;
    subheading: string;
    categoryLabel: string;
    categories: {
      poster: string;
      event: string;
      policy: string;
      trail: string;
    };
    uploadLabel: string;
    uploadHint: string;
    readyLabel: string;
    focusQuestionLabel: string;
    questionPlaceholder: string;
    analyzeBtn: string;
    analyzingBtn: string;
    summaryTitle: string;
    keyPointsTitle: string;
    structuredTitle: string;
    alertsTitle: string;
    followUpPlaceholder: string;
    askBtn: string;
    recentTitle: string;
    loadingHistory: string;
    emptyHistory: string;
    emptyStateTitle: string;
    emptyStateBody: string;
    selectFileError: string;
    unsupportedError: string;
    analyzeFailedError: string;
    askFailedError: string;
    networkError: string;
    offBeat: {
      heading: string;
      subheading: string;
      uploadTrailBtn: string;
      tipLabel: string;
      surfaceGravel: string;
      surfacePaved: string;
      surfaceDirt: string;
      trails: Record<
        'otay_valley' | 'sweetwater_river' | 'tijuana_estuary' | 'silver_strand',
        { title: string; description: string; tip: string }
      >;
    };
  };
  retailCard: {
    eyebrow: string;
    title: string;
    body: string;
    cta: string;
  };
  portal: {
    checkingAuth: string;
    gateTitle: string;
    gateSubtitle: string;
    signInGoogle: string;
    heading: string;
    roleLabel: string;
    roles: Record<'owner' | 'staff' | 'admin', string>;
    loadingRecords: string;
    loadError: string;
    tabs: {
      shops: string;
      qr: string;
      moderation: string;
      training: string;
      audit: string;
    };
    directory: {
      heading: string;
      subheading: string;
      consentNote: string;
      filterAll: string;
      filterNearby: string;
      badgeOptedIn: string;
      badgeOutreach: string;
      languagesLabel: string;
      empty: string;
    };
    shops: {
      colShop: string;
      colCity: string;
      colStatus: string;
      colConsent: string;
      colAction: string;
      optedIn: string;
      unlisted: string;
      pauseListing: string;
      confirmOptIn: string;
      statuses: Record<'invited' | 'active' | 'paused' | 'removed', string>;
      partnerName: string;
      shopNamePlaceholder: string;
      slug: string;
      city: string;
      addProspect: string;
      prospectAdded: string;
      optInUpdated: string;
      listedWord: string;
      unlistedWord: string;
      updateError: string;
      networkError: string;
      createError: string;
    };
    qr: {
      colQr: string;
      colStation: string;
      colScans: string;
      colLangs: string;
      colDevice: string;
      colPreview: string;
      mobShort: string;
      deskShort: string;
      testBtn: string;
      station: string;
      label: string;
      labelPlaceholder: string;
      slug: string;
      category: string;
      categories: Record<'e-bike' | 'kids' | 'general', string>;
      lang: string;
      createBtn: string;
      createdPrefix: string;
      createError: string;
    };
    moderation: {
      hazardQueueTitle: string;
      statusLabel: string;
      statuses: Record<'draft' | 'pending' | 'published' | 'rejected' | 'expired', string>;
      approvePublish: string;
      reject: string;
      hazardUpdatedPrefix: string;
      hazardError: string;
      newAnnouncementTitle: string;
      headlinePlaceholder: string;
      bodyPlaceholder: string;
      publishBtn: string;
      submitReviewBtn: string;
      announcementPublished: string;
      announcementSubmitted: string;
      announcementError: string;
      announcementsTitle: string;
      approve: string;
    };
    training: {
      completedPrefix: string;
      notCompleted: string;
      submitQuiz: string;
      scoreLabel: string;
      correctLabel: string;
      quizError: string;
      strings: Record<string, string>;
    };
    audit: {
      colTimestamp: string;
      colAction: string;
      colDetail: string;
      empty: string;
    };
  };
  footer: {
    initiative: string;
    pilotNotice: string;
    mapsNotice: string;
  };
}

export const UI_STRINGS: Record<LangCode, UiStrings> = {
  en: {
    nav: {
      hub: 'Safety Hub',
      map: 'Safety Map',
      kits: 'QR Kits',
      docs: 'Doc Analyzer',
      portal: 'Retail Portal',
      signIn: 'Sign In',
      signOut: 'Sign Out',
    },
    hero: {
      eyebrow: 'LightUp ClearRide Initiative · Community Pilot',
      title: 'Safer micro-mobility across South Bay',
      subtitle:
        'Multilingual rider laws, helmet and battery safety guides, community corridor alerts, and point-of-sale QR resources for Chula Vista, National City, and Imperial Beach.',
      primaryCta: 'Explore Safety Map',
      secondaryCta: 'Open QR Kits',
      communities: 'Serving Chula Vista · National City · Imperial Beach',
    },
    stats: {
      scans: 'Anonymous QR Scans',
      qrCodes: 'Active QR Displays',
      alerts: 'Published Map Alerts',
      kits: 'Safety Kits Downloaded',
    },
    pillars: {
      heading: 'Rider Safety & Education Pillars',
      subheading:
        'Clear, source-verified guidance in English, Español, and Tagalog built around California law and everyday street safety.',
      sourceLabel: 'Official source',
      reviewedPrefix: 'Reviewed',
      items: {
        'law.ebike_classes': { title: 'California E-Bike Classes', tag: 'Law' },
        'helmet.fit_rule': { title: 'Helmet Safety & 2-2-2 Fit', tag: 'Protection' },
        'road.right_of_way': { title: 'Sidewalk & Roadway Guidance', tag: 'Rules' },
        'night.lighting': { title: 'Visibility & Night Riding', tag: 'Lighting' },
        'battery.ul_charging': { title: 'Lithium-Ion Battery Care', tag: 'Charging' },
        'insurance.basics': { title: 'Insurance Awareness', tag: 'Coverage' },
      },
    },
    announcements: {
      heading: 'Community Safety Announcements',
      empty: 'No published announcements yet.',
    },
    roadmap: {
      heading: 'Pilot Program Roadmap',
      disclaimer:
        'Status: Community pilot and proof of concept. Retailers referenced during initial outreach (such as Bicycle Warehouse Chula Vista and Trek Bicycle South Bay) are examples of potential partners and are not listed as official participants until they explicitly opt in.',
      phases: [
        {
          number: 'Phase 1',
          title: 'Community Pilot',
          detail: 'Public multilingual hub, point-of-sale QR landing pages, retail outreach, and printable safety kits.',
        },
        {
          number: 'Phase 2',
          title: 'Community Knowledge Layer',
          detail: 'Interactive hazard map, rider-submitted corridor alerts, and moderation workflow prior to publication.',
        },
        {
          number: 'Phase 3',
          title: 'Retail Partner Portal',
          detail: 'Opt-in store profiles, multilingual announcements, employee safety training quizzes, and anonymous QR scan analytics.',
        },
      ],
    },
    map: {
      heading: 'South Bay Safety & Corridor Map',
      subheading:
        'View reviewed corridor alerts, locate nearby bicycle retailers live via Google Maps, or submit a temporary hazard for community moderation.',
      findShopsBtn: 'Search Nearby Bike Shops',
      clearShopsBtn: 'Clear Shop Pins',
      reportTitle: 'Report a Community Hazard',
      reportHint: 'Click anywhere on the map to place coordinates, or adjust manually. Submissions enter the moderation queue before publication.',
      submitBtn: 'Submit for Review',
      submittedMsg: 'Report submitted to the moderation queue for review before publication.',
      activeAlerts: 'Published Corridor Alerts',
      filterAll: 'All',
      filterConstruction: 'Construction',
      filterHazard: 'Hazards',
      filterAlert: 'Alerts',
      bikeLanesToggle: 'Bike Lanes',
      restrictedToggle: 'No-Ride & Impound Zones',
      legendTitle: 'Map Layers',
      legendDedicated: 'Dedicated bike trail',
      legendBikeLane: 'Bike lane street',
      legendFriendly: 'Bike-friendly route',
      legendImpoundZone: 'No-entry / impound risk',
      legendRestrictedZone: 'Restricted riding / fine & impound',
      zonesHeading: 'Restricted & Impoundment Risk Zones',
      zonesSubheading:
        'Approximate boundaries where e-bikes or bicycles face strict bans, fines, confiscation, or federal detainment. Select a zone to inspect it on the map.',
      zoneBadgeImpound: 'No-Entry · Impound Risk',
      zoneBadgeRestricted: 'Restricted Riding Zone',
      zonePenaltyLabel: 'Enforcement',
      zoneFocusBtn: 'View on map',
      ab875Title: 'California AB 875 — Statewide Impoundment Rule',
      ab875Body:
        'On any public road in South Bay, law enforcement may tow and impound (48-hour minimum hold plus fees) out-of-class or modified "e-motos" ridden without a valid driver’s license, as well as Class 3 e-bikes (28 mph) operated by riders under 16.',
      zonesDisclaimer: 'Zone circles indicate approximate areas. Always obey posted city, state park, and base perimeter signage.',
      zones: {
        naval_base_sd: {
          title: 'Naval Base San Diego (32nd St)',
          rule: 'Active federal military base. Public civilian bicycle and e-bike entry through base gates or shoreline perimeters is prohibited.',
          penalty: 'Detainment, citation, and confiscation/impoundment by base security.',
        },
        nc_kimball_plaza: {
          title: 'Kimball Park, Highland Ave & Plaza Blvd',
          rule: 'Crowded civic park and business-district sidewalks. Keep speeds slow or dismount in pedestrian plazas; illegally modified e-motos and reckless riding are targeted for enforcement.',
          penalty: 'Municipal/CVC citation; out-of-class or unpaid-violation vehicles may be towed and impounded (AB 875 / CVC 22651).',
        },
        nab_coronado: {
          title: 'Naval Amphibious Base Coronado',
          rule: 'Secure federal military installation. Use the Bayshore Bikeway outside the perimeter fence; never cut across base property.',
          penalty: 'Federal trespassing detainment and possible bicycle seizure.',
        },
        nolf_imperial_beach: {
          title: 'NOLF Imperial Beach (Ream Field)',
          rule: 'Active Navy helicopter airfield enclosed by a restricted perimeter fence. No civilian bike or e-bike access allowed.',
          penalty: 'Detainment and seizure of unauthorized vehicles or bikes.',
        },
        chula_vista_3rd_ave: {
          title: 'Third Avenue Business District',
          rule: 'Under Chula Vista Municipal Code Ch. 10.73, e-bikes and e-scooters are banned on business-district sidewalks. Class 3 e-bikes are barred from all city sidewalks; under-12 e-bike riders are prohibited citywide.',
          penalty: '$25–$250 fines; repeat or severe violations may result in impoundment.',
        },
        chula_vista_otay_ranch: {
          title: 'Otay Ranch Town Center Walkways',
          rule: 'Private commercial center and Chula Vista business-district sidewalk zone (CVMC Ch. 10.73). Dismount and walk e-bikes and scooters through pedestrian shopping walkways.',
          penalty: 'Private security trespass notice, $25–$250 municipal fines, and AB 875 impoundment for out-of-class e-motos.',
        },
        ib_pier_boardwalk: {
          title: 'Imperial Beach Pier & Seacoast Boardwalk',
          rule: 'Riding on the pier, boardwalk, and business-district sidewalks is prohibited—dismount and walk. Class 3 e-bikes are banned on all sidewalks and 40+ mph roadways.',
          penalty: 'Municipal citation, fine, and potential impoundment for out-of-class or repeat offenses.',
        },
        coronado_promenade: {
          title: 'Hotel del Coronado & Waterfront Promenades',
          rule: 'E-bikes and motorized devices are prohibited on boardwalks, promenades, sidewalks, parks, and beaches. Riders under 12 may not operate e-bikes in Coronado.',
          penalty: 'Citation and potential impoundment for prohibited/unclassified motorized devices.',
        },
        tijuana_estuary_border: {
          title: 'Tijuana River Estuary & Border Field Area',
          rule: 'Protected state park and international border zone. Throttle e-motos and off-trail riding on ecological habitats or hiking paths are prohibited; stay on posted multi-use roads.',
          penalty: 'State Parks/Border citations and vehicle impoundment for unauthorized motorized off-trail riding.',
        },
      },
      routesToggle: 'Common Routes & Links',
      areaAll: 'All Areas',
      areaNationalCity: 'National City',
      areaChulaVista: 'Chula Vista',
      areaImperialBeach: 'Imperial Beach',
      areaConnectors: 'How They Connect',
      legendNc: 'National City route',
      legendCv: 'Chula Vista route',
      legendIb: 'Imperial Beach route',
      legendConnector: 'Inter-city connector',
      routesHeading: 'Common Bike Routes & Inter-City Connections',
      routesSubheading:
        'Explore the most-used local riding corridors in National City, Chula Vista, and Imperial Beach separately, plus the dashed connectors that stitch all three cities together.',
      howConnectHeading: 'How All 3 Areas Connect (North → South)',
      howConnectBody:
        'National City links to Chula Vista via the Sweetwater Bikeway and Pepper Park river crossing into Bayfront / E Street. Chula Vista links to Imperial Beach via the Bayshore Bikeway / Palomar Street trolley corridor down to Palm Avenue & Hollister Street. From Imperial Beach, riders continue west to the Pier or north up the car-free Silver Strand path toward Coronado.',
      routeConnectionLabel: 'Connects to',
      routeSafetyLabel: 'Safety note',
      surfaceProtected: 'Separated path',
      surfaceMixed: 'Street bike lane',
      surfaceConnector: 'Inter-city link',
      routes: {
        nc_harbor_civic: {
          title: 'Harbor Drive & Civic Center Bayway',
          streets: '32nd St perimeter · Civic Center Dr · 24th St Station · Pepper Park',
          connection: 'Meets the Sweetwater River connector at Pepper Park heading south into Chula Vista.',
          tip: 'Stay outside Naval Base San Diego fences near 32nd St; heavy port truck traffic on Harbor Dr.',
        },
        nc_sweetwater_plaza: {
          title: 'Sweetwater Rd & Plaza Bonita Corridor',
          streets: 'Highland Ave & Plaza Blvd · Sweetwater Sq · Plaza Bonita Rd',
          connection: 'Feeds directly onto the Sweetwater Bikeway west toward Pepper Park and Bayshore.',
          tip: 'Use caution near Plaza Blvd commercial driveways and dismount inside Kimball Park plazas.',
        },
        cv_bayfront_marina: {
          title: 'Chula Vista Bayfront & Marina Parkway',
          streets: 'Bayfront / E St · Marina Pkwy · Main St & Bay Blvd · Bayside Park · Bayfront Park',
          connection: 'Receives riders from National City at E St and links south toward Palomar St & IB.',
          tip: 'Watch for temporary Bayfront construction detours near E St and H St.',
        },
        cv_third_ave_e_st: {
          title: 'Third Ave Village & E Street Connector',
          streets: 'Third Ave & H St · Third Ave Village · E St & Broadway · Bayfront / E St',
          connection: 'Bridges central Chula Vista neighborhoods directly to the Bayfront / E St trolley hub.',
          tip: 'No e-bike or scooter riding on Third Ave business-district sidewalks (CVMC Ch. 10.73).',
        },
        cv_transit_spine: {
          title: 'Bayfront – H St – Palomar Transit Spine',
          streets: 'Bayfront / E St Station · H Street Station · Palomar Street Station',
          connection: 'Direct north–south spine linking Chula Vista stations down to the IB / Palm Ave connector.',
          tip: 'Use bike lanes on surface streets; Class 3 e-bikes are prohibited on all city sidewalks.',
        },
        ib_palm_seacoast: {
          title: 'Palm Avenue & Seacoast Drive Route',
          streets: 'Palm Ave & Hollister · 9th & Palm · 7th & Palm · IB Blvd & Seacoast · Pier',
          connection: 'Main east–west entry from the Chula Vista / Bayshore connector out to the oceanfront.',
          tip: 'High vehicle volume on Palm Ave (SR-75); dismount and walk on the Pier and boardwalk.',
        },
        ib_silver_strand: {
          title: 'Silver Strand Coastal Path (IB ↔ Coronado)',
          streets: '7th St & Palm Ave · Silver Strand State Beach · Coronado waterfront',
          connection: 'Car-free northern loop leg linking Imperial Beach to Coronado and the San Diego ferry.',
          tip: 'Watch for wind/sand on the path; do not enter Naval Amphibious Base Coronado or Coronado boardwalks.',
        },
        conn_nc_to_cv: {
          title: 'Link 1: National City ↔ Chula Vista (Sweetwater / Pepper Park)',
          streets: 'Plaza Bonita trailhead · Sweetwater Rd & 24th · Pepper Park · River Mouth · E St',
          connection: 'Primary bridge between National City and the Chula Vista Bayfront.',
          tip: 'Flat river-corridor route; watch for pedestrian crossings near parks and freeway underpasses.',
        },
        conn_cv_to_ib: {
          title: 'Link 2: Chula Vista ↔ Imperial Beach (Bayshore South)',
          streets: 'Bayfront Park · Palomar St Station · Palm Ave & Hollister · 9th & Palm',
          connection: 'Connects southern Chula Vista directly into Imperial Beach Town Center.',
          tip: 'Use signalized intersections crossing Palm Ave (SR-75) and check lighting after dark.',
        },
        conn_ib_estuary: {
          title: 'Link 3: Imperial Beach ↔ Tijuana River Estuary Perimeter',
          streets: '9th & Palm · Hollister St corridor · Estuary multi-use access',
          connection: 'Links Imperial Beach south toward Border Field and Tijuana River Valley roads.',
          tip: 'Stay on posted multi-use roads only; off-trail throttle e-motos risk citations and impoundment.',
        },
      },
    },
    kits: {
      heading: 'Printable QR Education Kits',
      subheading:
        'Ready-to-share countertop displays, helmet cards, law guides, and retail staff training sheets linked to anonymous QR analytics.',
      downloadBtn: 'Log & Print Sheet',
      previewQrBtn: 'Test QR Landing',
      printBtn: 'Print Page',
      items: [
        {
          id: 'countertop',
          slug: 'pilot-ebike',
          title: 'Countertop QR Display',
          description: 'Checkout standee linking buyers directly to California e-bike class rules and first-ride checklists.',
          format: 'Letter / 5×7 Standee',
        },
        {
          id: 'helmet_card',
          slug: 'pilot-helmet',
          title: 'Helmet Fit Reminder Card',
          description: 'Pocket card explaining the 2-2-2 strap fit check for youth and adult riders.',
          format: '3.5×2 Pocket Card',
        },
        {
          id: 'law_guide',
          slug: 'pilot-general',
          title: 'Quick-Reference Law Guide',
          description: 'Side-by-side summary of CA Vehicle Code lighting, sidewalk rules, and Class 1–3 limits.',
          format: 'Tri-Fold Handout',
        },
        {
          id: 'poster',
          slug: 'pilot-general',
          title: 'Battery Safety Wall Poster',
          description: 'UL 2849 / UL 2271 charging rules and thermal warning signs for shops and garages.',
          format: '11×17 Wall Poster',
        },
        {
          id: 'employee_sheet',
          slug: 'pilot-ebike',
          title: 'Retail Employee Onboarding Sheet',
          description: 'One-page counter script covering helmet rules, night lights, and ClearRide opt-in consent.',
          format: 'Single Sheet PDF/Print',
        },
      ],
    },
    docs: {
      heading: 'Community Files, Posters & Events Upload',
      subheading:
        'Upload community development posters, event flyers, trail photos, PDFs, or Office files (.docx, .xlsx, .pptx, .jpg, .png, .webp) to extract dates, locations, safety notes, and structured details.',
      categoryLabel: 'Upload type',
      categories: {
        poster: 'Community Poster',
        event: 'Event Schedule',
        policy: 'Safety / Policy Doc',
        trail: 'Trail Photo',
      },
      uploadLabel: 'Select or drop a poster, photo, or document',
      uploadHint: 'PDF, DOCX, XLSX, PPTX, JPG, PNG, or WEBP up to 20 MB',
      readyLabel: 'Ready to analyze',
      focusQuestionLabel: 'Focus question (optional)',
      questionPlaceholder: 'Optional: ask about event dates, locations, RSVP contacts, rules, or trail conditions...',
      analyzeBtn: 'Analyze Upload',
      analyzingBtn: 'Analyzing file...',
      summaryTitle: 'Executive Summary',
      keyPointsTitle: 'Key Takeaways',
      structuredTitle: 'Extracted Event & Structured Facts',
      alertsTitle: 'Safety, Compliance & Action Items',
      followUpPlaceholder: 'Ask a follow-up question grounded in the extracted file...',
      askBtn: 'Ask Question',
      recentTitle: 'Recent Uploads & Analyses',
      loadingHistory: 'Loading history...',
      emptyHistory:
        'No uploads analyzed yet. Try a community development poster, event flyer, bike ordinance PDF, or trail photo above.',
      emptyStateTitle: 'Ready for poster, event, or document review',
      emptyStateBody:
        'Upload a neighborhood development poster (.jpg, .png, .webp), event flyer PDF, retail spreadsheet (.xlsx), training deck (.pptx), or trail photo to extract grounded dates, venues, contacts, and safety takeaways.',
      selectFileError: 'Please select a PDF, Office document, or image poster/photo first.',
      unsupportedError: 'Unsupported format. Upload .pdf, .docx, .xlsx, .pptx, .jpg, .png, or .webp.',
      analyzeFailedError: 'Could not analyze the uploaded file.',
      askFailedError: 'Unable to answer follow-up question.',
      networkError: 'Network error while contacting the analysis service.',
      offBeat: {
        heading: 'Off the Beaten Paths — Favorite South Bay Trails',
        subheading:
          'Quiet gravel stretches, wetland boardwalks, and bayfront routes off the main traffic corridors. Have a favorite local path or photo of trail conditions? Upload it above using the Trail Photo option.',
        uploadTrailBtn: 'Share a Trail Photo',
        tipLabel: 'Riding tip',
        surfaceGravel: 'Gravel / packed dirt',
        surfacePaved: 'Paved path',
        surfaceDirt: 'Coastal dirt',
        trails: {
          otay_valley: {
            title: 'Otay Valley Regional Park Trail',
            description:
              'Winding unpaved trail alongside the Otay River tucked between Chula Vista and Imperial Beach with sage scrub hills and wide open sky.',
            tip: 'Use wider tires for loose gravel patches and bring water—shade is limited during midday hours.',
          },
          sweetwater_river: {
            title: 'Sweetwater River & Marsh Bikeway',
            description:
              'Calm paved corridor linking Bonita and National City down toward Pepper Park and the bayfront past boardwalk views of the salt marsh.',
            tip: 'Slow down near wooden boardwalk crossings and yield to walkers and birders along the marsh edge.',
          },
          tijuana_estuary: {
            title: 'Tijuana River Estuary Perimeter',
            description:
              'Quiet coastal wetland path near Imperial Beach overlooking salt marsh channels, shorebirds, and the Pacific Ocean horizon.',
            tip: 'Stay strictly on posted multi-use routes; throttle e-motos and off-trail riding risk citations and impoundment.',
          },
          silver_strand: {
            title: 'Silver Strand Bayside Sunset Stretch',
            description:
              'Flat, car-free bayside barrier path connecting Imperial Beach north to Coronado with San Diego Bay on one side and dunes on the other.',
            tip: 'Watch for coastal crosswinds and drifting sand near dunes; carry a front white light for sunset rides home.',
          },
        },
      },
    },
    retailCard: {
      eyebrow: 'Retail Partnership Network',
      title: 'Point-of-sale rider onboarding',
      body: 'Businesses appear in the public directory only after explicitly opting in. Manage store profiles, multilingual announcements, and staff training inside the Retail Portal.',
      cta: 'Open Retail Portal',
    },
    portal: {
      checkingAuth: 'Checking sign-in status...',
      gateTitle: 'Retail Partner & Moderation Portal',
      gateSubtitle:
        'Sign in with Google to manage opt-in store profiles, create QR codes with anonymous scan analytics, review community hazard submissions, and complete staff safety training modules.',
      signInGoogle: 'Sign In with Google',
      heading: 'Retail Partner Portal',
      roleLabel: 'Role',
      roles: { owner: 'Owner', staff: 'Staff', admin: 'Admin' },
      loadingRecords: 'Loading portal records...',
      loadError: 'Failed to load portal records.',
      tabs: {
        shops: 'Shops & Opt-In',
        qr: 'QR Analytics',
        moderation: 'Moderation',
        training: 'Training',
        audit: 'Audit Log',
      },
      directory: {
        heading: 'South Bay Bike Shops & Volunteer Outreach Directory',
        subheading:
          'Local bicycle and e-bike shops across National City, Chula Vista, Imperial Beach, and nearby Bonita compiled for community outreach, safety kit distribution, and volunteer partnerships.',
        consentNote:
          'Outreach notice: Shops labeled "Outreach Prospect" have not yet opted in as official SouthBay ClearRide partners. They appear here strictly as local community contacts for outreach and service discovery.',
        filterAll: 'All Areas',
        filterNearby: 'Nearby / Bonita',
        badgeOptedIn: 'Opted-In Partner',
        badgeOutreach: 'Outreach Prospect',
        languagesLabel: 'Languages',
        empty: 'No bike shops found for the selected area.',
      },
      shops: {
        colShop: 'Shop',
        colCity: 'City',
        colStatus: 'Status',
        colConsent: 'Listing Consent',
        colAction: 'Action',
        optedIn: 'Opted in (public)',
        unlisted: 'Unlisted (outreach)',
        pauseListing: 'Pause Listing',
        confirmOptIn: 'Confirm Opt-In',
        statuses: {
          invited: 'Invited',
          active: 'Active',
          paused: 'Paused',
          removed: 'Removed',
        },
        partnerName: 'Partner name',
        shopNamePlaceholder: 'Shop name',
        slug: 'Slug',
        city: 'City',
        addProspect: 'Add Prospect',
        prospectAdded: 'Added invited partner prospect (not publicly listed until opt-in).',
        optInUpdated: 'listing updated to',
        listedWord: 'listed',
        unlistedWord: 'unlisted',
        updateError: 'Could not update shop opt-in.',
        networkError: 'Network error updating shop.',
        createError: 'Unable to add outreach prospect.',
      },
      qr: {
        colQr: 'QR Code',
        colStation: 'Station',
        colScans: 'Scans',
        colLangs: 'Languages (EN / ES / TL)',
        colDevice: 'Device',
        colPreview: 'Preview',
        mobShort: 'mob',
        deskShort: 'desk',
        testBtn: 'Test',
        station: 'Station',
        label: 'QR Label',
        labelPlaceholder: 'Checkout standee',
        slug: 'Slug',
        category: 'Category',
        categories: {
          'e-bike': 'e-bike',
          kids: 'kids',
          general: 'general',
        },
        lang: 'Lang',
        createBtn: 'Create QR',
        createdPrefix: 'Created QR code',
        createError: 'Unable to create QR code.',
      },
      moderation: {
        hazardQueueTitle: 'Community Hazard Queue',
        statusLabel: 'Status',
        statuses: {
          draft: 'Draft',
          pending: 'Pending',
          published: 'Published',
          rejected: 'Rejected',
          expired: 'Expired',
        },
        approvePublish: 'Approve & Publish',
        reject: 'Reject',
        hazardUpdatedPrefix: 'Hazard report marked',
        hazardError: 'Unable to update hazard status.',
        newAnnouncementTitle: 'New Safety Announcement',
        headlinePlaceholder: 'Announcement headline',
        bodyPlaceholder: 'Clear rider safety announcement details...',
        publishBtn: 'Publish Announcement',
        submitReviewBtn: 'Submit for Review',
        announcementPublished: 'Announcement published.',
        announcementSubmitted: 'Announcement submitted for review.',
        announcementError: 'Unable to create announcement.',
        announcementsTitle: 'Announcements',
        approve: 'Approve',
      },
      training: {
        completedPrefix: 'Completed',
        notCompleted: 'Not completed',
        submitQuiz: 'Submit Quiz',
        scoreLabel: 'Score',
        correctLabel: 'correct',
        quizError: 'Could not grade quiz.',
        strings: {},
      },
      audit: {
        colTimestamp: 'Timestamp',
        colAction: 'Action',
        colDetail: 'Detail',
        empty: 'No audit entries logged yet.',
      },
    },
    footer: {
      initiative: 'SouthBay ClearRide · A Pilot Program of the LightUp ClearRide Initiative',
      pilotNotice: 'Open community educational pilot covering Chula Vista, National City, and Imperial Beach.',
      mapsNotice: 'Includes Google Maps Platform features subject to Google Maps End User Terms.',
    },
  },
  es: {
    nav: {
      hub: 'Centro Vial',
      map: 'Mapa Vial',
      kits: 'Kits QR',
      docs: 'Documentos',
      portal: 'Portal Comercial',
      signIn: 'Iniciar Sesión',
      signOut: 'Cerrar Sesión',
    },
    hero: {
      eyebrow: 'Iniciativa LightUp ClearRide · Piloto Comunitario',
      title: 'Micromovilidad más segura en South Bay',
      subtitle:
        'Leyes de California, guías de cascos y baterías, alertas comunitarias y materiales QR multilingües para Chula Vista, National City e Imperial Beach.',
      primaryCta: 'Explorar Mapa Vial',
      secondaryCta: 'Ver Kits QR',
      communities: 'Chula Vista · National City · Imperial Beach',
    },
    stats: {
      scans: 'Escaneos QR Anónimos',
      qrCodes: 'Códigos QR Activos',
      alerts: 'Alertas Publicadas',
      kits: 'Kits Descargados',
    },
    pillars: {
      heading: 'Pilares de Seguridad y Educación',
      subheading:
        'Información clara y verificada en English, Español y Tagalog sobre las leyes de California y la seguridad diaria.',
      sourceLabel: 'Fuente oficial',
      reviewedPrefix: 'Revisado',
      items: {
        'law.ebike_classes': { title: 'Clases de E-Bikes en California', tag: 'Ley' },
        'helmet.fit_rule': { title: 'Seguridad del Casco (2-2-2)', tag: 'Protección' },
        'road.right_of_way': { title: 'Banquetas y Vialidades', tag: 'Normas' },
        'night.lighting': { title: 'Visibilidad y Manejo Nocturno', tag: 'Luces' },
        'battery.ul_charging': { title: 'Cuidado de Baterías Litio-Ion', tag: 'Carga' },
        'insurance.basics': { title: 'Información sobre Seguros', tag: 'Cobertura' },
      },
    },
    announcements: {
      heading: 'Avisos Comunitarios de Seguridad',
      empty: 'No hay avisos publicados por el momento.',
    },
    roadmap: {
      heading: 'Hoja de Ruta del Piloto',
      disclaimer:
        'Estado: Piloto comunitario. Las tiendas mencionadas para contacto inicial (como Bicycle Warehouse Chula Vista y Trek Bicycle South Bay) son ejemplos de posibles aliados y no aparecen como participantes oficiales sin su consentimiento.',
      phases: [
        {
          number: 'Fase 1',
          title: 'Piloto Comunitario',
          detail: 'Sitio público multilingüe, páginas QR para punto de venta, contacto comercial y materiales imprimibles.',
        },
        {
          number: 'Fase 2',
          title: 'Capa de Conocimiento Local',
          detail: 'Mapa interactivo de peligros, reportes comunitarios y revisión antes de publicar.',
        },
        {
          number: 'Fase 3',
          title: 'Portal para Tiendas',
          detail: 'Perfiles opcionales, avisos multilingües, capacitación del personal y analítica QR anónima.',
        },
      ],
    },
    map: {
      heading: 'Mapa de Seguridad de South Bay',
      subheading:
        'Consulte alertas revisadas, busque tiendas de bicicletas cercanas en vivo con Google Maps o reporte un riesgo para moderación.',
      findShopsBtn: 'Buscar Tiendas Cercanas',
      clearShopsBtn: 'Ocultar Tiendas',
      reportTitle: 'Reportar un Riesgo Comunitario',
      reportHint: 'Haga clic en el mapa para fijar la ubicación. Todo reporte se revisa antes de publicarse.',
      submitBtn: 'Enviar a Revisión',
      submittedMsg: 'Reporte enviado a la cola de moderación antes de publicarse.',
      activeAlerts: 'Alertas Publicadas',
      filterAll: 'Todas',
      filterConstruction: 'Obra',
      filterHazard: 'Riesgos',
      filterAlert: 'Alertas',
      bikeLanesToggle: 'Ciclovías',
      restrictedToggle: 'Zonas Prohibidas / Decomiso',
      legendTitle: 'Capas del Mapa',
      legendDedicated: 'Ciclovía dedicada',
      legendBikeLane: 'Calle con carril bici',
      legendFriendly: 'Ruta recomendada',
      legendImpoundZone: 'Prohibida · riesgo de decomiso',
      legendRestrictedZone: 'Uso restringido / multa y corralón',
      zonesHeading: 'Zonas Prohibidas y de Riesgo de Decomiso',
      zonesSubheading:
        'Límites aproximados donde bicicletas o e-bikes enfrentan prohibiciones, multas, decomiso o detención federal. Seleccione una zona para verla en el mapa.',
      zoneBadgeImpound: 'Prohibido · Riesgo de Decomiso',
      zoneBadgeRestricted: 'Zona de Uso Restringido',
      zonePenaltyLabel: 'Sanción',
      zoneFocusBtn: 'Ver en el mapa',
      ab875Title: 'Ley AB 875 de California — Retención e Incautación',
      ab875Body:
        'En cualquier vía pública de South Bay, la policía puede remolcar y retener (mínimo 48 horas más tarifas) las "e-motos" modificadas o fuera de clase sin licencia vigente, y las e-bikes Clase 3 (28 mph) conducidas por menores de 16 años.',
      zonesDisclaimer: 'Los círculos indican áreas aproximadas. Obedezca siempre los señalamientos locales, estatales y militares.',
      zones: {
        naval_base_sd: {
          title: 'Base Naval San Diego (Calle 32)',
          rule: 'Instalación militar federal activa. Se prohíbe el acceso civil en bicicleta o e-bike por puertas o perímetros.',
          penalty: 'Detención, multa y decomiso/retención por seguridad de la base.',
        },
        nc_kimball_plaza: {
          title: 'Parque Kimball, Highland Ave y Plaza Blvd',
          rule: 'Parque cívico concurrido y banquetas de zona comercial. Reduzca velocidad o baje de la bicicleta en plazas; las e-motos modificadas y la conducción temeraria son sancionadas.',
          penalty: 'Multa municipal/CVC; vehículos fuera de clase o con adeudos pueden ser remolcados e incautados (AB 875 / CVC 22651).',
        },
        nab_coronado: {
          title: 'Base Naval Anfibia Coronado',
          rule: 'Instalación militar federal segura. Utilice la ciclovía Bayshore fuera del cerco perimetral; no cruce la propiedad naval.',
          penalty: 'Detención federal por allanamiento y posible incautación de la bicicleta.',
        },
        nolf_imperial_beach: {
          title: 'NOLF Imperial Beach (Ream Field)',
          rule: 'Helipuerto naval activo cercado. No existe acceso civil para bicicletas ni e-bikes.',
          penalty: 'Detención y decomiso de vehículos o bicicletas no autorizados.',
        },
        chula_vista_3rd_ave: {
          title: 'Distrito Comercial Third Avenue',
          rule: 'Según el Código Municipal de Chula Vista Cap. 10.73, se prohíben e-bikes y scooters en banquetas comerciales. Clase 3 prohibida en todas las banquetas; menores de 12 años no pueden usar e-bikes.',
          penalty: 'Multas de $25–$250; infracciones graves o reincidentes pueden terminar en incautación.',
        },
        chula_vista_otay_ranch: {
          title: 'Pasillos de Otay Ranch Town Center',
          rule: 'Centro comercial privado y zona de banquetas comerciales de Chula Vista (CVMC Cap. 10.73). Baje y camine con su e-bike o scooter en zonas peatonales.',
          penalty: 'Aviso de propiedad privada, multas de $25–$250 e incautación bajo AB 875 para e-motos fuera de clase.',
        },
        ib_pier_boardwalk: {
          title: 'Muelle y Malecón de Imperial Beach',
          rule: 'Prohibido circular sobre el muelle, malecón y banquetas comerciales—baje y camine. E-bikes Clase 3 prohibidas en todas las banquetas y calles de 40+ mph.',
          penalty: 'Multa municipal y posible decomiso para dispositivos fuera de clase o reincidencia.',
        },
        coronado_promenade: {
          title: 'Hotel del Coronado y Paseos Costeros',
          rule: 'E-bikes y dispositivos motorizados prohibidos en malecones, paseos, banquetas, parques y playas. Menores de 12 años no pueden operar e-bikes en Coronado.',
          penalty: 'Multa y posible incautación de dispositivos motorizados prohibidos o sin clasificar.',
        },
        tijuana_estuary_border: {
          title: 'Estuario del Río Tijuana y Zona Fronteriza',
          rule: 'Parque estatal protegido y zona fronteriza. Se prohíben e-motos y circular fuera de caminos autorizados en hábitats ecológicos o senderos.',
          penalty: 'Multas estatales o fronterizas e incautación por uso motorizado no autorizado.',
        },
      },
      routesToggle: 'Rutas y Conexiones',
      areaAll: 'Todas las Áreas',
      areaNationalCity: 'National City',
      areaChulaVista: 'Chula Vista',
      areaImperialBeach: 'Imperial Beach',
      areaConnectors: 'Cómo se Conectan',
      legendNc: 'Ruta National City',
      legendCv: 'Ruta Chula Vista',
      legendIb: 'Ruta Imperial Beach',
      legendConnector: 'Enlace entre ciudades',
      routesHeading: 'Rutas Ciclistas Comunes y Conexiones entre Ciudades',
      routesSubheading:
        'Explore por separado los corredores más usados en National City, Chula Vista e Imperial Beach, además de las líneas punteadas que conectan las tres áreas.',
      howConnectHeading: 'Cómo se Conectan las 3 Áreas (Norte → Sur)',
      howConnectBody:
        'National City conecta con Chula Vista mediante la ciclovía Sweetwater y Pepper Park hacia Bayfront / E Street. Chula Vista enlaza con Imperial Beach por el corredor Bayshore / Palomar Street hasta Palm Avenue y Hollister. Desde Imperial Beach puede ir al oeste hacia el Muelle o al norte por Silver Strand hacia Coronado.',
      routeConnectionLabel: 'Conecta con',
      routeSafetyLabel: 'Nota de seguridad',
      surfaceProtected: 'Ciclovía separada',
      surfaceMixed: 'Carril en calle',
      surfaceConnector: 'Enlace entre ciudades',
      routes: {
        nc_harbor_civic: {
          title: 'Harbor Drive y Civic Center Bayway',
          streets: 'Perímetro 32nd St · Civic Center Dr · Estación 24th St · Pepper Park',
          connection: 'Enlaza con el corredor del río Sweetwater en Pepper Park rumbo a Chula Vista.',
          tip: 'Manténgase fuera de la cerca de la Base Naval cerca de la 32nd St; precaución con camiones de carga.',
        },
        nc_sweetwater_plaza: {
          title: 'Corredor Sweetwater Rd y Plaza Bonita',
          streets: 'Highland Ave y Plaza Blvd · Sweetwater Sq · Plaza Bonita Rd',
          connection: 'Lleva directo a la ciclovía Sweetwater hacia el oeste rumbo a Pepper Park y Bayshore.',
          tip: 'Precaución en accesos comerciales de Plaza Blvd y camine dentro de las plazas de Kimball Park.',
        },
        cv_bayfront_marina: {
          title: 'Bayfront y Marina Parkway (Chula Vista)',
          streets: 'Bayfront / E St · Marina Pkwy · Main St y Bay Blvd · Bayside Park · Bayfront Park',
          connection: 'Recibe ciclistas de National City en E St y conecta hacia el sur rumbo a Palomar e IB.',
          tip: 'Esté atento a desvíos temporales por obra en la bahía cerca de E St y H St.',
        },
        cv_third_ave_e_st: {
          title: 'Third Ave Village y Conector E Street',
          streets: 'Third Ave y H St · Third Ave Village · E St y Broadway · Bayfront / E St',
          connection: 'Conecta el centro de Chula Vista directamente con la estación Bayfront / E St.',
          tip: 'Prohibido circular en e-bike o scooter por las banquetas comerciales de Third Ave (CVMC 10.73).',
        },
        cv_transit_spine: {
          title: 'Eje Trolley Bayfront – H St – Palomar',
          streets: 'Estación Bayfront / E St · Estación H Street · Estación Palomar Street',
          connection: 'Eje directo norte–sur entre estaciones de Chula Vista y el enlace hacia Palm Ave / IB.',
          tip: 'Use los carriles en la calle; las e-bikes Clase 3 están prohibidas en todas las banquetas.',
        },
        ib_palm_seacoast: {
          title: 'Ruta Costera Palm Avenue y Seacoast Drive',
          streets: 'Palm Ave y Hollister · 9th y Palm · 7th y Palm · IB Blvd y Seacoast · Muelle',
          connection: 'Entrada principal este–oeste desde el enlace de Chula Vista / Bayshore hasta la playa.',
          tip: 'Tráfico pesado en Palm Ave (SR-75); baje y camine sobre el muelle y malecón.',
        },
        ib_silver_strand: {
          title: 'Ciclovía Silver Strand (IB ↔ Coronado)',
          streets: '7th St y Palm Ave · Playa Estatal Silver Strand · Costa de Coronado',
          connection: 'Tramo sin autos que conecta Imperial Beach hacia el norte con Coronado y el ferry.',
          tip: 'Precaución con viento y arena; no ingrese a la Base Naval ni a paseos peatonales en Coronado.',
        },
        conn_nc_to_cv: {
          title: 'Enlace 1: National City ↔ Chula Vista (Sweetwater / Pepper Park)',
          streets: 'Acceso Plaza Bonita · Sweetwater Rd y 24th · Pepper Park · Desembocadura · E St',
          connection: 'Puente principal entre National City y la bahía de Chula Vista.',
          tip: 'Ruta plana junto al río; reduzca velocidad en cruces peatonales y pasos bajo autopista.',
        },
        conn_cv_to_ib: {
          title: 'Enlace 2: Chula Vista ↔ Imperial Beach (Bayshore Sur)',
          streets: 'Bayfront Park · Estación Palomar St · Palm Ave y Hollister · 9th y Palm',
          connection: 'Conecta el sur de Chula Vista directamente con el centro de Imperial Beach.',
          tip: 'Cruce Palm Ave (SR-75) en semáforos y verifique sus luces al anochecer.',
        },
        conn_ib_estuary: {
          title: 'Enlace 3: Imperial Beach ↔ Perímetro del Estuario',
          streets: '9th y Palm · Corredor Hollister St · Acceso multiuso al estuario',
          connection: 'Conecta Imperial Beach hacia el sur rumbo a Border Field y el valle del río Tijuana.',
          tip: 'Permanezca solo en caminos multiuso señalizados; las e-motos fuera de ruta se arriesgan a decomiso.',
        },
      },
    },
    kits: {
      heading: 'Kits Educativos QR Imprimibles',
      subheading:
        'Mostradores QR, tarjetas de casco, guías legales y hojas para personal vinculadas a métricas anónimas.',
      downloadBtn: 'Registrar e Imprimir',
      previewQrBtn: 'Probar Vista QR',
      printBtn: 'Imprimir',
      items: [
        {
          id: 'countertop',
          slug: 'pilot-ebike',
          title: 'Mostrador QR de Caja',
          description: 'Exhibidor para mostrar reglas de bicicletas eléctricas Clase 1–3 al momento de la compra.',
          format: 'Carta / 5×7',
        },
        {
          id: 'helmet_card',
          slug: 'pilot-helmet',
          title: 'Tarjeta de Ajuste de Casco',
          description: 'Tarjeta de bolsillo con la regla 2-2-2 para jóvenes y adultos.',
          format: '3.5×2',
        },
        {
          id: 'law_guide',
          slug: 'pilot-general',
          title: 'Guía Rápida de Leyes',
          description: 'Resumen del Código Vehicular de California sobre luces, banquetas y velocidad.',
          format: 'Tríptico',
        },
        {
          id: 'poster',
          slug: 'pilot-general',
          title: 'Póster de Seguridad de Baterías',
          description: 'Normas UL 2849 / UL 2271 para carga segura en tiendas y hogares.',
          format: '11×17',
        },
        {
          id: 'employee_sheet',
          slug: 'pilot-ebike',
          title: 'Hoja de Inducción para Personal',
          description: 'Guía rápida para empleados sobre cascos, luces y consentimiento de listado.',
          format: 'Una página',
        },
      ],
    },
    docs: {
      heading: 'Carga de Documentos, Carteles y Eventos',
      subheading:
        'Suba carteles de desarrollo comunitario, volantes de eventos, fotos de rutas, PDF o archivos de Office (.docx, .xlsx, .pptx, .jpg, .png, .webp) para extraer fechas, lugares y notas de seguridad.',
      categoryLabel: 'Tipo de archivo',
      categories: {
        poster: 'Cartel Comunitario',
        event: 'Agenda de Evento',
        policy: 'Seguridad / Política',
        trail: 'Foto de Ruta',
      },
      uploadLabel: 'Seleccione o arrastre un cartel, foto o documento',
      uploadHint: 'PDF, DOCX, XLSX, PPTX, JPG, PNG o WEBP hasta 20 MB',
      readyLabel: 'Listo para analizar',
      focusQuestionLabel: 'Pregunta específica (opcional)',
      questionPlaceholder: 'Opcional: pregunte por fechas, sedes, contactos RSVP, normas o condiciones del camino...',
      analyzeBtn: 'Analizar Archivo',
      analyzingBtn: 'Analizando archivo...',
      summaryTitle: 'Resumen Ejecutivo',
      keyPointsTitle: 'Puntos Clave',
      structuredTitle: 'Datos de Eventos y Campos Extraídos',
      alertsTitle: 'Alertas de Seguridad y Acciones',
      followUpPlaceholder: 'Haga una pregunta adicional basada en este archivo...',
      askBtn: 'Preguntar',
      recentTitle: 'Cargas y Análisis Recientes',
      loadingHistory: 'Cargando historial...',
      emptyHistory:
        'Aún no hay archivos analizados. Suba un cartel comunitario, volante de evento, PDF municipal o foto de ruta.',
      emptyStateTitle: 'Listo para revisar carteles, eventos o documentos',
      emptyStateBody:
        'Suba un cartel comunitario (.jpg, .png, .webp), volante de evento en PDF, hoja de cálculo (.xlsx), presentación (.pptx) o foto de sendero para extraer fechas, sedes, contactos y recomendaciones.',
      selectFileError: 'Seleccione primero un archivo PDF, de Office o una imagen.',
      unsupportedError: 'Formato no admitido. Suba .pdf, .docx, .xlsx, .pptx, .jpg, .png o .webp.',
      analyzeFailedError: 'No se pudo analizar el archivo cargado.',
      askFailedError: 'No se pudo responder la pregunta adicional.',
      networkError: 'Error de red al conectar con el servicio de análisis.',
      offBeat: {
        heading: 'Rutas Fuera de lo Común — Senderos Favoritos',
        subheading:
          'Caminos tranquilos de grava, pasarelas sobre humedales y tramos frente a la bahía lejos del tráfico intenso. ¿Tiene una foto favorita? Súbala arriba como Foto de Ruta.',
        uploadTrailBtn: 'Subir Foto de Ruta',
        tipLabel: 'Consejo',
        surfaceGravel: 'Grava / tierra compacta',
        surfacePaved: 'Camino pavimentado',
        surfaceDirt: 'Tierra costera',
        trails: {
          otay_valley: {
            title: 'Sendero del Parque Regional Otay Valley',
            description:
              'Camino de tierra sin pavimentar junto al río Otay entre Chula Vista e Imperial Beach con colinas costeras y cielo abierto.',
            tip: 'Use llantas más anchas para zonas de grava suelta y lleve agua; hay poca sombra al mediodía.',
          },
          sweetwater_river: {
            title: 'Ciclovía del Río Sweetwater y Humedal',
            description:
              'Tramo pavimentado tranquilo que conecta Bonita y National City hacia Pepper Park y la bahía junto a pasarelas del humedal.',
            tip: 'Reduzca velocidad en puentes de madera y ceda el paso a peatones y observadores de aves.',
          },
          tijuana_estuary: {
            title: 'Perímetro del Estuario del Río Tijuana',
            description:
              'Sendero costero tranquilo cerca de Imperial Beach con vista a canales de marisma, aves y el océano Pacífico.',
            tip: 'Permanezca en rutas multiuso autorizadas; las e-motos fuera de ruta se arriesgan a multa o decomiso.',
          },
          silver_strand: {
            title: 'Tramo al Atardecer de Silver Strand',
            description:
              'Ciclovía plana y sin autos entre Imperial Beach y Coronado con la bahía de San Diego a un lado y dunas al otro.',
            tip: 'Precaución con viento lateral y arena en las curvas; lleve luz delantera blanca al regresar al anochecer.',
          },
        },
      },
    },
    retailCard: {
      eyebrow: 'Red de Alianzas Comerciales',
      title: 'Orientación al comprador en tienda',
      body: 'Los negocios aparecen en el directorio público solo después de confirmar su participación. Gestione perfiles, avisos multilingües y capacitación del personal en el Portal Comercial.',
      cta: 'Abrir Portal Comercial',
    },
    portal: {
      checkingAuth: 'Verificando inicio de sesión...',
      gateTitle: 'Portal de Socios Comerciales y Moderación',
      gateSubtitle:
        'Inicie sesión con Google para administrar perfiles opcionales de tiendas, crear códigos QR con métricas anónimas, revisar reportes comunitarios y completar módulos de capacitación.',
      signInGoogle: 'Iniciar Sesión con Google',
      heading: 'Portal de Socios Comerciales',
      roleLabel: 'Rol',
      roles: { owner: 'Propietario', staff: 'Personal', admin: 'Administrador' },
      loadingRecords: 'Cargando registros del portal...',
      loadError: 'No se pudieron cargar los registros del portal.',
      tabs: {
        shops: 'Tiendas y Consentimiento',
        qr: 'Analítica QR',
        moderation: 'Moderación',
        training: 'Capacitación',
        audit: 'Registro',
      },
      directory: {
        heading: 'Directorio de Tiendas de Bicicletas y Voluntarios de South Bay',
        subheading:
          'Tiendas locales de bicicletas y e-bikes en National City, Chula Vista, Imperial Beach y Bonita recopiladas para vinculación comunitaria, distribución de kits de seguridad y voluntariado.',
        consentNote:
          'Aviso de transparencia: Las tiendas marcadas como "Prospecto de contacto" aún no han confirmado su participación oficial en SouthBay ClearRide. Se listan únicamente como referencia local para servicio y contacto.',
        filterAll: 'Todas',
        filterNearby: 'Cerca / Bonita',
        badgeOptedIn: 'Socio Confirmado',
        badgeOutreach: 'Prospecto de Contacto',
        languagesLabel: 'Idiomas',
        empty: 'No se encontraron tiendas en el área seleccionada.',
      },
      shops: {
        colShop: 'Tienda',
        colCity: 'Ciudad',
        colStatus: 'Estado',
        colConsent: 'Consentimiento de Listado',
        colAction: 'Acción',
        optedIn: 'Con consentimiento (público)',
        unlisted: 'No listado (contacto)',
        pauseListing: 'Pausar Listado',
        confirmOptIn: 'Confirmar Participación',
        statuses: {
          invited: 'Invitada',
          active: 'Activa',
          paused: 'Pausada',
          removed: 'Retirada',
        },
        partnerName: 'Nombre del socio',
        shopNamePlaceholder: 'Nombre de la tienda',
        slug: 'Identificador',
        city: 'Ciudad',
        addProspect: 'Agregar Prospecto',
        prospectAdded: 'Prospecto agregado como invitado (no se lista públicamente hasta que acepte participar).',
        optInUpdated: 'actualizó su visibilidad a',
        listedWord: 'publicado',
        unlistedWord: 'no listado',
        updateError: 'No se pudo actualizar el consentimiento de la tienda.',
        networkError: 'Error de red al actualizar la tienda.',
        createError: 'No se pudo agregar el prospecto.',
      },
      qr: {
        colQr: 'Código QR',
        colStation: 'Estación',
        colScans: 'Escaneos',
        colLangs: 'Idiomas (EN / ES / TL)',
        colDevice: 'Dispositivo',
        colPreview: 'Vista',
        mobShort: 'móv',
        deskShort: 'esc',
        testBtn: 'Probar',
        station: 'Estación',
        label: 'Etiqueta QR',
        labelPlaceholder: 'Exhibidor de caja',
        slug: 'Identificador',
        category: 'Categoría',
        categories: {
          'e-bike': 'e-bike',
          kids: 'infantil',
          general: 'general',
        },
        lang: 'Idioma',
        createBtn: 'Crear QR',
        createdPrefix: 'Código QR creado',
        createError: 'No se pudo crear el código QR.',
      },
      moderation: {
        hazardQueueTitle: 'Cola de Riesgos Comunitarios',
        statusLabel: 'Estado',
        statuses: {
          draft: 'Borrador',
          pending: 'Pendiente',
          published: 'Publicado',
          rejected: 'Rechazado',
          expired: 'Vencido',
        },
        approvePublish: 'Aprobar y Publicar',
        reject: 'Rechazar',
        hazardUpdatedPrefix: 'Reporte marcado como',
        hazardError: 'No se pudo actualizar el estado del reporte.',
        newAnnouncementTitle: 'Nuevo Aviso de Seguridad',
        headlinePlaceholder: 'Título del aviso',
        bodyPlaceholder: 'Detalles claros del aviso de seguridad para ciclistas...',
        publishBtn: 'Publicar Aviso',
        submitReviewBtn: 'Enviar a Revisión',
        announcementPublished: 'Aviso publicado.',
        announcementSubmitted: 'Aviso enviado a revisión.',
        announcementError: 'No se pudo crear el aviso.',
        announcementsTitle: 'Avisos',
        approve: 'Aprobar',
      },
      training: {
        completedPrefix: 'Completado',
        notCompleted: 'Pendiente',
        submitQuiz: 'Enviar Cuestionario',
        scoreLabel: 'Puntuación',
        correctLabel: 'correctas',
        quizError: 'No se pudo calificar el cuestionario.',
        strings: {
          'E-Bike Class Identification (CA DMV)': 'Identificación de Clases de E-Bike (CA DMV)',
          'Which e-bike class requires riders of all ages in California to wear a helmet and be at least 16 years old?':
            '¿Qué clase de bicicleta eléctrica requiere que todos los conductores en California usen casco y tengan al menos 16 años?',
          'Class 1 (20 mph pedal-assist)': 'Clase 1 (asistencia al pedaleo hasta 20 mph)',
          'Class 2 (20 mph throttle-assist)': 'Clase 2 (acelerador hasta 20 mph)',
          'Class 3 (28 mph pedal-assist)': 'Clase 3 (asistencia al pedaleo hasta 28 mph)',
          'What is the maximum assisted speed for Class 1 and Class 2 e-bikes in California?':
            '¿Cuál es la velocidad máxima asistida para bicicletas eléctricas Clase 1 y Clase 2 en California?',
          'Point-of-Sale Battery & Night Visibility Safety': 'Seguridad de Baterías y Visibilidad Nocturna en Tienda',
          'Which safety certification should staff highlight when reviewing lithium-ion e-bike electrical systems?':
            '¿Qué certificación de seguridad debe destacar el personal al revisar sistemas eléctricos de litio-ion?',
          'Under California Vehicle Code, how far ahead must a front white headlight be visible when riding after dark?':
            'Según el Código Vehicular de California, ¿a qué distancia debe ser visible la luz delantera blanca de noche?',
          '50 feet': '50 pies',
          '150 feet': '150 pies',
          '300 feet': '300 pies',
          'ClearRide Retail Listing & Opt-In Policy': 'Política de Listado y Consentimiento Comercial ClearRide',
          'When is a bicycle retailer publicly listed as an official participating partner on SouthBay ClearRide?':
            '¿Cuándo aparece una tienda de bicicletas públicamente como socio oficial en SouthBay ClearRide?',
          'Automatically upon outreach email': 'Automáticamente al recibir un correo de contacto',
          'Only after explicitly opting in to participate': 'Solo después de aceptar explícitamente participar',
          'After any customer scans a brochure': 'Después de que un cliente escanee un folleto',
        },
      },
      audit: {
        colTimestamp: 'Fecha y hora',
        colAction: 'Acción',
        colDetail: 'Detalle',
        empty: 'Aún no hay registros de auditoría.',
      },
    },
    footer: {
      initiative: 'SouthBay ClearRide · Piloto de LightUp ClearRide Initiative',
      pilotNotice: 'Proyecto educativo abierto para Chula Vista, National City e Imperial Beach.',
      mapsNotice: 'Incluye funciones de Google Maps Platform sujetas a sus términos de uso.',
    },
  },
  tl: {
    nav: {
      hub: 'Sentro ng Kaligtasan',
      map: 'Mapa ng Kaligtasan',
      kits: 'Mga QR Kit',
      docs: 'Pagsusuri ng File',
      portal: 'Portal ng Tindahan',
      signIn: 'Mag-sign In',
      signOut: 'Mag-sign Out',
    },
    hero: {
      eyebrow: 'LightUp ClearRide Initiative · Piloto ng Komunidad',
      title: 'Mas ligtas na micro-mobility sa South Bay',
      subtitle:
        'Mga gabay sa batas ng California, helmet at baterya, lokal na alerto, at QR na materyales sa English, Español, at Tagalog para sa Chula Vista, National City, at Imperial Beach.',
      primaryCta: 'Buksan ang Mapa',
      secondaryCta: 'Tingnan ang QR Kits',
      communities: 'Para sa Chula Vista · National City · Imperial Beach',
    },
    stats: {
      scans: 'Mga Anonymous QR Scan',
      qrCodes: 'Mga Aktibong QR Display',
      alerts: 'Mga Nailathalang Alerto',
      kits: 'Mga Na-download na Kit',
    },
    pillars: {
      heading: 'Mga Haligi ng Kaligtasan at Edukasyon',
      subheading:
        'Malinaw at beripikadong gabay sa English, Español, at Tagalog ayon sa batas ng California.',
      sourceLabel: 'Opisyal na sanggunian',
      reviewedPrefix: 'Sinuri',
      items: {
        'law.ebike_classes': { title: 'Mga Klase ng E-Bike sa California', tag: 'Batas' },
        'helmet.fit_rule': { title: 'Tamang Pagsusuot ng Helmet (2-2-2)', tag: 'Proteksyon' },
        'road.right_of_way': { title: 'Gabay sa Sidewalk at Kalsada', tag: 'Alituntunin' },
        'night.lighting': { title: 'Ilaw at Visibility sa Gabi', tag: 'Ilaw' },
        'battery.ul_charging': { title: 'Kaligtasan ng Lithium-Ion na Baterya', tag: 'Charging' },
        'insurance.basics': { title: 'Kaalaman sa Insurance', tag: 'Saklaw' },
      },
    },
    announcements: {
      heading: 'Mga Anunsyo sa Kaligtasan',
      empty: 'Wala pang nailathalang anunsyo sa ngayon.',
    },
    roadmap: {
      heading: 'Plano ng Piloto',
      disclaimer:
        'Katayuan: Pilotong pangkomunidad. Ang mga tindahang binanggit para sa paunang outreach (tulad ng Bicycle Warehouse Chula Vista at Trek Bicycle South Bay) ay halimbawa lamang at hindi opisyal na kalahok hanggang sila ay pumayag.',
      phases: [
        {
          number: 'Yugto 1',
          title: 'Community Pilot',
          detail: 'Pampublikong multilingguwal na website, QR landing page, outreach sa tindahan, at mga printable kit.',
        },
        {
          number: 'Yugto 2',
          title: 'Kaalaman ng Komunidad',
          detail: 'Interaktibong mapa ng panganib, pag-uulat ng rider, at pagsusuri bago ilathala.',
        },
        {
          number: 'Yugto 3',
          title: 'Retail Portal',
          detail: 'Opsyonal na profile ng tindahan, mga anunsyo, pagsasanay ng empleyado, at QR scan analytics.',
        },
      ],
    },
    map: {
      heading: 'Mapa ng Kaligtasan sa South Bay',
      subheading:
        'Tingnan ang mga beripikadong alerto, hanapin ang malapit na bike shop sa Google Maps, o mag-ulat ng panganib para sa pagsusuri.',
      findShopsBtn: 'Hanapin ang Malapit na Bike Shop',
      clearShopsBtn: 'Itago ang mga Shop Pin',
      reportTitle: 'Mag-ulat ng Panganib sa Komunidad',
      reportHint: 'I-click ang mapa upang itakda ang lokasyon. Susuriin ang bawat ulat bago ilathala.',
      submitBtn: 'Ipasa para sa Pagsusuri',
      submittedMsg: 'Naipasa ang ulat sa moderation queue bago ilathala.',
      activeAlerts: 'Mga Nailathalang Alerto',
      filterAll: 'Lahat',
      filterConstruction: 'Konstruksyon',
      filterHazard: 'Panganib',
      filterAlert: 'Alerto',
      bikeLanesToggle: 'Mga Bike Lane',
      restrictedToggle: 'Bawal / Impound Zones',
      legendTitle: 'Mga Layer ng Mapa',
      legendDedicated: 'Dedikadong bike trail',
      legendBikeLane: 'Kalsadang may bike lane',
      legendFriendly: 'Inirerekomendang ruta',
      legendImpoundZone: 'Bawal pumasok · impound risk',
      legendRestrictedZone: 'Limitadong lugar / multa at impound',
      zonesHeading: 'Mga Bawal at May Panganib ng Impound na Lugar',
      zonesSubheading:
        'Tinatayang hangganan kung saan may mahigpit na pagbabawal, multa, pagkumpiska, o pagkadetine. Pumili ng zone upang makita sa mapa.',
      zoneBadgeImpound: 'Bawal · Panganib ng Impound',
      zoneBadgeRestricted: 'Limitadong Lugar sa Pagbisikleta',
      zonePenaltyLabel: 'Parusa',
      zoneFocusBtn: 'Tingnan sa mapa',
      ab875Title: 'California AB 875 — Batas sa Pag-impound ng E-Bike',
      ab875Body:
        'Sa anumang pampublikong kalsada sa South Bay, maaaring hatakin at i-impound ng pulis (minimum 48 oras na hold at bayarin) ang mga modified o out-of-class na "e-moto" na walang valid na lisensya, at ang mga Class 3 e-bike (28 mph) na minamaneho ng wala pang 16 taong gulang.',
      zonesDisclaimer: 'Tinatayang lugar lamang ang mga bilog. Laging sundin ang mga nakapaskil na karatula ng lungsod, parke, at base militar.',
      zones: {
        naval_base_sd: {
          title: 'Naval Base San Diego (32nd St)',
          rule: 'Aktibong base militar ng pederal na pamahalaan. Mahigpit na ipinagbabawal ang pagpasok ng sibilyan gamit ang bisikleta o e-bike.',
          penalty: 'Pagkadetine, multa, at pagkumpiska o impound ng seguridad ng base.',
        },
        nc_kimball_plaza: {
          title: 'Kimball Park, Highland Ave at Plaza Blvd',
          rule: 'Mataong parke at bangketa ng business district. Bagalan o bumaba sa pedestrian plaza; tinututukan ng pagpapatupad ang modified e-motos at mapanganib na pagmamaneho.',
          penalty: 'Multa ng lungsod/CVC; maaaring hatakin at i-impound ang out-of-class o may utang na sasakyan (AB 875 / CVC 22651).',
        },
        nab_coronado: {
          title: 'Naval Amphibious Base Coronado',
          rule: 'Seguradong pasilidad militar. Gamitin ang Bayshore Bikeway sa labas ng bakod; huwag dumaan sa loob ng base.',
          penalty: 'Pagkadetine dahil sa trespassing at posibleng pagkumpiska ng bisikleta.',
        },
        nolf_imperial_beach: {
          title: 'NOLF Imperial Beach (Ream Field)',
          rule: 'Aktibong airfield ng Navy na may bakod. Walang access ang sibilyan para sa bisikleta o e-bike.',
          penalty: 'Pagkadetine at pagkumpiska ng hindi awtorisadong sasakyan o bisikleta.',
        },
        chula_vista_3rd_ave: {
          title: 'Third Avenue Business District',
          rule: 'Sa ilalim ng Chula Vista Municipal Code Ch. 10.73, bawal ang e-bike at e-scooter sa bangketa ng business district. Bawal ang Class 3 sa lahat ng bangketa; bawal din ang wala pang 12 taong gulang magmaneho ng e-bike.',
          penalty: 'Multa na $25–$250; maaaring i-impound para sa malubha o paulit-ulit na paglabag.',
        },
        chula_vista_otay_ranch: {
          title: 'Mga Daanan ng Otay Ranch Town Center',
          rule: 'Pribadong shopping center at business-district sidewalk zone (CVMC Ch. 10.73). Bumaba at ilakad ang e-bike o scooter sa mga daanan ng tao.',
          penalty: 'Abiso sa pribadong ari-arian, multa na $25–$250, at AB 875 impound para sa out-of-class e-moto.',
        },
        ib_pier_boardwalk: {
          title: 'Imperial Beach Pier at Seacoast Boardwalk',
          rule: 'Bawal sumakay sa pier, boardwalk, at bangketa ng negosyo—bumaba at maglakad. Bawal ang Class 3 e-bike sa lahat ng bangketa at kalsadang 40+ mph.',
          penalty: 'Multa at posibleng impound para sa out-of-class o paulit-ulit na paglabag.',
        },
        coronado_promenade: {
          title: 'Hotel del Coronado at Waterfront Promenades',
          rule: 'Bawal ang e-bike at motorized device sa boardwalk, promenade, bangketa, parke, at beach. Bawal magmaneho ng e-bike ang wala pang 12 taong gulang sa Coronado.',
          penalty: 'Multa at posibleng impound para sa bawal o walang klasipikasyong motorized device.',
        },
        tijuana_estuary_border: {
          title: 'Tijuana River Estuary at Border Field Area',
          rule: 'Protektadong state park at hangganan. Bawal ang throttle e-moto at pagdaan sa labas ng nakatalagang daan o sa sensitibong habitat.',
          penalty: 'Multa mula sa State Parks o Border authorities at pag-impound ng sasakyan.',
        },
      },
      routesToggle: 'Mga Ruta at Koneksyon',
      areaAll: 'Lahat ng Lugar',
      areaNationalCity: 'National City',
      areaChulaVista: 'Chula Vista',
      areaImperialBeach: 'Imperial Beach',
      areaConnectors: 'Paano Nag-uugnay',
      legendNc: 'Ruta sa National City',
      legendCv: 'Ruta sa Chula Vista',
      legendIb: 'Ruta sa Imperial Beach',
      legendConnector: 'Koneksyon ng lungsod',
      routesHeading: 'Mga Karaniwang Bike Route at Koneksyon ng 3 Lungsod',
      routesSubheading:
        'Tingnan nang hiwalay ang mga pangunahing ruta sa National City, Chula Vista, at Imperial Beach, kasama ang mga dashed line na nag-uugnay sa tatlong lugar.',
      howConnectHeading: 'Paano Nag-uugnay ang 3 Lugar (Hilaga → Timog)',
      howConnectBody:
        'Ang National City ay kumokonekta sa Chula Vista sa pamamagitan ng Sweetwater Bikeway at Pepper Park patungong Bayfront / E Street. Ang Chula Vista ay kumokonekta sa Imperial Beach sa pamamagitan ng Bayshore / Palomar Street corridor papuntang Palm Avenue at Hollister. Mula sa Imperial Beach, maaaring magtungo pakanluran sa Pier o pahilaga sa Silver Strand patungong Coronado.',
      routeConnectionLabel: 'Kumokonekta sa',
      routeSafetyLabel: 'Paalala sa kaligtasan',
      surfaceProtected: 'Hiwalay na daan',
      surfaceMixed: 'Bike lane sa kalsada',
      surfaceConnector: 'Koneksyon ng lungsod',
      routes: {
        nc_harbor_civic: {
          title: 'Harbor Drive at Civic Center Bayway',
          streets: '32nd St perimeter · Civic Center Dr · 24th St Station · Pepper Park',
          connection: 'Sumasalubong sa Sweetwater River connector sa Pepper Park patungong Chula Vista.',
          tip: 'Huwag pumasok sa bakod ng Naval Base sa 32nd St; maraming malalaking truck sa Harbor Dr.',
        },
        nc_sweetwater_plaza: {
          title: 'Sweetwater Rd at Plaza Bonita Corridor',
          streets: 'Highland Ave at Plaza Blvd · Sweetwater Sq · Plaza Bonita Rd',
          connection: 'Direktang dumidikit sa Sweetwater Bikeway pakanluran patungong Pepper Park at Bayshore.',
          tip: 'Mag-ingat sa mga driveway sa Plaza Blvd at maglakad sa loob ng Kimball Park plaza.',
        },
        cv_bayfront_marina: {
          title: 'Chula Vista Bayfront at Marina Parkway',
          streets: 'Bayfront / E St · Marina Pkwy · Main St at Bay Blvd · Bayside Park · Bayfront Park',
          connection: 'Tumatanggap ng mga rider mula sa National City sa E St at kumokonekta patungong Palomar at IB.',
          tip: 'Abangan ang pansamantalang detour ng konstruksyon malapit sa E St at H St.',
        },
        cv_third_ave_e_st: {
          title: 'Third Ave Village at E Street Connector',
          streets: 'Third Ave at H St · Third Ave Village · E St at Broadway · Bayfront / E St',
          connection: 'Nag-uugnay sa gitnang Chula Vista diretso sa Bayfront / E St trolley hub.',
          tip: 'Bawal ang e-bike o scooter sa bangketa ng Third Ave business district (CVMC Ch. 10.73).',
        },
        cv_transit_spine: {
          title: 'Bayfront – H St – Palomar Transit Spine',
          streets: 'Bayfront / E St Station · H Street Station · Palomar Street Station',
          connection: 'Direktang rutang hilaga–timog mula Chula Vista patungong connector ng Palm Ave / IB.',
          tip: 'Gamitin ang bike lane sa kalsada; bawal ang Class 3 e-bike sa lahat ng bangketa.',
        },
        ib_palm_seacoast: {
          title: 'Palm Avenue at Seacoast Drive Coastal Route',
          streets: 'Palm Ave at Hollister · 9th at Palm · 7th at Palm · IB Blvd at Seacoast · Pier',
          connection: 'Pangunahing daanan pasilangan–pakanluran mula Chula Vista / Bayshore patungong dagat.',
          tip: 'Mabilis ang trapiko sa Palm Ave (SR-75); bumaba at maglakad sa Pier at boardwalk.',
        },
        ib_silver_strand: {
          title: 'Silver Strand Coastal Path (IB ↔ Coronado)',
          streets: '7th St at Palm Ave · Silver Strand State Beach · Coronado waterfront',
          connection: 'Walang sasakyang daan na nag-uugnay sa Imperial Beach patungong Coronado at ferry.',
          tip: 'Mag-ingat sa hangin at buhangin; huwag pumasok sa Naval Base Coronado o boardwalk.',
        },
        conn_nc_to_cv: {
          title: 'Link 1: National City ↔ Chula Vista (Sweetwater / Pepper Park)',
          streets: 'Plaza Bonita trailhead · Sweetwater Rd at 24th · Pepper Park · River Mouth · E St',
          connection: 'Pangunahing tulay mula National City papuntang Chula Vista Bayfront.',
          tip: 'Patag na ruta sa tabi ng ilog; mag-ingat sa mga tawiran at ilalim ng freeway.',
        },
        conn_cv_to_ib: {
          title: 'Link 2: Chula Vista ↔ Imperial Beach (Bayshore South)',
          streets: 'Bayfront Park · Palomar St Station · Palm Ave at Hollister · 9th at Palm',
          connection: 'Direktang nag-uugnay sa timog na Chula Vista papunta sa gitnang Imperial Beach.',
          tip: 'Tumawid sa Palm Ave (SR-75) sa tamang stoplight at tiyaking maliwanag ang ilaw sa gabi.',
        },
        conn_ib_estuary: {
          title: 'Link 3: Imperial Beach ↔ Tijuana River Estuary Perimeter',
          streets: '9th at Palm · Hollister St corridor · Estuary multi-use access',
          connection: 'Nag-uugnay sa Imperial Beach patimog papuntang Border Field at Tijuana River Valley.',
          tip: 'Manatili sa nakatalagang multi-use road; may multa at impound ang off-trail throttle e-moto.',
        },
      },
    },
    kits: {
      heading: 'Mga Printable na QR Kit',
      subheading:
        'Mga countertop display, helmet card, gabay sa batas, at training sheet na may anonymous QR analytics.',
      downloadBtn: 'I-log at I-print',
      previewQrBtn: 'Subukan ang QR Page',
      printBtn: 'I-print',
      items: [
        {
          id: 'countertop',
          slug: 'pilot-ebike',
          title: 'Countertop QR Display',
          description: 'Display sa counter na nag-uugnay sa gabay ng Class 1–3 e-bike.',
          format: 'Letter / 5×7',
        },
        {
          id: 'helmet_card',
          slug: 'pilot-helmet',
          title: 'Helmet Fit Reminder Card',
          description: 'Pocket card para sa tamang 2-2-2 strap fit ng bata at matanda.',
          format: '3.5×2',
        },
        {
          id: 'law_guide',
          slug: 'pilot-general',
          title: 'Quick-Reference Law Guide',
          description: 'Buod ng batas sa ilaw, sidewalk, at bilis ng e-bike sa California.',
          format: 'Tri-Fold',
        },
        {
          id: 'poster',
          slug: 'pilot-general',
          title: 'Poster ng Kaligtasan ng Baterya',
          description: 'Mga paalala sa UL 2849 / UL 2271 at ligtas na pag-charge.',
          format: '11×17',
        },
        {
          id: 'employee_sheet',
          slug: 'pilot-ebike',
          title: 'Employee Onboarding Sheet',
          description: 'Maikling gabay para sa staff tungkol sa helmet, ilaw, at opt-in policy.',
          format: 'Isang pahina',
        },
      ],
    },
    docs: {
      heading: 'Pag-upload ng Dokumento, Poster at Event',
      subheading:
        'Mag-upload ng community development poster, flyer ng event, larawan ng trail, PDF, o Office file (.docx, .xlsx, .pptx, .jpg, .png, .webp) upang makuha ang petsa, lugar, at tala ng kaligtasan.',
      categoryLabel: 'Uri ng file',
      categories: {
        poster: 'Poster ng Komunidad',
        event: 'Iskedyul ng Event',
        policy: 'Kaligtasan / Patakaran',
        trail: 'Larawan ng Trail',
      },
      uploadLabel: 'Pumili o mag-drop ng poster, larawan, o dokumento',
      uploadHint: 'PDF, DOCX, XLSX, PPTX, JPG, PNG, o WEBP hanggang 20 MB',
      readyLabel: 'Handang suriin',
      focusQuestionLabel: 'Espesipikong tanong (opsyonal)',
      questionPlaceholder: 'Opsyonal: magtanong tungkol sa petsa, lugar, RSVP, batas, o kondisyon ng trail...',
      analyzeBtn: 'Suriin ang File',
      analyzingBtn: 'Sinusuri ang file...',
      summaryTitle: 'Buod',
      keyPointsTitle: 'Mahahalagang Punto',
      structuredTitle: 'Mga Nakuhang Datos at Event',
      alertsTitle: 'Mga Alerto at Hakbang',
      followUpPlaceholder: 'Magtanong ng karagdagang tanong batay sa file...',
      askBtn: 'Magtanong',
      recentTitle: 'Mga Kamakailang Upload at Pagsusuri',
      loadingHistory: 'Nilo-load ang kasaysayan...',
      emptyHistory:
        'Wala pang nasuring file. Mag-upload ng community poster, event flyer, PDF ng ordinansa, o larawan ng trail sa itaas.',
      emptyStateTitle: 'Handa para sa pagsusuri ng poster, event, o dokumento',
      emptyStateBody:
        'Mag-upload ng community development poster (.jpg, .png, .webp), event flyer PDF, spreadsheet (.xlsx), presentation (.pptx), o larawan ng trail upang makuha ang petsa, lugar, contact, at safety tips.',
      selectFileError: 'Pumili muna ng PDF, Office file, o larawang poster/photo.',
      unsupportedError: 'Hindi suportadong format. Mag-upload ng .pdf, .docx, .xlsx, .pptx, .jpg, .png, o .webp.',
      analyzeFailedError: 'Hindi masuri ang na-upload na file.',
      askFailedError: 'Hindi masagot ang karagdagang tanong.',
      networkError: 'Error sa network habang kumokonekta sa serbisyo ng pagsusuri.',
      offBeat: {
        heading: 'Off the Beaten Paths — Mga Paboritong Bike Trail',
        subheading:
          'Tahimik na gravel trail, boardwalk sa wetland, at bayfront path malayo sa mabigat na trapiko. May paboritong ruta o larawan ka ba? I-upload sa itaas bilang Larawan ng Trail.',
        uploadTrailBtn: 'Magbahagi ng Trail Photo',
        tipLabel: 'Payo sa pagsakay',
        surfaceGravel: 'Gravel / siksik na lupa',
        surfacePaved: 'Sementadong daan',
        surfaceDirt: 'Lupa sa baybayin',
        trails: {
          otay_valley: {
            title: 'Otay Valley Regional Park Trail',
            description:
              'Paliko-likong trail sa tabi ng Otay River sa pagitan ng Chula Vista at Imperial Beach na may malawak na tanawin ng burol.',
            tip: 'Gumamit ng mas malapad na gulong sa maluwag na graba at magdala ng tubig; kaunti ang lilim sa tanghali.',
          },
          sweetwater_river: {
            title: 'Sweetwater River at Marsh Bikeway',
            description:
              'Tahimik na sementadong ruta mula Bonita at National City pababa sa Pepper Park at baybayin na may boardwalk views.',
            tip: 'Bagalan sa kahoy na tulay at magbigay-daan sa mga naglalakad at nagmamasid ng ibon.',
          },
          tijuana_estuary: {
            title: 'Tijuana River Estuary Perimeter',
            description:
              'Tahimik na trail sa tabi ng baybayin malapit sa Imperial Beach na nakatanaw sa marshland, mga ibon, at dagat Pasipiko.',
            tip: 'Manatili lamang sa nakatalagang multi-use route; may multa at impound ang off-trail throttle e-moto.',
          },
          silver_strand: {
            title: 'Silver Strand Bayside Sunset Stretch',
            description:
              'Patag at walang sasakyang ruta mula Imperial Beach pahilaga patungong Coronado na may San Diego Bay sa isang gilid.',
            tip: 'Mag-ingat sa malakas na hangin at buhangin; magdala ng puting ilaw sa harap sa paglubog ng araw.',
          },
        },
      },
    },
    retailCard: {
      eyebrow: 'Network ng Kasosyong Tindahan',
      title: 'Gabay sa rider sa punto ng pagbili',
      body: 'Lumalabas lamang ang mga negosyo sa pampublikong direktoryo matapos silang tahasang pumayag. Pamahalaan ang profile ng tindahan, mga anunsyo, at pagsasanay ng staff sa Portal ng Tindahan.',
      cta: 'Buksan ang Portal ng Tindahan',
    },
    portal: {
      checkingAuth: 'Sinusuri ang estado ng pag-sign in...',
      gateTitle: 'Portal ng Kasosyong Tindahan at Moderasyon',
      gateSubtitle:
        'Mag-sign in gamit ang Google upang pamahalaan ang opt-in na profile ng tindahan, gumawa ng mga QR code na may anonymous analytics, suriin ang mga ulat ng panganib, at tapusin ang pagsasanay ng staff.',
      signInGoogle: 'Mag-sign In gamit ang Google',
      heading: 'Portal ng Kasosyong Tindahan',
      roleLabel: 'Tungkulin',
      roles: { owner: 'May-ari', staff: 'Staff', admin: 'Admin' },
      loadingRecords: 'Nilo-load ang mga tala ng portal...',
      loadError: 'Hindi ma-load ang mga tala ng portal.',
      tabs: {
        shops: 'Mga Tindahan at Opt-In',
        qr: 'QR Analytics',
        moderation: 'Moderasyon',
        training: 'Pagsasanay',
        audit: 'Audit Log',
      },
      directory: {
        heading: 'Direktoryo ng mga Bike Shop at Volunteer sa South Bay',
        subheading:
          'Mga lokal na tindahan ng bisikleta at e-bike sa National City, Chula Vista, Imperial Beach, at kalapit na Bonita para sa outreach, pamamahagi ng safety kit, at volunteer partnerships.',
        consentNote:
          'Paalala: Ang mga tindahang may markang "Outreach Prospect" ay hindi pa opisyal na kalahok ng SouthBay ClearRide. Nakalista sila rito bilang lokal na contact para sa outreach at serbisyo.',
        filterAll: 'Lahat',
        filterNearby: 'Malapit / Bonita',
        badgeOptedIn: 'Opisyal na Kasosyo',
        badgeOutreach: 'Outreach Prospect',
        languagesLabel: 'Mga Wika',
        empty: 'Walang nakitang bike shop para sa napiling lugar.',
      },
      shops: {
        colShop: 'Tindahan',
        colCity: 'Lungsod',
        colStatus: 'Katayuan',
        colConsent: 'Pahintulot sa Listahan',
        colAction: 'Aksyon',
        optedIn: 'Pumayag (pampubliko)',
        unlisted: 'Hindi nakalista (outreach)',
        pauseListing: 'I-pause ang Listahan',
        confirmOptIn: 'Kumpirmahin ang Opt-In',
        statuses: {
          invited: 'Inimbitahan',
          active: 'Aktibo',
          paused: 'Naka-pause',
          removed: 'Inalis',
        },
        partnerName: 'Pangalan ng kasosyo',
        shopNamePlaceholder: 'Pangalan ng tindahan',
        slug: 'Slug',
        city: 'Lungsod',
        addProspect: 'Magdagdag ng Prospect',
        prospectAdded: 'Naidagdag ang inimbitahang prospect (hindi nakalista hanggang pumayag).',
        optInUpdated: 'na-update ang listahan sa',
        listedWord: 'nakalista',
        unlistedWord: 'hindi nakalista',
        updateError: 'Hindi ma-update ang opt-in ng tindahan.',
        networkError: 'Error sa network habang ina-update ang tindahan.',
        createError: 'Hindi maidagdag ang prospect.',
      },
      qr: {
        colQr: 'QR Code',
        colStation: 'Estasyon',
        colScans: 'Mga Scan',
        colLangs: 'Mga Wika (EN / ES / TL)',
        colDevice: 'Device',
        colPreview: 'Subukan',
        mobShort: 'mob',
        deskShort: 'desk',
        testBtn: 'Subukan',
        station: 'Estasyon',
        label: 'Pangalan ng QR',
        labelPlaceholder: 'Display sa counter',
        slug: 'Slug',
        category: 'Kategorya',
        categories: {
          'e-bike': 'e-bike',
          kids: 'bata',
          general: 'pangkalahatan',
        },
        lang: 'Wika',
        createBtn: 'Gumawa ng QR',
        createdPrefix: 'Nagawang QR code',
        createError: 'Hindi magawa ang QR code.',
      },
      moderation: {
        hazardQueueTitle: 'Pila ng Panganib sa Komunidad',
        statusLabel: 'Katayuan',
        statuses: {
          draft: 'Draft',
          pending: 'Nakabinbin',
          published: 'Nailathala',
          rejected: 'Tinanggihan',
          expired: 'Nag-expire',
        },
        approvePublish: 'Aprubahan at Ilathala',
        reject: 'Tanggihan',
        hazardUpdatedPrefix: 'Minarkahan ang ulat bilang',
        hazardError: 'Hindi ma-update ang katayuan ng ulat.',
        newAnnouncementTitle: 'Bagong Anunsyo sa Kaligtasan',
        headlinePlaceholder: 'Pamagat ng anunsyo',
        bodyPlaceholder: 'Malinaw na detalye ng anunsyo para sa kaligtasan ng rider...',
        publishBtn: 'Ilathala ang Anunsyo',
        submitReviewBtn: 'Ipasa para sa Pagsusuri',
        announcementPublished: 'Nailathala ang anunsyo.',
        announcementSubmitted: 'Naipasa ang anunsyo para sa pagsusuri.',
        announcementError: 'Hindi magawa ang anunsyo.',
        announcementsTitle: 'Mga Anunsyo',
        approve: 'Aprubahan',
      },
      training: {
        completedPrefix: 'Natapos',
        notCompleted: 'Hindi pa tapos',
        submitQuiz: 'Ipasa ang Pagsusulit',
        scoreLabel: 'Iskor',
        correctLabel: 'tama',
        quizError: 'Hindi mamarkahan ang pagsusulit.',
        strings: {
          'E-Bike Class Identification (CA DMV)': 'Pagkilala sa Klase ng E-Bike (CA DMV)',
          'Which e-bike class requires riders of all ages in California to wear a helmet and be at least 16 years old?':
            'Aling klase ng e-bike ang nag-uutos sa lahat ng rider sa California na magsuot ng helmet at maging 16 taong gulang pataas?',
          'Class 1 (20 mph pedal-assist)': 'Class 1 (pedal-assist hanggang 20 mph)',
          'Class 2 (20 mph throttle-assist)': 'Class 2 (throttle-assist hanggang 20 mph)',
          'Class 3 (28 mph pedal-assist)': 'Class 3 (pedal-assist hanggang 28 mph)',
          'What is the maximum assisted speed for Class 1 and Class 2 e-bikes in California?':
            'Ano ang pinakamataas na bilis na may tulong para sa Class 1 at Class 2 e-bike sa California?',
          'Point-of-Sale Battery & Night Visibility Safety': 'Kaligtasan ng Baterya at Visibility sa Gabi sa Tindahan',
          'Which safety certification should staff highlight when reviewing lithium-ion e-bike electrical systems?':
            'Aling sertipikasyon ng kaligtasan ang dapat bigyang-diin ng staff sa mga lithium-ion na sistema ng e-bike?',
          'Under California Vehicle Code, how far ahead must a front white headlight be visible when riding after dark?':
            'Sa ilalim ng California Vehicle Code, gaano kalayo dapat makita ang puting ilaw sa harap kapag madilim?',
          '50 feet': '50 talampakan',
          '150 feet': '150 talampakan',
          '300 feet': '300 talampakan',
          'ClearRide Retail Listing & Opt-In Policy': 'Patakaran sa Listahan at Opt-In ng Tindahan ng ClearRide',
          'When is a bicycle retailer publicly listed as an official participating partner on SouthBay ClearRide?':
            'Kailan pampublikong nakalista ang isang tindahan ng bisikleta bilang opisyal na kasosyo ng SouthBay ClearRide?',
          'Automatically upon outreach email': 'Awtomatiko pagkatapos ng outreach email',
          'Only after explicitly opting in to participate': 'Pagkatapos lamang na tahasang pumayag na lumahok',
          'After any customer scans a brochure': 'Pagkatapos mag-scan ng brochure ang sinumang customer',
        },
      },
      audit: {
        colTimestamp: 'Oras',
        colAction: 'Aksyon',
        colDetail: 'Detalye',
        empty: 'Wala pang naka-log na entry sa audit.',
      },
    },
    footer: {
      initiative: 'SouthBay ClearRide · Piloto ng LightUp ClearRide Initiative',
      pilotNotice: 'Bukas na proyektong pang-edukasyon para sa Chula Vista, National City, at Imperial Beach.',
      mapsNotice: 'May mga feature ng Google Maps Platform na sakop ng Google Maps End User Terms.',
    },
  },
};
