import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import multer from 'multer';
import path from 'path';
import QRCode from 'qrcode';
import { z } from 'zod';
import { ensureSeedData } from './src/db/seed.ts';
import {
  createAnnouncement,
  createHazardReport,
  createNewsletterIssueDraft,
  createPortalShop,
  createQrCode,
  getActiveSubscriberById,
  getAdminEngagementSummary,
  getAdminSubscriberSummary,
  getAnalyzedDocumentById,
  getAuditLogEntries,
  getPublicOverview,
  getRecentAnalyzedDocuments,
  getTodayUsageCounts,
  getTrainingModulesForMember,
  listAdminSubmissions,
  listApprovedCommunitySubmissions,
  listNewsletterIssues,
  listPortalAnnouncements,
  listPortalHazards,
  listPortalShops,
  listQrCodesWithAnalytics,
  logEngagementEvent,
  logKitDownload,
  recordQrScanAndGetPayload,
  reviewAnnouncement,
  reviewHazardReport,
  reviewSubmissionDocument,
  saveAnalyzedDocument,
  submitTrainingQuiz,
  subscribeToNewsletter,
  syncMemberFromFirebase,
  touchSubscriberVisit,
  unsubscribeByToken,
  updateNewsletterIssueStatus,
  updateShopProfile,
  upsertContentItem,
} from './src/db/repository.ts';
import {
  ALLOWED_DOC_MIMES,
  analyzeUploadedDocument,
  askFollowUpAboutAnalysis,
} from './src/lib/gemini.ts';
import {
  SUBSCRIBER_COOKIE_NAME,
  clearSubscriberCookie,
  hasValidMutationOrigin,
  readCookie,
  setSubscriberCookie,
  verifySubscriberToken,
} from './src/lib/subscriberAccess.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import type {
  DocCategoryDb,
  EngagementEventType,
  KitType,
  LangCode,
  PostStatus,
  ShopStatus,
} from './src/db/schema.ts';

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env['PORT'] || 3000);

