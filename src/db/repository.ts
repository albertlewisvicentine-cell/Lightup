import crypto from 'crypto';
import { and, desc, eq, gte, inArray, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  analyzedDocuments,
  announcements,
  announcementTranslations,
  auditLog,
  contentItems,
  engagementEvents,
  hazardReports,
  kitDownloads,
  members,
  newsletterIssues,
  newsletterSubscribers,
  newsletterTranslations,
  qrCodes,
  scans,
  shops,
  trainingModules,
  trainingProgress,
  trainingQuestions,
  type DocCategoryDb,
  type EngagementEventType,
  type KitType,
  type LangCode,
  type PostStatus,
  type ShopStatus,
  type UserRole,
} from './schema.ts';
import type { MemberRecord } from '../middleware/auth.ts';

function wrapDbError(label: string, error: unknown): never {
  console.error(`DB error [${label}]:`, error);
  throw new Error('Database operation failed. Please try again later.', { cause: error });
}

export async function syncMemberFromFirebase(params: {
  firebaseUid: string;
  email: string;
  displayName?: string;
}): Promise<MemberRecord> {
  try {
    const existing = await db
      .select()
      .from(members)
      .where(eq(members.firebaseUid, params.firebaseUid))
      .limit(1);

    if (existing[0]) {
      const [updated] = await db
        .update(members)
        .set({
          email: params.email,
          displayName: params.displayName || existing[0].displayName,
        })
        .where(eq(members.id, existing[0].id))
        .returning();
      return {
        id: updated.id,
        userId: updated.userId,
        firebaseUid: updated.firebaseUid,
        email: updated.email,
        shopId: updated.shopId,
        role: updated.role,
        displayName: updated.displayName,
      };
    }

    // First account in the pilot becomes platform admin so the owner can review queues
    const totalCount = await db.select({ count: sql<number>`count(*)::int` }).from(members);
    const isFirstMember = (totalCount[0]?.count ?? 0) === 0;
    const pilotShop = await db
      .select({ id: shops.id })
      .from(shops)
      .where(eq(shops.slug, 'southbay-pilot-hub'))
      .limit(1);

    const assignedRole: UserRole = isFirstMember ? 'admin' : 'owner';

    const [created] = await db
      .insert(members)
      .values({
        firebaseUid: params.firebaseUid,
        email: params.email,
        displayName: params.displayName || params.email.split('@')[0],
        role: assignedRole,
        shopId: assignedRole === 'admin' ? null : (pilotShop[0]?.id ?? null),
      })
      .onConflictDoUpdate({
        target: members.firebaseUid,
        set: {
          email: params.email,
        },
      })
      .returning();

    return {
      id: created.id,
      userId: created.userId,
      firebaseUid: created.firebaseUid,
      email: created.email,
      shopId: created.shopId,
      role: created.role,
      displayName: created.displayName,
    };
  } catch (error) {
    wrapDbError('syncMemberFromFirebase', error);
  }
}

export async function getPublicOverview(lang: LangCode) {
  try {
    const contentRows = await db
      .select()
      .from(contentItems)
      .where(eq(contentItems.lang, lang));

    const activeOptedInShops = await db
      .select({
        id: shops.id,
        name: shops.name,
        slug: shops.slug,
        address: shops.address,
        city: shops.city,
        phone: shops.phone,
        website: shops.website,
        hours: shops.hours,
        languages: shops.languages,
        status: shops.status,
        listingOptIn: shops.listingOptIn,
      })
      .from(shops)
      .where(and(eq(shops.status, 'active'), eq(shops.listingOptIn, true)))
      .orderBy(shops.name);

    const outreachDirectoryShops = await db
      .select({
        id: shops.id,
        name: shops.name,
        slug: shops.slug,
        address: shops.address,
        city: shops.city,
        phone: shops.phone,
        website: shops.website,
        hours: shops.hours,
        languages: shops.languages,
        status: shops.status,
        listingOptIn: shops.listingOptIn,
      })
      .from(shops)
      .where(inArray(shops.status, ['invited', 'active', 'paused']))
      .orderBy(shops.city, shops.name);

    const publishedHazards = await db
      .select({
        id: hazardReports.id,
        title: hazardReports.title,
        description: hazardReports.description,
        category: hazardReports.category,
        city: hazardReports.city,
        locationLabel: hazardReports.locationLabel,
        lat: hazardReports.lat,
        lng: hazardReports.lng,
        lang: hazardReports.lang,
        status: hazardReports.status,
        severity: hazardReports.severity,
        reporterName: hazardReports.reporterName,
        createdAt: hazardReports.createdAt,
      })
      .from(hazardReports)
      .where(eq(hazardReports.status, 'published'))
      .orderBy(desc(hazardReports.createdAt));

    const annRows = await db
      .select({
        id: announcements.id,
        shopId: announcements.shopId,
        status: announcements.status,
        startsAt: announcements.startsAt,
        expiresAt: announcements.expiresAt,
        createdAt: announcements.createdAt,
        shopName: shops.name,
      })
      .from(announcements)
      .innerJoin(shops, eq(announcements.shopId, shops.id))
      .where(eq(announcements.status, 'published'))
      .orderBy(desc(announcements.createdAt))
      .limit(12);

    const annIds = annRows.map((a) => a.id);
    const translations =
      annIds.length > 0
        ? await db
            .select()
            .from(announcementTranslations)
            .where(inArray(announcementTranslations.announcementId, annIds))
        : [];

    const hydratedAnnouncements = annRows.map((a) => {
      const t =
        translations.find((tr) => tr.announcementId === a.id && tr.lang === lang) ||
        translations.find((tr) => tr.announcementId === a.id && tr.lang === 'en') ||
        translations.find((tr) => tr.announcementId === a.id);
      return {
        id: a.id,
        shopName: a.shopName,
        createdAt: a.createdAt,
        title: t?.title ?? '',
        body: t?.body ?? '',
        lang: t?.lang ?? lang,
      };
    });

    const scanTotalRow = await db.select({ count: sql<number>`count(*)::int` }).from(scans);
    const kitTotalRow = await db.select({ count: sql<number>`count(*)::int` }).from(kitDownloads);
    const qrTotalRow = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(qrCodes)
      .where(eq(qrCodes.active, true));
    const subTotalRow = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.active, true));

    return {
      content: contentRows,
      shops: activeOptedInShops,
      outreachShops: outreachDirectoryShops,
      hazards: publishedHazards,
      announcements: hydratedAnnouncements,
      stats: {
        totalScans: scanTotalRow[0]?.count ?? 0,
        activeQrCodes: qrTotalRow[0]?.count ?? 0,
        publishedAlerts: publishedHazards.length,
        kitDownloads: kitTotalRow[0]?.count ?? 0,
        newsletterSubscribers: subTotalRow[0]?.count ?? 0,
      },
    };
  } catch (error) {
    wrapDbError('getPublicOverview', error);
  }
}

