import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  Printer,
  QrCode,
} from 'lucide-react';
import {
  CONSUMER_BEHAVIOR_FACTORS,
  CPSC_ALL_MICROMOBILITY_SERIES,
  CPSC_EBIKE_ED_SERIES,
  RADY_PEDIATRIC_TRAUMA_SERIES,
  RISK_STATS_BY_SCOPE,
  type BarSeriesPoint,
  type RiskScope,
} from '../data/riskMetrics.ts';
import type { UiStrings } from '../lib/i18n.ts';
import type { LangCode, NewsletterIssuePublic, ViewTab } from '../types.ts';

interface NewsletterSignupFormProps {
  lang: LangCode;
  t: UiStrings;
  compact?: boolean;
  onSubscribed?: () => void;
}

const CITY_OPTIONS = [
  'All South Bay',
  'Chula Vista',
  'National City',
  'Imperial Beach',
] as const;

export function NewsletterSignupForm({
  lang,
  t,
  compact = false,
  onSubscribed,
}: NewsletterSignupFormProps) {
  const [email, setEmail] = useState('');
  const [city, setCity] = useState<(typeof CITY_OPTIONS)[number]>('All South Bay');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus('idle');
    setErrorText(null);
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          lang,
          city,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus('err');
        setErrorText(json.error || t.dispatch.errorMsg);
        return;
      }
      setStatus('ok');
      setEmail('');
      onSubscribed?.();
    } catch {
      setStatus('err');
      setErrorText(t.dispatch.errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (status === 'ok') {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-medium text-emerald-950">{t.dispatch.subscribedMsg}</p>
          <p className="text-xs text-emerald-900/80">{t.dispatch.privacyNote}</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-12' : 'sm:grid-cols-2'} gap-3`}>
        <div className={compact ? 'sm:col-span-5' : ''}>
          <label className="sr-only">{t.dispatch.emailLabel}</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.dispatch.emailPlaceholder}
            autoComplete="email"
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
          />
        </div>

        <div className={compact ? 'sm:col-span-4' : ''}>
          <label className="sr-only">{t.dispatch.cityLabel}</label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value as (typeof CITY_OPTIONS)[number])}
            className="w-full min-h-[44px] px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
          >
            {CITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All South Bay' ? t.dispatch.allCitiesOption : opt}
              </option>
            ))}
          </select>
        </div>

        <div className={compact ? 'sm:col-span-3' : 'sm:col-span-2'}>
          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-cyan-800 hover:bg-cyan-900 disabled:opacity-60 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Mail className="w-4 h-4 shrink-0" />
            )}
            <span>{submitting ? t.dispatch.subscribingBtn : t.dispatch.subscribeBtn}</span>
          </button>
        </div>
      </div>

      {status === 'err' && errorText && (
        <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          {errorText}
        </p>
      )}

      <p className="text-xs text-slate-500 leading-relaxed">{t.dispatch.privacyNote}</p>
    </form>
  );
}