app.use(express.json({ limit: '2mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

const langSchema = z.enum(['en', 'es', 'tl']);
const kitSchema = z.enum(['countertop', 'helmet_card', 'employee_sheet', 'poster', 'law_guide']);
const postStatusSchema = z.enum(['draft', 'pending', 'published', 'rejected', 'expired']);
const shopStatusSchema = z.enum(['invited', 'active', 'paused', 'removed']);

const docCategorySchema = z.enum(['policy', 'poster', 'event', 'trail']);

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.docx',
  '.xlsx',
  '.pptx',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]);
const MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function sanitizeUuid(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
    ? value
    : null;
}

const DAILY_LIMITS = {
  placesSearch: 5,
  docAnalyze: 5,
  docFollowup: 15,
};

async function resolveMember(req: AuthRequest) {
  if (!req.user) return null;
  const member = await syncMemberFromFirebase({
    firebaseUid: req.user.uid,
    email: req.user.email || `${req.user.uid}@user.local`,
    displayName: typeof req.user.name === 'string' ? req.user.name : undefined,
  });
  req.member = member;
  return member;
}

async function resolveAccess(req: AuthRequest) {
  const member = req.user ? await resolveMember(req) : null;
  const cookieToken = readCookie(req, SUBSCRIBER_COOKIE_NAME);
  const subId = verifySubscriberToken(cookieToken);
  const subscriber = subId ? await getActiveSubscriberById(subId) : null;

  const source: 'admin' | 'member' | 'subscriber' | 'none' =
    member?.role === 'admin'
      ? 'admin'
      : member
        ? 'member'
        : subscriber
          ? 'subscriber'
          : 'none';

  const unlocked = source !== 'none';
  const used =
    unlocked && source !== 'admin'
      ? await getTodayUsageCounts({
          subscriberId: subscriber?.id ?? null,
          memberId: subscriber ? null : (member?.id ?? null),
        })
      : { placesSearchUsedToday: 0, docAnalyzeUsedToday: 0, docFollowupUsedToday: 0 };

  return {
    unlocked,
    source,
    member,
    subscriber,
    city: subscriber?.city ?? null,
    lang: subscriber?.lang ?? null,
    quotas: {
      placesSearchLimit: DAILY_LIMITS.placesSearch,
      placesSearchUsedToday: used.placesSearchUsedToday,
      docAnalyzeLimit: DAILY_LIMITS.docAnalyze,
      docAnalyzeUsedToday: used.docAnalyzeUsedToday,
      docFollowupLimit: DAILY_LIMITS.docFollowup,
      docFollowupUsedToday: used.docFollowupUsedToday,
    },
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Public overview (multilingual content, opted-in shops, published hazards, announcements, aggregate stats)
app.get('/api/public/overview', async (req, res) => {
  try {
    await ensureSeedData();
    const parsedLang = langSchema.safeParse(req.query.lang);
    const lang: LangCode = parsedLang.success ? parsedLang.data : 'en';
    const data = await getPublicOverview(lang);
    res.json(data);
  } catch (error) {
    console.error('GET /api/public/overview failed:', error);
    res.status(500).json({ error: 'Unable to load safety hub data right now.' });
  }
});

// Anonymous QR code scan redirect/data endpoint (no IP, no user ID stored)
app.get('/api/public/qr/:slug', async (req, res) => {
  try {
    await ensureSeedData();
    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!/^[a-z0-9-]{2,64}$/.test(slug)) {
      res.status(400).json({ error: 'Invalid QR slug.' });
      return;
    }
    const parsedLang = langSchema.safeParse(req.query.lang);
    const ua = String(req.headers['user-agent'] || '').toLowerCase();
    const device = /mobile|iphone|android|ipad/.test(ua) ? 'mobile' : 'desktop';
    const referrerKind = req.query.ref === 'direct' ? 'direct' : 'qr';
    const payload = await recordQrScanAndGetPayload({
      slug,
      lang: parsedLang.success ? parsedLang.data : undefined,
      device,
      referrerKind,
    });
    if (!payload) {
      res.status(404).json({ error: 'This QR code was not found or is inactive.' });
      return;
    }
    res.json(payload);
  } catch (error) {
    console.error('GET /api/public/qr failed:', error);
    res.status(500).json({ error: 'Unable to resolve QR safety card.' });
  }
});

// Community hazard report submission (goes to pending moderation queue)
app.post('/api/public/hazards', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeedData();
    const schema = z.object({
      title: z.string().trim().min(5).max(120),
      description: z.string().trim().min(10).max(800),
      category: z.enum(['construction', 'bike_lane', 'hazard', 'alert']),
      city: z.enum(['Chula Vista', 'National City', 'Imperial Beach', 'South Bay']),
      locationLabel: z.string().trim().min(3).max(120),
      lat: z.number().min(32.5).max(32.85),
      lng: z.number().min(-117.25).max(-116.9),
      lang: langSchema.default('en'),
      severity: z.enum(['low', 'moderate', 'high']).default('moderate'),
      reporterName: z.string().trim().max(80).optional(),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required hazard report fields with valid South Bay coordinates.' });
      return;
    }

    const member = req.user ? await resolveMember(req) : null;
    const created = await createHazardReport({
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      city: parsed.data.city,
      locationLabel: parsed.data.locationLabel,
      lat: parsed.data.lat,
      lng: parsed.data.lng,
      lang: parsed.data.lang,
      severity: parsed.data.severity,
      reporterName: parsed.data.reporterName,
      memberId: member?.id ?? null,
    });

    res.status(201).json({
      hazard: created,
      message: 'Thank you. Your report is queued for review before public map publication.',
    });
  } catch (error) {
    console.error('POST /api/public/hazards failed:', error);
    res.status(500).json({ error: 'Unable to submit hazard report right now.' });
  }
});

// Log educational kit download
app.post('/api/public/kits/download', async (req, res) => {
  try {
    await ensureSeedData();
    const schema = z.object({
      kit: kitSchema,
      lang: langSchema.default('en'),
      shopSlug: z.string().trim().max(80).optional(),
      qrSlug: z.string().trim().max(80).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid kit download request.' });
      return;
    }
    const logged = await logKitDownload({
      kit: parsed.data.kit as KitType,
      lang: parsed.data.lang as LangCode,
      shopSlug: parsed.data.shopSlug,
      qrSlug: parsed.data.qrSlug,
    });
    res.json({ ok: true, downloadId: logged?.id ?? null });
  } catch (error) {
    console.error('POST /api/public/kits/download failed:', error);
    res.status(500).json({ error: 'Could not log kit download.' });
  }
});

// Dynamic QR PNG generator for countertop/poster kits
app.get('/api/qr-image/:slug', async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!/^[a-z0-9-]{2,64}$/.test(slug)) {
      res.status(400).json({ error: 'Invalid QR slug.' });
      return;
    }
    const baseUrl =
      process.env['APP_URL'] && process.env['APP_URL'].startsWith('http')
        ? process.env['APP_URL'].replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;
    const targetUrl = `${baseUrl}/?qr=${encodeURIComponent(slug)}`;
    const pngBuffer = await QRCode.toBuffer(targetUrl, {
      type: 'png',
      width: 420,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(pngBuffer);
  } catch (error) {
    console.error('GET /api/qr-image failed:', error);
    res.status(500).json({ error: 'Unable to render QR image.' });
  }
});

// Document, Poster, Event Flyer & Trail Photo Analysis via Gemini Helium
app.post('/api/documents/analyze', optionalAuth, (req: AuthRequest, res, next) => {
  upload.single('file')(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'File exceeds the 20 MB upload limit.' });
        return;
      }
      res.status(400).json({ error: `Upload error: ${err.message}` });
      return;
    }
    if (err) {
      res.status(400).json({ error: 'Could not read uploaded file.' });
      return;
    }
    next();
  });
}, async (req: AuthRequest, res) => {
  try {
    await ensureSeedData();
    if (!hasValidMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const access = await resolveAccess(req);
    if (!access.unlocked) {
      res.status(403).json({
        error: 'Free newsletter subscription required to run AI analysis.',
        code: 'SUBSCRIPTION_REQUIRED',
      });
      return;
    }
    if (
      access.source !== 'admin' &&
      access.quotas.docAnalyzeUsedToday >= DAILY_LIMITS.docAnalyze
    ) {
      res.status(429).json({
        error: `Daily analysis limit (${DAILY_LIMITS.docAnalyze}/day) reached. Check back tomorrow.`,
        code: 'QUOTA_EXCEEDED',
      });
      return;
    }

    const file = req.file;
    if (!file) {
      res.status(400).json({
        error: 'Please select a PDF, DOCX, XLSX, PPTX, JPG, PNG, or WEBP file.',
      });
      return;
    }

    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      res.status(400).json({
        error: 'Unsupported file format. Upload a .pdf, .docx, .xlsx, .pptx, .jpg, .png, or .webp file.',
      });
      return;
    }

    const resolvedMime = MIME_BY_EXT[ext] || file.mimetype;
    if (!ALLOWED_DOC_MIMES.has(resolvedMime)) {
      res.status(400).json({ error: 'Unsupported document or image MIME type.' });
      return;
    }

    const parsedLang = langSchema.safeParse(req.body?.lang);
    const lang: LangCode = parsedLang.success ? parsedLang.data : 'en';
    const parsedCategory = docCategorySchema.safeParse(req.body?.category);
    const category = parsedCategory.success
      ? parsedCategory.data
      : resolvedMime.startsWith('image/')
        ? 'poster'
        : 'policy';
    const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 500) : undefined;

    const analysis = await analyzeUploadedDocument({
      buffer: file.buffer,
      fileName: file.originalname,
      mimeType: resolvedMime,
      lang,
      question,
      category,
    });

    const member = req.user ? await resolveMember(req) : null;
    // Store an inline thumbnail preview only for moderately sized images (≤ 600 KB raw) so published gallery cards display safely
    const previewImage =
      resolvedMime.startsWith('image/') && file.size <= 600 * 1024
        ? `data:${resolvedMime};base64,${file.buffer.toString('base64')}`
        : null;

    const saved = await saveAnalyzedDocument({
      memberId: member?.id ?? null,
      fileName: file.originalname.slice(0, 180),
      mimeType: resolvedMime,
      fileSizeBytes: file.size,
      category: category as DocCategoryDb,
      lang,
      question,
      summary: analysis.summary,
      keyPoints: analysis.keyPoints,
      structuredData: analysis.structuredData,
      safetyAlerts: analysis.safetyAlerts,
      previewImage,
    });

    await logEngagementEvent({
      subscriberId: access.subscriber?.id ?? null,
      memberId: access.member?.id ?? null,
      eventType: 'doc_analyze',
      lang,
      meta: category,
    });

    res.status(201).json({
      document: saved,
      message: 'Submitted for admin review before appearing publicly.',
    });
  } catch (error) {
    console.error('POST /api/documents/analyze failed:', error);
    const message =
      error instanceof Error ? error.message : 'Document analysis failed. Please try again.';
    res.status(502).json({ error: message });
  }
});