export async function recordQrScanAndGetPayload(params: {
  slug: string;
  lang?: LangCode;
  device: string;
  referrerKind: string;
}) {
  try {
    const qrRow = await db
      .select({
        id: qrCodes.id,
        slug: qrCodes.slug,
        label: qrCodes.label,
        category: qrCodes.category,
        defaultLang: qrCodes.defaultLang,
        active: qrCodes.active,
        shopId: shops.id,
        shopName: shops.name,
        shopCity: shops.city,
        shopOptIn: shops.listingOptIn,
      })
      .from(qrCodes)
      .innerJoin(shops, eq(qrCodes.shopId, shops.id))
      .where(eq(qrCodes.slug, params.slug))
      .limit(1);

    if (!qrRow[0] || !qrRow[0].active) {
      return null;
    }

    const chosenLang: LangCode = params.lang || qrRow[0].defaultLang;

    await db.insert(scans).values({
      qrId: qrRow[0].id,
      lang: chosenLang,
      device: params.device === 'desktop' ? 'desktop' : 'mobile',
      referrerKind: params.referrerKind.slice(0, 40),
    });

    const content = await db.select().from(contentItems).where(eq(contentItems.lang, chosenLang));
    const totalScans = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(scans)
      .where(eq(scans.qrId, qrRow[0].id));

    return {
      qr: {
        slug: qrRow[0].slug,
        label: qrRow[0].label,
        category: qrRow[0].category,
        defaultLang: qrRow[0].defaultLang,
        scanCount: totalScans[0]?.count ?? 0,
        shopName: qrRow[0].shopOptIn ? qrRow[0].shopName : 'SouthBay ClearRide Station',
        shopCity: qrRow[0].shopOptIn ? qrRow[0].shopCity : 'South Bay',
      },
      lang: chosenLang,
      content,
    };
  } catch (error) {
    wrapDbError('recordQrScanAndGetPayload', error);
  }
}

export async function createHazardReport(input: {
  title: string;
  description: string;
  category: string;
  city: string;
  locationLabel: string;
  lat: number;
  lng: number;
  lang: LangCode;
  severity: string;
  reporterName?: string;
  memberId?: string | null;
}) {
  try {
    const [created] = await db
      .insert(hazardReports)
      .values({
        title: input.title,
        description: input.description,
        category: input.category,
        city: input.city,
        locationLabel: input.locationLabel,
        lat: input.lat,
        lng: input.lng,
        lang: input.lang,
        severity: input.severity,
        reporterName: input.reporterName || 'Community Rider',
        submittedByMemberId: input.memberId ?? null,
        status: 'pending',
      })
      .returning();
    return created;
  } catch (error) {
    wrapDbError('createHazardReport', error);
  }
}

export async function logKitDownload(params: {
  shopSlug?: string;
  qrSlug?: string;
  kit: KitType;
  lang: LangCode;
}) {
  try {
    let shopId: string | null = null;
    let qrId: string | null = null;

    if (params.qrSlug) {
      const qr = await db
        .select({ id: qrCodes.id, shopId: qrCodes.shopId })
        .from(qrCodes)
        .where(eq(qrCodes.slug, params.qrSlug))
        .limit(1);
      if (qr[0]) {
        qrId = qr[0].id;
        shopId = qr[0].shopId;
      }
    }

    if (!shopId) {
      const targetSlug = params.shopSlug || 'southbay-pilot-hub';
      const s = await db.select({ id: shops.id }).from(shops).where(eq(shops.slug, targetSlug)).limit(1);
      shopId = s[0]?.id ?? null;
    }

    if (!shopId) {
      const anyActive = await db
        .select({ id: shops.id })
        .from(shops)
        .where(eq(shops.status, 'active'))
        .limit(1);
      shopId = anyActive[0]?.id ?? null;
    }

    if (!shopId) return null;

    const [created] = await db
      .insert(kitDownloads)
      .values({
        shopId,
        qrId,
        kit: params.kit,
        lang: params.lang,
      })
      .returning();
    return created;
  } catch (error) {
    wrapDbError('logKitDownload', error);
  }
}

