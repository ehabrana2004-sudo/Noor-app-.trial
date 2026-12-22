import React, { useState, useEffect } from 'react';
import { Navigation, MapPin, RefreshCw, WifiOff } from 'lucide-react';
import { Language, LocationInfo, MosqueItem } from '../types';
import { bearingToCardinal, computeBearingDeg, haversineDistanceKm } from '../utils/prayerEngine';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider } from './IslamicOrnament';

interface Props {
  lang: Language;
  location: LocationInfo;
  onBack: () => void;
}

export default function MosquesView({ lang, location, onBack }: Props) {
  const isAr = lang === 'ar';
  const [mosques, setMosques] = useState<MosqueItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [reloadToken, setReloadToken] = useState<number>(0);
  const [selectedMosque, setSelectedMosque] = useState<MosqueItem | null>(null);

  const userLat = location.lat || 21.4225;
  const userLon = location.lon || 39.8262;

  useEffect(() => {
    let active = true;
    async function loadNearby() {
      setLoading(true);
      setLoadError(false);
      setSelectedMosque(null);
      try {
        // Strict 5000m (5 km) Overpass query with cap of 25 nearest nodes to avoid any lag
        const query = `[out:json][timeout:10];(node["amenity"="place_of_worship"]["religion"="muslim"](around:5000,${userLat},${userLon});way["amenity"="place_of_worship"]["religion"="muslim"](around:5000,${userLat},${userLon}););out center 25;`;
        const res = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          body: query,
        });
        if (!res.ok) throw new Error('overpass-failed');
        const json = await res.json();
        const items: MosqueItem[] = (json.elements || [])
          .map((el: any) => {
            const mLat = el.lat ?? el.center?.lat;
            const mLon = el.lon ?? el.center?.lon;
            if (mLat == null || mLon == null) return null;
            const dist = haversineDistanceKm(userLat, userLon, mLat, mLon);
            if (dist > 5.0) return null;
            const bearing = computeBearingDeg(userLat, userLon, mLat, mLon);
            const name =
              el.tags?.['name:en'] ||
              el.tags?.name ||
              (isAr ? 'مسجد قريب' : 'Local Mosque');
            const arabicName = el.tags?.['name:ar'] || el.tags?.name || name;
            return {
              id: el.id,
              name,
              arabicName,
              distanceKm: Number(dist.toFixed(2)),
              walkingMins: Math.max(1, Math.round((dist / 4.8) * 60)),
              bearingDeg: Math.round(bearing),
              bearingDir: bearingToCardinal(bearing),
              address: el.tags?.['addr:street'] || `${mLat.toFixed(4)}, ${mLon.toFixed(4)}`,
              lat: mLat,
              lon: mLon,
            };
          })
          .filter(Boolean)
          .sort((a: MosqueItem, b: MosqueItem) => a.distanceKm - b.distanceKm)
          .slice(0, 18);

        if (active) {
          setMosques(items);
          setSelectedMosque(items[0] || null);
          setLoading(false);
        }
      } catch {
        if (active) {
          setMosques([]);
          setSelectedMosque(null);
          setLoadError(true);
          setLoading(false);
        }
      }
    }
    loadNearby();
    return () => {
      active = false;
    };
  }, [userLat, userLon, location.city, isAr, reloadToken]);

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'المساجد القريبة (نطاق ٥ كم)' : 'Nearby Mosques (< 5 km)'}
      subtitle={`${isAr ? `نطاق البحث: ٥ كم حول ${location.city}` : `5 km radius around ${location.city}`} · ${mosques.length} ${
        isAr ? 'مساجد' : 'Found'
      }`}
      patternId="mosques-zakharef"
      className="animate-fadeIn"
    >
      {/* Interactive In-App 5km Mini Radar Map */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="relative h-72 rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-[#0c1f16] border-2 border-[var(--noor-gold-border)] overflow-hidden flex items-center justify-center shadow-inner">
          <CornerZakharefSVG position="top-left" className="w-7 h-7 opacity-70" />
          <CornerZakharefSVG position="top-right" className="w-7 h-7 opacity-70" />
          <CornerZakharefSVG position="bottom-left" className="w-7 h-7 opacity-70" />
          <CornerZakharefSVG position="bottom-right" className="w-7 h-7 opacity-70" />

          <div className="absolute w-60 h-60 rounded-full border border-amber-400/20" />
          <div className="absolute w-40 h-40 rounded-full border border-amber-400/30" />
          <div className="absolute w-20 h-20 rounded-full border border-amber-400/40" />
          <span className="absolute top-2 text-[10px] font-bold text-amber-300/80">N (5 km)</span>
          <span className="absolute bottom-2 text-[10px] font-bold text-amber-300/80">S</span>
          <span className="absolute left-2 text-[10px] font-bold text-amber-300/80">W</span>
          <span className="absolute right-2 text-[10px] font-bold text-amber-300/80">E</span>

          {/* User center pin */}
          <div className="z-10 w-4 h-4 rounded-full bg-amber-400 border-2 border-white shadow-lg" title="You" />

          {/* Mosque pins placed by true bearing & scaled distance (max 5km -> 115px radius) */}
          {mosques.map((m) => {
            const rad = ((m.bearingDeg - 90) * Math.PI) / 180;
            const rPx = Math.min(110, Math.max(22, (m.distanceKm / 5) * 110));
            const dx = Math.cos(rad) * rPx;
            const dy = Math.sin(rad) * rPx;
            const isSel = selectedMosque?.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMosque(m)}
                style={{ transform: `translate(${dx}px, ${dy}px)` }}
                className={`absolute z-20 px-2 py-1 rounded-full text-[11px] font-bold transition-all shadow-md ${
                  isSel
                    ? 'bg-amber-400 text-stone-950 scale-110 ring-2 ring-white'
                    : 'bg-emerald-700 text-white hover:bg-amber-300 hover:text-stone-950'
                }`}
                title={`${m.name} (${m.distanceKm} km)`}
              >
                🕌
              </button>
            );
          })}
        </div>

        {/* Selected Mosque In-App Directions Panel */}
        <div className="relative bg-[var(--noor-surface-muted)] rounded-3xl p-5 border-2 border-[var(--noor-gold-border)] flex flex-col justify-between space-y-4 overflow-hidden">
          <CornerZakharefSVG position="top-right" className="w-6 h-6 opacity-60" />
          {selectedMosque ? (
            <>
              <div className="relative z-10 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-lg text-[var(--noor-text)]">
                      {isAr ? selectedMosque.arabicName || selectedMosque.name : selectedMosque.name}
                    </h3>
                    <p className="text-xs text-[var(--noor-text-muted)] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{selectedMosque.address}</span>
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[var(--noor-gold)] tabular-nums shrink-0">
                    {selectedMosque.distanceKm} km
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3">
                  <div className="p-3 rounded-2xl bg-[var(--noor-surface)] border border-[var(--noor-hairline)] text-center">
                    <div className="text-[10px] text-[var(--noor-text-muted)]">{isAr ? 'الاتجاه' : 'Direction'}</div>
                    <div className="font-bold text-sm text-[var(--noor-accent)] tabular-nums">
                      {selectedMosque.bearingDir} ({selectedMosque.bearingDeg}°)
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[var(--noor-surface)] border border-[var(--noor-hairline)] text-center">
                    <div className="text-[10px] text-[var(--noor-text-muted)]">{isAr ? 'المسافة' : 'Distance'}</div>
                    <div className="font-bold text-sm tabular-nums">{selectedMosque.distanceKm} km</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[var(--noor-surface)] border border-[var(--noor-hairline)] text-center">
                    <div className="text-[10px] text-[var(--noor-text-muted)]">{isAr ? 'مشياً' : 'Walking'}</div>
                    <div className="font-bold text-sm tabular-nums">~{selectedMosque.walkingMins} min</div>
                  </div>
                </div>
              </div>

              <div className="relative z-10 p-3.5 rounded-2xl bg-[var(--noor-surface)] border border-[var(--noor-hairline)] flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full bg-emerald-800 text-amber-300 grid place-items-center shrink-0"
                  style={{ transform: `rotate(${selectedMosque.bearingDeg}deg)` }}
                >
                  <Navigation className="w-5 h-5" />
                </div>
                <div className="text-xs leading-relaxed text-[var(--noor-text)]">
                  {isAr
                    ? `اتجه نحو ${selectedMosque.bearingDir} (${selectedMosque.bearingDeg}°) لمسافة ${selectedMosque.distanceKm} كم للوصول إلى المسجد.`
                    : `Head ${selectedMosque.bearingDir} (${selectedMosque.bearingDeg}°) for ${selectedMosque.distanceKm} km (~${selectedMosque.walkingMins} mins walk).`}
                </div>
              </div>
            </>
          ) : loading ? (
            <div className="py-10 text-center text-sm text-[var(--noor-text-muted)]">
              {isAr ? 'جاري البحث عن المساجد القريبة...' : 'Searching OpenStreetMap within 5 km...'}
            </div>
          ) : loadError ? (
            <div className="relative z-10 py-6 text-center space-y-3">
              <div className="w-11 h-11 mx-auto rounded-full bg-[var(--noor-surface)] border border-[var(--noor-gold-border)] grid place-items-center text-[var(--noor-gold)]">
                <WifiOff className="w-5 h-5" />
              </div>
              <div className="font-bold text-sm text-[var(--noor-text)]">
                {isAr ? 'تعذّر تحميل المساجد القريبة' : 'Could not load nearby mosques'}
              </div>
              <p className="text-xs text-[var(--noor-text-muted)] max-w-xs mx-auto leading-relaxed">
                {isAr
                  ? 'يرجى التحقق من الاتصال بالإنترنت والمحاولة مرة أخرى لجلب المساجد الحقيقية القريبة من موقعك.'
                  : 'Check your internet connection and retry to fetch real mosques from OpenStreetMap near your location.'}
              </p>
              <button
                type="button"
                onClick={() => setReloadToken((n) => n + 1)}
                className="btn-noor-primary min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isAr ? 'إعادة المحاولة' : 'Try Again'}</span>
              </button>
            </div>
          ) : (
            <div className="relative z-10 py-8 text-center space-y-3">
              <div className="font-bold text-sm text-[var(--noor-text)]">
                {isAr ? 'لا توجد مساجد مسجلة ضمن ٥ كم' : 'No mosques found within 5 km'}
              </div>
              <p className="text-xs text-[var(--noor-text-muted)] max-w-xs mx-auto">
                {isAr
                  ? 'لم نجد بيانات مساجد مسجلة على خريطة OpenStreetMap لهذا النطاق.'
                  : 'No mosques were returned by OpenStreetMap for this 5 km radius.'}
              </p>
              <button
                type="button"
                onClick={() => setReloadToken((n) => n + 1)}
                className="btn-noor-secondary min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isAr ? 'تحديث البحث' : 'Refresh'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {mosques.length > 0 && (
        <>
          <ZakharefDivider />

          {/* Scrollable List of Nearby 5km Mosques */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto pe-1 noor-scroll-contain">
            {mosques.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMosque(m)}
                className={`p-3.5 rounded-2xl text-start flex items-center justify-between gap-3 transition-all ${
                  selectedMosque?.id === m.id ? 'btn-noor-primary' : 'btn-noor-secondary'
                }`}
              >
                <div>
                  <div className="font-bold text-sm">{isAr ? m.arabicName || m.name : m.name}</div>
                  <div className="text-xs opacity-80 tabular-nums">
                    {m.bearingDir} ({m.bearingDeg}°) • ~{m.walkingMins} min
                  </div>
                </div>
                <span className="font-mono text-xs font-bold tabular-nums shrink-0 opacity-90">
                  {m.distanceKm} km
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      <p className="text-[11px] text-[var(--noor-text-muted)] text-center pt-1">
        {isAr
          ? 'بيانات المساجد والخرائط: © مساهمو OpenStreetMap (رخصة ODbL)'
          : 'Mosque & map data: © OpenStreetMap contributors (ODbL)'}
      </p>
    </IslamicPageFrame>
  );
}