app.get('/api/documents/recent', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeedData();
    const member = req.user ? await resolveMember(req) : null;
    const docs = await getRecentAnalyzedDocuments(member?.id ?? null, member?.role === 'admin');
    res.json({ documents: docs });
  } catch (error) {
    console.error('GET /api/documents/recent failed:', error);
    res.status(500).json({ error: 'Could not load recent document analyses.' });
  }
});

app.get('/api/public/community-feed', async (req, res) => {
  try {
    await ensureSeedData();
    const parsedCat = docCategorySchema.safeParse(req.query.category);
    const submissions = await listApprovedCommunitySubmissions(
      parsedCat.success ? (parsedCat.data as DocCategoryDb) : undefined,
    );
    res.json({ submissions });
  } catch (error) {
    console.error('GET /api/public/community-feed failed:', error);
    res.status(500).json({ error: 'Unable to load approved community submissions.' });
  }
});

app.post('/api/documents/ask', optionalAuth, async (req: AuthRequest, res) => {
  try {
    if (!hasValidMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const access = await resolveAccess(req);
    if (!access.unlocked) {
      res.status(403).json({
        error: 'Free newsletter subscription required to ask follow-up questions.',
        code: 'SUBSCRIPTION_REQUIRED',
      });
      return;
    }
    if (
      access.source !== 'admin' &&
      access.quotas.docFollowupUsedToday >= DAILY_LIMITS.docFollowup
    ) {
      res.status(429).json({
        error: `Daily follow-up limit (${DAILY_LIMITS.docFollowup}/day) reached. Check back tomorrow.`,
        code: 'QUOTA_EXCEEDED',
      });
      return;
    }

    const schema = z.object({
      documentId: z.string().uuid(),
      question: z.string().trim().min(3).max(500),
      lang: langSchema.default('en'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid question.' });
      return;
    }

    const doc = await getAnalyzedDocumentById(parsed.data.documentId);
    if (!doc) {
      res.status(404).json({ error: 'Analyzed document record not found.' });
      return;
    }

    const member = access.member;
    if (doc.memberId && (!member || (member.id !== doc.memberId && member.role !== 'admin'))) {
      res.status(403).json({ error: 'You do not have access to this document record.' });
      return;
    }

    const answer = await askFollowUpAboutAnalysis({
      fileName: doc.fileName,
      summary: doc.summary,
      keyPoints: doc.keyPoints,
      structuredData: doc.structuredData,
      safetyAlerts: doc.safetyAlerts,
      question: parsed.data.question,
      lang: parsed.data.lang,
    });

    await logEngagementEvent({
      subscriberId: access.subscriber?.id ?? null,
      memberId: access.member?.id ?? null,
      eventType: 'doc_followup',
      lang: parsed.data.lang,
      meta: doc.category || 'policy',
    });

    res.json({ answer });
  } catch (error) {
    console.error('POST /api/documents/ask failed:', error);
    const message = error instanceof Error ? error.message : 'Unable to answer follow-up question.';
    res.status(502).json({ error: message });
  }
});

// Authenticated Portal & Admin Routes
app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeedData();
    const member = await resolveMember(req);
    res.json({ member });
  } catch (error) {
    console.error('GET /api/me failed:', error);
    res.status(500).json({ error: 'Unable to load account profile.' });
  }
});