export async function listPortalShops(member: MemberRecord) {
  try {
    if (member.role === 'admin') {
      return await db.select().from(shops).orderBy(desc(shops.createdAt));
    }
    if (member.shopId) {
      return await db.select().from(shops).where(eq(shops.id, member.shopId));
    }
    return await db
      .select()
      .from(shops)
      .where(and(eq(shops.status, 'active'), eq(shops.listingOptIn, true)));
  } catch (error) {
    wrapDbError('listPortalShops', error);
  }
}

export async function updateShopProfile(params: {
  id: string;
  actor: MemberRecord;
  patch: {
    name?: string;
    address?: string | null;
    city?: string | null;
    phone?: string | null;
    website?: string | null;
    languages?: LangCode[];
    status?: ShopStatus;
    listingOptIn?: boolean;
  };
}) {
  try {
    const existing = await db.select().from(shops).where(eq(shops.id, params.id)).limit(1);
    if (!existing[0]) return null;

    const updateFields: Record<string, unknown> = {};
    if (params.patch.name !== undefined) updateFields.name = params.patch.name;
    if (params.patch.address !== undefined) updateFields.address = params.patch.address;
    if (params.patch.city !== undefined) updateFields.city = params.patch.city;
    if (params.patch.phone !== undefined) updateFields.phone = params.patch.phone;
    if (params.patch.website !== undefined) updateFields.website = params.patch.website;
    if (params.patch.languages !== undefined) updateFields.languages = params.patch.languages;
    if (params.patch.status !== undefined && params.actor.role === 'admin') {
      updateFields.status = params.patch.status;
    }
    if (params.patch.listingOptIn !== undefined) {
      updateFields.listingOptIn = params.patch.listingOptIn;
      updateFields.optedInAt = params.patch.listingOptIn ? new Date() : null;
    }

    const [updated] = await db
      .update(shops)
      .set(updateFields)
      .where(eq(shops.id, params.id))
      .returning();

    await db.insert(auditLog).values({
      actorId: params.actor.id,
      shopId: params.id,
      action: 'shop.updated',
      detail: { fields: Object.keys(updateFields) },
    });

    return updated;
  } catch (error) {
    wrapDbError('updateShopProfile', error);
  }
}

export async function createPortalShop(params: {
  actor: MemberRecord;
  name: string;
  slug: string;
  city?: string;
  languages: LangCode[];
  status: ShopStatus;
  listingOptIn: boolean;
}) {
  try {
    const [created] = await db
      .insert(shops)
      .values({
        name: params.name,
        slug: params.slug,
        city: params.city || 'Chula Vista',
        languages: params.languages,
        status: params.status,
        listingOptIn: params.listingOptIn,
        optedInAt: params.listingOptIn ? new Date() : null,
      })
      .returning();

    await db.insert(auditLog).values({
      actorId: params.actor.id,
      shopId: created.id,
      action: 'shop.created',
      detail: { slug: created.slug, status: created.status },
    });

    return created;
  } catch (error) {
    wrapDbError('createPortalShop', error);
  }
}

export async function listQrCodesWithAnalytics(member: MemberRecord) {
  try {
    const rows =
      member.role === 'admin'
        ? await db
            .select({
              id: qrCodes.id,
              shopId: qrCodes.shopId,
              shopName: shops.name,
              slug: qrCodes.slug,
              label: qrCodes.label,
              category: qrCodes.category,
              defaultLang: qrCodes.defaultLang,
              targetPath: qrCodes.targetPath,
              active: qrCodes.active,
              createdAt: qrCodes.createdAt,
            })
            .from(qrCodes)
            .innerJoin(shops, eq(qrCodes.shopId, shops.id))
            .orderBy(desc(qrCodes.createdAt))
        : member.shopId
          ? await db
              .select({
                id: qrCodes.id,
                shopId: qrCodes.shopId,
                shopName: shops.name,
                slug: qrCodes.slug,
                label: qrCodes.label,
                category: qrCodes.category,
                defaultLang: qrCodes.defaultLang,
                targetPath: qrCodes.targetPath,
                active: qrCodes.active,
                createdAt: qrCodes.createdAt,
              })
              .from(qrCodes)
              .innerJoin(shops, eq(qrCodes.shopId, shops.id))
              .where(eq(qrCodes.shopId, member.shopId))
              .orderBy(desc(qrCodes.createdAt))
          : [];

    const ids = rows.map((r) => r.id);
    const scanRows =
      ids.length > 0
        ? await db
            .select({
              qrId: scans.qrId,
              lang: scans.lang,
              device: scans.device,
              count: sql<number>`count(*)::int`,
            })
            .from(scans)
            .where(inArray(scans.qrId, ids))
            .groupBy(scans.qrId, scans.lang, scans.device)
        : [];

    return rows.map((r) => {
      const relevant = scanRows.filter((s) => s.qrId === r.id);
      const total = relevant.reduce((sum, s) => sum + s.count, 0);
      const byLang: Record<string, number> = { en: 0, es: 0, tl: 0 };
      const byDevice: Record<string, number> = { mobile: 0, desktop: 0 };
      for (const s of relevant) {
        if (s.lang && byLang[s.lang] !== undefined) byLang[s.lang] += s.count;
        if (s.device && byDevice[s.device] !== undefined) byDevice[s.device] += s.count;
      }
      return {
        ...r,
        totalScans: total,
        byLang,
        byDevice,
      };
    });
  } catch (error) {
    wrapDbError('listQrCodesWithAnalytics', error);
  }
}

