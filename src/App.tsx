import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase.ts';
import { LANG_LABELS, UI_STRINGS } from './lib/i18n.ts';
import { SafetyHubView } from './components/SafetyHubView.tsx';
import { SafetyMapView } from './components/SafetyMapView.tsx';
import { QrKitsView } from './components/QrKitsView.tsx';
import { QrLandingView } from './components/QrLandingView.tsx';
import { DocAnalyzerView } from './components/DocAnalyzerView.tsx';
import { RetailPortalView } from './components/RetailPortalView.tsx';
import type { LangCode, MemberProfile, OverviewResponse, ViewTab } from './types.ts';

export default function App() {
  const [lang, setLang] = useState<LangCode>('en');
  const [view, setView] = useState<ViewTab>('hub');
  const [activeQrSlug, setActiveQrSlug] = useState<string | null>(null);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  const [member, setMember] = useState<MemberProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const t = UI_STRINGS[lang];

  // Parse ?qr=slug on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qrParam = params.get('qr');
    if (qrParam) {
      setActiveQrSlug(qrParam.toLowerCase());
      setView('qr-landing');
    }
  }, []);

  // Listen for Google Maps Platform quota events
  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Firebase Auth listener & member sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setMember(null);
        setAuthLoading(false);
        return;
      }
      try {
        const res = await authFetch('/api/me');
        if (res.ok) {
          const json = (await res.json()) as { member: MemberProfile };
          setMember(json.member);
        }
      } catch (err) {
        console.error('Failed to sync member profile:', err);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const fetchOverview = useCallback(async (targetLang: LangCode) => {
    setLoadingOverview(true);
    setOverviewError(null);
    try {
      const res = await fetch(`/api/public/overview?lang=${targetLang}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Unable to load hub data.');
      setOverview(json as OverviewResponse);
    } catch (err: unknown) {
      setOverviewError(err instanceof Error ? err.message : 'Unable to load data.');
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    void fetchOverview(lang);
  }, [lang, fetchOverview]);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Sign-in cancelled or failed:', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      setMember(null);
    } catch (err) {
      console.error('Sign-out failed:', err);
    }
  };

  const handleOpenQrLanding = (slug: string) => {
    setActiveQrSlug(slug);
    setView('qr-landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: Array<{ id: ViewTab; label: string }> = [
    { id: 'hub', label: t.nav.hub },
    { id: 'map', label: t.nav.map },
    { id: 'kits', label: t.nav.kits },
    { id: 'docs', label: t.nav.docs },
    { id: 'portal', label: t.nav.portal },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Demo Key Maps Quota Banner (renders strictly when quota event fires) */}
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setView('hub');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            SouthBay ClearRide
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  view === item.id || (view === 'qr-landing' && item.id === 'kits')
                    ? 'text-slate-950 border-cyan-800'
                    : 'border-transparent hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center shrink-0">
            {member ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2 text-xs font-medium text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.signOut}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Secondary mobile nav + Language toolbar below header */}
      <div className="no-print border-b border-slate-200 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex md:hidden items-center gap-4 overflow-x-auto text-xs font-medium text-slate-600">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`whitespace-nowrap shrink-0 pb-1 border-b-2 cursor-pointer ${
                  view === item.id ? 'text-slate-950 border-cyan-800' : 'border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="hidden md:block text-xs text-slate-500">
            {t.hero.communities}
          </p>

          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg ml-auto">
            {(['en', 'es', 'tl'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === code
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {LANG_LABELS[code]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-10 lg:py-12">
        {overviewError && (
          <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-900 text-sm px-4 py-3 rounded-lg">
            {overviewError}
          </div>
        )}

        {view === 'hub' && (
          <SafetyHubView
            lang={lang}
            t={t}
            data={overview}
            loading={loadingOverview}
            onNavigate={(next) => {
              setView(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'map' && (
          <SafetyMapView
            lang={lang}
            t={t}
            hazards={overview?.hazards ?? []}
            onRefresh={() => void fetchOverview(lang)}
          />
        )}

        {view === 'kits' && (
          <QrKitsView
            lang={lang}
            t={t}
            onOpenQrLanding={handleOpenQrLanding}
            onDownloadLogged={() => void fetchOverview(lang)}
          />
        )}

        {view === 'qr-landing' && activeQrSlug && (
          <QrLandingView
            slug={activeQrSlug}
            lang={lang}
            t={t}
            onChangeLang={setLang}
            onBack={() => setView('hub')}
          />
        )}

        {view === 'docs' && (
          <DocAnalyzerView lang={lang} t={t} userSignedIn={Boolean(member)} />
        )}

        {view === 'portal' && (
          <RetailPortalView
            lang={lang}
            t={t}
            member={member}
            authLoading={authLoading}
            outreachShops={overview?.outreachShops ?? []}
            onSignIn={handleSignIn}
            onDataChanged={() => void fetchOverview(lang)}
            onOpenQrLanding={handleOpenQrLanding}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1">
            <p className="font-medium text-slate-800">{t.footer.initiative}</p>
            <p>{t.footer.pilotNotice}</p>
          </div>
          <p className="md:text-right">{t.footer.mapsNotice}</p>
        </div>
      </footer>
    </div>
  );
}