app.get('/api/portal/shops', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const rows = await listPortalShops(member);
    res.json({ shops: rows });
  } catch (error) {
    console.error('GET /api/portal/shops failed:', error);
    res.status(500).json({ error: 'Unable to load retail shops.' });
  }
});

app.post('/api/portal/shops', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member || member.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required to add partner prospects.' });
      return;
    }
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      slug: z.string().trim().min(2).max(64).regex(/^[a-z0-9-]+$/),
      city: z.string().trim().max(80).optional(),
      languages: z.array(langSchema).min(1).default(['en']),
      status: shopStatusSchema.default('invited'),
      listingOptIn: z.boolean().default(false),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Provide a valid shop name and lowercase hyphenated slug.' });
      return;
    }
    const created = await createPortalShop({
      actor: member,
      name: parsed.data.name,
      slug: parsed.data.slug,
      city: parsed.data.city,
      languages: parsed.data.languages,
      status: parsed.data.status as ShopStatus,
      listingOptIn: parsed.data.listingOptIn,
    });
    res.status(201).json({ shop: created });
  } catch (error) {
    console.error('POST /api/portal/shops failed:', error);
    res.status(500).json({ error: 'Unable to create shop record. Slug may already exist.' });
  }
});

app.patch('/api/portal/shops/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    const id = sanitizeUuid(req.params.id);
    if (!member || !id) {
      res.status(400).json({ error: 'Invalid request.' });
      return;
    }
    if (member.role !== 'admin' && member.shopId !== id) {
      res.status(403).json({ error: 'Not authorized to update this shop.' });
      return;
    }
    const schema = z.object({
      name: z.string().trim().min(2).max(120).optional(),
      address: z.string().trim().max(200).nullable().optional(),
      city: z.string().trim().max(80).nullable().optional(),
      phone: z.string().trim().max(40).nullable().optional(),
      website: z.string().trim().max(200).nullable().optional(),
      languages: z.array(langSchema).min(1).optional(),
      status: shopStatusSchema.optional(),
      listingOptIn: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid shop update fields.' });
      return;
    }
    // Validate website scheme if provided
    if (parsed.data.website && !/^https?:\/\//i.test(parsed.data.website)) {
      res.status(400).json({ error: 'Website URL must start with http:// or https://' });
      return;
    }
    const updated = await updateShopProfile({ id, actor: member, patch: parsed.data });
    if (!updated) {
      res.status(404).json({ error: 'Shop not found.' });
      return;
    }
    res.json({ shop: updated });
  } catch (error) {
    console.error('PATCH /api/portal/shops/:id failed:', error);
    res.status(500).json({ error: 'Unable to update shop profile.' });
  }
});