export async function createQrCode(params: {
  actor: MemberRecord;
  shopId: string;
  slug: string;
  label: string;
  category: string;
  defaultLang: LangCode;
}) {
  try {
    const [created] = await db
      .insert(qrCodes)
      .values({
        shopId: params.shopId,
        slug: params.slug,
        label: params.label,
        category: params.category,
        defaultLang: params.defaultLang,
        targetPath: '/start',
        active: true,
      })
      .returning();

    await db.insert(auditLog).values({
      actorId: params.actor.id,
      shopId: params.shopId,
      action: 'qr.created',
      detail: { slug: created.slug },
    });

    return created;
  } catch (error) {
    wrapDbError('createQrCode', error);
  }
}

export async function listPortalHazards(member: MemberRecord) {
  try {
    if (member.role === 'admin') {
      return await db.select().from(hazardReports).orderBy(desc(hazardReports.createdAt));
    }
    return await db
      .select()
      .from(hazardReports)
      .where(eq(hazardReports.status, 'published'))
      .orderBy(desc(hazardReports.createdAt));
  } catch (error) {
    wrapDbError('listPortalHazards', error);
  }
}

export async function reviewHazardReport(params: {
  id: string;
  actor: MemberRecord;
  status: PostStatus;
  reviewNote?: string;
}) {
  try {
    const [updated] = await db
      .update(hazardReports)
      .set({
        status: params.status,
        reviewedBy: params.actor.id,
        reviewedAt: new Date(),
        reviewNote: params.reviewNote || null,
      })
      .where(eq(hazardReports.id, params.id))
      .returning();

    if (!updated) return null;

    await db.insert(auditLog).values({
      actorId: params.actor.id,
      action: 'hazard.reviewed',
      detail: { hazardId: params.id, status: params.status },
    });

    return updated;
  } catch (error) {
    wrapDbError('reviewHazardReport', error);
  }
}

export async function listPortalAnnouncements(member: MemberRecord) {
  try {
    const rows =
      member.role === 'admin'
        ? await db
            .select({
              id: announcements.id,
              shopId: announcements.shopId,
              shopName: shops.name,
              status: announcements.status,
              reviewNote: announcements.reviewNote,
              createdAt: announcements.createdAt,
            })
            .from(announcements)
            .innerJoin(shops, eq(announcements.shopId, shops.id))
            .orderBy(desc(announcements.createdAt))
        : member.shopId
          ? await db
              .select({
                id: announcements.id,
                shopId: announcements.shopId,
                shopName: shops.name,
                status: announcements.status,
                reviewNote: announcements.reviewNote,
                createdAt: announcements.createdAt,
              })
              .from(announcements)
              .innerJoin(shops, eq(announcements.shopId, shops.id))
              .where(eq(announcements.shopId, member.shopId))
              .orderBy(desc(announcements.createdAt))
          : [];

    const ids = rows.map((r) => r.id);
    const translations =
      ids.length > 0
        ? await db
            .select()
            .from(announcementTranslations)
            .where(inArray(announcementTranslations.announcementId, ids))
        : [];

    return rows.map((r) => ({
      ...r,
      translations: translations.filter((t) => t.announcementId === r.id),
    }));
  } catch (error) {
    wrapDbError('listPortalAnnouncements', error);
  }
}

export async function createAnnouncement(params: {
  actor: MemberRecord;
  shopId: string;
  lang: LangCode;
  title: string;
  body: string;
}) {
  try {
    const initialStatus: PostStatus = params.actor.role === 'admin' ? 'published' : 'pending';
    const [ann] = await db
      .insert(announcements)
      .values({
        shopId: params.shopId,
        authorId: params.actor.id,
        status: initialStatus,
      })
      .returning();

    await db.insert(announcementTranslations).values({
      announcementId: ann.id,
      lang: params.lang,
      title: params.title,
      body: params.body,
    });

    await db.insert(auditLog).values({
      actorId: params.actor.id,
      shopId: params.shopId,
      action: 'announcement.created',
      detail: { announcementId: ann.id, status: initialStatus },
    });

    return ann;
  } catch (error) {
    wrapDbError('createAnnouncement', error);
  }
}

export async function reviewAnnouncement(params: {
  id: string;
  actor: MemberRecord;
  status: PostStatus;
  reviewNote?: string;
}) {
  try {
    const [updated] = await db
      .update(announcements)
      .set({
        status: params.status,
        reviewedBy: params.actor.id,
        reviewedAt: new Date(),
        reviewNote: params.reviewNote || null,
      })
      .where(eq(announcements.id, params.id))
      .returning();
    if (!updated) return null;

    await db.insert(auditLog).values({
      actorId: params.actor.id,
      shopId: updated.shopId,
      action: 'announcement.reviewed',
      detail: { announcementId: params.id, status: params.status },
    });

    return updated;
  } catch (error) {
    wrapDbError('reviewAnnouncement', error);
  }
}

