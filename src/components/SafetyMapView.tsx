import { useCallback, useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { AlertTriangle, Bike, Construction, Loader2, MapPin, Search, ShieldAlert } from 'lucide-react';
import { getOptionalAuthHeaders } from '../lib/firebase.ts';
import type { HazardReport, LangCode } from '../types.ts';
import type { UiStrings } from '../lib/i18n.ts';

interface SafetyMapViewProps {
  lang: LangCode;
  t: UiStrings;
  hazards: HazardReport[];
  onRefresh: () => void;
}

interface LiveBikeShop {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  uri?: string;
}

const SOUTH_BAY_CENTER = { lat: 32.625, lng: -117.09 };

const CATEGORY_META: Record<string, { label: string; bg: string }> = {
  construction: { label: 'Construction', bg: 'bg-amber-600' },
  bike_lane: { label: 'Bike Lane', bg: 'bg-cyan-700' },
  hazard: { label: 'Hazard', bg: 'bg-rose-600' },
  alert: { label: 'Safety Alert', bg: 'bg-slate-800' },
};

function MapInner({
  lang,
  t,
  hazards,
  onPickCoords,
  shops,
  onShopsFound,
  clearSignal,
}: {
  lang: LangCode;
  t: UiStrings;
  hazards: HazardReport[];
  onPickCoords: (lat: number, lng: number) => void;
  shops: LiveBikeShop[];
  onShopsFound: (items: LiveBikeShop[]) => void;
  clearSignal: number;
}) {
  const placesLib = useMapsLibrary('places');
  const [selectedHazard, setSelectedHazard] = useState<HazardReport | null>(null);
  const [selectedShop, setSelectedShop] = useState<LiveBikeShop | null>(null);
  const [searchingShops, setSearchingShops] = useState(false);
  const [shopError, setShopError] = useState<string | null>(null);
  const [draftPin, setDraftPin] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    setSelectedShop(null);
  }, [clearSignal]);

  const handleFindShops = useCallback(async () => {
    if (!placesLib) {
      setShopError('Map search library is still loading. Please try again in a moment.');
      return;
    }
    setSearchingShops(true);
    setShopError(null);
    try {
      const { places } = await placesLib.Place.searchByText({
        textQuery: 'bicycle shops in Chula Vista National City Imperial Beach California',
        fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
        locationBias: {
          center: SOUTH_BAY_CENTER,
          radius: 12000,
        },
        maxResultCount: 10,
      });

      const parsed: LiveBikeShop[] = [];
      for (const p of places || []) {
        if (!p.location) continue;
        const lat = typeof p.location.lat === 'function' ? p.location.lat() : Number(p.location.lat);
        const lng = typeof p.location.lng === 'function' ? p.location.lng() : Number(p.location.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
        parsed.push({
          id: p.id || `${lat}-${lng}`,
          name: p.displayName || 'Bicycle Shop',
          address: p.formattedAddress || 'South Bay, CA',
          lat,
          lng,
          uri: p.googleMapsURI || undefined,
        });
      }
      onShopsFound(parsed);
      if (parsed.length === 0) {
        setShopError('No bicycle shops were returned for this area.');
      }
    } catch (err: unknown) {
      const msg = String(err);
      if (
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('OVER_QUERY_LIMIT') ||
        msg.includes('429')
      ) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      console.error('Places searchByText failed:', err);
      setShopError('Unable to load nearby bike shops right now. Check your network or API quota.');
    } finally {
      setSearchingShops(false);
    }
  }, [placesLib, onShopsFound]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleFindShops}
            disabled={searchingShops}
            className="inline-flex items-center gap-2 bg-cyan-800 hover:bg-cyan-900 disabled:opacity-60 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {searchingShops ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            {t.map.findShopsBtn}
          </button>
          {shops.length > 0 && (
            <button
              type="button"
              onClick={() => onShopsFound([])}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-300 bg-white px-3 py-2 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.map.clearShopsBtn} ({shops.length})
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500">
          Lang: {lang.toUpperCase()} · Click map to place hazard pin
        </p>
      </div>

      {shopError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs px-3.5 py-2.5 rounded-lg">
          {shopError}
        </div>
      )}

      <div className="w-full h-[460px] lg:h-[540px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={SOUTH_BAY_CENTER}
          defaultZoom={12}
          gestureHandling="greedy"
          streetViewControl={false}
          mapTypeControl={false}
          onClick={(e) => {
            const ll = e.detail?.latLng;
            if (ll) {
              setDraftPin({ lat: ll.lat, lng: ll.lng });
              onPickCoords(Number(ll.lat.toFixed(5)), Number(ll.lng.toFixed(5)));
            }
          }}
          style={{ width: '100%', height: '100%' }}
        >
          {hazards.map((h) => {
            const meta = CATEGORY_META[h.category] || CATEGORY_META.alert;
            return (
              <AdvancedMarker
                key={h.id}
                position={{ lat: h.lat, lng: h.lng }}
                title={h.title}
                onClick={() => {
                  setSelectedShop(null);
                  setSelectedHazard(h);
                }}
              >
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-white shadow-md border-2 border-white ${meta.bg}`}
                >
                  {h.category === 'construction' ? (
                    <Construction className="w-4 h-4" />
                  ) : h.category === 'hazard' ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <ShieldAlert className="w-4 h-4" />
                  )}
                </div>
              </AdvancedMarker>
            );
          })}

          {shops.map((s) => (
            <AdvancedMarker
              key={s.id}
              position={{ lat: s.lat, lng: s.lng }}
              title={s.name}
              onClick={() => {
                setSelectedHazard(null);
                setSelectedShop(s);
              }}
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-900 text-white shadow-md border-2 border-white">
                <Bike className="w-4 h-4" />
              </div>
            </AdvancedMarker>
          ))}

          {draftPin && (
            <AdvancedMarker position={draftPin} title="Selected Report Location">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-cyan-600 text-white border-2 border-white shadow">
                <MapPin className="w-3.5 h-3.5" />
              </div>
            </AdvancedMarker>
          )}

          {selectedHazard && (
            <InfoWindow
              position={{ lat: selectedHazard.lat, lng: selectedHazard.lng }}
              onCloseClick={() => setSelectedHazard(null)}
            >
              <div className="p-1 max-w-[240px] space-y-1 text-slate-900">
                <p className="text-[11px] font-medium text-slate-500">
                  {selectedHazard.city} · {selectedHazard.category} · {selectedHazard.severity}
                </p>
                <p className="text-sm font-semibold leading-snug">{selectedHazard.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedHazard.description}
                </p>
              </div>
            </InfoWindow>
          )}

          {selectedShop && (
            <InfoWindow
              position={{ lat: selectedShop.lat, lng: selectedShop.lng }}
              onCloseClick={() => setSelectedShop(null)}
            >
              <div className="p-1 max-w-[240px] space-y-1 text-slate-900">
                <p className="text-[11px] font-medium text-slate-500">Google Maps Listing</p>
                <p className="text-sm font-semibold leading-snug">{selectedShop.name}</p>
                <p className="text-xs text-slate-600">{selectedShop.address}</p>
                {selectedShop.uri && (
                  <a
                    href={selectedShop.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-medium text-cyan-800 hover:underline pt-1"
                  >
                    Open in Google Maps
                  </a>
                )}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>
    </div>
  );
}

export function SafetyMapView({ lang, t, hazards, onRefresh }: SafetyMapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [filter, setFilter] = useState<'all' | 'construction' | 'hazard' | 'alert'>('all');
  const [shops, setShops] = useState<LiveBikeShop[]>([]);
  const [clearSignal, setClearSignal] = useState(0);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'construction' | 'bike_lane' | 'hazard' | 'alert'>('hazard');
  const [city, setCity] = useState<'Chula Vista' | 'National City' | 'Imperial Beach' | 'South Bay'>('Chula Vista');
  const [locationLabel, setLocationLabel] = useState('');
  const [severity, setSeverity] = useState<'low' | 'moderate' | 'high'>('moderate');
  const [reporterName, setReporterName] = useState('');
  const [lat, setLat] = useState(32.6285);
  const [lng, setLng] = useState(-117.0842);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredHazards =
    filter === 'all' ? hazards : hazards.filter((h) => h.category === filter);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const authHeaders = await getOptionalAuthHeaders();
      const res = await fetch('/api/public/hazards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          title,
          description,
          category,
          city,
          locationLabel,
          lat: Number(lat),
          lng: Number(lng),
          lang,
          severity,
          reporterName: reporterName || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || 'Could not submit report.' });
        return;
      }
      setFeedback({ type: 'ok', text: t.map.submittedMsg });
      setTitle('');
      setDescription('');
      setLocationLabel('');
      onRefresh();
    } catch {
      setFeedback({ type: 'err', text: 'Network error while submitting report.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          {t.map.heading}
        </h1>
        <p className="text-sm lg:text-base text-slate-600 leading-relaxed">{t.map.subheading}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {apiKey ? (
            <APIProvider apiKey={apiKey} language={lang} region="US">
              <MapInner
                lang={lang}
                t={t}
                hazards={filteredHazards}
                onPickCoords={(newLat, newLng) => {
                  setLat(newLat);
                  setLng(newLng);
                }}
                shops={shops}
                onShopsFound={(found) => {
                  setShops(found);
                  if (found.length === 0) setClearSignal((c) => c + 1);
                }}
                clearSignal={clearSignal}
              />
            </APIProvider>
          ) : (
            <div className="h-[420px] rounded-xl border border-slate-200 bg-white flex flex-col items-center justify-center p-8 text-center space-y-2">
              <MapPin className="w-8 h-8 text-slate-400" />
              <p className="font-semibold text-slate-900">Google Maps API key pending</p>
              <p className="text-sm text-slate-500 max-w-md">
                Configure VITE_GOOGLE_MAPS_API_KEY in Settings to render the interactive South Bay map. Published corridor alerts remain listed below.
              </p>
            </div>
          )}

          {/* Published Alerts List */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.map.activeAlerts} ({filteredHazards.length})
              </h2>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    ['all', t.map.filterAll],
                    ['construction', t.map.filterConstruction],
                    ['hazard', t.map.filterHazard],
                    ['alert', t.map.filterAlert],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filter === key
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredHazards.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No published corridor alerts match this filter.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredHazards.map((h) => (
                  <div key={h.id} className="py-4 first:pt-0 last:pb-0 space-y-1">
                    <p className="text-xs text-slate-500">
                      <span>{h.city}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{h.locationLabel}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="capitalize">{h.category.replace('_', ' ')}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="capitalize">{h.severity} severity</span>
                    </p>
                    <h3 className="font-semibold text-sm text-slate-900">{h.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{h.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Report a Hazard Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-slate-900">{t.map.reportTitle}</h2>
            <p className="text-xs text-slate-500 leading-relaxed">{t.map.reportHint}</p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Summary title</label>
              <input
                type="text"
                required
                minLength={5}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Broken glass in bike lane"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value as typeof city)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-cyan-700"
                >
                  <option value="Chula Vista">Chula Vista</option>
                  <option value="National City">National City</option>
                  <option value="Imperial Beach">Imperial Beach</option>
                  <option value="South Bay">South Bay</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-cyan-700"
                >
                  <option value="hazard">Road Hazard</option>
                  <option value="construction">Construction</option>
                  <option value="bike_lane">Bike Lane Closure</option>
                  <option value="alert">Safety Alert</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Cross street or corridor</label>
              <input
                type="text"
                required
                minLength={3}
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
                placeholder="e.g., E Street & Third Ave"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={lat}
                  onChange={(e) => setLat(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={lng}
                  onChange={(e) => setLng(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Severity</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as typeof severity)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-cyan-700"
                >
                  <option value="low">Low</option>
                  <option value="moderate">Moderate</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Your name (optional)</label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Community rider"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Details</label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what riders should watch out for and suggested detours..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
              />
            </div>
          </div>

          {feedback && (
            <div
              className={`text-xs px-3 py-2.5 rounded-lg border ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-cyan-800 hover:bg-cyan-900 disabled:opacity-60 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            {submitting ? 'Submitting...' : t.map.submitBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