app.get('/api/portal/qr-codes', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const rows = await listQrCodesWithAnalytics(member);
    res.json({ qrCodes: rows });
  } catch (error) {
    console.error('GET /api/portal/qr-codes failed:', error);
    res.status(500).json({ error: 'Unable to load QR codes.' });
  }
});

app.post('/api/portal/qr-codes', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const schema = z.object({
      shopId: z.string().uuid(),
      slug: z.string().trim().min(2).max(64).regex(/^[a-z0-9-]+$/),
      label: z.string().trim().min(2).max(120),
      category: z.enum(['e-bike', 'kids', 'general']).default('general'),
      defaultLang: langSchema.default('en'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Provide a valid shop, label, and lowercase hyphenated slug.' });
      return;
    }
    if (member.role !== 'admin' && member.shopId !== parsed.data.shopId) {
      res.status(403).json({ error: 'Not authorized to create QR codes for this shop.' });
      return;
    }
    const created = await createQrCode({
      actor: member,
      shopId: parsed.data.shopId,
      slug: parsed.data.slug,
      label: parsed.data.label,
      category: parsed.data.category,
      defaultLang: parsed.data.defaultLang,
    });
    res.status(201).json({ qrCode: created });
  } catch (error) {
    console.error('POST /api/portal/qr-codes failed:', error);
    res.status(500).json({ error: 'Unable to create QR code. Slug may already be in use.' });
  }
});

app.get('/api/portal/hazards', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const rows = await listPortalHazards(member);
    res.json({ hazards: rows });
  } catch (error) {
    console.error('GET /api/portal/hazards failed:', error);
    res.status(500).json({ error: 'Unable to load hazard queue.' });
  }
});

app.patch('/api/portal/hazards/:id/review', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    const id = sanitizeUuid(req.params.id);
    if (!member || member.role !== 'admin' || !id) {
      res.status(403).json({ error: 'Admin access required to review hazard submissions.' });
      return;
    }
    const schema = z.object({
      status: postStatusSchema,
      reviewNote: z.string().trim().max(300).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid review status.' });
      return;
    }
    const updated = await reviewHazardReport({
      id,
      actor: member,
      status: parsed.data.status as PostStatus,
      reviewNote: parsed.data.reviewNote,
    });
    if (!updated) {
      res.status(404).json({ error: 'Hazard report not found.' });
      return;
    }
    res.json({ hazard: updated });
  } catch (error) {
    console.error('PATCH /api/portal/hazards/:id/review failed:', error);
    res.status(500).json({ error: 'Unable to update hazard review status.' });
  }
});

app.get('/api/portal/announcements', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const rows = await listPortalAnnouncements(member);
    res.json({ announcements: rows });
  } catch (error) {
    console.error('GET /api/portal/announcements failed:', error);
    res.status(500).json({ error: 'Unable to load announcements.' });
  }
});

