import { relations, sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const shopStatusEnum = pgEnum('shop_status', ['invited', 'active', 'paused', 'removed']);
export const userRoleEnum = pgEnum('user_role', ['owner', 'staff', 'admin']);
export const postStatusEnum = pgEnum('post_status', ['draft', 'pending', 'published', 'rejected', 'expired']);
export const langCodeEnum = pgEnum('lang_code', ['en', 'es', 'tl']);
export const docCategoryEnum = pgEnum('doc_category', ['policy', 'poster', 'event', 'trail']);
export const engagementEventTypeEnum = pgEnum('engagement_event_type', [
  'unlock_granted',
  'return_visit',
  'map_open',
  'places_search',
  'doc_analyze',
  'doc_followup',
  'issue_read',
  'route_focus',
  'zone_focus',
]);
export const kitTypeEnum = pgEnum('kit_type', [
  'countertop',
  'helmet_card',
  'employee_sheet',
  'poster',
  'law_guide',
]);

export type ShopStatus = (typeof shopStatusEnum.enumValues)[number];
export type UserRole = (typeof userRoleEnum.enumValues)[number];
export type PostStatus = (typeof postStatusEnum.enumValues)[number];
export type LangCode = (typeof langCodeEnum.enumValues)[number];
export type DocCategoryDb = (typeof docCategoryEnum.enumValues)[number];
export type EngagementEventType = (typeof engagementEventTypeEnum.enumValues)[number];
export type KitType = (typeof kitTypeEnum.enumValues)[number];

export const shops = pgTable('shops', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  address: text('address'),
  city: text('city'),
  phone: text('phone'),
  website: text('website'),
  hours: jsonb('hours').$type<Record<string, string>>(),
  languages: langCodeEnum('languages')
    .array()
    .notNull()
    .default(sql`ARRAY['en']::lang_code[]`),
  status: shopStatusEnum('status').notNull().default('invited'),
  listingOptIn: boolean('listing_opt_in').notNull().default(false),
  optedInAt: timestamp('opted_in_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const members = pgTable('members', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().unique().defaultRandom(),
  firebaseUid: text('firebase_uid').unique(),
  email: text('email'),
  shopId: uuid('shop_id').references(() => shops.id, { onDelete: 'cascade' }),
  role: userRoleEnum('role').notNull().default('staff'),
  displayName: text('display_name'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const qrCodes = pgTable('qr_codes', {
  id: uuid('id').primaryKey().defaultRandom(),
  shopId: uuid('shop_id')
    .notNull()
    .references(() => shops.id, { onDelete: 'cascade' }),
  slug: text('slug').notNull().unique(),
  label: text('label').notNull(),
  category: text('category'),
  defaultLang: langCodeEnum('default_lang').notNull().default('en'),
  targetPath: text('target_path').notNull().default('/start'),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const scans = pgTable(
  'scans',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    qrId: uuid('qr_id')
      .notNull()
      .references(() => qrCodes.id, { onDelete: 'cascade' }),
    scannedAt: timestamp('scanned_at', { withTimezone: true }).notNull().defaultNow(),
    lang: langCodeEnum('lang'),
    device: text('device'),
    referrerKind: text('referrer_kind'),
  },
  (table) => [index('scans_qr_id_scanned_at_idx').on(table.qrId, table.scannedAt.desc())],
);

export const announcements = pgTable('announcements', {
  id: uuid('id').primaryKey().defaultRandom(),
  shopId: uuid('shop_id')
    .notNull()
    .references(() => shops.id, { onDelete: 'cascade' }),
  authorId: uuid('author_id').references(() => members.id, { onDelete: 'set null' }),
  status: postStatusEnum('status').notNull().default('draft'),
  startsAt: timestamp('starts_at', { withTimezone: true }),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  reviewedBy: uuid('reviewed_by').references(() => members.id, { onDelete: 'set null' }),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  reviewNote: text('review_note'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const announcementTranslations = pgTable(
  'announcement_translations',
  {
    announcementId: uuid('announcement_id')
      .notNull()
      .references(() => announcements.id, { onDelete: 'cascade' }),
    lang: langCodeEnum('lang').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
  },
  (table) => [primaryKey({ columns: [table.announcementId, table.lang] })],
);

export const kitDownloads = pgTable('kit_downloads', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  shopId: uuid('shop_id')
    .notNull()
    .references(() => shops.id, { onDelete: 'cascade' }),
  qrId: uuid('qr_id').references(() => qrCodes.id, { onDelete: 'set null' }),
  kit: kitTypeEnum('kit').notNull(),
  lang: langCodeEnum('lang').notNull(),
  downloadedAt: timestamp('downloaded_at', { withTimezone: true }).notNull().defaultNow(),
});

export const contentItems = pgTable(
  'content_items',
  {
    key: text('key').notNull(),
    lang: langCodeEnum('lang').notNull(),
    text: text('text').notNull(),
    sourceUrl: text('source_url'),
    reviewedBy: text('reviewed_by'),
    reviewedAt: date('reviewed_at'),
    reviewDue: date('review_due'),
  },
  (table) => [primaryKey({ columns: [table.key, table.lang] })],
);

export const trainingModules = pgTable('training_modules', {
  id: uuid('id').primaryKey().defaultRandom(),
  titleKey: text('title_key').notNull().unique(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const trainingQuestions = pgTable('training_questions', {
  id: uuid('id').primaryKey().defaultRandom(),
  moduleId: uuid('module_id')
    .notNull()
    .references(() => trainingModules.id, { onDelete: 'cascade' }),
  promptKey: text('prompt_key').notNull().unique(),
  options: jsonb('options').$type<Array<{ key: string; correct: boolean }>>().notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const trainingProgress = pgTable(
  'training_progress',
  {
    memberId: uuid('member_id')
      .notNull()
      .references(() => members.id, { onDelete: 'cascade' }),
    moduleId: uuid('module_id')
      .notNull()
      .references(() => trainingModules.id, { onDelete: 'cascade' }),
    score: integer('score'),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (table) => [primaryKey({ columns: [table.memberId, table.moduleId] })],
);

export const auditLog = pgTable('audit_log', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  actorId: uuid('actor_id'),
  shopId: uuid('shop_id'),
  action: text('action').notNull(),
  detail: jsonb('detail').$type<Record<string, unknown>>(),
  at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
});

export const hazardReports = pgTable('hazard_reports', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  city: text('city').notNull(),
  locationLabel: text('location_label').notNull(),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  lang: langCodeEnum('lang').notNull().default('en'),
  status: postStatusEnum('status').notNull().default('pending'),
  severity: text('severity').notNull().default('moderate'),
  reporterName: text('reporter_name'),
  submittedByMemberId: uuid('submitted_by_member_id').references(() => members.id, {
    onDelete: 'set null',
  }),
  reviewedBy: uuid('reviewed_by').references(() => members.id, { onDelete: 'set null' }),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  reviewNote: text('review_note'),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const analyzedDocuments = pgTable('analyzed_documents', {
  id: uuid('id').primaryKey().defaultRandom(),
  memberId: uuid('member_id').references(() => members.id, { onDelete: 'set null' }),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  fileSizeBytes: integer('file_size_bytes').notNull(),
  category: docCategoryEnum('category').notNull().default('policy'),
  lang: langCodeEnum('lang').notNull().default('en'),
  question: text('question'),
  summary: text('summary').notNull(),
  keyPoints: jsonb('key_points').$type<string[]>().notNull(),
  structuredData: jsonb('structured_data').$type<Array<{ label: string; value: string }>>().notNull(),
  safetyAlerts: jsonb('safety_alerts').$type<string[]>().notNull(),
  previewImage: text('preview_image'),
  moderationStatus: postStatusEnum('moderation_status').notNull().default('pending'),
  reviewedBy: uuid('reviewed_by').references(() => members.id, { onDelete: 'set null' }),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  reviewNote: text('review_note'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  lang: langCodeEnum('lang').notNull().default('en'),
  city: text('city').notNull().default('All South Bay'),
  active: boolean('active').notNull().default(true),
  unsubscribeToken: text('unsubscribe_token').notNull().unique(),
  visitCount: integer('visit_count').notNull().default(1),
  lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
  subscribedAt: timestamp('subscribed_at', { withTimezone: true }).notNull().defaultNow(),
  unsubscribedAt: timestamp('unsubscribed_at', { withTimezone: true }),
});

export const engagementEvents = pgTable(
  'engagement_events',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    subscriberId: uuid('subscriber_id').references(() => newsletterSubscribers.id, {
      onDelete: 'set null',
    }),
    memberId: uuid('member_id').references(() => members.id, { onDelete: 'set null' }),
    eventType: engagementEventTypeEnum('event_type').notNull(),
    lang: langCodeEnum('lang').notNull().default('en'),
    meta: text('meta'),
    occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('engagement_type_time_idx').on(table.eventType, table.occurredAt.desc()),
    index('engagement_sub_time_idx').on(table.subscriberId, table.occurredAt.desc()),
  ],
);

export const newsletterIssues = pgTable('newsletter_issues', {
  id: uuid('id').primaryKey().defaultRandom(),
  issueNumber: integer('issue_number').notNull().unique(),
  slug: text('slug').notNull().unique(),
  coverMonth: text('cover_month').notNull(),
  status: postStatusEnum('status').notNull().default('draft'),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  authorId: uuid('author_id').references(() => members.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const newsletterTranslations = pgTable(
  'newsletter_translations',
  {
    issueId: uuid('issue_id')
      .notNull()
      .references(() => newsletterIssues.id, { onDelete: 'cascade' }),
    lang: langCodeEnum('lang').notNull(),
    title: text('title').notNull(),
    deck: text('deck').notNull(),
    bodyIntro: text('body_intro').notNull(),
    sections: jsonb('sections')
      .$type<Array<{ heading: string; body: string; sourceLabel?: string; sourceUrl?: string }>>()
      .notNull(),
    highlights: jsonb('highlights')
      .$type<Array<{ metric: string; label: string; context: string; sourceLabel: string; sourceUrl: string }>>()
      .notNull(),
    actionChecklist: jsonb('action_checklist').$type<string[]>().notNull(),
  },
  (table) => [primaryKey({ columns: [table.issueId, table.lang] })],
);

export const shopsRelations = relations(shops, ({ many }) => ({
  members: many(members),
  qrCodes: many(qrCodes),
  announcements: many(announcements),
  kitDownloads: many(kitDownloads),
}));

export const membersRelations = relations(members, ({ one, many }) => ({
  shop: one(shops, { fields: [members.shopId], references: [shops.id] }),
  trainingProgress: many(trainingProgress),
}));

export const qrCodesRelations = relations(qrCodes, ({ one, many }) => ({
  shop: one(shops, { fields: [qrCodes.shopId], references: [shops.id] }),
  scans: many(scans),
}));

export const announcementsRelations = relations(announcements, ({ one, many }) => ({
  shop: one(shops, { fields: [announcements.shopId], references: [shops.id] }),
  translations: many(announcementTranslations),
}));

export const newsletterIssuesRelations = relations(newsletterIssues, ({ many }) => ({
  translations: many(newsletterTranslations),
}));

export const trainingModulesRelations = relations(trainingModules, ({ many }) => ({
  questions: many(trainingQuestions),
}));