export async function getTrainingModulesForMember(memberId: string) {
  try {
    const mods = await db.select().from(trainingModules).orderBy(trainingModules.sortOrder);
    const qs = await db.select().from(trainingQuestions).orderBy(trainingQuestions.sortOrder);
    const prog = await db
      .select()
      .from(trainingProgress)
      .where(eq(trainingProgress.memberId, memberId));

    return mods.map((m) => {
      const mProg = prog.find((p) => p.moduleId === m.id);
      return {
        id: m.id,
        titleKey: m.titleKey,
        sortOrder: m.sortOrder,
        progress: mProg ? { score: mProg.score, completedAt: mProg.completedAt } : null,
        questions: qs
          .filter((q) => q.moduleId === m.id)
          .map((q) => ({
            id: q.id,
            promptKey: q.promptKey,
            options: q.options.map((o) => ({ key: o.key })), // Hide correct flag from client
          })),
      };
    });
  } catch (error) {
    wrapDbError('getTrainingModulesForMember', error);
  }
}

export async function submitTrainingQuiz(params: {
  memberId: string;
  moduleId: string;
  answers: Record<string, string>;
}) {
  try {
    const qs = await db
      .select()
      .from(trainingQuestions)
      .where(eq(trainingQuestions.moduleId, params.moduleId));

    if (qs.length === 0) return null;

    let correctCount = 0;
    for (const q of qs) {
      const chosen = params.answers[q.id];
      const match = q.options.find((o) => o.key === chosen && o.correct);
      if (match) correctCount += 1;
    }

    const score = Math.round((correctCount / qs.length) * 100);
    const [saved] = await db
      .insert(trainingProgress)
      .values({
        memberId: params.memberId,
        moduleId: params.moduleId,
        score,
        completedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [trainingProgress.memberId, trainingProgress.moduleId],
        set: { score, completedAt: new Date() },
      })
      .returning();

    return { score: saved.score, correctCount, total: qs.length, completedAt: saved.completedAt };
  } catch (error) {
    wrapDbError('submitTrainingQuiz', error);
  }
}

export async function saveAnalyzedDocument(params: {
  memberId?: string | null;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  category: DocCategoryDb;
  lang: LangCode;
  question?: string;
  summary: string;
  keyPoints: string[];
  structuredData: Array<{ label: string; value: string }>;
  safetyAlerts: string[];
  previewImage?: string | null;
}) {
  try {
    const [created] = await db
      .insert(analyzedDocuments)
      .values({
        memberId: params.memberId ?? null,
        fileName: params.fileName,
        mimeType: params.mimeType,
        fileSizeBytes: params.fileSizeBytes,
        category: params.category,
        lang: params.lang,
        question: params.question || null,
        summary: params.summary,
        keyPoints: params.keyPoints,
        structuredData: params.structuredData,
        safetyAlerts: params.safetyAlerts,
        previewImage: params.previewImage || null,
        moderationStatus: 'pending',
      })
      .returning();
    return created;
  } catch (error) {
    wrapDbError('saveAnalyzedDocument', error);
  }
}

export async function getRecentAnalyzedDocuments(memberId?: string | null, isAdmin = false) {
  try {
    if (isAdmin) {
      return await db
        .select()
        .from(analyzedDocuments)
        .orderBy(desc(analyzedDocuments.createdAt))
        .limit(20);
    }
    if (memberId) {
      return await db
        .select()
        .from(analyzedDocuments)
        .where(
          or(
            eq(analyzedDocuments.moderationStatus, 'published'),
            eq(analyzedDocuments.memberId, memberId),
          ),
        )
        .orderBy(desc(analyzedDocuments.createdAt))
        .limit(15);
    }
    // Public visitors only see admin-approved community uploads
    return await db
      .select()
      .from(analyzedDocuments)
      .where(eq(analyzedDocuments.moderationStatus, 'published'))
      .orderBy(desc(analyzedDocuments.createdAt))
      .limit(12);
  } catch (error) {
    wrapDbError('getRecentAnalyzedDocuments', error);
  }
}

export async function listApprovedCommunitySubmissions(category?: DocCategoryDb) {
  try {
    const whereClause = category
      ? and(eq(analyzedDocuments.moderationStatus, 'published'), eq(analyzedDocuments.category, category))
      : eq(analyzedDocuments.moderationStatus, 'published');
    return await db
      .select({
        id: analyzedDocuments.id,
        fileName: analyzedDocuments.fileName,
        mimeType: analyzedDocuments.mimeType,
        fileSizeBytes: analyzedDocuments.fileSizeBytes,
        category: analyzedDocuments.category,
        lang: analyzedDocuments.lang,
        question: analyzedDocuments.question,
        summary: analyzedDocuments.summary,
        keyPoints: analyzedDocuments.keyPoints,
        structuredData: analyzedDocuments.structuredData,
        safetyAlerts: analyzedDocuments.safetyAlerts,
        previewImage: analyzedDocuments.previewImage,
        moderationStatus: analyzedDocuments.moderationStatus,
        reviewedAt: analyzedDocuments.reviewedAt,
        createdAt: analyzedDocuments.createdAt,
      })
      .from(analyzedDocuments)
      .where(whereClause)
      .orderBy(desc(analyzedDocuments.reviewedAt), desc(analyzedDocuments.createdAt))
      .limit(18);
  } catch (error) {
    wrapDbError('listApprovedCommunitySubmissions', error);
  }
}

export async function listAdminSubmissions() {
  try {
    return await db
      .select()
      .from(analyzedDocuments)
      .orderBy(desc(analyzedDocuments.createdAt))
      .limit(50);
  } catch (error) {
    wrapDbError('listAdminSubmissions', error);
  }
}

