import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Download, ExternalLink, Loader2, LogIn, MapPin, Phone, Plus, QrCode, X } from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import type { UiStrings } from '../lib/i18n.ts';
import type {
  AnalyzedDocRecord,
  AuditLogRow,
  EngagementSummary,
  HazardReport,
  LangCode,
  MemberProfile,
  NewsletterIssuePublic,
  NewsletterSubscriberSummary,
  PortalAnnouncement,
  QrCodeAnalytics,
  ShopRecord,
  TrainingModuleItem,
} from '../types.ts';

interface RetailPortalViewProps {
  lang: LangCode;
  t: UiStrings;
  member: MemberProfile | null;
  authLoading: boolean;
  outreachShops: ShopRecord[];
  onSignIn: () => void;
  onDataChanged: () => void;
  onOpenQrLanding: (slug: string) => void;
}

type PortalTab = 'shops' | 'qr' | 'moderation' | 'newsletter' | 'training' | 'audit';
type CityFilter = 'all' | 'National City' | 'Chula Vista' | 'Imperial Beach' | 'Bonita';

function BikeShopDirectory({
  shops,
  t,
}: {
  shops: ShopRecord[];
  t: UiStrings;
}) {
  const d = t.portal.directory;
  const [cityFilter, setCityFilter] = useState<CityFilter>('all');

  const filtered = useMemo(() => {
    const visible = shops.filter((s) => s.slug !== 'southbay-pilot-hub');
    if (cityFilter === 'all') return visible;
    return visible.filter((s) => s.city === cityFilter);
  }, [shops, cityFilter]);

  const filterTabs: Array<[CityFilter, string]> = [
    ['all', d.filterAll],
    ['National City', 'National City'],
    ['Chula Vista', 'Chula Vista'],
    ['Imperial Beach', 'Imperial Beach'],
    ['Bonita', d.filterNearby],
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {d.heading}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{d.subheading}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {filterTabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCityFilter(id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                cityFilter === id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 leading-relaxed">
        {d.consentNote}
      </p>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          {d.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((shop) => (
            <article
              key={shop.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-cyan-800">{shop.city || 'South Bay'}</p>
                  <h3 className="font-display text-base font-bold text-slate-900 mt-0.5">
                    {shop.name}
                  </h3>
                </div>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded border whitespace-nowrap shrink-0 ${
                    shop.listingOptIn
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  {shop.listingOptIn ? d.badgeOptedIn : d.badgeOutreach}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 flex-1">
                {shop.address && (
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" />
                    <span>{shop.address}</span>
                  </p>
                )}
                {shop.phone && (
                  <p className="flex items-center gap-2 font-mono tabular-nums">
                    <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <a
                      href={`tel:${shop.phone.replace(/[^+\d]/g, '')}`}
                      className="hover:text-cyan-800 hover:underline"
                    >
                      {shop.phone}
                    </a>
                  </p>
                )}
                {shop.website && /^https?:\/\//i.test(shop.website) && (
                  <p className="flex items-center gap-2">
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <a
                      href={shop.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-800 hover:underline truncate"
                    >
                      {shop.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                    </a>
                  </p>
                )}
              </div>

              {shop.languages && shop.languages.length > 0 && (
                <p className="pt-2 border-t border-slate-100 text-[11px] font-mono text-slate-500">
                  {d.languagesLabel}: {shop.languages.map((l) => l.toUpperCase()).join(' · ')}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function RetailPortalView({
  lang,
  t,
  member,
  authLoading,
  outreachShops,
  onSignIn,
  onDataChanged,
  onOpenQrLanding,
}: RetailPortalViewProps) {
  const p = t.portal;
  const dateLocale = lang === 'es' ? 'es-ES' : lang === 'tl' ? 'fil-PH' : 'en-US';
  const tr = (text: string) => p.training.strings[text] || text;

  const [tab, setTab] = useState<PortalTab>('shops');
  const [shops, setShops] = useState<ShopRecord[]>([]);
  const [qrList, setQrList] = useState<QrCodeAnalytics[]>([]);
  const [hazards, setHazards] = useState<HazardReport[]>([]);
  const [announcements, setAnnouncements] = useState<PortalAnnouncement[]>([]);
  const [modules, setModules] = useState<TrainingModuleItem[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditLogRow[]>([]);
  const [adminSubmissions, setAdminSubmissions] = useState<AnalyzedDocRecord[]>([]);
  const [subSummary, setSubSummary] = useState<NewsletterSubscriberSummary | null>(null);
  const [engagement, setEngagement] = useState<EngagementSummary | null>(null);
  const [newsletterIssues, setNewsletterIssues] = useState<NewsletterIssuePublic[]>([]);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Forms
  const [newShopName, setNewShopName] = useState('');
  const [newShopSlug, setNewShopSlug] = useState('');
  const [newShopCity, setNewShopCity] = useState('Chula Vista');
  const [newQrShopId, setNewQrShopId] = useState('');
  const [newQrSlug, setNewQrSlug] = useState('');
  const [newQrLabel, setNewQrLabel] = useState('');
  const [newQrCategory, setNewQrCategory] = useState<'e-bike' | 'kids' | 'general'>('e-bike');
  const [newQrLang, setNewQrLang] = useState<LangCode>(lang);

  const [annShopId, setAnnShopId] = useState('');
  const [annLang, setAnnLang] = useState<LangCode>(lang);
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  // Admin Newsletter Composer
  const [issueMonth, setIssueMonth] = useState('');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDeck, setIssueDeck] = useState('');
  const [issueIntro, setIssueIntro] = useState('');
  const [issueChecklist, setIssueChecklist] = useState('');
  const [issuePublishNow, setIssuePublishNow] = useState(false);
  const [savingIssue, setSavingIssue] = useState(false);

  const [quizAnswers, setQuizAnswers] = useState<Record<string, Record<string, string>>>({});
  const [quizResult, setQuizResult] = useState<
    Record<string, { score: number; correctCount: number; total: number }>
  >({});

  useEffect(() => {
    setNewQrLang(lang);
    setAnnLang(lang);
  }, [lang]);

  const loadAll = useCallback(async () => {
    if (!member) return;
    setLoading(true);
    try {
      const [sRes, qRes, hRes, aRes, tRes] = await Promise.all([
        authFetch('/api/portal/shops'),
        authFetch('/api/portal/qr-codes'),
        authFetch('/api/portal/hazards'),
        authFetch('/api/portal/announcements'),
        authFetch('/api/training/modules'),
      ]);
      if (sRes.ok) {
        const sJson = (await sRes.json()) as { shops: ShopRecord[] };
        setShops(sJson.shops || []);
        if (!newQrShopId && sJson.shops?.[0]) setNewQrShopId(sJson.shops[0].id);
        if (!annShopId && sJson.shops?.[0]) setAnnShopId(sJson.shops[0].id);
      }
      if (qRes.ok) setQrList(((await qRes.json()) as { qrCodes: QrCodeAnalytics[] }).qrCodes || []);
      if (hRes.ok) setHazards(((await hRes.json()) as { hazards: HazardReport[] }).hazards || []);
      if (aRes.ok)
        setAnnouncements(((await aRes.json()) as { announcements: PortalAnnouncement[] }).announcements || []);
      if (tRes.ok) setModules(((await tRes.json()) as { modules: TrainingModuleItem[] }).modules || []);
      if (member.role === 'admin') {
        const [logRes, subRes, nlSubRes, nlIssueRes, engRes] = await Promise.all([
          authFetch('/api/admin/audit-log'),
          authFetch('/api/admin/submissions'),
          authFetch('/api/admin/newsletter/subscribers'),
          authFetch(`/api/admin/newsletter/issues?lang=${lang}`),
          authFetch('/api/admin/engagement'),
        ]);
        if (logRes.ok) {
          setAuditEntries(((await logRes.json()) as { entries: AuditLogRow[] }).entries || []);
        }
        if (subRes.ok) {
          setAdminSubmissions(((await subRes.json()) as { submissions: AnalyzedDocRecord[] }).submissions || []);
        }
        if (nlSubRes.ok) {
          setSubSummary((await nlSubRes.json()) as NewsletterSubscriberSummary);
        }
        if (nlIssueRes.ok) {
          setNewsletterIssues(((await nlIssueRes.json()) as { issues: NewsletterIssuePublic[] }).issues || []);
        }
        if (engRes.ok) {
          setEngagement((await engRes.json()) as EngagementSummary);
        }
      }
    } catch {
      setBanner({ type: 'err', text: p.loadError });
    } finally {
      setLoading(false);
    }
  }, [member, lang, newQrShopId, annShopId, p.loadError]);

  useEffect(() => {
    if (member) void loadAll();
  }, [member, loadAll]);

  if (authLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 flex items-center justify-center gap-2 text-sm text-slate-600">
        <Loader2 className="w-4 h-4 animate-spin" />
        {p.checkingAuth}
      </div>
    );
  }

  if (!member) {
    return (
      <div className="space-y-12">
        <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {p.gateTitle}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {p.gateSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 bg-cyan-800 hover:bg-cyan-900 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {p.signInGoogle}
          </button>
        </div>

        <BikeShopDirectory shops={outreachShops} t={t} />
      </div>
    );
  }

  const handleToggleOptIn = async (shop: ShopRecord) => {
    setBanner(null);
    try {
      const res = await authFetch(`/api/portal/shops/${shop.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          listingOptIn: !shop.listingOptIn,
          status: !shop.listingOptIn ? 'active' : shop.status,
        }),
      });
      if (!res.ok) {
        const j = await res.json();
        setBanner({ type: 'err', text: j.error || p.shops.updateError });
        return;
      }
      setBanner({
        type: 'ok',
        text: `${shop.name} ${p.shops.optInUpdated} ${
          !shop.listingOptIn ? p.shops.listedWord : p.shops.unlistedWord
        }.`,
      });
      await loadAll();
      onDataChanged();
    } catch {
      setBanner({ type: 'err', text: p.shops.networkError });
    }
  };

  const handleCreateShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    const res = await authFetch('/api/portal/shops', {
      method: 'POST',
      body: JSON.stringify({
        name: newShopName,
        slug: newShopSlug,
        city: newShopCity,
        languages: ['en', 'es', 'tl'],
        status: 'invited',
        listingOptIn: false,
      }),
    });
    const j = await res.json();
    if (!res.ok) {
      setBanner({ type: 'err', text: j.error || p.shops.createError });
      return;
    }
    setNewShopName('');
    setNewShopSlug('');
    setBanner({ type: 'ok', text: p.shops.prospectAdded });
    await loadAll();
  };

  const handleCreateQr = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    const res = await authFetch('/api/portal/qr-codes', {
      method: 'POST',
      body: JSON.stringify({
        shopId: newQrShopId,
        slug: newQrSlug,
        label: newQrLabel,
        category: newQrCategory,
        defaultLang: newQrLang,
      }),
    });
    const j = await res.json();
    if (!res.ok) {
      setBanner({ type: 'err', text: j.error || p.qr.createError });
      return;
    }
    setNewQrSlug('');
    setNewQrLabel('');
    setBanner({ type: 'ok', text: `${p.qr.createdPrefix} /s/${j.qrCode.slug}.` });
    await loadAll();
    onDataChanged();
  };

  const handleReviewHazard = async (id: string, status: 'published' | 'rejected') => {
    setBanner(null);
    const res = await authFetch(`/api/portal/hazards/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        reviewNote: status === 'published' ? 'Approved for public map.' : 'Rejected during pilot review.',
      }),
    });
    if (!res.ok) {
      setBanner({ type: 'err', text: p.moderation.hazardError });
      return;
    }
    setBanner({
      type: 'ok',
      text: `${p.moderation.hazardUpdatedPrefix} ${p.moderation.statuses[status]}.`,
    });
    await loadAll();
    onDataChanged();
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    const res = await authFetch('/api/portal/announcements', {
      method: 'POST',
      body: JSON.stringify({
        shopId: annShopId,
        lang: annLang,
        title: annTitle,
        body: annBody,
      }),
    });
    if (!res.ok) {
      setBanner({ type: 'err', text: p.moderation.announcementError });
      return;
    }
    setAnnTitle('');
    setAnnBody('');
    setBanner({
      type: 'ok',
      text: member.role === 'admin' ? p.moderation.announcementPublished : p.moderation.announcementSubmitted,
    });
    await loadAll();
    onDataChanged();
  };

  const handleReviewAnnouncement = async (id: string, status: 'published' | 'rejected') => {
    const res = await authFetch(`/api/portal/announcements/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadAll();
      onDataChanged();
    }
  };

  const handleReviewSubmission = async (id: string, status: 'published' | 'rejected') => {
    setBanner(null);
    const res = await authFetch(`/api/admin/submissions/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        reviewNote:
          status === 'published'
            ? 'Approved for public community gallery.'
            : 'Rejected during admin review.',
      }),
    });
    if (!res.ok) {
      setBanner({ type: 'err', text: p.moderation.submissionError });
      return;
    }
    setBanner({
      type: 'ok',
      text: `${p.moderation.submissionUpdatedPrefix} ${p.moderation.statuses[status]}.`,
    });
    await loadAll();
  };

  const handleExportSubscribersCsv = async () => {
    setBanner(null);
    try {
      const res = await authFetch('/api/admin/newsletter/export');
      if (!res.ok) {
        setBanner({ type: 'err', text: p.newsletter.exportError });
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'clearride-subscribers.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setBanner({ type: 'err', text: p.newsletter.exportError });
    }
  };

  const handleCreateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setSavingIssue(true);
    try {
      const actionChecklist = issueChecklist
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length >= 2);
      const res = await authFetch('/api/admin/newsletter/issues', {
        method: 'POST',
        body: JSON.stringify({
          coverMonth: issueMonth.trim(),
          lang,
          title: issueTitle.trim(),
          deck: issueDeck.trim(),
          bodyIntro: issueIntro.trim(),
          actionChecklist,
          publishNow: issuePublishNow,
        }),
      });
      if (!res.ok) {
        const j = await res.json();
        setBanner({ type: 'err', text: j.error || p.newsletter.issueError });
        return;
      }
      setIssueMonth('');
      setIssueTitle('');
      setIssueDeck('');
      setIssueIntro('');
      setIssueChecklist('');
      setIssuePublishNow(false);
      setBanner({ type: 'ok', text: p.newsletter.issueCreatedMsg });
      await loadAll();
    } catch {
      setBanner({ type: 'err', text: p.newsletter.issueError });
    } finally {
      setSavingIssue(false);
    }
  };

  const handleToggleIssueStatus = async (issue: NewsletterIssuePublic) => {
    setBanner(null);
    const nextStatus = issue.status === 'published' ? 'draft' : 'published';
    const res = await authFetch(`/api/admin/newsletter/issues/${issue.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      setBanner({ type: 'err', text: p.newsletter.issueError });
      return;
    }
    setBanner({ type: 'ok', text: p.newsletter.issueUpdatedMsg });
    await loadAll();
  };

  const handleSubmitQuiz = async (moduleId: string) => {
    const answers = quizAnswers[moduleId] || {};
    const res = await authFetch(`/api/training/modules/${moduleId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
    const j = await res.json();
    if (!res.ok) {
      setBanner({ type: 'err', text: j.error || p.training.quizError });
      return;
    }
    setQuizResult((prev) => ({
      ...prev,
      [moduleId]: { score: j.score, correctCount: j.correctCount, total: j.total },
    }));
    await loadAll();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p className="text-xs text-slate-500">
            {member.displayName || member.email} · {p.roleLabel}: {p.roles[member.role] || member.role}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            {p.heading}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {(
            [
              ['shops', p.tabs.shops],
              ['qr', p.tabs.qr],
              ['moderation', p.tabs.moderation],
              ...(member.role === 'admin' ? ([['newsletter', p.tabs.newsletter]] as const) : []),
              ['training', p.tabs.training],
              ...(member.role === 'admin' ? ([['audit', p.tabs.audit]] as const) : []),
            ] as Array<[PortalTab, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                tab === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {banner && (
        <div
          className={`text-xs px-4 py-3 rounded-lg border ${
            banner.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {banner.text}
        </div>
      )}

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          {p.loadingRecords}
        </div>
      ) : tab === 'shops' ? (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">{p.shops.colShop}</th>
                  <th className="px-4 py-3 font-medium">{p.shops.colCity}</th>
                  <th className="px-4 py-3 font-medium">{p.shops.colStatus}</th>
                  <th className="px-4 py-3 font-medium">{p.shops.colConsent}</th>
                  <th className="px-4 py-3 font-medium text-right">{p.shops.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shops.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{s.name}</p>
                      <p className="text-xs font-mono text-slate-500">{s.slug}</p>
                      {s.address && (
                        <p className="text-xs text-slate-600 mt-0.5">{s.address}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-0.5">
                        {s.phone && <span className="font-mono tabular-nums">{s.phone}</span>}
                        {s.website && /^https?:\/\//i.test(s.website) && (
                          <a
                            href={s.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cyan-800 hover:underline"
                          >
                            {s.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{s.city || '—'}</td>
                    <td className="px-4 py-3 text-slate-700">{p.shops.statuses[s.status] || s.status}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {s.listingOptIn ? p.shops.optedIn : p.shops.unlisted}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleOptIn(s)}
                        className="text-xs font-medium text-cyan-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {s.listingOptIn ? p.shops.pauseListing : p.shops.confirmOptIn}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {member.role === 'admin' && (
            <form
              onSubmit={handleCreateShop}
              className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {p.shops.partnerName}
                </label>
                <input
                  required
                  value={newShopName}
                  onChange={(e) => setNewShopName(e.target.value)}
                  placeholder={p.shops.shopNamePlaceholder}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {p.shops.slug}
                </label>
                <input
                  required
                  pattern="[a-z0-9-]+"
                  value={newShopSlug}
                  onChange={(e) => setNewShopSlug(e.target.value.toLowerCase())}
                  placeholder="south-bay-shop"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {p.shops.city}
                </label>
                <input
                  value={newShopCity}
                  onChange={(e) => setNewShopCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 bg-cyan-800 hover:bg-cyan-900 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {p.shops.addProspect}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-slate-200">
            <BikeShopDirectory shops={outreachShops} t={t} />
          </div>
        </div>
      ) : tab === 'qr' ? (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">{p.qr.colQr}</th>
                  <th className="px-4 py-3 font-medium">{p.qr.colStation}</th>
                  <th className="px-4 py-3 font-medium text-right">{p.qr.colScans}</th>
                  <th className="px-4 py-3 font-medium">{p.qr.colLangs}</th>
                  <th className="px-4 py-3 font-medium">{p.qr.colDevice}</th>
                  <th className="px-4 py-3 font-medium text-right">{p.qr.colPreview}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {qrList.map((q) => (
                  <tr key={q.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{q.label}</p>
                      <p className="text-xs font-mono text-slate-500">/s/{q.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{q.shopName}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-medium text-slate-900">
                      {q.totalScans}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600">
                      {q.byLang.en || 0} / {q.byLang.es || 0} / {q.byLang.tl || 0}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600">
                      {q.byDevice.mobile || 0} {p.qr.mobShort} · {q.byDevice.desktop || 0} {p.qr.deskShort}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenQrLanding(q.slug)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-cyan-800 hover:underline cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        {p.qr.testBtn}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={handleCreateQr}
            className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{p.qr.station}</label>
              <select
                value={newQrShopId}
                onChange={(e) => setNewQrShopId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {shops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{p.qr.label}</label>
              <input
                required
                value={newQrLabel}
                onChange={(e) => setNewQrLabel(e.target.value)}
                placeholder={p.qr.labelPlaceholder}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">{p.qr.slug}</label>
              <input
                required
                pattern="[a-z0-9-]+"
                value={newQrSlug}
                onChange={(e) => setNewQrSlug(e.target.value.toLowerCase())}
                placeholder="bayfront-card"
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">{p.qr.category}</label>
                <select
                  value={newQrCategory}
                  onChange={(e) => setNewQrCategory(e.target.value as typeof newQrCategory)}
                  className="w-full px-2 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="e-bike">{p.qr.categories['e-bike']}</option>
                  <option value="kids">{p.qr.categories.kids}</option>
                  <option value="general">{p.qr.categories.general}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">{p.qr.lang}</label>
                <select
                  value={newQrLang}
                  onChange={(e) => setNewQrLang(e.target.value as LangCode)}
                  className="w-full px-2 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="en">EN</option>
                  <option value="es">ES</option>
                  <option value="tl">TL</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="bg-cyan-800 hover:bg-cyan-900 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
            >
              {p.qr.createBtn}
            </button>
          </form>
        </div>
      ) : tab === 'moderation' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Hazards Queue */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {p.moderation.hazardQueueTitle} ({hazards.length})
            </h2>
            <div className="divide-y divide-slate-100">
              {hazards.map((h) => (
                <div key={h.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <p className="text-xs text-slate-500">
                    {h.city} · {h.locationLabel} · {p.moderation.statusLabel}:{' '}
                    <strong className="text-slate-800">
                      {p.moderation.statuses[h.status] || h.status}
                    </strong>
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900">{h.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{h.description}</p>
                  {member.role === 'admin' && h.status === 'pending' && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleReviewHazard(h.id, 'published')}
                        className="inline-flex items-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium px-3 py-1.5 rounded-md cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {p.moderation.approvePublish}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewHazard(h.id, 'rejected')}
                        className="inline-flex items-center gap-1 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium px-3 py-1.5 rounded-md cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        {p.moderation.reject}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Announcements Queue + New */}
          <div className="space-y-6">
            <form
              onSubmit={handleCreateAnnouncement}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                {p.moderation.newAnnouncementTitle}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={annShopId}
                  onChange={(e) => setAnnShopId(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {shops.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  value={annLang}
                  onChange={(e) => setAnnLang(e.target.value as LangCode)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="tl">Tagalog</option>
                </select>
              </div>
              <input
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder={p.moderation.headlinePlaceholder}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <textarea
                rows={3}
                required
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder={p.moderation.bodyPlaceholder}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="bg-cyan-800 hover:bg-cyan-900 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
              >
                {member.role === 'admin' ? p.moderation.publishBtn : p.moderation.submitReviewBtn}
              </button>
            </form>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                {p.moderation.announcementsTitle} ({announcements.length})
              </h3>
              <div className="divide-y divide-slate-100">
                {announcements.map((a) => {
                  const chosen =
                    a.translations.find((item) => item.lang === lang) ||
                    a.translations.find((item) => item.lang === 'en') ||
                    a.translations[0];
                  return (
                    <div key={a.id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                      <p className="text-xs text-slate-500">
                        {a.shopName} · {p.moderation.statusLabel}:{' '}
                        <strong className="text-slate-800">
                          {p.moderation.statuses[a.status] || a.status}
                        </strong>
                      </p>
                      <p className="text-sm font-semibold text-slate-900">{chosen?.title}</p>
                      <p className="text-xs text-slate-600">{chosen?.body}</p>
                      {member.role === 'admin' && a.status === 'pending' && (
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleReviewAnnouncement(a.id, 'published')}
                            className="text-xs font-medium text-emerald-800 hover:underline cursor-pointer"
                          >
                            {p.moderation.approve}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewAnnouncement(a.id, 'rejected')}
                            className="text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                          >
                            {p.moderation.reject}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
        </div>
          </div>

          {member.role === 'admin' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 lg:col-span-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {p.moderation.submissionsQueueTitle} ({adminSubmissions.length})
              </h2>
              {adminSubmissions.length === 0 ? (
                <p className="text-sm text-slate-500">{p.moderation.submissionsEmpty}</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {adminSubmissions.map((sub) => (
                    <article
                      key={sub.id}
                      className="border border-slate-200 rounded-lg overflow-hidden flex flex-col bg-slate-50/40"
                    >
                      {sub.previewImage && sub.previewImage.startsWith('data:image/') && (
                        <div className="aspect-[16/10] w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
                          <img
                            src={sub.previewImage}
                            alt={sub.fileName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <p className="text-xs text-slate-500 font-mono tabular-nums">
                            {sub.category ? t.docs.categories[sub.category] : 'Policy'} ·{' '}
                            {sub.lang.toUpperCase()} · {p.moderation.statusLabel}:{' '}
                            <strong className="text-slate-900">
                              {p.moderation.statuses[sub.moderationStatus || 'pending'] ||
                                sub.moderationStatus}
                            </strong>
                          </p>
                          <h3 className="text-sm font-semibold text-slate-900 break-words">
                            {sub.fileName}
                          </h3>
                          <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                            {sub.summary}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2">
                          {sub.moderationStatus !== 'published' && (
                            <button
                              type="button"
                              onClick={() => handleReviewSubmission(sub.id, 'published')}
                              className="min-h-[40px] inline-flex items-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium px-3 py-1.5 rounded-md cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              {p.moderation.approvePublish}
                            </button>
                          )}
                          {sub.moderationStatus !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => handleReviewSubmission(sub.id, 'rejected')}
                              className="min-h-[40px] inline-flex items-center gap-1 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium px-3 py-1.5 rounded-md cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              {p.moderation.reject}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : tab === 'newsletter' && member.role === 'admin' ? (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {p.newsletter.heading}
            </h2>
            <button
              type="button"
              onClick={handleExportSubscribersCsv}
              className="min-h-[44px] inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer w-fit"
            >
              <Download className="w-4 h-4" />
              {p.newsletter.exportCsvBtn}
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">{p.newsletter.activeLabel}</p>
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                {subSummary?.totalActive ?? 0}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">{p.newsletter.unsubscribedLabel}</p>
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                {subSummary?.totalUnsubscribed ?? 0}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">{p.newsletter.byLangLabel}</p>
              <p className="font-mono text-xs text-slate-800 tabular-nums mt-2">
                EN {subSummary?.byLang?.en ?? 0} · ES {subSummary?.byLang?.es ?? 0} · TL{' '}
                {subSummary?.byLang?.tl ?? 0}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">{p.newsletter.byCityLabel}</p>
              <p className="font-mono text-xs text-slate-800 tabular-nums mt-2 leading-relaxed">
                {subSummary?.byCity
                  ? Object.entries(subSummary.byCity)
                      .map(([c, n]) => `${c}: ${n}`)
                      .join(' · ') || '—'
                  : '—'}
              </p>
            </div>
          </div>

          {engagement && (() => {
            const todayCostly =
              engagement.usedToday.placesSearches +
              engagement.usedToday.docAnalyses +
              engagement.usedToday.docFollowups;
            const maxDayEvents = Math.max(
              1,
              ...engagement.dailyTrend.map((d) => d.events),
            );
            return (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {p.engagement.heading}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                    {p.engagement.subheading}
                  </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <p className="text-xs text-slate-500">{p.engagement.totalEventsLabel}</p>
                    <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                      {engagement.totalEvents}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <p className="text-xs text-slate-500">{p.engagement.returningSubsLabel}</p>
                    <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                      {engagement.returningSubscribers}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <p className="text-xs text-slate-500">{p.engagement.active30dLabel}</p>
                    <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                      {engagement.activeSubscribersLast30d}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <p className="text-xs text-slate-500">{p.engagement.todayCostlyLabel}</p>
                    <p className="font-mono text-2xl font-semibold text-cyan-900 tabular-nums mt-1">
                      {todayCostly}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 tabular-nums mt-1 leading-snug">
                      {p.engagement.todayBreakdownPrefix}: Maps {engagement.usedToday.mapOpens} · Places{' '}
                      {engagement.usedToday.placesSearches} · AI {engagement.usedToday.docAnalyses} · Q&amp;A{' '}
                      {engagement.usedToday.docFollowups}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                        {p.engagement.dailyActivityTitle}
                      </h4>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-slate-300" aria-hidden="true" />
                          {p.engagement.eventsLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-cyan-800" aria-hidden="true" />
                          {p.engagement.costlyCallsLabel}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      {engagement.dailyTrend.map((day) => {
                        const totalPct = Math.round((day.events / maxDayEvents) * 100);
                        const costlyPct = Math.round((day.costlyCalls / maxDayEvents) * 100);
                        return (
                          <div
                            key={day.date}
                            className="grid grid-cols-[56px_1fr_64px] items-center gap-2 text-[11px] font-mono tabular-nums"
                          >
                            <span className="text-slate-500">{day.date.slice(5)}</span>
                            <div className="relative h-3.5 bg-slate-100 rounded overflow-hidden">
                              {day.events > 0 && (
                                <div
                                  className="absolute inset-y-0 left-0 bg-slate-300 rounded"
                                  style={{ width: `${Math.max(2, totalPct)}%` }}
                                />
                              )}
                              {day.costlyCalls > 0 && (
                                <div
                                  className="absolute inset-y-0 left-0 bg-cyan-800 rounded"
                                  style={{ width: `${Math.max(2, costlyPct)}%` }}
                                />
                              )}
                            </div>
                            <span className="text-right text-slate-700">
                              {day.events}/{day.costlyCalls}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                      {p.engagement.topContentTitle}
                    </h4>
                    {engagement.topMeta.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4">{p.engagement.topContentEmpty}</p>
                    ) : (
                      <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                        {engagement.topMeta.map((item, idx) => (
                          <li
                            key={`${item.eventType}-${item.meta}-${idx}`}
                            className="px-3 py-2.5 flex items-center justify-between gap-3 text-xs bg-white"
                          >
                            <div className="min-w-0">
                              <p className="font-mono text-[10px] uppercase text-cyan-800">
                                {item.eventType.replace(/_/g, ' ')}
                              </p>
                              <p className="text-slate-800 truncate">{item.meta}</p>
                            </div>
                            <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                              {item.count}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </section>
            );
          })()}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateIssue}
              className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h3 className="font-display text-lg font-bold text-slate-900">
                {p.newsletter.composeTitle}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {p.newsletter.coverMonthLabel}
                  </label>
                  <input
                    required
                    value={issueMonth}
                    onChange={(e) => setIssueMonth(e.target.value)}
                    placeholder={p.newsletter.coverMonthPlaceholder}
                    className="w-full min-h-[44px] px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {p.newsletter.issueTitleLabel}
                  </label>
                  <input
                    required
                    value={issueTitle}
                    onChange={(e) => setIssueTitle(e.target.value)}
                    placeholder={p.newsletter.issueTitlePlaceholder}
                    className="w-full min-h-[44px] px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {p.newsletter.deckLabel}
                </label>
                <input
                  required
                  value={issueDeck}
                  onChange={(e) => setIssueDeck(e.target.value)}
                  placeholder={p.newsletter.deckPlaceholder}
                  className="w-full min-h-[44px] px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {p.newsletter.introLabel}
                </label>
                <textarea
                  rows={4}
                  required
                  value={issueIntro}
                  onChange={(e) => setIssueIntro(e.target.value)}
                  placeholder={p.newsletter.introPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {p.newsletter.checklistLabel}
                </label>
                <textarea
                  rows={3}
                  value={issueChecklist}
                  onChange={(e) => setIssueChecklist(e.target.value)}
                  placeholder={p.newsletter.checklistPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={issuePublishNow}
                  onChange={(e) => setIssuePublishNow(e.target.checked)}
                  className="accent-cyan-800"
                />
                {p.newsletter.publishNowLabel}
              </label>
              <button
                type="submit"
                disabled={savingIssue}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-cyan-800 hover:bg-cyan-900 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
              >
                {savingIssue && <Loader2 className="w-4 h-4 animate-spin" />}
                {p.newsletter.createIssueBtn}
              </button>
            </form>

            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {p.newsletter.issuesListTitle} ({newsletterIssues.length})
              </h3>
              <div className="divide-y divide-slate-100">
                {newsletterIssues.map((iss) => (
                  <div
                    key={iss.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-mono text-slate-500">
                        #{iss.issueNumber} · {iss.coverMonth} ·{' '}
                        <strong className="text-slate-800">
                          {p.moderation.statuses[iss.status] || iss.status}
                        </strong>
                      </p>
                      <p className="text-sm font-semibold text-slate-900 truncate">{iss.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleIssueStatus(iss)}
                      className="min-h-[36px] text-xs font-medium text-cyan-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {iss.status === 'published'
                        ? p.newsletter.unpublishAction
                        : p.newsletter.publishAction}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-200">
              <h3 className="font-display text-base font-bold text-slate-900">
                {p.newsletter.subscribersTableTitle}
              </h3>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">{p.newsletter.colEmail}</th>
                  <th className="px-4 py-3 font-medium">{p.newsletter.colLang}</th>
                  <th className="px-4 py-3 font-medium">{p.newsletter.colCity}</th>
                  <th className="px-4 py-3 font-medium">{p.newsletter.colStatus}</th>
                  <th className="px-4 py-3 font-medium text-right">{p.engagement.colVisits}</th>
                  <th className="px-4 py-3 font-medium">{p.engagement.colLastSeen}</th>
                  <th className="px-4 py-3 font-medium">{p.newsletter.colDate}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(subSummary?.subscribers ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-xs text-slate-500">
                      {p.newsletter.emptySubscribers}
                    </td>
                  </tr>
                ) : (
                  (subSummary?.subscribers ?? []).map((sub) => (
                    <tr key={sub.id}>
                      <td className="px-4 py-3 text-slate-900 font-medium">{sub.email}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 uppercase">
                        {sub.lang}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{sub.city}</td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {sub.active ? p.newsletter.activeWord : p.newsletter.unsubWord}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-right text-slate-800">
                        {sub.visitCount ?? 1}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {sub.lastSeenAt
                          ? new Date(sub.lastSeenAt).toLocaleDateString(dateLocale)
                          : '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {new Date(sub.subscribedAt).toLocaleDateString(dateLocale)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'training' ? (
        <div className="space-y-6">
          {modules.map((mod) => (
            <div key={mod.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {mod.sortOrder}. {tr(mod.titleKey)}
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  {mod.progress?.score !== null && mod.progress?.score !== undefined
                    ? `${p.training.completedPrefix} · ${mod.progress.score}%`
                    : p.training.notCompleted}
                </span>
              </div>

              <div className="space-y-4">
                {mod.questions.map((q) => (
                  <fieldset key={q.id} className="space-y-2">
                    <legend className="text-sm font-medium text-slate-900">{tr(q.promptKey)}</legend>
                    <div className="space-y-1.5">
                      {q.options.map((opt) => (
                        <label
                          key={opt.key}
                          className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            checked={quizAnswers[mod.id]?.[q.id] === opt.key}
                            onChange={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [mod.id]: { ...(prev[mod.id] || {}), [q.id]: opt.key },
                              }))
                            }
                            className="accent-cyan-800"
                          />
                          {tr(opt.key)}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleSubmitQuiz(mod.id)}
                  className="bg-cyan-800 hover:bg-cyan-900 text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer"
                >
                  {p.training.submitQuiz}
                </button>
                {quizResult[mod.id] && (
                  <span className="text-xs font-medium text-emerald-800">
                    {p.training.scoreLabel}: {quizResult[mod.id].score}% (
                    {quizResult[mod.id].correctCount}/{quizResult[mod.id].total}{' '}
                    {p.training.correctLabel})
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">{p.audit.colTimestamp}</th>
                <th className="px-4 py-3 font-medium">{p.audit.colAction}</th>
                <th className="px-4 py-3 font-medium">{p.audit.colDetail}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditEntries.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-slate-500 text-xs">
                    {p.audit.empty}
                  </td>
                </tr>
              ) : (
                auditEntries.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                      {new Date(row.at).toLocaleString(dateLocale)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-900">{row.action}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {row.detail ? JSON.stringify(row.detail) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
