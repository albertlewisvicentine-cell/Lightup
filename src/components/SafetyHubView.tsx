import { ArrowRight, ExternalLink } from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import { NewsletterSignupForm } from './DispatchView.tsx';
import type { LangCode, OverviewResponse, ViewTab } from '../types.ts';
import type { UiStrings } from '../lib/i18n.ts';

interface SafetyHubViewProps {
  lang: LangCode;
  t: UiStrings;
  data: OverviewResponse | null;
  loading: boolean;
  onNavigate: (tab: ViewTab) => void;
  onSubscribed?: () => void;
}

const PILLAR_ORDER = [
  'helmet.fit_rule',
  'night.lighting',
  'battery.ul_charging',
  'law.ebike_classes',
  'road.right_of_way',
  'insurance.basics',
] as const;

const PILLAR_IMAGES: Record<string, { src: string; alt: string }> = {
  'helmet.fit_rule': {
    src: `${import.meta.env.BASE_URL}src/assets/images/pillar_helmet_safety_1797718805546.jpg`,
    alt: 'Commuter adjusting helmet chin strap beside an e-bike in daylight',
  },
  'night.lighting': {
    src: `${import.meta.env.BASE_URL}src/assets/images/pillar_night_visibility_1797718803418.jpg`,
    alt: 'Rider traveling in a painted coastal bike lane at dusk with front white and rear red lights',
  },
  'battery.ul_charging': {
    src: `${import.meta.env.BASE_URL}src/assets/images/pillar_battery_care_1797718803653.jpg`,
    alt: 'UL-certified e-bike battery pack charging on a clean ventilated workbench',
  },
};

