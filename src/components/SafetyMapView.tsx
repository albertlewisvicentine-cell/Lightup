import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  Ban,
  Bike,
  Construction,
  Loader2,
  MapPin,
  Route as RouteIcon,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { getOptionalAuthHeaders } from '../lib/firebase.ts';
import { UnlockGateCard } from './UnlockGateCard.tsx';
import {
  AREA_VIEWPORTS,
  BIKE_ROUTES,
  type BikeRouteDef,
  type SouthBayArea,
} from '../data/bikeRoutes.ts';
import { RESTRICTED_ZONES, type RestrictedZoneDef } from '../data/restrictedZones.ts';
import type { HazardReport, LangCode, SubscriberAccessState } from '../types.ts';
import type { UiStrings } from '../lib/i18n.ts';

type AreaFilter = 'all' | SouthBayArea;

function routeMidpoint(path: Array<{ lat: number; lng: number }>) {
  const idx = Math.floor(path.length / 2);
  return path[idx] || path[0];
}

interface SafetyMapViewProps {
  lang: LangCode;
  t: UiStrings;
  hazards: HazardReport[];
  access: SubscriberAccessState | null;
  onAccessChanged: () => void;
  onSignIn: () => void;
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

function BikeAndZonesLayer({
  showBikeLanes,
  showRoutes,
  showRestrictedZones,
  visibleRoutes,
  visibleZones,
  onSelectZone,
  onSelectRoute,
  focusTarget,
}: {
  showBikeLanes: boolean;
  showRoutes: boolean;
  showRestrictedZones: boolean;
  visibleRoutes: BikeRouteDef[];
  visibleZones: RestrictedZoneDef[];
  onSelectZone: (zone: RestrictedZoneDef) => void;
  onSelectRoute: (route: BikeRouteDef) => void;
  focusTarget: { lat: number; lng: number; zoom: number; nonce: number } | null;
}) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  // Enable Google Maps BicyclingLayer (bike paths, bike lanes, bike-friendly routes)
  useEffect(() => {
    if (!map || !mapsLib) return;
    if (!showBikeLanes) return;
    const bikeLayer = new mapsLib.BicyclingLayer();
    bikeLayer.setMap(map);
    return () => {
      bikeLayer.setMap(null);
    };
  }, [map, mapsLib, showBikeLanes]);

  // Render clickable common bike routes & dashed inter-city connectors
  useEffect(() => {
    if (!map || !mapsLib || !showRoutes) return;
    const lines: Array<{ setMap: (m: null) => void }> = [];
    const listeners: Array<{ remove: () => void }> = [];

    for (const route of visibleRoutes) {
      const polyline = new mapsLib.Polyline(
        route.dashed
          ? {
              map,
              path: route.path,
              strokeColor: route.color,
              strokeOpacity: 0,
              strokeWeight: 4,
              clickable: true,
              zIndex: 3,
              icons: [
                {
                  icon: {
                    path: 'M 0,-1 0,1',
                    strokeOpacity: 0.95,
                    strokeColor: route.color,
                    scale: 3.2,
                  },
                  offset: '0',
                  repeat: '14px',
                },
              ],
            }
          : {
              map,
              path: route.path,
              strokeColor: route.color,
              strokeOpacity: 0.9,
              strokeWeight: 4.5,
              clickable: true,
              zIndex: 4,
            },
      );
      const listener = polyline.addListener('click', () => {
        onSelectRoute(route);
      });
      lines.push(polyline);
      listeners.push(listener);
    }

    return () => {
      for (const l of listeners) l.remove();
      for (const line of lines) line.setMap(null);
    };
  }, [map, mapsLib, showRoutes, visibleRoutes, onSelectRoute]);