export async function reviewSubmissionDocument(params: {
  id: string;
  actor: MemberRecord;
  status: PostStatus;
  reviewNote?: string;
}) {
  try {
    const [updated] = await db
      .update(analyzedDocuments)
      .set({
        moderationStatus: params.status,
        reviewedBy: params.actor.id,
        reviewedAt: new Date(),
        reviewNote: params.reviewNote || null,
      })
      .where(eq(analyzedDocuments.id, params.id))
      .returning();
    if (!updated) return null;

    await db.insert(auditLog).values({
      actorId: params.actor.id,
      action: 'submission.reviewed',
      detail: { submissionId: params.id, category: updated.category, status: params.status },
    });

    return updated;
  } catch (error) {
    wrapDbError('reviewSubmissionDocument', error);
  }
}

export async function getAnalyzedDocumentById(id: string) {
  try {
    const rows = await db
      .select()
      .from(analyzedDocuments)
      .where(eq(analyzedDocuments.id, id))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('getAnalyzedDocumentById', error);
  }
}

export async function getAuditLogEntries() {
  try {
    return await db.select().from(auditLog).orderBy(desc(auditLog.at)).limit(40);
  } catch (error) {
    wrapDbError('getAuditLogEntries', error);
  }
}

export async function upsertContentItem(params: {
  actor: MemberRecord;
  key: string;
  lang: LangCode;
  text: string;
  sourceUrl?: string;
}) {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [saved] = await db
      .insert(contentItems)
      .values({
        key: params.key,
        lang: params.lang,
        text: params.text,
        sourceUrl: params.sourceUrl || null,
        reviewedBy: params.actor.displayName || params.actor.email || 'Admin',
        reviewedAt: today,
      })
      .onConflictDoUpdate({
        target: [contentItems.key, contentItems.lang],
        set: {
          text: params.text,
          sourceUrl: params.sourceUrl || null,
          reviewedBy: params.actor.displayName || params.actor.email || 'Admin',
          reviewedAt: today,
        },
      })
      .returning();
    return saved;
  } catch (error) {
    wrapDbError('upsertContentItem', error);
  }
}

// --- Newsletter Repository Helpers ---

export async function subscribeToNewsletter(params: {
  email: string;
  lang: LangCode;
  city: string;
}) {
  try {
    const normalizedEmail = params.email.trim().toLowerCase();
    const existing = await db
      .select({
        id: newsletterSubscribers.id,
        visitCount: newsletterSubscribers.visitCount,
      })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, normalizedEmail))
      .limit(1);

    if (existing[0]) {
      const [updated] = await db
        .update(newsletterSubscribers)
        .set({
          lang: params.lang,
          city: params.city,
          active: true,
          unsubscribedAt: null,
          lastSeenAt: new Date(),
          visitCount: (existing[0].visitCount ?? 1) + 1,
        })
        .where(eq(newsletterSubscribers.id, existing[0].id))
        .returning({
          id: newsletterSubscribers.id,
          lang: newsletterSubscribers.lang,
          city: newsletterSubscribers.city,
        });
      return { ok: true, subscriber: updated };
    }

    const unsubscribeToken = crypto.randomBytes(24).toString('hex');
    const [created] = await db
      .insert(newsletterSubscribers)
      .values({
        email: normalizedEmail,
        lang: params.lang,
        city: params.city,
        active: true,
        unsubscribeToken,
        visitCount: 1,
        lastSeenAt: new Date(),
      })
      .returning({
        id: newsletterSubscribers.id,
        lang: newsletterSubscribers.lang,
        city: newsletterSubscribers.city,
      });
    return { ok: true, subscriber: created };
  } catch (error) {
    wrapDbError('subscribeToNewsletter', error);
  }
}

export async function getActiveSubscriberById(id: string) {
  try {
    const rows = await db
      .select({
        id: newsletterSubscribers.id,
        lang: newsletterSubscribers.lang,
        city: newsletterSubscribers.city,
        active: newsletterSubscribers.active,
        visitCount: newsletterSubscribers.visitCount,
        lastSeenAt: newsletterSubscribers.lastSeenAt,
      })
      .from(newsletterSubscribers)
      .where(and(eq(newsletterSubscribers.id, id), eq(newsletterSubscribers.active, true)))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('getActiveSubscriberById', error);
  }
}

export async function touchSubscriberVisit(params: {
  id: string;
  lang: LangCode;
  previousLastSeen: Date;
}) {
  try {
    const elapsedMs = Date.now() - new Date(params.previousLastSeen).getTime();
    if (elapsedMs < 60 * 60 * 1000) return; // Count at most one return visit per hour
    await db
      .update(newsletterSubscribers)
      .set({
        lastSeenAt: new Date(),
        visitCount: sql`${newsletterSubscribers.visitCount} + 1`,
      })
      .where(eq(newsletterSubscribers.id, params.id));

    await db.insert(engagementEvents).values({
      subscriberId: params.id,
      eventType: 'return_visit',
      lang: params.lang,
      meta: 'returning',
    });
  } catch (error) {
    console.error('touchSubscriberVisit failed:', error);
  }
}