export function SafetyHubView({ lang, t, data, loading, onNavigate, onSubscribed }: SafetyHubViewProps) {
  const contentByKey: Record<string, NonNullable<OverviewResponse['content']>[number]> = {};
  if (data?.content) {
    for (const item of data.content) {
      contentByKey[item.key] = item;
    }
  }

  return (
    <div className="space-y-16 lg:space-y-20">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-4">
          <div className="space-y-5">
            <p className="text-xs font-medium text-cyan-800 tracking-wide">{t.hero.eyebrow}</p>
            <h1
              className="font-display font-bold text-[#0F172A] leading-[1.06] tracking-tight"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              {t.hero.title}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-[52ch]">
              {t.hero.subtitle}
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="min-h-[44px] inline-flex items-center gap-2 bg-cyan-800 hover:bg-cyan-900 text-white text-sm font-medium px-5 py-3 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.hero.primaryCta}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('kits')}
                className="min-h-[44px] inline-flex items-center gap-2 border border-slate-300 hover:border-slate-400 bg-white text-slate-900 text-sm font-medium px-5 py-3 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.hero.secondaryCta}
              </button>
            </div>
            <p className="text-xs text-slate-500">{t.hero.communities}</p>
          </div>
        </div>

        <div className="lg:col-span-7 relative overflow-hidden rounded-xl border border-slate-200 min-h-[300px] lg:min-h-[420px]">
          <SafeImage
            src={`${import.meta.env.BASE_URL}src/assets/images/hero_southbay_riders_1797718803166.jpg`}
            alt="Cyclists and e-bike riders traveling safely along a coastal South Bay bikeway"
            className="w-full h-full object-cover lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent flex items-end p-6">
            <p className="text-white text-sm font-medium max-w-md leading-snug">
              Bayshore Bikeway · Chula Vista, National City, and Imperial Beach corridor education
            </p>
          </div>
        </div>
      </section>

      {/* Full-width 4-column pilot summary strip */}
      <section className="border-y border-slate-200 py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-xs text-slate-500 mb-1">{t.stats.scans}</p>
            <p className="font-mono text-2xl font-medium text-slate-900 tabular-nums">
              {loading ? '—' : (data?.stats.totalScans ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">{t.stats.qrCodes}</p>
            <p className="font-mono text-2xl font-medium text-slate-900 tabular-nums">
              {loading ? '—' : (data?.stats.activeQrCodes ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">{t.stats.alerts}</p>
            <p className="font-mono text-2xl font-medium text-slate-900 tabular-nums">
              {loading ? '—' : (data?.stats.publishedAlerts ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">{t.stats.kits}</p>
            <p className="font-mono text-2xl font-medium text-slate-900 tabular-nums">
              {loading ? '—' : (data?.stats.kitDownloads ?? 0)}
            </p>
          </div>
        </div>
      </section>

      {/* Safety Pillars: 3 Photo Cards + 3 Editorial Cards */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
            {t.pillars.heading}
          </h2>
          <p className="text-sm lg:text-base text-slate-600 leading-relaxed">
            {t.pillars.subheading}
          </p>
        </div>

        {/* Visual row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLAR_ORDER.slice(0, 3).map((key, idx) => {
            const meta = t.pillars.items[key];
            const item = contentByKey[key];
            const media = PILLAR_IMAGES[key];
            return (
              <article
                key={key}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100">
                  <SafeImage
                    src={media.src}
                    alt={media.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">
                      <span>0{idx + 1}.</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{meta.tag}</span>
                    </p>
                    <h3 className="font-display text-lg font-semibold text-slate-900">
                      {meta.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {loading ? 'Loading safety guidance...' : item?.text || ''}
                    </p>
                  </div>
                  {item?.sourceUrl && (
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                      <span>
                        {t.pillars.reviewedPrefix} {item.reviewedAt || '2026-12-01'}
                      </span>
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-cyan-800 hover:underline whitespace-nowrap shrink-0"
                      >
                        {t.pillars.sourceLabel}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Typographic editorial row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLAR_ORDER.slice(3).map((key, idx) => {
            const meta = t.pillars.items[key];
            const item = contentByKey[key];
            return (
              <article
                key={key}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-500">
                    <span>0{idx + 4}.</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{meta.tag}</span>
                  </p>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    {meta.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {loading ? 'Loading safety guidance...' : item?.text || ''}
                  </p>
                </div>
                {item?.sourceUrl && (
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                    <span>
                      {t.pillars.reviewedPrefix} {item.reviewedAt || '2026-12-01'}
                    </span>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan-800 hover:underline whitespace-nowrap shrink-0"
                    >
                      {t.pillars.sourceLabel}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Announcements + Retail Outreach split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {t.announcements.heading}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="text-xs font-medium text-cyan-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.hero.primaryCta}
            </button>
          </div>
          {(data?.announcements ?? []).length === 0 ? (
            <p className="text-sm text-slate-500">{t.announcements.empty}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data?.announcements.map((ann) => (
                <div key={ann.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <p className="text-xs text-slate-500">
                    <span>{ann.shopName}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{new Date(ann.createdAt).toLocaleDateString()}</span>
                  </p>
                  <h3 className="font-semibold text-base text-slate-900">{ann.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{ann.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100">
            <SafeImage
              src={`${import.meta.env.BASE_URL}src/assets/images/retail_qr_counter_1797718803970.jpg`}
              alt="Neighborhood bicycle shop counter with tabletop QR safety stand"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs text-slate-500">{t.retailCard.eyebrow}</p>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {t.retailCard.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.retailCard.body}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="text-sm font-medium text-cyan-800 hover:text-cyan-950 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {t.retailCard.cta}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Free Monthly Safety Dispatch Signup Band */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-medium text-cyan-800 tracking-wide">
              {t.dispatch.homeTeaserEyebrow}
            </p>
            <h2
              className="font-display text-2xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              {t.dispatch.homeTeaserTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t.dispatch.homeTeaserBody}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dispatch')}
            className="min-h-[44px] inline-flex items-center gap-2 border border-slate-300 hover:border-slate-400 bg-white text-slate-900 text-sm font-medium px-4 py-2.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer w-fit"
          >
            {t.dispatch.homeTeaserCta}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <NewsletterSignupForm lang={lang} t={t} compact onSubscribed={onSubscribed} />
      </section>

      {/* Pilot Roadmap */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {t.roadmap.heading}
          </h2>
          <p className="text-xs text-slate-500 max-w-xl leading-relaxed">
            {t.roadmap.disclaimer}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.roadmap.phases.map((phase) => (
            <div key={phase.number} className="border-t border-slate-300 pt-4 space-y-2">
              <p className="text-xs font-mono text-cyan-800">{phase.number}</p>
              <h3 className="font-display text-lg font-semibold text-slate-900">{phase.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{phase.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
