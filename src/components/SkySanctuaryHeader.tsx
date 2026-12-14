import React from 'react';
import { ArrowRight, BookOpen, Settings, MapPin } from 'lucide-react';
import { PrayerScheduleKey } from '../utils/prayerEngine';
import { CalcMethodKey, Language, MadhabKey, NoorStyleMode } from '../types';
import {
  CornerZakharefSVG,
  GirihLatticePattern,
  HijriMoonIcon,
  MihrabCrownCrest,
} from './IslamicOrnament';
import { NOOR_ART } from '../assets/noorArt';

interface Props {
  lang: Language;
  nextPrayerKey: PrayerScheduleKey;
  countdownStr: string;
  timings: Record<PrayerScheduleKey, string>;
  secondsUntilNext: number;
  secondsSinceCurrent: number;
  hijriDate: string;
  hijriDayNum: number;
  miladiDate: string;
  city: string;
  methodLabel: string;
  madhab: MadhabKey;
  lastSurahLabel: string;
  onOpenQuran: () => void;
  onOpenSettings: () => void;
  onOpenLocation: () => void;
  prayerNames: Record<PrayerScheduleKey, string>;
  calcMethodKey?: CalcMethodKey;
  styleMode?: NoorStyleMode;
}

interface SkyAtmosphere {
  gradient: string;
  badgeEn: string;
  badgeAr: string;
  isNight: boolean;
}

function getSkyAtmosphere(nextPrayer: PrayerScheduleKey, styleMode: NoorStyleMode): SkyAtmosphere {
  if (styleMode === 'andalusia') {
    const badge =
      nextPrayer === 'Sunrise'
        ? { en: 'Dawn Courtyard · Fajr Window', ar: 'فجر الأندلس' }
        : nextPrayer === 'Maghrib'
        ? { en: 'Alhambra Sunset · Asr Window', ar: 'غروب قصر الحمراء' }
        : nextPrayer === 'Fajr'
        ? { en: 'Lapis Night · Isha Window', ar: 'ليل قرطبة الساكن' }
        : { en: 'Andalusian Sky · Sacred Window', ar: 'رحاب الأندلس' };
    return {
      gradient: 'from-[#07152e] via-[#0f2c4e] to-[#061326]',
      badgeEn: badge.en,
      badgeAr: badge.ar,
      isNight: nextPrayer === 'Sunrise' || nextPrayer === 'Isha' || nextPrayer === 'Fajr',
    };
  }

  if (styleMode === 'makkah') {
    const badge =
      nextPrayer === 'Sunrise'
        ? { en: 'Haram Dawn · Fajr Window', ar: 'فجر الحرم المكي' }
        : nextPrayer === 'Fajr'
        ? { en: 'Kiswah Night · Isha Window', ar: 'ليل الكعبة المشرفة' }
        : { en: 'Sacred Haram · Makkah Horizon', ar: 'رحاب بيت الله الحرام' };
    return {
      gradient: 'from-[#0b0b0e] via-[#1c170f] to-[#050507]',
      badgeEn: badge.en,
      badgeAr: badge.ar,
      isNight: nextPrayer === 'Sunrise' || nextPrayer === 'Isha' || nextPrayer === 'Fajr',
    };
  }

  if (styleMode === 'damascus') {
    const badge =
      nextPrayer === 'Sunrise'
        ? { en: 'Cedar Dawn · Fajr Window', ar: 'فجر الشام' }
        : nextPrayer === 'Fajr'
        ? { en: 'Umayyad Starlight · Isha Window', ar: 'سكون العشاء' }
        : { en: 'Botanical Courtyard · Sacred Hour', ar: 'رحاب دمشق الهادئة' };
    return {
      gradient: 'from-[#0a2319] via-[#173a2b] to-[#061710]',
      badgeEn: badge.en,
      badgeAr: badge.ar,
      isNight: nextPrayer === 'Sunrise' || nextPrayer === 'Isha' || nextPrayer === 'Fajr',
    };
  }

  switch (nextPrayer) {
    case 'Sunrise':
      return {
        gradient: 'from-[#0b1b35] via-[#10333e] to-[#081f18]',
        badgeEn: 'Dawn Sanctuary · Fajr Window',
        badgeAr: 'سكون الفجر',
        isNight: true,
      };
    case 'Dhuhr':
      return {
        gradient: 'from-[#083526] via-[#0e4835] to-[#06241a]',
        badgeEn: 'Morning Light · Duha Window',
        badgeAr: 'إشراقة الضحى',
        isNight: false,
      };
    case 'Asr':
      return {
        gradient: 'from-[#0a3e2c] via-[#144d38] to-[#08261b]',
        badgeEn: 'Midday Calm · Dhuhr Window',
        badgeAr: 'سكينة الظهر',
        isNight: false,
      };
    case 'Maghrib':
      return {
        gradient: 'from-[#38230e] via-[#1a3a28] to-[#092017]',
        badgeEn: 'Golden Hour · Asr Window',
        badgeAr: 'أصيل العصر',
        isNight: false,
      };
    case 'Isha':
      return {
        gradient: 'from-[#321220] via-[#1b2430] to-[#071812]',
        badgeEn: 'Twilight Dusk · Maghrib Window',
        badgeAr: 'شفق المغرب',
        isNight: true,
      };
    case 'Fajr':
    default:
      return {
        gradient: 'from-[#04110b] via-[#082017] to-[#030b07]',
        badgeEn: 'Starlit Night · Isha Window',
        badgeAr: 'سكون العشاء والقيام',
        isNight: true,
      };
  }
}

