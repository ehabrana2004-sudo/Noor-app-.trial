import React, { useState, useEffect, useMemo } from 'react';
import { Check, Plus, Minus, Plane, Moon, CheckCircle2, Flame, Trophy, CalendarCheck2 } from 'lucide-react';
import { WORLD_CITIES } from '../data/cities';
import {
  getHijriParts,
  getZoneDateKey,
  haversineDistanceKm,
  resolveCityTimeZone,
} from '../utils/prayerEngine';
import { Language, LocationInfo, PrayerTimings } from '../types';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider, toArabicIndic } from './IslamicOrnament';

interface Props {
  lang: Language;
  location: LocationInfo;
  timings: PrayerTimings;
  onBack: () => void;
}

const FARD_KEYS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;
const SUNNAH_KEYS = ['Rawatib', 'Duha', 'Witr'] as const;

const WORSHIP_STORAGE = 'noor_worship_log_v1';

interface DayLog {
  fard: Record<string, boolean>;
  sunnah: Record<string, boolean>;
  fasted?: boolean;
  taraweeh?: boolean;
}

interface WorshipStore {
  days: Record<string, DayLog>;
  qada: Record<string, number>;
  ramadanFasts: number;
  sunnahFasts: number;
}

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function WorshipHubView({ lang, location, timings, onBack }: Props) {
  const isAr = lang === 'ar';
  const [subTab, setSubTab] = useState<'salah' | 'fasting' | 'travel'>('salah');
  const cityTz = resolveCityTimeZone(location);
  const todayKey = getZoneDateKey(new Date(), cityTz);

  const [store, setStore] = useState<WorshipStore>(() => {
    try {
      const saved = localStorage.getItem(WORSHIP_STORAGE);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      days: {},
      qada: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
      ramadanFasts: 0,
      sunnahFasts: 0,
    };
  });

  const [destCityName, setDestCityName] = useState<string>(WORLD_CITIES[1].city);
  const [customKm, setCustomKm] = useState<number>(0);

  useEffect(() => {
    localStorage.setItem(WORSHIP_STORAGE, JSON.stringify(store));
  }, [store]);

  useEffect(() => {
    const syncExternal = () => {
      try {
        const saved = localStorage.getItem(WORSHIP_STORAGE);
        if (saved) setStore(JSON.parse(saved));
      } catch {}
    };
    window.addEventListener('noor-worship-updated', syncExternal);
    window.addEventListener('storage', syncExternal);
    return () => {
      window.removeEventListener('noor-worship-updated', syncExternal);
      window.removeEventListener('storage', syncExternal);
    };
  }, []);

  const currentDay: DayLog = store.days[todayKey] || { fard: {}, sunnah: {} };
  const fardDoneCount = FARD_KEYS.filter((k) => currentDay.fard[k]).length;

  // Compute current unbroken 5/5 daily prayer streak & all-time best streak
  const { currentStreak, bestStreak, totalFullDays } = useMemo(() => {
    const nowDate = new Date();
    let cur = 0;
    const todayComplete = FARD_KEYS.every((k) => store.days[toDateKey(nowDate)]?.fard?.[k]);
    // Count backwards from today if complete, or yesterday otherwise so active day doesn't reset streak mid-day
    for (let offset = todayComplete ? 0 : 1; offset < 365; offset++) {
      const d = new Date(nowDate.getTime() - offset * 86400000);
      const log = store.days[toDateKey(d)];
      if (log && FARD_KEYS.every((k) => log.fard?.[k])) {
        cur += 1;
      } else {
        break;
      }
    }

    const sortedKeys = Object.keys(store.days).sort();
    let best = cur;
    let run = 0;
    let prevDateMs: number | null = null;
    let fullDays = 0;

    for (const k of sortedKeys) {
      const log = store.days[k];
      const complete = log && FARD_KEYS.every((pk) => log.fard?.[pk]);
      if (complete) {
        fullDays += 1;
        const ms = new Date(`${k}T12:00:00`).getTime();
        if (prevDateMs !== null && Math.round((ms - prevDateMs) / 86400000) === 1) {
          run += 1;
        } else {
          run = 1;
        }
        prevDateMs = ms;
        if (run > best) best = run;
      } else {
        run = 0;
        prevDateMs = null;
      }
    }
    return { currentStreak: cur, bestStreak: best, totalFullDays: fullDays };
  }, [store.days]);

  const toggleFard = (key: string) => {
    setStore((prev) => {
      const prevDay = prev.days[todayKey] || { fard: {}, sunnah: {} };
      return {
        ...prev,
        days: {
          ...prev.days,
          [todayKey]: {
            ...prevDay,
            fard: { ...prevDay.fard, [key]: !prevDay.fard[key] },
          },
        },
      };
    });
  };

  const toggleSunnah = (key: string) => {
    setStore((prev) => {
      const prevDay = prev.days[todayKey] || { fard: {}, sunnah: {} };
      return {
        ...prev,
        days: {
          ...prev.days,
          [todayKey]: {
            ...prevDay,
            sunnah: { ...prevDay.sunnah, [key]: !prevDay.sunnah[key] },
          },
        },
      };
    });
  };

  const adjustQada = (key: string, delta: number) => {
    setStore((prev) => ({
      ...prev,
      qada: {
        ...prev.qada,
        [key]: Math.max(0, (prev.qada[key] || 0) + delta),
      },
    }));
  };

  const toggleTodayFast = () => {
    const willBeFasted = !currentDay.fasted;
    setStore((prev) => {
      const prevDay = prev.days[todayKey] || { fard: {}, sunnah: {} };
      return {
        ...prev,
        sunnahFasts: Math.max(0, prev.sunnahFasts + (willBeFasted ? 1 : -1)),
        days: {
          ...prev.days,
          [todayKey]: { ...prevDay, fasted: willBeFasted },
        },
      };
    });
  };

  const toggleTodayTaraweeh = () => {
    setStore((prev) => {
      const prevDay = prev.days[todayKey] || { fard: {}, sunnah: {} };
      return {
        ...prev,
        days: {
          ...prev.days,
          [todayKey]: { ...prevDay, taraweeh: !prevDay.taraweeh },
        },
      };
    });
  };

  const now = new Date();
  const hijriToday = getHijriParts(now, lang);
  const weekday = now.getDay();
  const isRamadan = hijriToday.monthNum === 9;
  const isWhiteDay = hijriToday.dayNum >= 13 && hijriToday.dayNum <= 15;
  const isMonThu = weekday === 1 || weekday === 4;

  const destCity = WORLD_CITIES.find((c) => c.city === destCityName) || WORLD_CITIES[1];
  const cityDistKm = haversineDistanceKm(location.lat, location.lon, destCity.lat, destCity.lon);
  const effectiveDistKm = customKm > 0 ? customKm : cityDistKm;
  const qasrAllowed = effectiveDistKm >= 81;

  const prayerLabels: Record<string, { en: string; ar: string }> = {
    Fajr: { en: 'Fajr', ar: 'الفجر' },
    Dhuhr: { en: 'Dhuhr', ar: 'الظهر' },
    Asr: { en: 'Asr', ar: 'العصر' },
    Maghrib: { en: 'Maghrib', ar: 'المغرب' },
    Isha: { en: 'Isha', ar: 'العشاء' },
    Rawatib: { en: "Sunnah Rawatib (12 Rak'ahs)", ar: 'السنن الرواتب (١٢ ركعة)' },
    Duha: { en: 'Salat al-Duha', ar: 'صلاة الضحى' },
    Witr: { en: 'Witr Night Prayer', ar: 'صلاة الوتر' },
  };

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getTime() - (6 - i) * 86400000);
    const key = toDateKey(d);
    const log = store.days[key];
    const count = log ? FARD_KEYS.filter((k) => log.fard[k]).length : 0;
    const label = new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', { weekday: 'short' }).format(d);
    return { key, count, label };
  });

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'سلسلة الصلاة والمواظبة' : 'Prayer Streak'}
      subtitle={
        isAr
          ? 'حافظ على استمرارية الصلوات الخمس يومياً دون انقطاع، اقضِ صلواتك الفائتة، وتابع صيامك وأحكام السفر'
          : 'Build unbroken 5-prayer daily streaks, record Sunnah devotion, make up missed Qada, and track fasting & travel Qasr'
      }
      patternId="worship-zakharef"
      className="animate-fadeIn"
      rightSlot={
        <div className="grid grid-cols-3 sm:inline-flex gap-1 p-1 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] w-full sm:w-auto">
          {[
            { id: 'salah' as const, en: 'Prayer Streak', ar: 'سلسلة الصلاة' },
            { id: 'fasting' as const, en: 'Fasting', ar: 'الصيام' },
            { id: 'travel' as const, en: 'Travel (Qasr)', ar: 'صلاة المسافر' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[38px] px-2.5 sm:px-4 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold text-center transition-all ${
                subTab === tab.id
                  ? 'btn-noor-primary font-bold'
                  : 'text-[var(--noor-text)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {isAr ? tab.ar : tab.en}
            </button>
          ))}
        </div>
      }
    >
      {/* TAB 1: PRAYER STREAK, SUNNAH & QADA */}
      {subTab === 'salah' && (
        <div className="space-y-6">
          {/* Streak Mission & Live Metrics Banner */}
          <div className="relative p-4 sm:p-5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] overflow-hidden space-y-3">
            <CornerZakharefSVG position="top-right" className="w-7 h-7 opacity-55" />
            <div className="relative z-10 grid grid-cols-3 gap-2 sm:gap-4 text-center">
              <div className="p-2.5 sm:p-3 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-hairline)]">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-[var(--noor-gold)]">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{isAr ? 'السلسلة الحالية' : 'Current Streak'}</span>
                </div>
                <div className="font-editorial text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--noor-accent)] mt-0.5">
                  {isAr ? toArabicIndic(currentStreak) : currentStreak}{' '}
                  <span className="text-xs font-sans font-semibold">{isAr ? 'يوم' : 'days'}</span>
                </div>
              </div>

              <div className="p-2.5 sm:p-3 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-hairline)]">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-[var(--noor-gold)]">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>{isAr ? 'أطول سلسلة' : 'Best Streak'}</span>
                </div>
                <div className="font-editorial text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--noor-accent)] mt-0.5">
                  {isAr ? toArabicIndic(bestStreak) : bestStreak}{' '}
                  <span className="text-xs font-sans font-semibold">{isAr ? 'يوم' : 'days'}</span>
                </div>
              </div>

              <div className="p-2.5 sm:p-3 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-hairline)]">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-[var(--noor-gold)]">
                  <CalendarCheck2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'أيام مكتملة' : 'Full 5/5 Days'}</span>
                </div>
                <div className="font-editorial text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--noor-accent)] mt-0.5">
                  {isAr ? toArabicIndic(totalFullDays) : totalFullDays}
                </div>
              </div>
            </div>

            <p className="relative z-10 text-xs text-[var(--noor-text-muted)] text-center leading-relaxed">
              {isAr
                ? 'أكمل الصلوات الخمس المفروضة كل يوم لتنمو سلسلتك اليومية، وسجّل الرواتب والنوافل أو اقضِ صلواتك الفائتة من السجل أدناه.'
                : 'Complete all 5 obligatory prayers each day to grow your unbroken Prayer Streak, log voluntary Sunnahs, and steadily clear any missed Qada prayers.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-editorial text-xl font-bold text-[var(--noor-text)]">
                    {isAr ? 'الصلوات المفروضة اليوم' : 'Today’s Obligatory Prayers'}
                  </h3>
                  <span className="text-sm font-mono font-bold text-[var(--noor-accent)] tabular-nums">
                    {fardDoneCount} / 5
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {FARD_KEYS.map((key, idx) => {
                    const done = !!currentDay.fard[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleFard(key)}
                        className={`min-h-[72px] p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.97] ${
                          idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                        } ${
                          done
                            ? 'btn-noor-primary'
                            : 'bg-[var(--noor-surface-muted)] border-[var(--noor-hairline)] text-[var(--noor-text)] hover:border-[var(--noor-gold-border)]'
                        }`}
                      >
                        <span className="text-xs font-bold">{isAr ? prayerLabels[key].ar : prayerLabels[key].en}</span>
                        {done ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <span className="text-[11px] font-mono opacity-65 tabular-nums">{timings[key]}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t noor-hairline">
                <h4 className="text-xs font-bold tracking-wide text-[var(--noor-text-muted)]">
                  {isAr ? 'السنن والنوافل اليومية' : 'Daily Sunnah Prayers'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {SUNNAH_KEYS.map((key) => {
                    const done = !!currentDay.sunnah[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleSunnah(key)}
                        className={`min-h-[50px] px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 text-start transition-all ${
                          done
                            ? 'bg-amber-400 text-emerald-950 border-amber-500'
                            : 'bg-[var(--noor-surface-muted)] border-[var(--noor-hairline-strong)] text-[var(--noor-text)]'
                        }`}
                      >
                        <span className="leading-snug">{isAr ? prayerLabels[key].ar : prayerLabels[key].en}</span>
                        {done && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 7-Day Consistency */}
              <div className="pt-4 border-t noor-hairline space-y-3">
                <div className="text-xs font-bold text-[var(--noor-text-muted)]">
                  {isAr ? 'سلسلة آخر ٧ أيام' : 'Last 7 Days Prayer Streak'}
                </div>
                <div className="grid grid-cols-7 gap-1 sm:gap-2.5 text-center">
                  {last7Days.map((d) => (
                    <div key={d.key} className="space-y-1">
                      <div className="h-14 sm:h-16 rounded-xl bg-[var(--noor-surface-muted)] flex items-end overflow-hidden p-1">
                        <div
                          className="w-full rounded-lg bg-emerald-800 dark:bg-amber-400 transition-all"
                          style={{ height: `${Math.max(12, (d.count / 5) * 100)}%` }}
                        />
                      </div>
                      <div className="text-[10px] sm:text-[11px] font-semibold truncate">{d.label}</div>
                      <div className="text-[10px] sm:text-[11px] font-mono tabular-nums opacity-70">{d.count}/5</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Qada Missed Prayers Counter */}
            <div className="lg:col-span-5 lg:border-s border-[var(--noor-gold-border)] lg:ps-8 space-y-4">
              <div>
                <h3 className="font-editorial text-xl font-bold text-[var(--noor-text)]">
                  {isAr ? 'سجل قضاء الصلوات الفائتة' : 'Missed Prayers (Qada)'}
                </h3>
                <p className="text-xs text-[var(--noor-text-muted)] mt-0.5 leading-relaxed">
                  {isAr
                    ? 'سجل الصلوات الفائتة وتابع ما تقضيه أولاً بأول بخصم صلاة عند كل قضاء.'
                    : 'Keep a steady count of any missed prayers and tap Made Up whenever you complete one.'}
                </p>
              </div>

              <div className="divide-y divide-[color:var(--noor-hairline)]">
                {FARD_KEYS.map((key) => (
                  <div key={key} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-sm">
                      {isAr ? prayerLabels[key].ar : prayerLabels[key].en}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustQada(key, -1)}
                        className="btn-noor-primary min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center gap-1"
                        title={isAr ? 'قضيت صلاة (-1)' : 'Made up 1 (-1)'}
                      >
                        <Minus className="w-3.5 h-3.5" />
                        <span>{isAr ? 'قضيت' : 'Made Up'}</span>
                      </button>
                      <span className="w-9 text-center font-mono font-bold tabular-nums text-base">
                        {store.qada[key] || 0}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustQada(key, 1)}
                        className="btn-noor-secondary min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center"
                        aria-label={`Add Qada ${key}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RAMADAN & SUNNAH FASTING (Pure Fasting Tracker + Virtues, No Zakat al-Fitr) */}
      {subTab === 'fasting' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <div className="lg:col-span-7 space-y-5">
            <div className="relative p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#072419] via-[#0d3a29] to-[#051a12] text-white border-2 border-[var(--noor-gold-border)] space-y-5 overflow-hidden">
              <CornerZakharefSVG position="top-left" className="w-8 h-8 opacity-75" />
              <CornerZakharefSVG position="top-right" className="w-8 h-8 opacity-75" />
              <CornerZakharefSVG position="bottom-left" className="w-8 h-8 opacity-65" />
              <CornerZakharefSVG position="bottom-right" className="w-8 h-8 opacity-65" />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                  <Moon className="w-4 h-4" />
                  <span>
                    {hijriToday.day} {hijriToday.month} {hijriToday.year}
                  </span>
                </div>
                <span className="text-xs font-semibold text-emerald-100/90">
                  {isRamadan
                    ? isAr
                      ? 'شهر رمضان المبارك'
                      : 'Blessed Ramadan'
                    : isWhiteDay
                    ? isAr
                      ? 'الأيام البيض (١٣-١٥)'
                      : 'White Days (13-15 Hijri)'
                    : isMonThu
                    ? isAr
                      ? 'سنة الإثنين والخميس'
                      : 'Sunnah Mon/Thu Fast'
                    : isAr
                    ? 'صيام النفل والتطوع'
                    : 'Voluntary Sunnah Fasting'}
                </span>
              </div>

              <div className="relative z-10 grid grid-cols-2 divide-x rtl:divide-x-reverse divide-white/15 pt-3 border-t border-white/15">
                <div className="pe-3 sm:pe-4">
                  <div className="text-xs text-emerald-100/80">
                    {isAr ? 'نهاية السحور (الفجر)' : 'Suhoor Ends (Fajr)'}
                  </div>
                  <div className="font-editorial text-2xl sm:text-3xl font-bold tabular-nums text-amber-200 mt-1">
                    {timings.Fajr}
                  </div>
                </div>
                <div className="ps-3 sm:ps-4">
                  <div className="text-xs text-emerald-100/80">
                    {isAr ? 'وقت الإفطار (المغرب)' : 'Iftar Time (Maghrib)'}
                  </div>
                  <div className="font-editorial text-2xl sm:text-3xl font-bold tabular-nums text-amber-200 mt-1">
                    {timings.Maghrib}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={toggleTodayFast}
                className={`min-h-[68px] p-4 rounded-2xl border text-start flex items-center justify-between transition-all ${
                  currentDay.fasted
                    ? 'bg-emerald-800 text-white border-emerald-800'
                    : 'bg-[var(--noor-surface-muted)] border-[var(--noor-hairline-strong)]'
                }`}
              >
                <div>
                  <div className="font-bold text-sm">{isAr ? 'صيام اليوم' : 'Fasting Today'}</div>
                  <div className="text-xs opacity-80 tabular-nums mt-0.5">
                    {isAr
                      ? `إجمالي أيام الصيام المسجلة: ${store.sunnahFasts}`
                      : `Total logged fasts: ${store.sunnahFasts}`}
                  </div>
                </div>
                {currentDay.fasted && <CheckCircle2 className="w-5 h-5 text-amber-300" />}
              </button>

              <button
                type="button"
                onClick={toggleTodayTaraweeh}
                className={`min-h-[68px] p-4 rounded-2xl border text-start flex items-center justify-between transition-all ${
                  currentDay.taraweeh
                    ? 'bg-amber-400 text-emerald-950 border-amber-500'
                    : 'bg-[var(--noor-surface-muted)] border-[var(--noor-hairline-strong)]'
                }`}
              >
                <div>
                  <div className="font-bold text-sm">
                    {isAr ? 'قيام الليل / التراويح' : 'Qiyam / Taraweeh'}
                  </div>
                  <div className="text-xs opacity-80 mt-0.5">
                    {currentDay.taraweeh
                      ? isAr
                        ? 'تم بحمد الله'
                        : 'Completed'
                      : isAr
                      ? 'اضغط للتسجيل'
                      : 'Tap to log'}
                  </div>
                </div>
                {currentDay.taraweeh && <CheckCircle2 className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-s border-[var(--noor-gold-border)] lg:ps-8 space-y-4">
            <h3 className="font-editorial text-xl font-bold text-[var(--noor-text)]">
              {isAr ? 'الأيام المستحب صيامها في السنة' : 'Recommended Sunnah Fasting Days'}
            </h3>
            <p className="text-xs text-[var(--noor-text-muted)] leading-relaxed">
              {isAr
                ? 'تابع نيتك للصيام المسنون وموعد السحور والإفطار بدقة حسب موقعك الحالي.'
                : 'Plan voluntary fasts around your local Suhoor & Iftar timings on these blessed days.'}
            </p>
            <div className="divide-y divide-[color:var(--noor-hairline)] text-sm">
              {[
                {
                  active: isMonThu,
                  titleEn: 'Mondays & Thursdays',
                  titleAr: 'صيام الإثنين والخميس',
                  noteEn: 'Weekly Sunnah when deeds are presented to Allah.',
                  noteAr: 'سنة أسبوعية مباركة تُعرض فيها الأعمال على الله.',
                },
                {
                  active: isWhiteDay,
                  titleEn: 'The White Days (13th, 14th, 15th Hijri)',
                  titleAr: 'الأيام البيض (١٣، ١٤، ١٥ هجري)',
                  noteEn: 'Rewarded like fasting the entire month.',
                  noteAr: 'صيام ثلاثة أيام من كل شهر يعدل صيام الدهر كله.',
                },
                {
                  active: hijriToday.monthNum === 10 && hijriToday.dayNum >= 2,
                  titleEn: 'Six Days of Shawwal',
                  titleAr: 'ست من شوال',
                  noteEn: 'Following Ramadan with 6 days equals a full year.',
                  noteAr: 'من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر.',
                },
                {
                  active: hijriToday.monthNum === 12 && hijriToday.dayNum === 9,
                  titleEn: 'Day of Arafah (9 Dhul-Hijjah)',
                  titleAr: 'يوم عرفة (٩ ذو الحجة)',
                  noteEn: 'Expiates the minor sins of the past & coming year.',
                  noteAr: 'يكفّر السنة الماضية والسنة القابلة لغير الحاج.',
                },
              ].map((item) => (
                <div key={item.titleEn} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--noor-text)]">
                      {isAr ? item.titleAr : item.titleEn}
                    </span>
                    {item.active && (
                      <span className="text-[11px] font-bold text-[var(--noor-gold)]">
                        {isAr ? 'اليوم' : 'Today'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--noor-text-muted)]">
                    {isAr ? item.noteAr : item.noteEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TRAVELER PRAYER (QASR & JAM') */}
      {subTab === 'travel' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2 font-editorial text-xl font-bold text-[var(--noor-text)]">
              <Plane className="w-5 h-5 text-[var(--noor-accent)]" />
              <span>{isAr ? 'حاسبة مسافة السفر للقصر' : 'Travel Distance Checker (~81 km)'}</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold block mb-1">
                  {isAr ? 'مدينة السفر (أو أدخل المسافة يدوياً)' : 'Destination City (from active location)'}
                </label>
                <select
                  value={destCityName}
                  onChange={(e) => {
                    setDestCityName(e.target.value);
                    setCustomKm(0);
                  }}
                  className="noor-input w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold"
                >
                  {WORLD_CITIES.map((c) => (
                    <option key={`${c.city}-${c.countryCode}`} value={c.city}>
                      {isAr ? c.cityAr : c.city} ({c.country})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold block mb-1">
                  {isAr ? 'أو أدخل مسافة رحلتك بالكيلومتر (اختياري)' : 'Or Enter Custom Distance in km (optional)'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={customKm || ''}
                  placeholder={Math.round(cityDistKm).toString()}
                  onChange={(e) => setCustomKm(Math.max(0, Number(e.target.value)))}
                  className="noor-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-mono font-bold tabular-nums"
                />
              </div>

              <div
                className={`p-4 rounded-2xl border text-sm space-y-1 ${
                  qasrAllowed
                    ? 'bg-emerald-800 text-white border-[var(--noor-gold-border)]'
                    : 'bg-[var(--noor-surface-muted)] border-[var(--noor-gold-border)] text-[var(--noor-text)]'
                }`}
              >
                <div className="font-bold font-mono tabular-nums">
                  {isAr ? 'المسافة المقدرة:' : 'Distance:'} {Math.round(effectiveDistKm).toLocaleString()} km
                </div>
                <div className="text-xs opacity-90 leading-relaxed">
                  {qasrAllowed
                    ? isAr
                      ? 'تجاوزت مسافة القصر (~٨١ كم): يُشرع لك قصر الصلاة الرباعية والجمع عند الحاجة.'
                      : 'Exceeds the ~81 km travel threshold: Qasr (shortening 4-Rak’ah prayers) & Jam’ apply during travel.'
                    : isAr
                    ? 'أقل من مسافة القصر (~٨١ كم): تُصلّى الصلوات تامة بدون قصر.'
                    : 'Below the ~81 km travel threshold: Pray full Rak’ahs as normal.'}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:border-s border-[var(--noor-gold-border)] lg:ps-8 space-y-3">
            <h3 className="font-editorial text-xl font-bold text-[var(--noor-text)]">
              {isAr ? 'أحكام القصر والجمع للمسافر' : 'Traveler Shortening & Combining Guide'}
            </h3>
            <ZakharefDivider />
            <div className="divide-y divide-[color:var(--noor-hairline)] text-sm">
              {[
                { pEn: 'Fajr', pAr: 'الفجر', rEn: '2 Rak’ahs (No Qasr)', rAr: 'ركعتان (لا تُقصر)' },
                {
                  pEn: 'Dhuhr',
                  pAr: 'الظهر',
                  rEn: '2 Rak’ahs (Shortened) · Can combine with Asr',
                  rAr: 'ركعتان قصراً · يجوز جمعها مع العصر',
                },
                {
                  pEn: 'Asr',
                  pAr: 'العصر',
                  rEn: '2 Rak’ahs (Shortened) · Can combine with Dhuhr',
                  rAr: 'ركعتان قصراً · يجوز جمعها مع الظهر',
                },
                {
                  pEn: 'Maghrib',
                  pAr: 'المغرب',
                  rEn: '3 Rak’ahs (No Qasr) · Can combine with Isha',
                  rAr: '٣ ركعات (لا تُقصر) · يجوز جمعها مع العشاء',
                },
                {
                  pEn: 'Isha',
                  pAr: 'العشاء',
                  rEn: '2 Rak’ahs (Shortened) · Can combine with Maghrib',
                  rAr: 'ركعتان قصراً · يجوز جمعها مع المغرب',
                },
              ].map((row) => (
                <div key={row.pEn} className="py-3.5 flex items-center justify-between gap-3">
                  <span className="font-bold">{isAr ? row.pAr : row.pEn}</span>
                  <span className="text-xs text-[var(--noor-text-muted)] text-end">
                    {isAr ? row.rAr : row.rEn}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </IslamicPageFrame>
  );
}
