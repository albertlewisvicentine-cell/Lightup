import { useState } from 'react';
import { Printer, QrCode } from 'lucide-react';
import type { LangCode } from '../types.ts';
import type { UiStrings } from '../lib/i18n.ts';

interface QrKitsViewProps {
  lang: LangCode;
  t: UiStrings;
  onOpenQrLanding: (slug: string) => void;
  onDownloadLogged: () => void;
}

export function QrKitsView({ lang, t, onOpenQrLanding, onDownloadLogged }: QrKitsViewProps) {
  const [loggingId, setLoggingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleDownloadAndPrint = async (kitId: string, slug: string, title: string) => {
    setLoggingId(kitId);
    setNotice(null);
    try {
      await fetch('/api/public/kits/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kit: kitId,
          lang,
          qrSlug: slug,
        }),
      });
      onDownloadLogged();
      setNotice(`Logged "${title}" (${lang.toUpperCase()}) download. Opening print preview.`);
      setTimeout(() => {
        window.print();
      }, 250);
    } catch {
      setNotice('Unable to record download right now.');
    } finally {
      setLoggingId(null);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            {t.kits.heading}
          </h1>
          <p className="text-sm lg:text-base text-slate-600 leading-relaxed">{t.kits.subheading}</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 border border-slate-300 bg-white hover:border-slate-400 text-slate-900 text-xs font-medium px-4 py-2.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          {t.kits.printBtn}
        </button>
      </div>

      {notice && (
        <div className="no-print bg-cyan-50 border border-cyan-200 text-cyan-950 text-xs px-4 py-3 rounded-lg">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {t.kits.items.map((kit) => (
          <article
            key={kit.id}
            className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-slate-500">{kit.format}</p>
                  <h2 className="font-display text-lg font-bold text-slate-900">{kit.title}</h2>
                </div>
              </div>

              <div className="flex items-center gap-4 border border-slate-100 rounded-lg p-3 bg-slate-50/70">
                <img
                  src={`/api/qr-image/${encodeURIComponent(kit.slug)}`}
                  alt={`QR code for ${kit.title}`}
                  className="w-24 h-24 rounded-md bg-white border border-slate-200 p-1 shrink-0"
                />
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-mono text-slate-700 truncate">/s/{kit.slug}</p>
                  <p className="text-xs text-slate-500 leading-relaxed">{kit.description}</p>
                </div>
              </div>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={loggingId === kit.id}
                onClick={() => handleDownloadAndPrint(kit.id, kit.slug, kit.title)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-cyan-800 hover:bg-cyan-900 disabled:opacity-60 text-white text-xs font-medium px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                {t.kits.downloadBtn}
              </button>
              <button
                type="button"
                onClick={() => onOpenQrLanding(kit.slug)}
                className="inline-flex items-center justify-center gap-1.5 border border-slate-300 bg-white hover:border-slate-400 text-slate-800 text-xs font-medium px-3 py-2 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                {t.kits.previewQrBtn}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
