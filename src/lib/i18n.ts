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
    uploadLabel: string;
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
      heading: 'Safety Document & File Analyzer',
      subheading:
        'Upload PDF, Word (.docx), Excel (.xlsx), or PowerPoint (.pptx) files to summarize key points, extract structured tables, and answer grounded questions.',
      uploadLabel: 'Select or drop a document (.pdf, .docx, .xlsx, .pptx)',
      questionPlaceholder: 'Optional: ask a specific question about this document (e.g., deadlines, helmet requirements, budget rows)...',
      analyzeBtn: 'Analyze Document',
      analyzingBtn: 'Analyzing file...',
      summaryTitle: 'Executive Summary',
      keyPointsTitle: 'Key Takeaways',
      structuredTitle: 'Extracted Structured Facts',
      alertsTitle: 'Safety, Compliance & Action Items',
      followUpPlaceholder: 'Ask a follow-up question grounded in the extracted document...',
      askBtn: 'Ask Question',
      recentTitle: 'Recent Analyzed Documents',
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
      heading: 'Analizador de Documentos de Seguridad',
      subheading:
        'Suba archivos PDF, Word (.docx), Excel (.xlsx) o PowerPoint (.pptx) para resumir puntos clave, extraer datos estructurados y responder preguntas.',
      uploadLabel: 'Seleccione un documento (.pdf, .docx, .xlsx, .pptx)',
      questionPlaceholder: 'Opcional: haga una pregunta específica sobre este archivo...',
      analyzeBtn: 'Analizar Documento',
      analyzingBtn: 'Analizando archivo...',
      summaryTitle: 'Resumen Ejecutivo',
      keyPointsTitle: 'Puntos Clave',
      structuredTitle: 'Datos Estructurados Extraídos',
      alertsTitle: 'Alertas de Seguridad y Acciones',
      followUpPlaceholder: 'Haga una pregunta adicional basada en este documento...',
      askBtn: 'Preguntar',
      recentTitle: 'Análisis Recientes',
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
      heading: 'Tagasuri ng Dokumento ng Kaligtasan',
      subheading:
        'Mag-upload ng PDF, Word (.docx), Excel (.xlsx), o PowerPoint (.pptx) upang ibuod, kumuha ng structured data, at sumagot ng mga tanong.',
      uploadLabel: 'Pumili ng dokumento (.pdf, .docx, .xlsx, .pptx)',
      questionPlaceholder: 'Opsyonal: magtanong tungkol sa file na ito...',
      analyzeBtn: 'Suriin ang Dokumento',
      analyzingBtn: 'Sinusuri ang file...',
      summaryTitle: 'Buod',
      keyPointsTitle: 'Mahahalagang Punto',
      structuredTitle: 'Mga Nakuhang Datos',
      alertsTitle: 'Mga Alerto at Hakbang',
      followUpPlaceholder: 'Magtanong ng karagdagang tanong batay sa dokumento...',
      askBtn: 'Magtanong',
      recentTitle: 'Mga Kamakailang Pagsusuri',
    },
    footer: {
      initiative: 'SouthBay ClearRide · Piloto ng LightUp ClearRide Initiative',
      pilotNotice: 'Bukas na proyektong pang-edukasyon para sa Chula Vista, National City, at Imperial Beach.',
      mapsNotice: 'May mga feature ng Google Maps Platform na sakop ng Google Maps End User Terms.',
    },
  },
};
