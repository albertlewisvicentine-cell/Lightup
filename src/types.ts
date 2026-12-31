export type LangCode = 'en' | 'es' | 'tl';
export type ViewTab = 'hub' | 'map' | 'dispatch' | 'kits' | 'docs' | 'portal' | 'qr-landing';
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
    newsletterSubscribers?: number;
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
  category?: DocCategory;
  lang: LangCode;
  question: string | null;
  summary: string;
  keyPoints: string[];
  structuredData: Array<{ label: string; value: string }>;
  safetyAlerts: string[];
  previewImage?: string | null;
  moderationStatus?: 'draft' | 'pending' | 'published' | 'rejected' | 'expired';
  reviewNote?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface NewsletterSection {
  heading: string;
  body: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface NewsletterHighlight {
  metric: string;
  label: string;
  context: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface NewsletterIssuePublic {
  id: string;
  issueNumber: number;
  slug: string;
  coverMonth: string;
  status: 'draft' | 'pending' | 'published' | 'rejected' | 'expired';
  publishedAt: string | null;
  lang: LangCode;
  title: string;
  deck: string;
  bodyIntro: string;
  sections: NewsletterSection[];
  highlights: NewsletterHighlight[];
  actionChecklist: string[];
}

export interface NewsletterSubscriberSummary {
  totalActive: number;
  totalUnsubscribed: number;
  byLang: Record<string, number>;
  byCity: Record<string, number>;
  subscribers: Array<{
    id: string;
    email: string;
    lang: LangCode;
    city: string;
    active: boolean;
    visitCount?: number;
    lastSeenAt?: string;
    subscribedAt: string;
    unsubscribedAt: string | null;
  }>;
}

export interface SubscriberAccessState {
  unlocked: boolean;
  source: 'admin' | 'member' | 'subscriber' | 'none';
  city?: string | null;
  lang?: LangCode | null;
  quotas: {
    placesSearchLimit: number;
    placesSearchUsedToday: number;
    docAnalyzeLimit: number;
    docAnalyzeUsedToday: number;
    docFollowupLimit: number;
    docFollowupUsedToday: number;
  };
}

export interface EngagementSummary {
  totalEvents: number;
  returningSubscribers: number;
  activeSubscribersLast30d: number;
  usedToday: {
    mapOpens: number;
    placesSearches: number;
    docAnalyses: number;
    docFollowups: number;
  };
  dailyLimitsPerSubscriber: {
    placesSearch: number;
    docAnalyze: number;
    docFollowup: number;
  };
  byEventType: Record<string, number>;
  dailyTrend: Array<{
    date: string;
    events: number;
    costlyCalls: number;
  }>;
  topMeta: Array<{
    eventType: string;
    meta: string;
    count: number;
  }>;
}

export interface AuditLogRow {
  id: number;
  actorId: string | null;
  shopId: string | null;
  action: string;
  detail: Record<string, unknown> | null;
  at: string;
}