export async function logEngagementEvent(params: {
  subscriberId?: string | null;
  memberId?: string | null;
  eventType: EngagementEventType;
  lang: LangCode;
  meta?: string | null;
}) {
  try {
    await db.insert(engagementEvents).values({
      subscriberId: params.subscriberId ?? null,
      memberId: params.memberId ?? null,
      eventType: params.eventType,
      lang: params.lang,
      meta: params.meta ? params.meta.slice(0, 80) : null,
    });
  } catch (error) {
    console.error('logEngagementEvent failed:', error);
  }
}

export async function getTodayUsageCounts(params: {
  subscriberId?: string | null;
  memberId?: string | null;
}) {
  try {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const ownerFilter = params.subscriberId
      ? eq(engagementEvents.subscriberId, params.subscriberId)
      : params.memberId
        ? eq(engagementEvents.memberId, params.memberId)
        : null;

    if (!ownerFilter) {
      return { placesSearchUsedToday: 0, docAnalyzeUsedToday: 0, docFollowupUsedToday: 0 };
    }

    const rows = await db
      .select({
        eventType: engagementEvents.eventType,
        count: sql<number>`count(*)::int`,
      })
      .from(engagementEvents)
      .where(and(ownerFilter, gte(engagementEvents.occurredAt, startOfDay)))
      .groupBy(engagementEvents.eventType);

    const byType: Record<string, number> = {};
    for (const r of rows) {
      byType[r.eventType] = r.count;
    }

    return {
      placesSearchUsedToday: byType['places_search'] ?? 0,
      docAnalyzeUsedToday: byType['doc_analyze'] ?? 0,
      docFollowupUsedToday: byType['doc_followup'] ?? 0,
    };
  } catch (error) {
    wrapDbError('getTodayUsageCounts', error);
  }
}

export async function getAdminEngagementSummary(limits: {
  placesSearch: number;
  docAnalyze: number;
  docFollowup: number;
}) {
  try {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setUTCHours(0, 0, 0, 0);

    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - 13 * 24 * 60 * 60 * 1000);
    fourteenDaysAgo.setUTCHours(0, 0, 0, 0);

    const [
      totalEventsRow,
      returningRow,
      active30dRow,
      todayRows,
      typeRows,
      dailyRows,
      topMetaRows,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(engagementEvents),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(newsletterSubscribers)
        .where(and(eq(newsletterSubscribers.active, true), sql`${newsletterSubscribers.visitCount} > 1`)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(newsletterSubscribers)
        .where(and(eq(newsletterSubscribers.active, true), gte(newsletterSubscribers.lastSeenAt, thirtyDaysAgo))),
      db
        .select({
          eventType: engagementEvents.eventType,
          count: sql<number>`count(*)::int`,
        })
        .from(engagementEvents)
        .where(gte(engagementEvents.occurredAt, startOfToday))
        .groupBy(engagementEvents.eventType),
      db
        .select({
          eventType: engagementEvents.eventType,
          count: sql<number>`count(*)::int`,
        })
        .from(engagementEvents)
        .groupBy(engagementEvents.eventType),
      db
        .select({
          day: sql<string>`to_char(${engagementEvents.occurredAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`,
          events: sql<number>`count(*)::int`,
          costlyCalls: sql<number>`count(*) FILTER (WHERE ${engagementEvents.eventType} IN ('places_search', 'doc_analyze', 'doc_followup'))::int`,
        })
        .from(engagementEvents)
        .where(gte(engagementEvents.occurredAt, fourteenDaysAgo))
        .groupBy(sql`to_char(${engagementEvents.occurredAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`)
        .orderBy(sql`to_char(${engagementEvents.occurredAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`),
      db
        .select({
          eventType: engagementEvents.eventType,
          meta: engagementEvents.meta,
          count: sql<number>`count(*)::int`,
        })
        .from(engagementEvents)
        .where(
          and(
            sql`${engagementEvents.meta} IS NOT NULL`,
            inArray(engagementEvents.eventType, ['route_focus', 'zone_focus', 'issue_read']),
          ),
        )
        .groupBy(engagementEvents.eventType, engagementEvents.meta)
        .orderBy(desc(sql`count(*)`))
        .limit(8),
    ]);

    const todayByType: Record<string, number> = {};
    for (const r of todayRows) todayByType[r.eventType] = r.count;

    const byEventType: Record<string, number> = {};
    for (const r of typeRows) byEventType[r.eventType] = r.count;

    return {
      totalEvents: totalEventsRow[0]?.count ?? 0,
      returningSubscribers: returningRow[0]?.count ?? 0,
      activeSubscribersLast30d: active30dRow[0]?.count ?? 0,
      usedToday: {
        mapOpens: todayByType['map_open'] ?? 0,
        placesSearches: todayByType['places_search'] ?? 0,
        docAnalyses: todayByType['doc_analyze'] ?? 0,
        docFollowups: todayByType['doc_followup'] ?? 0,
      },
      dailyLimitsPerSubscriber: limits,
      byEventType,
      dailyTrend: dailyRows.map((d) => ({
        date: d.day,
        events: d.events,
        costlyCalls: d.costlyCalls,
      })),
      topMeta: topMetaRows
        .filter((m) => Boolean(m.meta))
        .map((m) => ({
          eventType: m.eventType,
          meta: m.meta || '',
          count: m.count,
        })),
    };
  } catch (error) {
    wrapDbError('getAdminEngagementSummary', error);
  }
}