function TrendBarChart({
  title,
  series,
  accentClass,
  sourceNote,
}: {
  title: string;
  series: BarSeriesPoint[];
  accentClass: string;
  sourceNote: string;
}) {
  const maxValue = Math.max(...series.map((d) => d.value), 1);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
      <div className="space-y-1">
        <h3 className="font-display text-base font-semibold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500">{sourceNote}</p>
      </div>

      <div className="space-y-3" role="list" aria-label={title}>
        {series.map((point) => {
          const widthPct = Math.max(4, Math.round((point.value / maxValue) * 100));
          return (
            <div key={point.label} className="space-y-1" role="listitem">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-slate-700">{point.label}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {point.value.toLocaleString()}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-sm overflow-hidden">
                <div
                  className={`h-full rounded-sm transition-all duration-500 ${accentClass}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface DispatchViewProps {
  lang: LangCode;
  t: UiStrings;
  unsubscribeToken: string | null;
  onClearUnsubscribe: () => void;
  onSubscribed?: () => void;
  onNavigate: (tab: ViewTab) => void;
}

export function DispatchView({
  lang,
  t,
  unsubscribeToken,
  onClearUnsubscribe,
  onSubscribed,
  onNavigate,
}: DispatchViewProps) {
  const [scope, setScope] = useState<RiskScope>('national');
  const [issues, setIssues] = useState<NewsletterIssuePublic[]>([]);
  const [loadingIssues, setLoadingIssues] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [unsubState, setUnsubState] = useState<'idle' | 'working' | 'ok' | 'err'>('idle');

  useEffect(() => {
    if (!unsubscribeToken) {
      setUnsubState('idle');
      return;
    }
    let cancelled = false;
    setUnsubState('working');
    fetch('/api/newsletter/unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: unsubscribeToken }),
    })
      .then((res) => {
        if (!cancelled) setUnsubState(res.ok ? 'ok' : 'err');
      })
      .catch(() => {
        if (!cancelled) setUnsubState('err');
      });
    return () => {
      cancelled = true;
    };
  }, [unsubscribeToken]);

  useEffect(() => {
    let cancelled = false;
    setLoadingIssues(true);
    fetch(`/api/newsletter/issues?lang=${lang}`)
      .then((res) => res.json())
      .then((json: { issues?: NewsletterIssuePublic[] }) => {
        if (cancelled) return;
        const list = json.issues ?? [];
        setIssues(list);
        if (list.length > 0) {
          setSelectedSlug((prev) =>
            prev && list.some((i) => i.slug === prev) ? prev : list[0].slug,
          );
        } else {
          setSelectedSlug(null);
        }
      })
      .catch(() => {
        if (!cancelled) setIssues([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingIssues(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const activeIssue = issues.find((i) => i.slug === selectedSlug) ?? issues[0] ?? null;
  const scopeStats = RISK_STATS_BY_SCOPE[scope];

  useEffect(() => {
    if (!activeIssue?.slug) return;
    void fetch('/api/engagement/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType: 'issue_read', lang, meta: activeIssue.slug }),
    }).catch(() => {
      // Non-blocking analytics call
    });
  }, [activeIssue?.slug, lang]);

  return (
    <div className="space-y-14 lg:space-y-16">
      {/* Unsubscribe Confirmation Banner */}
      {unsubscribeToken && (
        <div
          className={`rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            unsubState === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : unsubState === 'err'
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <div className="space-y-1">
            <p className="font-semibold text-sm">
              {unsubState === 'working'
                ? 'Updating subscription...'
                : unsubState === 'ok'
                  ? t.dispatch.unsubscribeSuccessTitle
                  : t.dispatch.unsubscribeErrorTitle}
            </p>
            <p className="text-xs opacity-90">
              {unsubState === 'ok'
                ? t.dispatch.unsubscribeSuccessBody
                : unsubState === 'err'
                  ? t.dispatch.unsubscribeErrorBody
                  : ''}
            </p>
          </div>
          {unsubState !== 'working' && (
            <button
              type="button"
              onClick={() => {
                onClearUnsubscribe();
                setUnsubState('idle');
              }}
              className="min-h-[44px] px-4 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.dispatch.resubscribeBtn}
            </button>
          )}
        </div>
      )}

      {/* Hero Split: Briefing Title + Free Signup Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-medium text-cyan-800 tracking-wide">{t.dispatch.eyebrow}</p>
          <h1
            className="font-display font-bold text-[#0F172A] leading-[1.08] tracking-tight"
            style={{ fontSize: 'clamp(1.95rem, 3.6vw, 2.85rem)', textWrap: 'balance' }}
          >
            {t.dispatch.heading}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-[58ch]">
            {t.dispatch.subheading}
          </p>
        </div>

        <div className="no-print lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {t.dispatch.signupTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t.dispatch.signupBody}
            </p>
          </div>
          <NewsletterSignupForm lang={lang} t={t} onSubscribed={onSubscribed} />
        </div>
      </section>

      {/* Real-World Risk Snapshot */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              {t.dispatch.riskHeading}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.dispatch.riskSubheading}</p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit"
            role="tablist"
            aria-label={t.dispatch.riskHeading}
          >
            {(['national', 'county', 'impound'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={scope === s}
                onClick={() => setScope(s)}
                className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  scope === s
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.dispatch.scopes[s]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {scopeStats.map((item) => (
            <article
              key={item.metric + item.sourceLabel}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="font-mono text-3xl font-semibold text-slate-900 tabular-nums tracking-tight">
                  {item.metric}
                </p>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {item.label[lang]}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.context[lang]}</p>
              </div>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-800 hover:underline pt-3 border-t border-slate-100 w-fit"
              >
                {item.sourceLabel}
                <ExternalLink className="w-3 h-3" />
              </a>
            </article>
          ))}
        </div>

        {/* Grounded Trend Comparison Bars */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.dispatch.chartsTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <TrendBarChart
              title={t.dispatch.chartCpscEbike}
              series={CPSC_EBIKE_ED_SERIES}
              accentClass="bg-cyan-800"
              sourceNote="U.S. CPSC NEISS · +120.9% (2022–2024)"
            />
            <TrendBarChart
              title={t.dispatch.chartCpscMicro}
              series={CPSC_ALL_MICROMOBILITY_SERIES}
              accentClass="bg-slate-800"
              sourceNote="U.S. CPSC NEISS · ~698,500 cumulative"
            />
            <TrendBarChart
              title={t.dispatch.chartRady}
              series={RADY_PEDIATRIC_TRAUMA_SERIES}
              accentClass="bg-amber-700"
              sourceNote="San Diego County / Rady Children’s (2021–2025)"
            />
          </div>
        </div>
      </section>

      {/* Consumer Behavior Factors */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {t.dispatch.behaviorHeading}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t.dispatch.behaviorSubheading}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CONSUMER_BEHAVIOR_FACTORS.map((factor, idx) => (
            <article
              key={factor.id}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="space-y-1.5 border-b border-slate-100 pb-3">
                <p className="font-mono text-xs text-cyan-800">0{idx + 1}</p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {factor.title[lang]}
                </h3>
              </div>
              <dl className="space-y-3 text-sm leading-relaxed">
                <div>
                  <dt className="text-xs font-semibold text-slate-500 mb-0.5">
                    {t.dispatch.labelPattern}
                  </dt>
                  <dd className="text-slate-700">{factor.pattern[lang]}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-amber-800 mb-0.5">
                    {t.dispatch.labelRisk}
                  </dt>
                  <dd className="text-slate-800">{factor.risk[lang]}</dd>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <dt className="text-xs font-semibold text-emerald-800 mb-0.5">
                    {t.dispatch.labelPrevention}
                  </dt>
                  <dd className="text-slate-800">{factor.prevention[lang]}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      {/* Full Monthly Briefing Reader & Archive */}
      <section className="pt-10 border-t border-slate-200 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {t.dispatch.issuesHeading}
          </h2>
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-900 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {t.dispatch.printBtn}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('kits')}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              {t.dispatch.qrKitsBtn}
            </button>
          </div>
        </div>

        {loadingIssues ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading monthly briefing...</span>
          </div>
        ) : !activeIssue ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            {t.dispatch.issuesEmpty}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {issues.length > 1 && (
              <aside className="no-print lg:col-span-3 space-y-2">
                {issues.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedSlug(item.slug)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      item.slug === activeIssue.slug
                        ? 'bg-white border-cyan-700 text-slate-950'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                    }`}
                  >
                    <p className="text-xs font-mono text-cyan-800">
                      {t.dispatch.issuePrefix} #{item.issueNumber} · {item.coverMonth}
                    </p>
                    <p className="text-sm font-semibold mt-1 leading-snug">{item.title}</p>
                  </button>
                ))}
              </aside>
            )}

            <article
              className={`${
                issues.length > 1 ? 'lg:col-span-9' : 'lg:col-span-12'
              } bg-white border border-slate-200 rounded-xl p-6 sm:p-8 lg:p-10 space-y-8`}
            >
              <header className="space-y-3 border-b border-slate-100 pb-6 max-w-[70ch]">
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {t.dispatch.issuePrefix} #{activeIssue.issueNumber} · {activeIssue.coverMonth}
                  {activeIssue.publishedAt
                    ? ` · ${t.dispatch.publishedPrefix} ${new Date(
                        activeIssue.publishedAt,
                      ).toLocaleDateString()}`
                    : ''}
                </p>
                <h3
                  className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {activeIssue.title}
                </h3>
                <p className="text-base text-slate-700 leading-relaxed">{activeIssue.deck}</p>
              </header>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-[70ch]">
                {activeIssue.bodyIntro}
              </p>

              {activeIssue.highlights.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {t.dispatch.highlightsTitle}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {activeIssue.highlights.map((h, i) => (
                      <div
                        key={i}
                        className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5"
                      >
                        <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                          {h.metric}
                        </p>
                        <p className="text-xs font-semibold text-slate-900">{h.label}</p>
                        <p className="text-xs text-slate-600 leading-relaxed">{h.context}</p>
                        {h.sourceUrl && /^https?:\/\//i.test(h.sourceUrl) && (
                          <a
                            href={h.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-cyan-800 hover:underline pt-1"
                          >
                            {h.sourceLabel}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeIssue.sections.length > 0 && (
                <div className="space-y-6 max-w-[70ch]">
                  {activeIssue.sections.map((sec, i) => (
                    <div key={i} className="space-y-2">
                      <h4 className="font-display text-xl font-bold text-slate-900">
                        {sec.heading}
                      </h4>
                      <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                        {sec.body}
                      </p>
                      {sec.sourceUrl && /^https?:\/\//i.test(sec.sourceUrl) && (
                        <a
                          href={sec.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-cyan-800 hover:underline"
                        >
                          {sec.sourceLabel || t.pillars.sourceLabel}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeIssue.actionChecklist.length > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-3 max-w-[70ch]">
                  <h4 className="font-display text-base font-bold text-slate-900">
                    {t.dispatch.checklistTitle}
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-800">
                    {activeIssue.actionChecklist.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-cyan-800 shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          </div>
        )}
      </section>
    </div>
  );
}
