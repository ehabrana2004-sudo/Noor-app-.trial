import React, { useState, useEffect, useRef } from 'react';
import { Compass, CheckCircle2, Navigation, Info } from 'lucide-react';
import { Language } from '../types';
import {
  bearingToCardinal,
  computeBearingDeg,
  estimateMagneticDeclinationDeg,
  haversineDistanceKm,
} from '../utils/prayerEngine';
import { NOOR_ART } from '../assets/noorArt';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider } from './IslamicOrnament';

interface Props {
  lang: Language;
  qiblaDegrees: number;
  city: string;
  lat?: number;
  lon?: number;
  onRefreshLocation?: () => void;
  onBack: () => void;
}

const KAABA_LAT = 21.422487;
const KAABA_LON = 39.826206;

function shortestAngleDiff(fromDeg: number, toDeg: number): number {
  return ((((toDeg - fromDeg) % 360) + 540) % 360) - 180;
}

export default function QiblaView({
  lang,
  qiblaDegrees,
  city,
  lat,
  lon,
  onRefreshLocation,
  onBack,
}: Props) {
  const isAr = lang === 'ar';
  const [heading, setHeading] = useState<number>(0);
  const [smoothRotation, setSmoothRotation] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [usingAbsoluteSensor, setUsingAbsoluteSensor] = useState<boolean>(false);
  const [permissionNote, setPermissionNote] = useState<string>('');
  const [liveGpsCoords, setLiveGpsCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [gpsRecalibrating, setGpsRecalibrating] = useState<boolean>(false);

  const smoothHeadingRef = useRef<number | null>(null);
  const cumulativeAngleRef = useRef<number>(0);

  const effectiveLat = liveGpsCoords?.lat ?? lat;
  const effectiveLon = liveGpsCoords?.lon ?? lon;

  // High-precision spherical great-circle bearing directly to Kaaba center
  const accurateQiblaDegrees =
    typeof effectiveLat === 'number' && typeof effectiveLon === 'number'
      ? computeBearingDeg(effectiveLat, effectiveLon, KAABA_LAT, KAABA_LON)
      : qiblaDegrees;

  const declinationDeg =
    typeof effectiveLat === 'number' && typeof effectiveLon === 'number'
      ? estimateMagneticDeclinationDeg(effectiveLat, effectiveLon)
      : 0;

  useEffect(() => {
    const updateHeadingSample = (trueNorthHeading: number, isAbsolute: boolean) => {
      const normalized = ((trueNorthHeading % 360) + 360) % 360;
      if (smoothHeadingRef.current === null) {
        smoothHeadingRef.current = normalized;
        cumulativeAngleRef.current = normalized;
      } else {
        const delta = shortestAngleDiff(smoothHeadingRef.current, normalized);
        // Low-pass filter to remove magnetometer micro-jitter
        const filtered = ((smoothHeadingRef.current + delta * 0.25) % 360 + 360) % 360;
        const smoothDelta = shortestAngleDiff(smoothHeadingRef.current, filtered);
        smoothHeadingRef.current = filtered;
        cumulativeAngleRef.current += smoothDelta;
      }
      setHeading(smoothHeadingRef.current);
      setSmoothRotation(cumulativeAngleRef.current);
      setSensorActive(true);
      if (isAbsolute) setUsingAbsoluteSensor(true);
    };

    const handleOrientation = (e: DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number }) => {
      // Case 1: iOS Safari / Apple CoreLocation webkitCompassHeading (already calibrated to True North when location granted)
      if (typeof e.webkitCompassHeading === 'number' && Number.isFinite(e.webkitCompassHeading)) {
        updateHeadingSample(e.webkitCompassHeading, true);
        return;
      }

      // Case 2: Only accept Android/Web absolute North events (NEVER overwrite with relative gyro alpha!)
      if (e.absolute === true && typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
        const screenAngle =
          typeof window !== 'undefined' && window.screen?.orientation
            ? window.screen.orientation.angle || 0
            : 0;
        // Convert CCW alpha to CW magnetic compass heading + screen rotation + local magnetic declination -> True North
        const magneticHeading = (360 - e.alpha + screenAngle) % 360;
        const trueHeading = (magneticHeading + declinationDeg + 360) % 360;
        updateHeadingSample(trueHeading, true);
      }
    };

    const handleAbsolute = (e: Event) => {
      const oe = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof oe.webkitCompassHeading === 'number' && Number.isFinite(oe.webkitCompassHeading)) {
        updateHeadingSample(oe.webkitCompassHeading, true);
        return;
      }
      if (typeof oe.alpha === 'number' && Number.isFinite(oe.alpha)) {
        const screenAngle =
          typeof window !== 'undefined' && window.screen?.orientation
            ? window.screen.orientation.angle || 0
            : 0;
        const magneticHeading = (360 - oe.alpha + screenAngle) % 360;
        const trueHeading = (magneticHeading + declinationDeg + 360) % 360;
        updateHeadingSample(trueHeading, true);
      }
    };

    window.addEventListener('deviceorientationabsolute', handleAbsolute, true);
    window.addEventListener('deviceorientation', handleOrientation as EventListener, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleAbsolute, true);
      window.removeEventListener('deviceorientation', handleOrientation as EventListener, true);
    };
  }, [declinationDeg]);

  const requestCompass = () => {
    setPermissionNote('');
    const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DOE !== 'undefined' && typeof DOE.requestPermission === 'function') {
      DOE.requestPermission()
        .then((res: string) => {
          if (res === 'granted') {
            setSensorActive(true);
            setPermissionNote(
              isAr
                ? 'تم تفعيل المستشعر. حرّك الهاتف بشكل رقم 8 لمعايرة البوصلة.'
                : 'Compass enabled. Wave your device in a figure-8 to calibrate north.'
            );
          } else {
            setPermissionNote(
              isAr
                ? 'لم يُمنح إذن البوصلة. يمكنك استخدام زاوية الشمال الجغرافي الدقيقة أعلاه.'
                : 'Compass permission declined. Align N on the dial toward true North manually.'
            );
          }
        })
        .catch(() => {
          setPermissionNote(
            isAr
              ? 'مستشعر البوصلة غير متاح على هذا المتصفح. وجّه علامة الشمال (N) نحو الشمال الحقيقي.'
              : 'Live compass sensor unavailable on this browser. Align N toward true North manually.'
          );
        });
    } else if (!usingAbsoluteSensor) {
      setPermissionNote(
        isAr
          ? 'إذا كنت تستخدم حاسوباً أو متصفحاً بدون بوصلة مغناطيسية، وجّه علامة N للشمال الحقيقي وسيتجه سهم الكعبة للقبلة بدقة.'
          : 'On desktop or browsers without a magnetometer, align N with true North — the golden Kaaba needle marks your exact Qibla angle.'
      );
    }
  };

  const recalibrateExactGps = () => {
    if (!navigator.geolocation) {
      if (onRefreshLocation) onRefreshLocation();
      return;
    }
    setGpsRecalibrating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLiveGpsCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setGpsRecalibrating(false);
        setPermissionNote(
          isAr
            ? 'تمت معايرة إحداثياتك الدقيقة عبر GPS بنجاح.'
            : 'Exact GPS coordinates locked for ultra-precise Qibla bearing.'
        );
      },
      () => {
        setGpsRecalibrating(false);
        if (onRefreshLocation) onRefreshLocation();
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Angular delta from Qibla bearing to determine alignment lock (±3°)
  const rawDiff = Math.abs(shortestAngleDiff(heading, accurateQiblaDegrees));
  const isAligned = usingAbsoluteSensor && rawDiff <= 3;

  const distanceKm =
    typeof effectiveLat === 'number' && typeof effectiveLon === 'number'
      ? Math.round(haversineDistanceKm(effectiveLat, effectiveLon, KAABA_LAT, KAABA_LON))
      : null;

  const degreeTicks = Array.from({ length: 72 }, (_, idx) => idx * 5);

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'بوصلة القبلة الدقيقة' : 'Precision Qibla Instrument'}
      subtitle={
        isAr
          ? `حساب كروي دقيق لاتجاه الكعبة المشرفة مع تصحيح الانحراف المغناطيسي من ${city}`
          : `Great-circle bearing & magnetic declination correction toward Makkah from ${city}`
      }
      patternId="qibla-zakharef"
      className="text-center animate-fadeIn"
    >
      <div className="relative overflow-hidden rounded-3xl py-7 sm:py-9 px-3 sm:px-5 flex flex-col items-center justify-center space-y-5 bg-[var(--noor-surface-muted)] border-2 border-[var(--noor-gold-border)]">
        <img
          src={NOOR_ART.kaabaPilgrimage}
          alt="Holy Kaaba Sanctuary Horizon"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-[0.09] dark:opacity-[0.14] pointer-events-none"
        />
        <CornerZakharefSVG position="top-left" className="w-8 h-8 sm:w-9 sm:h-9 opacity-75" />
        <CornerZakharefSVG position="top-right" className="w-8 h-8 sm:w-9 sm:h-9 opacity-75" />
        <CornerZakharefSVG position="bottom-left" className="w-8 h-8 sm:w-9 sm:h-9 opacity-75" />
        <CornerZakharefSVG position="bottom-right" className="w-8 h-8 sm:w-9 sm:h-9 opacity-75" />

        {/* Watchmaker Brass-Bezel Gimbal Instrument */}
        <div className="relative z-10">
          {/* Top Alignment Fixed Reference Notch */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-3 h-3 rotate-45 bg-amber-400 border border-emerald-950 shadow" />

          <div
            className={`relative w-64 h-64 sm:w-80 sm:h-80 rounded-full p-3 shadow-2xl flex items-center justify-center transition-transform duration-150 ease-out ${
              isAligned
                ? 'ring-4 ring-amber-400 bg-gradient-to-br from-amber-500/30 via-emerald-900 to-emerald-950'
                : 'bg-gradient-to-br from-amber-600/35 via-[#0b271c] to-[#04140e]'
            }`}
            style={{ transform: `rotate(${-smoothRotation}deg)` }}
          >
            {/* Precision Degree Tick Ring SVG */}
            <svg viewBox="0 0 240 240" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
              <circle
                cx="120"
                cy="120"
                r="112"
                fill="none"
                stroke="rgba(253, 230, 138, 0.35)"
                strokeWidth="1.5"
              />
              <circle
                cx="120"
                cy="120"
                r="92"
                fill="none"
                stroke="rgba(255, 255, 255, 0.12)"
                strokeWidth="0.75"
              />
              {degreeTicks.map((deg) => {
                const isMajor = deg % 30 === 0;
                return (
                  <line
                    key={deg}
                    x1="120"
                    y1={isMajor ? '10' : '14'}
                    x2="120"
                    y2="20"
                    stroke={isMajor ? '#fcd34d' : 'rgba(255,255,255,0.28)'}
                    strokeWidth={isMajor ? '1.6' : '0.8'}
                    transform={`rotate(${deg} 120 120)`}
                  />
                );
              })}
            </svg>

            {/* Cardinal Letters */}
            <div className="absolute top-5 sm:top-6 text-xs font-extrabold text-amber-300">N</div>
            <div className="absolute bottom-5 sm:bottom-6 text-xs font-bold text-emerald-100/70">S</div>
            <div className="absolute left-5 sm:left-6 text-xs font-bold text-emerald-100/70">W</div>
            <div className="absolute right-5 sm:right-6 text-xs font-bold text-emerald-100/70">E</div>

            {/* Qibla Bearing Needle */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-start pt-7 sm:pt-8 pointer-events-none"
              style={{ transform: `rotate(${accurateQiblaDegrees}deg)` }}
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6 drop-shadow" aria-hidden="true">
                <rect x="4" y="4" width="16" height="16" rx="2" fill="#18181b" stroke="#fbbf24" strokeWidth="1.5" />
                <line x1="4" y1="9.5" x2="20" y2="9.5" stroke="#fbbf24" strokeWidth="1.5" />
                <rect x="13" y="12" width="3" height="5" fill="#fbbf24" rx="0.5" />
              </svg>
              <div className="w-1.5 h-20 sm:h-24 bg-gradient-to-b from-amber-300 via-amber-400 to-transparent rounded-full mt-1 shadow-lg" />
            </div>

            {/* Center Brass Gimbal Jewel */}
            <div className="w-5 h-5 rounded-full bg-amber-400 border-2 border-emerald-950 shadow-md z-10" />
          </div>
        </div>

        <ZakharefDivider className="max-w-sm" />

        {/* Status & Bearing Telemetry */}
        <div className="relative z-10 space-y-2 max-w-lg px-2">
          {isAligned && (
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--noor-gold)]">
              <CheckCircle2 className="w-4 h-4" />
              <span>{isAr ? 'تمت المحاذاة مع اتجاه القبلة بدقة' : 'Aligned with Qibla Direction'}</span>
            </div>
          )}

          <p className="font-editorial text-lg sm:text-xl font-bold tabular-nums text-[var(--noor-text)]">
            {isAr
              ? `زاوية القبلة الحقيقية: ${accurateQiblaDegrees.toFixed(1)}° (${bearingToCardinal(accurateQiblaDegrees)})`
              : `True Qibla Bearing: ${accurateQiblaDegrees.toFixed(1)}° (${bearingToCardinal(accurateQiblaDegrees)})`}
          </p>

          <p className="text-xs text-[var(--noor-text-muted)] tabular-nums leading-relaxed">
            {distanceKm !== null && (
              <>
                {isAr
                  ? `المسافة إلى الكعبة: ${distanceKm.toLocaleString()} كم · تصحيح الشمال المغناطيسي: ${declinationDeg >= 0 ? `+${declinationDeg}` : declinationDeg}°`
                  : `Distance to Kaaba: ${distanceKm.toLocaleString()} km · Mag. Declination: ${declinationDeg >= 0 ? `+${declinationDeg}` : declinationDeg}°`}
                <br />
              </>
            )}
            {usingAbsoluteSensor
              ? isAr
                ? `البوصلة الحية نشطة (الاتجاه الحالي ${Math.round(heading)}°)`
                : `Absolute North Compass Active (Heading ${Math.round(heading)}°)`
              : sensorActive
              ? isAr
                ? 'تم تشغيل المستشعر — حافظ على الهاتف مستوياً بعيداً عن المعادن.'
                : 'Compass enabled — hold device flat and away from metal.'
              : isAr
              ? 'مرجع الشمال الجغرافي الثابت: وجّه حرف N نحو الشمال الحقيقي، أو فعّل مستشعر الهاتف.'
              : 'True-North reference active: face N toward true North, or enable your phone sensor below.'}
          </p>

          {permissionNote && (
            <div className="p-2.5 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-gold-border)] text-xs text-[var(--noor-text)] flex items-start gap-2 text-start">
              <Info className="w-4 h-4 text-[var(--noor-gold)] shrink-0 mt-0.5" />
              <span>{permissionNote}</span>
            </div>
          )}
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={requestCompass}
            className="btn-noor-primary btn-noor-arch min-h-[44px] px-5 py-2.5 text-xs font-bold flex items-center gap-2"
          >
            <Compass className="w-4 h-4" />
            <span>{isAr ? 'تفعيل مستشعر البوصلة' : 'Enable Live Compass'}</span>
          </button>

          <button
            type="button"
            onClick={recalibrateExactGps}
            disabled={gpsRecalibrating}
            className="btn-noor-secondary min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 disabled:opacity-60"
          >
            <Navigation className="w-4 h-4 text-[var(--noor-gold)]" />
            <span>
              {gpsRecalibrating
                ? isAr
                  ? 'جاري التحديد...'
                  : 'Locking GPS...'
                : isAr
                ? 'تحديد الإحداثيات الدقيقة (GPS)'
                : 'Lock Exact GPS'}
            </span>
          </button>
        </div>
      </div>
    </IslamicPageFrame>
  );
}
