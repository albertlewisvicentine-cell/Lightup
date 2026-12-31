import { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  FileImage,
  FileText,
  Loader2,
  MapPin,
  Megaphone,
  Send,
  UploadCloud,
} from 'lucide-react';
import { getOptionalAuthHeaders } from '../lib/firebase.ts';
import { UnlockGateCard } from './UnlockGateCard.tsx';
import type { AnalyzedDocRecord, DocCategory, LangCode, SubscriberAccessState } from '../types.ts';
import type { UiStrings } from '../lib/i18n.ts';

interface DocAnalyzerViewProps {
  lang: LangCode;
  t: UiStrings;
  userSignedIn: boolean;
  access: SubscriberAccessState | null;
  onAccessChanged: () => void;
  onSignIn: () => void;
}

const ACCEPTED_TYPES = '.pdf,.docx,.xlsx,.pptx,.jpg,.jpeg,.png,.webp';
const ALLOWED_EXT_LIST = new Set([
  'pdf',
  'docx',
  'xlsx',
  'pptx',
  'jpg',
  'jpeg',
  'png',
  'webp',
]);

interface TrailGalleryItem {
  id: 'otay_valley' | 'sweetwater_river' | 'tijuana_estuary' | 'silver_strand';
  imageFile: string;
  city: string;
  distance: string;
  surface: 'gravel' | 'paved' | 'dirt';
}

