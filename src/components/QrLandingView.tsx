import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, Loader2 } from 'lucide-react';
import type { ContentItem, LangCode } from '../types.ts';
import type { UiStrings } from '../lib/i18n.ts';

interface QrLandingViewProps {
  slug: string;
  lang: LangCode;
  t: UiStrings;
  onChangeLang: (lang: LangCode) => void;
  onBack: () => void;
}

interface QrLandingData {
  qr: {
    slug: string;
    label: string;
    category: string | null;
    defaultLang: LangCode;
    scanCount: number;
    shopName: string;
    shopCity: string | null;
  };
  lang: LangCode;
  content: ContentItem[];
}

export function QrLandingView({ slug, lang, t, onChangeLang, onBack }: QrLandingViewProps) {
  const [data, setData] = useState<QrLandingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetch(`/api/public/qr/${encodeURIComponent(slug)}?lang=${lang}&ref=qr`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Unable to load QR safety guide.');
        return json as QrLandingData;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load QR guide.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, lang]);

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Safety Hub
      </button>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 flex items-center justify-center gap-2 text-sm text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading mobile rider card...
        </div>
      ) : error || !data ? (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-sm text-rose-900">
          {error || 'QR card not found.'}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="bg-slate-900 text-white p-6 space-y-2">
            <p className="text-xs text-cyan-200">
              {data.qr.shopName} · {data.qr.shopCity || 'South Bay'}
            </p>
            <h1 className="font-display text-2xl font-bold leading-tight">{data.qr.label}</h1>
            <p className="text-xs text-slate-300 font-mono tabular-nums">
              /s/{data.qr.slug} · {data.qr.scanCount} anonymous scans recorded
            </p>
          </div>

          <div className="p-6 space-y-5">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
              {(['en', 'es', 'tl'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    lang === code ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {code === 'en' ? 'English' : code === 'es' ? 'Español' : 'Tagalog'}
                </button>
              ))}
            </div>

            <div className="divide-y divide-slate-100">
              {data.content.map((item) => {
                const meta = t.pillars.items[item.key];
                return (
                  <div key={item.key} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      {meta?.title || item.key}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-cyan-800 hover:underline pt-1"
                      >
                        {t.pillars.sourceLabel}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