  // Render clickable restricted / impoundment risk zone overlays
  useEffect(() => {
    if (!map || !mapsLib || !showRestrictedZones) return;
    const circles: Array<{ setMap: (m: null) => void }> = [];
    const listeners: Array<{ remove: () => void }> = [];

    for (const zone of visibleZones) {
      const isImpound = zone.severity === 'impound';
      const circle = new mapsLib.Circle({
        map,
        center: { lat: zone.lat, lng: zone.lng },
        radius: zone.radiusMeters,
        strokeColor: isImpound ? '#be123c' : '#b45309',
        strokeOpacity: 0.9,
        strokeWeight: 2,
        fillColor: isImpound ? '#e11d48' : '#f59e0b',
        fillOpacity: isImpound ? 0.22 : 0.18,
        clickable: true,
        zIndex: isImpound ? 2 : 1,
      });
      const listener = circle.addListener('click', () => {
        onSelectZone(zone);
      });
      circles.push(circle);
      listeners.push(listener);
    }

    return () => {
      for (const l of listeners) l.remove();
      for (const c of circles) c.setMap(null);
    };
  }, [map, mapsLib, showRestrictedZones, visibleZones, onSelectZone]);

  // Smoothly pan/zoom when filtering by city or selecting a route/zone card
  useEffect(() => {
    if (!map || !focusTarget) return;
    map.panTo({ lat: focusTarget.lat, lng: focusTarget.lng });
    map.setZoom(focusTarget.zoom);
  }, [map, focusTarget]);

  return null;
}