app.post('/api/portal/announcements', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const schema = z.object({
      shopId: z.string().uuid(),
      lang: langSchema.default('en'),
      title: z.string().trim().min(3).max(140),
      body: z.string().trim().min(10).max(1200),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete announcement title and body.' });
      return;
    }
    if (member.role !== 'admin' && member.shopId !== parsed.data.shopId) {
      res.status(403).json({ error: 'Not authorized to post for this shop.' });
      return;
    }
    const created = await createAnnouncement({
      actor: member,
      shopId: parsed.data.shopId,
      lang: parsed.data.lang,
      title: parsed.data.title,
      body: parsed.data.body,
    });
    res.status(201).json({ announcement: created });
  } catch (error) {
    console.error('POST /api/portal/announcements failed:', error);
    res.status(500).json({ error: 'Unable to create announcement.' });
  }
});

app.patch('/api/portal/announcements/:id/review', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    const id = sanitizeUuid(req.params.id);
    if (!member || member.role !== 'admin' || !id) {
      res.status(403).json({ error: 'Admin access required to review announcements.' });
      return;
    }
    const schema = z.object({
      status: postStatusSchema,
      reviewNote: z.string().trim().max(300).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const updated = await reviewAnnouncement({
      id,
      actor: member,
      status: parsed.data.status as PostStatus,
      reviewNote: parsed.data.reviewNote,
    });
    if (!updated) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    res.json({ announcement: updated });
  } catch (error) {
    console.error('PATCH /api/portal/announcements/:id/review failed:', error);
    res.status(500).json({ error: 'Unable to update announcement status.' });
  }
});

app.get('/api/training/modules', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeedData();
    const member = await resolveMember(req);
    if (!member) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const modules = await getTrainingModulesForMember(member.id);
    res.json({ modules });
  } catch (error) {
    console.error('GET /api/training/modules failed:', error);
    res.status(500).json({ error: 'Unable to load training modules.' });
  }
});

app.post('/api/training/modules/:id/submit', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    const id = sanitizeUuid(req.params.id);
    if (!member || !id) {
      res.status(400).json({ error: 'Invalid request.' });
      return;
    }
    const schema = z.object({
      answers: z.record(z.string(), z.string()),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid quiz answers.' });
      return;
    }
    const result = await submitTrainingQuiz({
      memberId: member.id,
      moduleId: id,
      answers: parsed.data.answers,
    });
    if (!result) {
      res.status(404).json({ error: 'Training module not found.' });
      return;
    }
    res.json(result);
  } catch (error) {
    console.error('POST /api/training/modules/:id/submit failed:', error);
    res.status(500).json({ error: 'Unable to grade quiz.' });
  }
});

app.get('/api/admin/audit-log', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member || member.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const entries = await getAuditLogEntries();
    res.json({ entries });
  } catch (error) {
    console.error('GET /api/admin/audit-log failed:', error);
    res.status(500).json({ error: 'Unable to load audit log.' });
  }
});

app.put('/api/admin/content', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member || member.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const schema = z.object({
      key: z.string().trim().min(2).max(80),
      lang: langSchema,
      text: z.string().trim().min(5).max(1200),
      sourceUrl: z.string().trim().max(300).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid content item fields.' });
      return;
    }
    if (parsed.data.sourceUrl && !/^https?:\/\//i.test(parsed.data.sourceUrl)) {
      res.status(400).json({ error: 'Source URL must start with http:// or https://' });
      return;
    }
    const saved = await upsertContentItem({
      actor: member,
      key: parsed.data.key,
      lang: parsed.data.lang,
      text: parsed.data.text,
      sourceUrl: parsed.data.sourceUrl,
    });
    res.json({ item: saved });
  } catch (error) {
    console.error('PUT /api/admin/content failed:', error);
    res.status(500).json({ error: 'Unable to save content item.' });
  }
});

// --- Newsletter Public Routes ---

app.get('/api/access/status', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeedData();
    const access = await resolveAccess(req);
    if (access.subscriber) {
      void touchSubscriberVisit({
        id: access.subscriber.id,
        lang: access.subscriber.lang,
        previousLastSeen: access.subscriber.lastSeenAt,
      });
    }
    res.json({
      unlocked: access.unlocked,
      source: access.source,
      city: access.city,
      lang: access.lang,
      quotas: access.quotas,
    });
  } catch (error) {
    console.error('GET /api/access/status failed:', error);
    res.status(500).json({ error: 'Unable to check access status.' });
  }
});

