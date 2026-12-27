export type LangCode = 'en' | 'es' | 'tl';
export type ViewTab = 'hub' | 'map' | 'kits' | 'docs' | 'portal' | 'qr-landing';
export type DocCategory = 'policy' | 'poster' | 'event' | 'trail';

export interface ContentItem {
  key: string;
  lang: LangCode;
  text: string;
  sourceUrl: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewDue: string | null;
}

export interface ShopRecord {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  city: string | null;
  phone: string | null;
  website: string | null;
  hours: Record<string, string> | null;
  languages: LangCode[];
  status: 'invited' | 'active' | 'paused' | 'removed';
  listingOptIn: boolean;
  optedInAt?: string | null;
  createdAt?: string;
}

export interface HazardReport {
  id: string;
  title: string;
  description: string;
  category: 'construction' | 'bike_lane' | 'hazard' | 'alert' | string;
  city: string;
  locationLabel: string;
  lat: number;
  lng: number;
  lang: LangCode;
  status: 'draft' | 'pending' | 'published' | 'rejected' | 'expired';
  severity: 'low' | 'moderate' | 'high' | string;
  reporterName: string | null;
  reviewNote?: string | null;
  createdAt: string;
}

export interface PublicAnnouncement {
  id: string;
  shopName: string;
  createdAt: string;
  title: string;
  body: string;
  lang: LangCode;
}

export interface OverviewResponse {
  content: ContentItem[];
  shops: ShopRecord[];
  outreachShops?: ShopRecord[];
  hazards: HazardReport[];
  announcements: PublicAnnouncement[];
  stats: {
    totalScans: number;
    activeQrCodes: number;
    publishedAlerts: number;
    kitDownloads: number;
  };
}

export interface MemberProfile {
  id: string;
  userId: string;
  firebaseUid: string | null;
  email: string | null;
  shopId: string | null;
  role: 'owner' | 'staff' | 'admin';
  displayName: string | null;
}

export interface QrCodeAnalytics {
  id: string;
  shopId: string;
  shopName: string;
  slug: string;
  label: string;
  category: string | null;
  defaultLang: LangCode;
  targetPath: string;
  active: boolean;
  createdAt: string;
  totalScans: number;
  byLang: Record<string, number>;
  byDevice: Record<string, number>;
}

export interface TrainingModuleItem {
  id: string;
  titleKey: string;
  sortOrder: number;
  progress: { score: number | null; completedAt: string | null } | null;
  questions: Array<{
    id: string;
    promptKey: string;
    options: Array<{ key: string }>;
  }>;
}

export interface PortalAnnouncement {
  id: string;
  shopId: string;
  shopName: string;
  status: 'draft' | 'pending' | 'published' | 'rejected' | 'expired';
  reviewNote: string | null;
  createdAt: string;
  translations: Array<{
    announcementId: string;
    lang: LangCode;
    title: string;
    body: string;
  }>;
}

export interface AnalyzedDocRecord {
  id: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  lang: LangCode;
  question: string | null;
  summary: string;
  keyPoints: string[];
  structuredData: Array<{ label: string; value: string }>;
  safetyAlerts: string[];
  createdAt: string;
}

export interface AuditLogRow {
  id: number;
  actorId: string | null;
  shopId: string | null;
  action: string;
  detail: Record<string, unknown> | null;
  at: string;
}
