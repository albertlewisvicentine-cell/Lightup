import { Lock, Map, Sparkles } from 'lucide-react';
import { NewsletterSignupForm } from './DispatchView.tsx';
import type { UiStrings } from '../lib/i18n.ts';
import type { LangCode } from '../types.ts';

interface UnlockGateCardProps {
  variant: 'map' | 'docs';
  lang: LangCode;
  t: UiStrings;
  onUnlocked: () => void;
  onSignIn?: () => void;
}

export function UnlockGateCard({
  variant,
  lang,
  t,
  onUnlocked,
  onSignIn,
}: UnlockGateCardProps) {
  const Icon = variant === 'map' ? Map : Sparkles;
  const title = variant === 'map' ? t.access.mapGateTitle : t.access.docsGateTitle;
  const body = variant === 'map' ? t.access.mapGateBody : t.access.docsGateBody;
  const limitText = variant === 'map' ? t.access.mapQuotaNote : t.access.docsQuotaNote;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-lg bg-cyan-50 border border-cyan-200 flex items-center justify-center shrink-0 text-cyan-800">
          <Icon className="w-5 h-5" strokeWidth={1.8} />
        </div>
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs font-medium text-cyan-800 inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>{t.access.freeUnlockEyebrow}</span>
          </p>
          <h2
            className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug"
            style={{ textWrap: 'balance' }}
          >
            {title}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed max-w-[62ch]">{body}</p>
        </div>
      </div>

      <NewsletterSignupForm lang={lang} t={t} compact onSubscribed={onUnlocked} />

      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
        <span>{limitText}</span>
        {onSignIn && (
          <button
            type="button"
            onClick={onSignIn}
            className="text-cyan-800 font-medium hover:underline w-fit cursor-pointer"
          >
            {t.access.partnerSignInLink}
          </button>
        )}
      </div>
    </div>
  );
}