app.post('/api/engagement/track', optionalAuth, async (req: AuthRequest, res) => {
  try {
    if (!hasValidMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const schema = z.object({
      eventType: z.enum(['map_open', 'places_search', 'issue_read', 'route_focus', 'zone_focus']),
      lang: langSchema.default('en'),
      meta: z.string().trim().max(80).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid engagement payload.' });
      return;
    }

    const access = await resolveAccess(req);
    if (parsed.data.eventType === 'places_search') {
      if (!access.unlocked) {
        res.status(403).json({
          error: 'Free newsletter subscription required for live nearby bike shop search.',
          code: 'SUBSCRIPTION_REQUIRED',
        });
        return;
      }
      if (
        access.source !== 'admin' &&
        access.quotas.placesSearchUsedToday >= DAILY_LIMITS.placesSearch
      ) {
        res.status(429).json({
          error: `Daily live search limit (${DAILY_LIMITS.placesSearch}/day) reached. Check back tomorrow.`,
          code: 'QUOTA_EXCEEDED',
        });
        return;
      }
    }

    await logEngagementEvent({
      subscriberId: access.subscriber?.id ?? null,
      memberId: access.member?.id ?? null,
      eventType: parsed.data.eventType as EngagementEventType,
      lang: parsed.data.lang as LangCode,
      meta: parsed.data.meta ?? null,
    });

    res.json({
      ok: true,
      quotas:
        parsed.data.eventType === 'places_search'
          ? {
              ...access.quotas,
              placesSearchUsedToday: access.quotas.placesSearchUsedToday + (access.source === 'admin' ? 0 : 1),
            }
          : access.quotas,
    });
  } catch (error) {
    console.error('POST /api/engagement/track failed:', error);
    res.status(500).json({ error: 'Unable to record event.' });
  }
});

app.post('/api/newsletter/subscribe', async (req, res) => {
  try {
    await ensureSeedData();
    const schema = z.object({
      email: z.string().trim().email().max(160),
      lang: langSchema.default('en'),
      city: z
        .enum(['All South Bay', 'Chula Vista', 'National City', 'Imperial Beach'])
        .default('All South Bay'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const result = await subscribeToNewsletter({
      email: parsed.data.email,
      lang: parsed.data.lang as LangCode,
      city: parsed.data.city,
    });
    if (result.subscriber?.id) {
      setSubscriberCookie(res, result.subscriber.id);
      void logEngagementEvent({
        subscriberId: result.subscriber.id,
        eventType: 'unlock_granted',
        lang: parsed.data.lang as LangCode,
        meta: parsed.data.city,
      });
    }
    res.status(201).json({ ok: true, unlocked: true });
  } catch (error) {
    console.error('POST /api/newsletter/subscribe failed:', error);
    res.status(500).json({ error: 'Unable to save your subscription right now.' });
  }
});

app.post('/api/newsletter/unsubscribe', async (req, res) => {
  try {
    const schema = z.object({
      token: z.string().trim().regex(/^[a-f0-9]{24,96}$/i),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid unsubscribe link.' });
      return;
    }
    const ok = await unsubscribeByToken(parsed.data.token);
    if (!ok) {
      res.status(404).json({ error: 'Subscription link not found or already removed.' });
      return;
    }
    clearSubscriberCookie(res);
    res.json({ ok: true });
  } catch (error) {
    console.error('POST /api/newsletter/unsubscribe failed:', error);
    res.status(500).json({ error: 'Unable to process unsubscribe request.' });
  }
});

app.get('/api/newsletter/issues', async (req, res) => {
  try {
    await ensureSeedData();
    const parsedLang = langSchema.safeParse(req.query.lang);
    const lang: LangCode = parsedLang.success ? parsedLang.data : 'en';
    const issues = await listNewsletterIssues(lang, false);
    res.json({ issues });
  } catch (error) {
    console.error('GET /api/newsletter/issues failed:', error);
    res.status(500).json({ error: 'Unable to load monthly safety briefings.' });
  }
});

// --- Admin Newsletter & Community Submissions Moderation Routes ---

function csvSafeCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

app.get('/api/admin/newsletter/subscribers', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member || member.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const summary = await getAdminSubscriberSummary();
    res.json(summary);
  } catch (error) {
    console.error('GET /api/admin/newsletter/subscribers failed:', error);
    res.status(500).json({ error: 'Unable to load subscriber list.' });
  }
});

app.get('/api/admin/engagement', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member || member.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const summary = await getAdminEngagementSummary(DAILY_LIMITS);
    res.json(summary);
  } catch (error) {
    console.error('GET /api/admin/engagement failed:', error);
    res.status(500).json({ error: 'Unable to load engagement metrics.' });
  }
});

app.get('/api/admin/newsletter/export', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member || member.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const summary = await getAdminSubscriberSummary();
    const activeRows = summary.subscribers.filter((s) => s.active);
    const header = 'email,language,city,subscribed_at';
    const lines = activeRows.map((s) =>
      [
        csvSafeCell(s.email),
        csvSafeCell(s.lang),
        csvSafeCell(s.city),
        csvSafeCell(new Date(s.subscribedAt).toISOString()),
      ].join(','),
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="clearride-subscribers.csv"');
    res.send([header, ...lines].join('\n'));
  } catch (error) {
    console.error('GET /api/admin/newsletter/export failed:', error);
    res.status(500).json({ error: 'Unable to export subscriber CSV.' });
  }
});

app.get('/api/admin/newsletter/issues', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member || member.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const parsedLang = langSchema.safeParse(req.query.lang);
    const lang: LangCode = parsedLang.success ? parsedLang.data : 'en';
    const issues = await listNewsletterIssues(lang, true);
    res.json({ issues });
  } catch (error) {
    console.error('GET /api/admin/newsletter/issues failed:', error);
    res.status(500).json({ error: 'Unable to load newsletter issues.' });
  }
});