function MapInner({
  lang,
  t,
  hazards,
  onPickCoords,
  shops,
  onShopsFound,
  clearSignal,
  areaFilter,
  onAreaFilterChange,
  showBikeLanes,
  onToggleBikeLanes,
  showRoutes,
  onToggleRoutes,
  showRestrictedZones,
  onToggleRestrictedZones,
  visibleRoutes,
  visibleZones,
  selectedZone,
  onSelectZone,
  selectedRoute,
  onSelectRoute,
  focusTarget,
  access,
  onAccessChanged,
}: {
  lang: LangCode;
  t: UiStrings;
  hazards: HazardReport[];
  onPickCoords: (lat: number, lng: number) => void;
  shops: LiveBikeShop[];
  onShopsFound: (items: LiveBikeShop[]) => void;
  clearSignal: number;
  areaFilter: AreaFilter;
  onAreaFilterChange: (area: AreaFilter) => void;
  showBikeLanes: boolean;
  onToggleBikeLanes: () => void;
  showRoutes: boolean;
  onToggleRoutes: () => void;
  showRestrictedZones: boolean;
  onToggleRestrictedZones: () => void;
  visibleRoutes: BikeRouteDef[];
  visibleZones: RestrictedZoneDef[];
  selectedZone: RestrictedZoneDef | null;
  onSelectZone: (zone: RestrictedZoneDef | null) => void;
  selectedRoute: BikeRouteDef | null;
  onSelectRoute: (route: BikeRouteDef | null) => void;
  focusTarget: { lat: number; lng: number; zoom: number; nonce: number } | null;
  access: SubscriberAccessState | null;
  onAccessChanged: () => void;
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

  useEffect(() => {
    if (selectedZone || selectedRoute) {
      setSelectedHazard(null);
      setSelectedShop(null);
    }
  }, [selectedZone, selectedRoute]);

  const handleZoneClick = useCallback(
    (zone: RestrictedZoneDef) => {
      setSelectedHazard(null);
      setSelectedShop(null);
      onSelectRoute(null);
      onSelectZone(zone);
    },
    [onSelectZone, onSelectRoute],
  );

  const handleRouteClick = useCallback(
    (route: BikeRouteDef) => {
      setSelectedHazard(null);
      setSelectedShop(null);
      onSelectZone(null);
      onSelectRoute(route);
    },
    [onSelectZone, onSelectRoute],
  );

  const handleFindShops = useCallback(async () => {
    if (!placesLib) {
      setShopError('Map search library is still loading. Please try again in a moment.');
      return;
    }
    setSearchingShops(true);
    setShopError(null);
    try {
      // Server-side subscriber & daily fair-use quota check BEFORE invoking paid Places API
      const authHeaders = await getOptionalAuthHeaders();
      const quotaRes = await fetch('/api/engagement/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ eventType: 'places_search', lang, meta: areaFilter }),
      });
      if (!quotaRes.ok) {
        const qJson = (await quotaRes.json().catch(() => ({}))) as { error?: string };
        setShopError(qJson.error || t.access.limitReachedMsg);
        return;
      }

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
      onAccessChanged();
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
  }, [placesLib, onShopsFound, lang, areaFilter, t.access.limitReachedMsg, onAccessChanged]);

  return (
    <div className="space-y-3">
      {/* Area Switcher separating all 3 cities + inter-city links */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {(
          [
            ['all', t.map.areaAll],
            ['national_city', t.map.areaNationalCity],
            ['chula_vista', t.map.areaChulaVista],
            ['imperial_beach', t.map.areaImperialBeach],
            ['connector', t.map.areaConnectors],
          ] as Array<[AreaFilter, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => onAreaFilterChange(key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              areaFilter === key
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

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
          <button
            type="button"
            onClick={onToggleBikeLanes}
            aria-pressed={showBikeLanes}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showBikeLanes
                ? 'bg-emerald-700 border-emerald-700 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bike className="w-3.5 h-3.5" />
            {t.map.bikeLanesToggle}
          </button>
          <button
            type="button"
            onClick={onToggleRoutes}
            aria-pressed={showRoutes}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showRoutes
                ? 'bg-violet-700 border-violet-700 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <RouteIcon className="w-3.5 h-3.5" />
            {t.map.routesToggle}
          </button>
          <button
            type="button"
            onClick={onToggleRestrictedZones}
            aria-pressed={showRestrictedZones}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showRestrictedZones
                ? 'bg-rose-700 border-rose-700 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Ban className="w-3.5 h-3.5" />
            {t.map.restrictedToggle}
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
        <p className="text-xs text-slate-500 font-mono tabular-nums">
          {access?.source === 'admin'
            ? t.access.unlockedBannerMap
            : access
              ? `${Math.max(0, access.quotas.placesSearchLimit - access.quotas.placesSearchUsedToday)}/${access.quotas.placesSearchLimit} ${t.access.quotaRemaining}`
              : `Lang: ${lang.toUpperCase()}`}
        </p>
      </div>

      {/* Compact legend matching Google Maps bike layer, city routes, connectors, and restricted overlays */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600 bg-white border border-slate-200 rounded-lg px-3.5 py-2">
        <span className="font-semibold text-slate-800">{t.map.legendTitle}:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-4 h-1 rounded bg-[#0c7a43]" aria-hidden="true" />
          {t.map.legendDedicated}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-4 h-1 rounded bg-[#56c271]" aria-hidden="true" />
          {t.map.legendBikeLane}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-4 h-1 rounded bg-[#0284c7]" aria-hidden="true" />
          {t.map.legendNc}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-4 h-1 rounded bg-[#0f766e]" aria-hidden="true" />
          {t.map.legendCv}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-4 h-1 rounded bg-[#4f46e5]" aria-hidden="true" />
          {t.map.legendIb}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block w-4 h-0 border-t-2 border-dashed border-[#7c3aed]"
            aria-hidden="true"
          />
          {t.map.legendConnector}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm bg-rose-600/30 border border-rose-700" aria-hidden="true" />
          {t.map.legendImpoundZone}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm bg-amber-500/25 border border-amber-700" aria-hidden="true" />
          {t.map.legendRestrictedZone}
        </span>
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
          <BikeAndZonesLayer
            showBikeLanes={showBikeLanes}
            showRoutes={showRoutes}
            showRestrictedZones={showRestrictedZones}
            visibleRoutes={visibleRoutes}
            visibleZones={visibleZones}
            onSelectZone={handleZoneClick}
            onSelectRoute={handleRouteClick}
            focusTarget={focusTarget}
          />
          {showRestrictedZones &&
            visibleZones.map((z) => {
              const copy = t.map.zones[z.id];
              const isImpound = z.severity === 'impound';
              return (
                <AdvancedMarker
                  key={z.id}
                  position={{ lat: z.lat, lng: z.lng }}
                  title={copy?.title || z.id}
                  onClick={() => handleZoneClick(z)}
                >
                  <div
                    className={`flex items-center justify-center w-7 h-7 rounded-full text-white shadow-md border-2 border-white ${
                      isImpound ? 'bg-rose-700' : 'bg-amber-600'
                    }`}
                  >
                    <Ban className="w-3.5 h-3.5" />
                  </div>
                </AdvancedMarker>
              );
            })}

          {hazards.map((h) => {
            const meta = CATEGORY_META[h.category] || CATEGORY_META.alert;
            return (
              <AdvancedMarker
                key={h.id}
                position={{ lat: h.lat, lng: h.lng }}
                title={h.title}
                onClick={() => {
                  setSelectedShop(null);
                  onSelectZone(null);
                  onSelectRoute(null);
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
                onSelectZone(null);
                onSelectRoute(null);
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

          {selectedRoute && (() => {
            const copy = t.map.routes[selectedRoute.id];
            const mid = routeMidpoint(selectedRoute.path);
            const surfaceLabel =
              selectedRoute.surfaceLabel === 'protected_path'
                ? t.map.surfaceProtected
                : selectedRoute.surfaceLabel === 'connector'
                  ? t.map.surfaceConnector
                  : t.map.surfaceMixed;
            return (
              <InfoWindow
                position={mid}
                onCloseClick={() => onSelectRoute(null)}
              >
                <div className="p-1 max-w-[270px] space-y-1.5 text-slate-900">
                  <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: selectedRoute.color }}>
                    {surfaceLabel} · {selectedRoute.distanceLabel}
                  </p>
                  <p className="text-sm font-bold leading-snug">{copy?.title || selectedRoute.id}</p>
                  <p className="text-[11px] text-slate-500">{copy?.streets}</p>
                  <p className="text-xs leading-relaxed">
                    <strong className="text-slate-900">{t.map.routeConnectionLabel}:</strong>{' '}
                    <span className="text-slate-700">{copy?.connection}</span>
                  </p>
                  <p className="text-xs leading-relaxed">
                    <strong className="text-slate-900">{t.map.routeSafetyLabel}:</strong>{' '}
                    <span className="text-slate-700">{copy?.tip}</span>
                  </p>
                </div>
              </InfoWindow>
            );
          })()}

          {selectedZone && (() => {
            const copy = t.map.zones[selectedZone.id];
            const isImpound = selectedZone.severity === 'impound';
            return (
              <InfoWindow
                position={{ lat: selectedZone.lat, lng: selectedZone.lng }}
                onCloseClick={() => onSelectZone(null)}
              >
                <div className="p-1 max-w-[270px] space-y-1.5 text-slate-900">
                  <p
                    className={`text-[11px] font-semibold uppercase tracking-wide ${
                      isImpound ? 'text-rose-700' : 'text-amber-700'
                    }`}
                  >
                    {isImpound ? t.map.zoneBadgeImpound : t.map.zoneBadgeRestricted}
                  </p>
                  <p className="text-sm font-bold leading-snug">{copy?.title || selectedZone.id}</p>
                  <p className="text-[11px] text-slate-500">{selectedZone.city}</p>
                  <p className="text-xs text-slate-700 leading-relaxed">{copy?.rule}</p>
                  <p className="text-xs leading-relaxed">
                    <strong className="text-slate-900">{t.map.zonePenaltyLabel}:</strong>{' '}
                    <span className="text-slate-700">{copy?.penalty}</span>
                  </p>
                  <a
                    href={selectedZone.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-[11px] font-medium text-cyan-800 hover:underline pt-0.5"
                  >
                    {selectedZone.sourceLabel} ↗
                  </a>
                </div>
              </InfoWindow>
            );
          })()}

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

export function SafetyMapView({
  lang,
  t,
  hazards,
  access,
  onAccessChanged,
  onSignIn,
  onRefresh,
}: SafetyMapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [filter, setFilter] = useState<'all' | 'construction' | 'hazard' | 'alert'>('all');
  const [areaFilter, setAreaFilter] = useState<AreaFilter>('all');
  const [shops, setShops] = useState<LiveBikeShop[]>([]);
  const [clearSignal, setClearSignal] = useState(0);
  const [showBikeLanes, setShowBikeLanes] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showRestrictedZones, setShowRestrictedZones] = useState(true);
  const [selectedZone, setSelectedZone] = useState<RestrictedZoneDef | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<BikeRouteDef | null>(null);
  const [focusTarget, setFocusTarget] = useState<{ lat: number; lng: number; zoom: number; nonce: number } | null>(null);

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

  const mapOpenLoggedRef = useRef(false);

  useEffect(() => {
    if (!access?.unlocked || mapOpenLoggedRef.current) return;
    mapOpenLoggedRef.current = true;
    void (async () => {
      try {
        const authHeaders = await getOptionalAuthHeaders();
        await fetch('/api/engagement/track', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
          },
          body: JSON.stringify({ eventType: 'map_open', lang }),
        });
      } catch {
        // Non-blocking analytics
      }
    })();
  }, [access?.unlocked, lang]);

  const filteredHazards =
    filter === 'all' ? hazards : hazards.filter((h) => h.category === filter);

  // Filter bike routes: show city's own routes + the connector(s) touching that city
  const visibleRoutes = BIKE_ROUTES.filter((r) => {
    if (areaFilter === 'all') return true;
    if (areaFilter === 'connector') return r.area === 'connector';
    if (r.area === areaFilter) return true;
    if (areaFilter === 'national_city') return r.id === 'conn_nc_to_cv';
    if (areaFilter === 'chula_vista') return r.id === 'conn_nc_to_cv' || r.id === 'conn_cv_to_ib';
    if (areaFilter === 'imperial_beach') return r.id === 'conn_cv_to_ib' || r.id === 'conn_ib_estuary';
    return false;
  });

  // Filter impound/no-fly zones cleanly by area
  const visibleZones = RESTRICTED_ZONES.filter((z) => {
    if (areaFilter === 'all' || areaFilter === 'connector') return true;
    return z.area === areaFilter;
  });

  const handleAreaFilterChange = (next: AreaFilter) => {
    setAreaFilter(next);
    setSelectedZone(null);
    setSelectedRoute(null);
    const vp = AREA_VIEWPORTS[next];
    setFocusTarget({ lat: vp.lat, lng: vp.lng, zoom: vp.zoom, nonce: Date.now() });
  };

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
          {!access?.unlocked ? (
            <UnlockGateCard
              variant="map"
              lang={lang}
              t={t}
              onUnlocked={onAccessChanged}
              onSignIn={onSignIn}
            />
          ) : apiKey ? (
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
                areaFilter={areaFilter}
                onAreaFilterChange={handleAreaFilterChange}
                showBikeLanes={showBikeLanes}
                onToggleBikeLanes={() => setShowBikeLanes((v) => !v)}
                showRoutes={showRoutes}
                onToggleRoutes={() => {
                  setShowRoutes((v) => {
                    if (v) setSelectedRoute(null);
                    return !v;
                  });
                }}
                showRestrictedZones={showRestrictedZones}
                onToggleRestrictedZones={() => {
                  setShowRestrictedZones((v) => {
                    if (v) setSelectedZone(null);
                    return !v;
                  });
                }}
                visibleRoutes={visibleRoutes}
                visibleZones={visibleZones}
                selectedZone={selectedZone}
                onSelectZone={setSelectedZone}
                selectedRoute={selectedRoute}
                onSelectRoute={setSelectedRoute}
                focusTarget={focusTarget}
                access={access}
                onAccessChanged={onAccessChanged}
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

          {/* Statewide Impoundment Advisory (California AB 875) */}
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-5 flex items-start gap-3">
            <Ban className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-rose-950">{t.map.ab875Title}</h2>
              <p className="text-xs text-rose-900/90 leading-relaxed">{t.map.ab875Body}</p>
            </div>
          </div>

          {/* Common Bike Routes & Inter-City Connections */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.map.routesHeading}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">{t.map.routesSubheading}</p>
            </div>

            <div className="bg-violet-50 border border-violet-200 rounded-lg p-4 space-y-1">
              <h3 className="text-xs font-bold text-violet-950 uppercase tracking-wide">
                {t.map.howConnectHeading}
              </h3>
              <p className="text-xs text-violet-900/90 leading-relaxed">{t.map.howConnectBody}</p>
            </div>

            <div className="space-y-5">
              {(
                [
                  ['national_city', t.map.areaNationalCity, 'text-sky-700'],
                  ['chula_vista', t.map.areaChulaVista, 'text-teal-700'],
                  ['imperial_beach', t.map.areaImperialBeach, 'text-indigo-700'],
                  ['connector', t.map.areaConnectors, 'text-violet-700'],
                ] as Array<[SouthBayArea, string, string]>
              )
                .filter(([groupArea]) => areaFilter === 'all' || areaFilter === groupArea || (groupArea === 'connector' && visibleRoutes.some((r) => r.area === 'connector')))
                .map(([groupArea, groupTitle, titleColor]) => {
                  const items = visibleRoutes.filter((r) => r.area === groupArea);
                  if (items.length === 0) return null;
                  return (
                    <div key={groupArea} className="space-y-2.5">
                      <h3 className={`text-xs font-bold uppercase tracking-wider ${titleColor}`}>
                        {groupTitle}
                      </h3>
                      <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg px-4">
                        {items.map((r) => {
                          const copy = t.map.routes[r.id];
                          const mid = routeMidpoint(r.path);
                          const surfaceText =
                            r.surfaceLabel === 'protected_path'
                              ? t.map.surfaceProtected
                              : r.surfaceLabel === 'connector'
                                ? t.map.surfaceConnector
                                : t.map.surfaceMixed;
                          return (
                            <div
                              key={r.id}
                              className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                            >
                              <div className="space-y-1 max-w-xl">
                                <p className="text-xs flex flex-wrap items-center gap-x-2 text-slate-500">
                                  <span
                                    className="inline-block w-3.5 h-1 rounded"
                                    style={{ backgroundColor: r.color }}
                                    aria-hidden="true"
                                  />
                                  <span className="font-medium text-slate-700">{surfaceText}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">{r.distanceLabel}</span>
                                </p>
                                <p className="text-sm font-semibold text-slate-900">{copy?.title || r.id}</p>
                                <p className="text-[11px] text-slate-500">{copy?.streets}</p>
                                <p className="text-xs text-slate-700 leading-relaxed">
                                  <strong className="text-slate-900">{t.map.routeConnectionLabel}:</strong>{' '}
                                  {copy?.connection}
                                </p>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                  <strong className="text-slate-900">{t.map.routeSafetyLabel}:</strong>{' '}
                                  {copy?.tip}
                                </p>
                              </div>
                              {apiKey && access?.unlocked && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowRoutes(true);
                                    setSelectedZone(null);
                                    setSelectedRoute(r);
                                    setFocusTarget({ lat: mid.lat, lng: mid.lng, zoom: 13, nonce: Date.now() });
                                    void getOptionalAuthHeaders().then((h) =>
                                      fetch('/api/engagement/track', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json', ...h },
                                        body: JSON.stringify({ eventType: 'route_focus', lang, meta: r.id }),
                                      }),
                                    );
                                  }}
                                  className="self-start text-xs font-medium text-cyan-800 hover:text-cyan-950 border border-slate-200 hover:border-cyan-700 px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  {t.map.zoneFocusBtn}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Restricted & Impoundment Risk Zones Directory */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.map.zonesHeading} ({visibleZones.length})
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">{t.map.zonesSubheading}</p>
            </div>
            <div className="divide-y divide-slate-100">
              {visibleZones.map((z) => {
                const copy = t.map.zones[z.id];
                const isImpound = z.severity === 'impound';
                return (
                  <div key={z.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 max-w-xl">
                      <p className="text-xs flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span
                          className={`font-semibold ${
                            isImpound ? 'text-rose-700' : 'text-amber-700'
                          }`}
                        >
                          {isImpound ? t.map.zoneBadgeImpound : t.map.zoneBadgeRestricted}
                        </span>
                        <span className="text-slate-400" aria-hidden="true">·</span>
                        <span className="text-slate-500">{z.city}</span>
                        <span className="text-slate-400" aria-hidden="true">·</span>
                        <a
                          href={z.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-800 hover:underline"
                        >
                          {z.sourceLabel}
                        </a>
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900">{copy?.title || z.id}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{copy?.rule}</p>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <strong className="text-slate-900">{t.map.zonePenaltyLabel}:</strong> {copy?.penalty}
                      </p>
                    </div>
                    {apiKey && access?.unlocked && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowRestrictedZones(true);
                          setSelectedRoute(null);
                          setSelectedZone(z);
                          setFocusTarget({ lat: z.lat, lng: z.lng, zoom: 14, nonce: Date.now() });
                          void getOptionalAuthHeaders().then((h) =>
                            fetch('/api/engagement/track', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', ...h },
                              body: JSON.stringify({ eventType: 'zone_focus', lang, meta: z.id }),
                            }),
                          );
                        }}
                        className="self-start text-xs font-medium text-cyan-800 hover:text-cyan-950 border border-slate-200 hover:border-cyan-700 px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {t.map.zoneFocusBtn}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
              {t.map.zonesDisclaimer}
            </p>
          </div>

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