export async function unsubscribeByToken(token: string) {
  try {
    const [updated] = await db
      .update(newsletterSubscribers)
      .set({
        active: false,
        unsubscribedAt: new Date(),
      })
      .where(eq(newsletterSubscribers.unsubscribeToken, token))
      .returning({ id: newsletterSubscribers.id });
    return Boolean(updated);
  } catch (error) {
    wrapDbError('unsubscribeByToken', error);
  }
}

export async function listNewsletterIssues(lang: LangCode, includeDrafts = false) {
  try {
    const issues = includeDrafts
      ? await db.select().from(newsletterIssues).orderBy(desc(newsletterIssues.issueNumber))
      : await db
          .select()
          .from(newsletterIssues)
          .where(eq(newsletterIssues.status, 'published'))
          .orderBy(desc(newsletterIssues.issueNumber));

    const issueIds = issues.map((i) => i.id);
    const translations =
      issueIds.length > 0
        ? await db
            .select()
            .from(newsletterTranslations)
            .where(inArray(newsletterTranslations.issueId, issueIds))
        : [];

    return issues.map((issue) => {
      const tr =
        translations.find((t) => t.issueId === issue.id && t.lang === lang) ||
        translations.find((t) => t.issueId === issue.id && t.lang === 'en') ||
        translations.find((t) => t.issueId === issue.id);
      return {
        id: issue.id,
        issueNumber: issue.issueNumber,
        slug: issue.slug,
        coverMonth: issue.coverMonth,
        status: issue.status,
        publishedAt: issue.publishedAt,
        lang: tr?.lang ?? lang,
        title: tr?.title ?? '',
        deck: tr?.deck ?? '',
        bodyIntro: tr?.bodyIntro ?? '',
        sections: tr?.sections ?? [],
        highlights: tr?.highlights ?? [],
        actionChecklist: tr?.actionChecklist ?? [],
      };
    });
  } catch (error) {
    wrapDbError('listNewsletterIssues', error);
  }
}

export async function getAdminSubscriberSummary() {
  try {
    const rows = await db
      .select({
        id: newsletterSubscribers.id,
        email: newsletterSubscribers.email,
        lang: newsletterSubscribers.lang,
        city: newsletterSubscribers.city,
        active: newsletterSubscribers.active,
        visitCount: newsletterSubscribers.visitCount,
        lastSeenAt: newsletterSubscribers.lastSeenAt,
        subscribedAt: newsletterSubscribers.subscribedAt,
        unsubscribedAt: newsletterSubscribers.unsubscribedAt,
      })
      .from(newsletterSubscribers)
      .orderBy(desc(newsletterSubscribers.subscribedAt));

    const byLang: Record<string, number> = { en: 0, es: 0, tl: 0 };
    const byCity: Record<string, number> = {};
    let totalActive = 0;
    let totalUnsubscribed = 0;

    for (const r of rows) {
      if (r.active) {
        totalActive += 1;
        byLang[r.lang] = (byLang[r.lang] ?? 0) + 1;
        byCity[r.city] = (byCity[r.city] ?? 0) + 1;
      } else {
        totalUnsubscribed += 1;
      }
    }

    return {
      totalActive,
      totalUnsubscribed,
      byLang,
      byCity,
      subscribers: rows,
    };
  } catch (error) {
    wrapDbError('getAdminSubscriberSummary', error);
  }
}

export async function createNewsletterIssueDraft(params: {
  actor: MemberRecord;
  coverMonth: string;
  lang: LangCode;
  title: string;
  deck: string;
  bodyIntro: string;
  actionChecklist: string[];
  publishNow: boolean;
}) {
  try {
    const maxIssueRow = await db
      .select({ maxNum: sql<number>`coalesce(max(${newsletterIssues.issueNumber}), 0)::int` })
      .from(newsletterIssues);
    const nextNum = (maxIssueRow[0]?.maxNum ?? 0) + 1;
    const slugBase = params.coverMonth
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);
    const slug = `issue-${nextNum}-${slugBase || 'dispatch'}`;

    const [created] = await db
      .insert(newsletterIssues)
      .values({
        issueNumber: nextNum,
        slug,
        coverMonth: params.coverMonth,
        status: params.publishNow ? 'published' : 'draft',
        publishedAt: params.publishNow ? new Date() : null,
        authorId: params.actor.id,
      })
      .returning();

    await db.insert(newsletterTranslations).values({
      issueId: created.id,
      lang: params.lang,
      title: params.title,
      deck: params.deck,
      bodyIntro: params.bodyIntro,
      sections: [],
      highlights: [],
      actionChecklist: params.actionChecklist,
    });

    await db.insert(auditLog).values({
      actorId: params.actor.id,
      action: 'newsletter.created',
      detail: { issueId: created.id, issueNumber: nextNum, status: created.status },
    });

    return created;
  } catch (error) {
    wrapDbError('createNewsletterIssueDraft', error);
  }
}

export async function updateNewsletterIssueStatus(params: {
  id: string;
  actor: MemberRecord;
  status: PostStatus;
}) {
  try {
    const [updated] = await db
      .update(newsletterIssues)
      .set({
        status: params.status,
        publishedAt: params.status === 'published' ? new Date() : null,
      })
      .where(eq(newsletterIssues.id, params.id))
      .returning();
    if (!updated) return null;

    await db.insert(auditLog).values({
      actorId: params.actor.id,
      action: 'newsletter.status_updated',
      detail: { issueId: params.id, status: params.status },
    });

    return updated;
  } catch (error) {
    wrapDbError('updateNewsletterIssueStatus', error);
  }
}