const NIGHT_STARS = [
  { x: '11%', y: '20%', r: 1.4, op: 0.5 },
  { x: '25%', y: '13%', r: 1.1, op: 0.38 },
  { x: '41%', y: '24%', r: 1.7, op: 0.62 },
  { x: '59%', y: '15%', r: 1.3, op: 0.48 },
  { x: '77%', y: '26%', r: 1.5, op: 0.58 },
  { x: '89%', y: '14%', r: 1.2, op: 0.42 },
  { x: '33%', y: '37%', r: 1.0, op: 0.34 },
  { x: '70%', y: '39%', r: 1.3, op: 0.45 },
];

export default function SkySanctuaryHeader({
  lang,
  nextPrayerKey,
  countdownStr,
  timings,
  secondsUntilNext,
  secondsSinceCurrent,
  hijriDate,
  hijriDayNum,
  miladiDate,
  city,
  methodLabel,
  madhab,
  lastSurahLabel,
  onOpenQuran,
  onOpenSettings,
  onOpenLocation,
  prayerNames,
  styleMode = 'medina',
}: Props) {
  const isAr = lang === 'ar';
  const sky = getSkyAtmosphere(nextPrayerKey, styleMode);
  const heroArt =
    styleMode === 'andalusia' || (sky.isNight && styleMode === 'medina')
      ? NOOR_ART.heroAndalusia
      : styleMode === 'makkah'
      ? NOOR_ART.kaabaPilgrimage
      : styleMode === 'damascus'
      ? NOOR_ART.prophetsScroll
      : NOOR_ART.heroMedina;

  const totalWindow = Math.max(60, secondsSinceCurrent + secondsUntilNext);
  const windowFraction = Math.min(0.95, Math.max(0.05, secondsSinceCurrent / totalWindow));

  const t = windowFraction;
  const orbX = (1 - t) * (1 - t) * 18 + 2 * (1 - t) * t * 110 + t * t * 202;
  const orbY = (1 - t) * (1 - t) * 76 + 2 * (1 - t) * t * 8 + t * t * 76;

  const scheduleKeys: PrayerScheduleKey[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  return (
    <section className="relative rounded-[28px] overflow-hidden bg-[#051a12] text-white border-2 border-amber-300/45 shadow-[0_26px_64px_-22px_rgba(4,24,16,0.72)]">
      <img
        src={heroArt}
        alt="Noor Architectural Sanctuary"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-42 transition-opacity duration-500 scale-[1.02]"
      />
      <div className={`absolute inset-0 bg-gradient-to-br ${sky.gradient} opacity-84`} />

      {/* Illuminated Geometric Lattice & Double Gold Manuscript Frame */}
      <GirihLatticePattern id="sky-girih" className="opacity-[0.075] text-amber-200" />
      <div
        className="pointer-events-none absolute inset-[7px] rounded-[21px] border border-amber-300/35 z-10"
        aria-hidden="true"
      />
      <CornerZakharefSVG
        position="tl"
        className="absolute top-[6px] left-[6px] w-8 h-8 sm:w-11 sm:h-11 md:w-14 md:h-14 text-amber-300/80 z-10"
      />
      <CornerZakharefSVG
        position="tr"
        className="absolute top-[6px] right-[6px] w-8 h-8 sm:w-11 sm:h-11 md:w-14 md:h-14 text-amber-300/80 z-10"
      />
      <CornerZakharefSVG
        position="bl"
        className="absolute bottom-[6px] left-[6px] w-8 h-8 sm:w-11 sm:h-11 md:w-14 md:h-14 text-amber-300/65 z-10"
      />
      <CornerZakharefSVG
        position="br"
        className="absolute bottom-[6px] right-[6px] w-8 h-8 sm:w-11 sm:h-11 md:w-14 md:h-14 text-amber-300/65 z-10"
      />

      {/* Celestial Starfield during Night & Dawn Windows */}
      {sky.isNight && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
          {NIGHT_STARS.map((st, idx) => (
            <circle
              key={idx}
              cx={st.x}
              cy={st.y}
              r={st.r}
              fill="#fde68a"
              opacity={st.op}
              className={idx % 2 === 0 ? 'animate-noor-twinkle' : undefined}
            />
          ))}
        </svg>
      )}

      <div className="relative z-10">
        {/* Top Mihrab Finial Crown */}
        <div className="pt-2.5">
          <MihrabCrownCrest className="text-amber-300/85" />
        </div>

        {/* Top Observatory Astronomical Strip */}
        <div className="px-4 sm:px-7 md:px-11 pt-2 pb-3.5 sm:pb-4 border-b border-amber-300/15 flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs text-emerald-100/95">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-semibold text-amber-200 tracking-wide">
              {isAr ? sky.badgeAr : sky.badgeEn}
            </span>
            <span aria-hidden="true" className="text-amber-200/40">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenLocation}
              className="inline-flex items-center gap-1.5 hover:text-amber-200 transition-colors font-semibold min-h-[28px]"
            >
              <MapPin className="w-3.5 h-3.5 text-amber-300" />
              <span>{city}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 tabular-nums">
            <HijriMoonIcon hijriDay={hijriDayNum} size={18} />
            <span className="font-semibold text-amber-100">{hijriDate}</span>
            <span aria-hidden="true" className="text-amber-200/40">
              ·
            </span>
            <span className="text-emerald-100/80">{miladiDate}</span>
          </div>
        </div>

        {/* Main Observatory Display */}
        <div className="px-4 sm:px-7 md:px-11 py-5 sm:py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-center">
          <div className="lg:col-span-7 space-y-3.5">
            <div className="text-xs font-semibold tracking-wider text-amber-200/90">
              {isAr
                ? `الصلاة القادمة · ${prayerNames[nextPrayerKey]}`
                : `Next Prayer · ${prayerNames[nextPrayerKey]}`}
            </div>

            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
              <div
                className="font-editorial font-bold text-white tabular-nums tracking-tight leading-none drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)]"
                style={{ fontSize: 'clamp(2.75rem, 5.2vw, 4.35rem)' }}
              >
                {timings[nextPrayerKey]}
              </div>
              <div className="flex items-baseline gap-2 border-s border-amber-300/25 ps-4">
                <span className="text-[11px] font-medium text-emerald-100/80">
                  {isAr ? 'متبقي' : 'In'}
                </span>
                <span className="text-lg sm:text-xl font-semibold font-mono text-amber-300 tabular-nums">
                  {countdownStr}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-emerald-100/85 max-w-xl text-balance leading-relaxed">
              {isAr
                ? 'أَقِمِ الصَّلَاةَ لِدُلُوكِ الشَّمْسِ إِلَىٰ غَسَقِ اللَّيْلِ وَقُرْآنَ الْفَجْرِ'
                : 'Establish prayer from the decline of the sun until the darkness of the night, and the Quran of dawn.'}
            </p>
          </div>

          {/* Solar/Lunar Horizon Dial & Primary Continue Quran Action */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-5">
            <div className="w-full max-w-[250px] mx-auto lg:mx-0">
              <svg viewBox="0 0 220 90" className="w-full h-22 overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="noorArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
                    <stop offset="50%" stopColor="rgba(251,191,36,0.95)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.16)" />
                  </linearGradient>
                  <radialGradient id="noorOrbHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(251,191,36,0.58)" />
                    <stop offset="100%" stopColor="rgba(251,191,36,0)" />
                  </radialGradient>
                </defs>
                <line
                  x1="12"
                  y1="76"
                  x2="208"
                  y2="76"
                  stroke="rgba(253,230,138,0.22)"
                  strokeWidth="1"
                />
                {[18, 64, 110, 156, 202].map((tx) => (
                  <line
                    key={tx}
                    x1={tx}
                    y1="73"
                    x2={tx}
                    y2="79"
                    stroke="rgba(253,230,138,0.45)"
                    strokeWidth="1"
                  />
                ))}
                <path
                  d="M 18 76 Q 110 8 202 76"
                  fill="none"
                  stroke="url(#noorArcGrad)"
                  strokeWidth="1.85"
                  strokeDasharray="3 4"
                />
                <circle cx={orbX} cy={orbY} r="18" fill="url(#noorOrbHalo)" className="animate-noor-halo" />
                <circle
                  cx={orbX}
                  cy={orbY}
                  r="5.5"
                  fill={sky.isNight ? '#fef08a' : '#fbbf24'}
                  stroke="rgba(255,255,255,0.7)"
                  strokeWidth="1.2"
                />
              </svg>
              <div className="flex justify-between text-[11px] font-mono text-amber-100/80 tabular-nums -mt-1 px-1">
                <span>{timings.Fajr}</span>
                <span>{timings.Dhuhr}</span>
                <span>{timings.Maghrib}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenQuran}
              className="btn-noor-shimmer btn-noor-arch w-full sm:w-auto lg:w-full min-h-[48px] px-5 py-2.5 bg-gradient-to-r from-amber-300 via-amber-400 to-amber-300 hover:from-amber-200 hover:to-amber-300 text-emerald-950 font-extrabold text-xs flex items-center justify-between gap-3"
            >
              <span className="flex items-center gap-2.5 truncate">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {isAr ? `متابعة القراءة: ${lastSurahLabel}` : `Continue Quran: ${lastSurahLabel}`}
                </span>
              </span>
              <ArrowRight className={`w-4 h-4 shrink-0 ${isAr ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Architectural Hairline 6-Slot Prayer Ledger */}
        <div className="border-t border-amber-300/25 bg-black/22">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-y md:divide-y-0 divide-amber-300/15 rtl:divide-x-reverse">
            {scheduleKeys.map((pKey) => {
              const isNext = pKey === nextPrayerKey;
              return (
                <div
                  key={pKey}
                  className={`px-2.5 sm:px-3.5 py-3 sm:py-3.5 text-center transition-colors relative ${
                    isNext
                      ? 'bg-gradient-to-b from-amber-400/26 to-amber-400/5 border-t-2 border-t-amber-300'
                      : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <div
                    className={`text-[11px] font-medium ${
                      isNext ? 'text-amber-200 font-bold' : 'text-emerald-100/80'
                    }`}
                  >
                    {prayerNames[pKey]}
                  </div>
                  <div
                    className={`text-xs sm:text-sm font-mono tabular-nums mt-1 ${
                      isNext ? 'text-white font-bold' : 'text-white/95 font-semibold'
                    }`}
                  >
                    {timings[pKey]}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-4 sm:px-7 md:px-11 py-3.5 border-t border-amber-300/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-100/80">
            <span>
              {methodLabel} · {isAr ? (madhab === 'Hanafi' ? 'الحنفي' : 'الجمهور') : madhab}
            </span>
            <button
              type="button"
              onClick={onOpenSettings}
              className="font-semibold text-amber-200 hover:text-amber-100 hover:underline flex items-center gap-1.5"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{isAr ? 'إعدادات المواقيت والأذان' : 'Prayer & Athan Settings'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