const OFF_BEAT_TRAILS: TrailGalleryItem[] = [
  {
    id: 'otay_valley',
    imageFile: 'trail_otay_valley_1798342683756.jpg',
    city: 'Chula Vista / Imperial Beach',
    distance: '~5.2 mi',
    surface: 'gravel',
  },
  {
    id: 'sweetwater_river',
    imageFile: 'trail_sweetwater_river_1798342683902.jpg',
    city: 'National City / Chula Vista',
    distance: '~3.8 mi',
    surface: 'paved',
  },
  {
    id: 'tijuana_estuary',
    imageFile: 'trail_tijuana_estuary_1798342685123.jpg',
    city: 'Imperial Beach',
    distance: '~4.0 mi',
    surface: 'dirt',
  },
  {
    id: 'silver_strand',
    imageFile: 'trail_silver_strand_1798342706125.jpg',
    city: 'Imperial Beach / Coronado',
    distance: '~7.0 mi',
    surface: 'paved',
  },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isImageFile(file: File): boolean {
  if (file.type.startsWith('image/')) return true;
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return ext === 'jpg' || ext === 'jpeg' || ext === 'png' || ext === 'webp';
}

export function DocAnalyzerView({
  lang,
  t,
  userSignedIn,
  access,
  onAccessChanged,
  onSignIn,
}: DocAnalyzerViewProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [category, setCategory] = useState<DocCategory>('poster');
  const [question, setQuestion] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeDoc, setActiveDoc] = useState<AnalyzedDocRecord | null>(null);
  const [recentDocs, setRecentDocs] = useState<AnalyzedDocRecord[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [communityFeed, setCommunityFeed] = useState<AnalyzedDocRecord[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);

  const [followUp, setFollowUp] = useState('');
  const [asking, setAsking] = useState(false);
  const [qaHistory, setQaHistory] = useState<Array<{ q: string; a: string }>>([]);

  const uploaderRef = useRef<HTMLFormElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!file || !isImageFile(file)) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const loadRecent = async () => {
    setLoadingRecent(true);
    try {
      const headers = await getOptionalAuthHeaders();
      const res = await fetch('/api/documents/recent', { headers });
      if (!res.ok) return;
      const json = (await res.json()) as { documents?: AnalyzedDocRecord[] };
      setRecentDocs(json.documents ?? []);
    } catch {
      // Quietly handle initial load failure
    } finally {
      setLoadingRecent(false);
    }
  };

  const loadCommunityFeed = async () => {
    setLoadingFeed(true);
    try {
      const res = await fetch('/api/public/community-feed');
      if (!res.ok) return;
      const json = (await res.json()) as { submissions?: AnalyzedDocRecord[] };
      setCommunityFeed(json.submissions ?? []);
    } catch {
      // Quietly handle initial load failure
    } finally {
      setLoadingFeed(false);
    }
  };

  useEffect(() => {
    void loadRecent();
    void loadCommunityFeed();
  }, [userSignedIn]);

  const handleFileChosen = (chosen: File | null) => {
    if (!chosen) {
      setFile(null);
      return;
    }
    const ext = chosen.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_EXT_LIST.has(ext)) {
      setFile(null);
      setError(t.docs.unsupportedError);
      return;
    }
    setFile(chosen);
    setError(null);
    // Automatically pick poster if the user drops an image while on policy
    if (isImageFile(chosen) && category === 'policy') {
      setCategory('poster');
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError(t.docs.selectFileError);
      return;
    }
    setAnalyzing(true);
    setError(null);
    setQaHistory([]);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('lang', lang);
      formData.append('category', category);
      if (question.trim()) formData.append('question', question.trim());

      const headers = await getOptionalAuthHeaders();
      const res = await fetch('/api/documents/analyze', {
        method: 'POST',
        headers,
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || t.docs.analyzeFailedError);
        return;
      }
      const saved = json.document as AnalyzedDocRecord;
      setActiveDoc(saved);
      setSubmitNotice(t.docs.moderation.submittedToast);
      setQuestion('');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      await Promise.all([loadRecent(), loadCommunityFeed()]);
      onAccessChanged();
    } catch {
      setError(t.docs.networkError);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAskFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoc || followUp.trim().length < 3) return;
    setAsking(true);
    setError(null);
    const currentQ = followUp.trim();
    try {
      const headers = await getOptionalAuthHeaders();
      const res = await fetch('/api/documents/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify({
          documentId: activeDoc.id,
          question: currentQ,
          lang,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || t.docs.askFailedError);
        return;
      }
      setQaHistory((prev) => [...prev, { q: currentQ, a: json.answer as string }]);
      setFollowUp('');
      onAccessChanged();
    } catch {
      setError(t.docs.networkError);
    } finally {
      setAsking(false);
    }
  };

  const handleJumpToTrailUpload = () => {
    setCategory('trail');
    setError(null);
    uploaderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      fileInputRef.current?.focus();
    }, 350);
  };

  const categoryOptions: Array<{
    id: DocCategory;
    label: string;
    icon: typeof FileText;
  }> = [
    { id: 'poster', label: t.docs.categories.poster, icon: Megaphone },
    { id: 'event', label: t.docs.categories.event, icon: Calendar },
    { id: 'policy', label: t.docs.categories.policy, icon: FileText },
    { id: 'trail', label: t.docs.categories.trail, icon: Camera },
  ];

  const surfaceLabel = (surface: TrailGalleryItem['surface']) => {
    if (surface === 'gravel') return t.docs.offBeat.surfaceGravel;
    if (surface === 'dirt') return t.docs.offBeat.surfaceDirt;
    return t.docs.offBeat.surfacePaved;
  };

  return (
    <div className="space-y-12">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          {t.docs.heading}
        </h1>
        <p className="text-sm lg:text-base text-slate-600 leading-relaxed">{t.docs.subheading}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Upload & History Column */}
        <div className="lg:col-span-5 space-y-6">
          {!access?.unlocked ? (
            <UnlockGateCard
              variant="docs"
              lang={lang}
              t={t}
              onUnlocked={onAccessChanged}
              onSignIn={onSignIn}
            />
          ) : (
            <form
              ref={uploaderRef}
              onSubmit={handleAnalyze}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              {access.source !== 'admin' && (
                <p className="text-xs font-mono tabular-nums text-cyan-900 bg-cyan-50 border border-cyan-200 rounded-lg px-3 py-2">
                  {Math.max(0, access.quotas.docAnalyzeLimit - access.quotas.docAnalyzeUsedToday)}/
                  {access.quotas.docAnalyzeLimit} {t.docs.analyzeBtn} {t.access.quotaRemaining}
                </p>
              )}
            {/* Upload Category Selector */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-700">{t.docs.categoryLabel}</p>
              <div className="grid grid-cols-2 gap-2">
                {categoryOptions.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCategory(id)}
                    className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                      category === id
                        ? 'bg-cyan-50 border-cyan-700 text-cyan-950'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                    <span className="truncate">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <label
              className="block border border-dashed border-slate-300 hover:border-cyan-700 rounded-lg p-5 text-center cursor-pointer transition-colors bg-slate-50/60"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.files?.[0] ?? null;
                handleFileChosen(dropped);
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_TYPES}
                onChange={(e) => handleFileChosen(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
              {previewUrl ? (
                <div className="space-y-2.5">
                  <img
                    src={previewUrl}
                    alt={file?.name || 'Upload preview'}
                    className="w-full h-40 object-cover rounded-md border border-slate-200"
                  />
                  <p className="text-xs font-medium text-slate-900 truncate">{file?.name}</p>
                  <p className="text-xs text-slate-500">
                    {file ? `${formatBytes(file.size)} · ${t.docs.readyLabel}` : ''}
                  </p>
                </div>
              ) : (
                <>
                  <UploadCloud className="w-7 h-7 text-cyan-800 mx-auto mb-2" strokeWidth={1.6} />
                  <p className="text-sm font-medium text-slate-900">
                    {file ? file.name : t.docs.uploadLabel}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {file ? `${formatBytes(file.size)} · ${t.docs.readyLabel}` : t.docs.uploadHint}
                  </p>
                </>
              )}
            </label>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.docs.focusQuestionLabel}
              </label>
              <textarea
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t.docs.questionPlaceholder}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
              />
            </div>

            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 leading-relaxed">
              {t.docs.moderation.notice}
            </p>

            {submitNotice && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs px-3 py-2.5 rounded-lg flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{submitNotice}</span>
              </div>
            )}

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-900 text-xs px-3 py-2.5 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={analyzing || !file}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-cyan-800 hover:bg-cyan-900 disabled:opacity-50 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              {analyzing && <Loader2 className="w-4 h-4 animate-spin" />}
              {analyzing ? t.docs.analyzingBtn : t.docs.analyzeBtn}
            </button>
          </form>
          )}

          {/* Recent Analyses */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900">{t.docs.recentTitle}</h2>
            {loadingRecent ? (
              <p className="text-xs text-slate-500">{t.docs.loadingHistory}</p>
            ) : recentDocs.length === 0 ? (
              <p className="text-xs text-slate-500">{t.docs.emptyHistory}</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentDocs.map((doc) => {
                  const isImg = doc.mimeType.startsWith('image/');
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        setActiveDoc(doc);
                        setQaHistory([]);
                        setError(null);
                      }}
                      className={`w-full text-left py-3 first:pt-0 last:pb-0 flex items-start gap-2.5 transition-colors cursor-pointer ${
                        activeDoc?.id === doc.id ? 'text-cyan-900' : 'text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      {isImg ? (
                        <FileImage className="w-4 h-4 mt-0.5 shrink-0 text-cyan-700" strokeWidth={1.7} />
                      ) : (
                        <FileText className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" strokeWidth={1.7} />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{doc.fileName}</p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                          {formatBytes(doc.fileSizeBytes)} · {doc.lang.toUpperCase()} ·{' '}
                          {doc.moderationStatus === 'published'
                            ? t.docs.moderation.statusPublished
                            : doc.moderationStatus === 'rejected'
                              ? t.docs.moderation.statusRejected
                              : t.docs.moderation.statusPending}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Structured Output Column */}
        <div className="lg:col-span-7">
          {!activeDoc ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <FileImage className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-display text-lg font-semibold text-slate-900">
                {t.docs.emptyStateTitle}
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                {t.docs.emptyStateBody}
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-8">
              <div className="border-b border-slate-100 pb-4 space-y-1">
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {activeDoc.lang.toUpperCase()} · {formatBytes(activeDoc.fileSizeBytes)} ·{' '}
                  {new Date(activeDoc.createdAt).toLocaleString()}
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 break-words">
                  {activeDoc.fileName}
                </h2>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">{t.docs.summaryTitle}</h3>
                <p className="text-sm text-slate-800 leading-relaxed">{activeDoc.summary}</p>
              </div>

              {activeDoc.keyPoints.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-slate-500">{t.docs.keyPointsTitle}</h3>
                  <ul className="space-y-2 list-disc list-inside text-sm text-slate-700 leading-relaxed">
                    {activeDoc.keyPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}

              {activeDoc.structuredData.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-slate-500">{t.docs.structuredTitle}</h3>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-slate-100">
                        {activeDoc.structuredData.map((row, idx) => (
                          <tr key={idx} className="bg-white">
                            <td className="px-4 py-2.5 font-medium text-slate-700 w-2/5 bg-slate-50/70">
                              {row.label}
                            </td>
                            <td className="px-4 py-2.5 text-slate-900 tabular-nums">{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeDoc.safetyAlerts.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-amber-800">{t.docs.alertsTitle}</h3>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-1.5">
                    {activeDoc.safetyAlerts.map((alert, i) => (
                      <p key={i} className="text-sm text-amber-950 leading-relaxed">
                        {alert}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Follow-Up Q&A */}
              <div className="pt-6 border-t border-slate-100 space-y-4">
                {qaHistory.length > 0 && (
                  <div className="space-y-3">
                    {qaHistory.map((item, i) => (
                      <div key={i} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
                        <p className="text-xs font-semibold text-slate-700">Q: {item.q}</p>
                        <p className="text-sm text-slate-800 leading-relaxed">{item.a}</p>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAskFollowUp} className="flex gap-2">
                  <input
                    type="text"
                    value={followUp}
                    onChange={(e) => setFollowUp(e.target.value)}
                    placeholder={t.docs.followUpPlaceholder}
                    className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
                  />
                  <button
                    type="submit"
                    disabled={asking || followUp.trim().length < 3}
                    className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-medium px-4 py-2 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {asking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    {t.docs.askBtn}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Off the Beaten Paths — Favorite South Bay Bike Trails Gallery */}
      <section className="pt-10 border-t border-slate-200 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              {t.docs.offBeat.heading}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.docs.offBeat.subheading}</p>
          </div>
          <button
            type="button"
            onClick={handleJumpToTrailUpload}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Camera className="w-4 h-4" />
            {t.docs.offBeat.uploadTrailBtn}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {OFF_BEAT_TRAILS.map((trail) => {
            const copy = t.docs.offBeat.trails[trail.id];
            return (
              <article
                key={trail.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={`${import.meta.env.BASE_URL}src/assets/images/${trail.imageFile}`}
                    alt={copy.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 min-w-0 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-cyan-800" />
                      {trail.city}
                    </span>
                    <span className="font-mono tabular-nums shrink-0">
                      {trail.distance} · {surfaceLabel(trail.surface)}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{copy.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed flex-1">{copy.description}</p>
                  <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 leading-relaxed">
                    <strong className="text-slate-900">{t.docs.offBeat.tipLabel}:</strong> {copy.tip}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Approved Community Submissions Gallery */}
      <section className="pt-10 border-t border-slate-200 space-y-6">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {t.docs.moderation.galleryHeading}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t.docs.moderation.gallerySubheading}
          </p>
        </div>

        {loadingFeed ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{t.docs.loadingHistory}</span>
          </div>
        ) : communityFeed.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            {t.docs.moderation.galleryEmpty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {communityFeed.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                {item.previewImage && item.previewImage.startsWith('data:image/') && (
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                    <img
                      src={item.previewImage}
                      alt={item.fileName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-500">
                      <span>
                        {item.category ? t.docs.categories[item.category] : t.docs.categories.policy}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {item.reviewedAt
                          ? `${t.docs.moderation.approvedPrefix} ${new Date(
                              item.reviewedAt,
                            ).toLocaleDateString()}`
                          : new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </p>
                    <h3 className="font-display text-base font-bold text-slate-900 break-words">
                      {item.fileName}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-4">
                      {item.summary}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