app.post('/api/admin/newsletter/issues', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member || member.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const schema = z.object({
      coverMonth: z.string().trim().min(3).max(40),
      lang: langSchema.default('en'),
      title: z.string().trim().min(4).max(160),
      deck: z.string().trim().min(6).max(320),
      bodyIntro: z.string().trim().min(10).max(2000),
      actionChecklist: z.array(z.string().trim().min(2).max(260)).max(10).default([]),
      publishNow: z.boolean().default(false),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete cover month, title, summary, and intro.' });
      return;
    }
    const created = await createNewsletterIssueDraft({
      actor: member,
      coverMonth: parsed.data.coverMonth,
      lang: parsed.data.lang as LangCode,
      title: parsed.data.title,
      deck: parsed.data.deck,
      bodyIntro: parsed.data.bodyIntro,
      actionChecklist: parsed.data.actionChecklist,
      publishNow: parsed.data.publishNow,
    });
    res.status(201).json({ issue: created });
  } catch (error) {
    console.error('POST /api/admin/newsletter/issues failed:', error);
    res.status(500).json({ error: 'Unable to create newsletter issue.' });
  }
});

app.patch('/api/admin/newsletter/issues/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    const id = sanitizeUuid(req.params.id);
    if (!member || member.role !== 'admin' || !id) {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const schema = z.object({
      status: postStatusSchema,
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid issue status.' });
      return;
    }
    const updated = await updateNewsletterIssueStatus({
      id,
      actor: member,
      status: parsed.data.status as PostStatus,
    });
    if (!updated) {
      res.status(404).json({ error: 'Newsletter issue not found.' });
      return;
    }
    res.json({ issue: updated });
  } catch (error) {
    console.error('PATCH /api/admin/newsletter/issues/:id failed:', error);
    res.status(500).json({ error: 'Unable to update newsletter status.' });
  }
});

app.get('/api/admin/submissions', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    if (!member || member.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const submissions = await listAdminSubmissions();
    res.json({ submissions });
  } catch (error) {
    console.error('GET /api/admin/submissions failed:', error);
    res.status(500).json({ error: 'Unable to load community submissions queue.' });
  }
});

app.patch('/api/admin/submissions/:id/review', requireAuth, async (req: AuthRequest, res) => {
  try {
    const member = await resolveMember(req);
    const id = sanitizeUuid(req.params.id);
    if (!member || member.role !== 'admin' || !id) {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const schema = z.object({
      status: postStatusSchema,
      reviewNote: z.string().trim().max(300).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid moderation status.' });
      return;
    }
    const updated = await reviewSubmissionDocument({
      id,
      actor: member,
      status: parsed.data.status as PostStatus,
      reviewNote: parsed.data.reviewNote,
    });
    if (!updated) {
      res.status(404).json({ error: 'Community submission not found.' });
      return;
    }
    res.json({ submission: updated });
  } catch (error) {
    console.error('PATCH /api/admin/submissions/:id/review failed:', error);
    res.status(500).json({ error: 'Unable to update submission moderation status.' });
  }
});

async function startServer() {
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SouthBay ClearRide server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
