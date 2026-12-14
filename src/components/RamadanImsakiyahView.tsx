import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  Info,
  MapPin,
  Moon,
  Printer,
  RefreshCw,
  Sun,
} from 'lucide-react';
import {
  computeRamadan2027Imsakiyah,
  fetchAlAdhanRamadan2027,
  Ramadan2027Summary,
  RamadanDaySchedule,
} from '../utils/prayerEngine';
import { CalcMethodKey, Language, LocationInfo, MadhabKey } from '../types';
import {
  CornerZakharefSVG,
  IslamicPageFrame,
  ZakharefDivider,
  toArabicIndic,
} from './IslamicOrnament';

interface CalcMethodOption {
  key: CalcMethodKey;
  labelEn: string;
  labelAr: string;
}

interface Props {
  lang: Language;
  location: LocationInfo;
  activeCalcMethod: CalcMethodKey;
  activeMadhab: MadhabKey;
  calcMethods: CalcMethodOption[];
  onUpdateMethod: (method: CalcMethodKey) => void;
  onUpdateMadhab: (madhab: MadhabKey) => void;
  onOpenLocation: () => void;
  onBack: () => void;
}

type AshrahFilter = 'all' | 'first10' | 'middle10' | 'last10' | 'odd';

function formatFastRange(mins: number, isAr: boolean): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (isAr) {
    const mStr = m < 10 ? `٠${toArabicIndic(m)}` : toArabicIndic(m);
    return `${toArabicIndic(h)} س ${mStr} د`;
  }
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export default function RamadanImsakiyahView({
  lang,
  location,
  activeCalcMethod,
  activeMadhab,
  calcMethods,
  onUpdateMethod,
  onUpdateMadhab,
  onOpenLocation,
  onBack,
}: Props) {
  const isAr = lang === 'ar';
  const [filter, setFilter] = useState<AshrahFilter>('all');
  const [imsakLeadMins, setImsakLeadMins] = useState<number>(10);
  const [startOffsetDays, setStartOffsetDays] = useState<number>(0);
  const [useOfficialSync, setUseOfficialSync] = useState<boolean>(true);
  const [officialResult, setOfficialResult] = useState<{
    key: string;
    summary: Ramadan2027Summary;
    authorityName: string;
  } | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'offline'>('idle');

  const localSummary = useMemo(
    () => computeRamadan2027Imsakiyah(location, imsakLeadMins, startOffsetDays),
    [location, imsakLeadMins, startOffsetDays]
  );

  const requestKey = `${location.lat.toFixed(4)}|${location.lon.toFixed(4)}|${activeCalcMethod}|${activeMadhab}|${location.countryCode || ''}|${imsakLeadMins}|${startOffsetDays}|${useOfficialSync}`;

  useEffect(() => {
    if (!useOfficialSync) {
      setSyncStatus('idle');
      return;
    }
    let cancelled = false;
    setSyncStatus('syncing');
    fetchAlAdhanRamadan2027(location, imsakLeadMins, startOffsetDays, true)
      .then((res) => {
        if (cancelled) return;
        setOfficialResult({
          key: requestKey,
          summary: res.summary,
          authorityName: res.authorityName,
        });
        setSyncStatus('synced');
      })
      .catch(() => {
        if (cancelled) return;
        setSyncStatus('offline');
      });

    return () => {
      cancelled = true;
    };
  }, [location, imsakLeadMins, startOffsetDays, useOfficialSync, requestKey]);

  const summary =
    useOfficialSync && officialResult && officialResult.key === requestKey
      ? officialResult.summary
      : localSummary;

  const isSyncedOfficial =
    useOfficialSync && officialResult !== null && officialResult.key === requestKey;

  const activeMethodLabel =
    calcMethods.find((m) => m.key === activeCalcMethod)?.[isAr ? 'labelAr' : 'labelEn'] ||
    activeCalcMethod;

  const filteredDays = useMemo(() => {
    switch (filter) {
      case 'first10':
        return summary.days.filter((d) => d.ramadanDay <= 10);
      case 'middle10':
        return summary.days.filter((d) => d.ramadanDay >= 11 && d.ramadanDay <= 20);
      case 'last10':
        return summary.days.filter((d) => d.ramadanDay >= 21);
      case 'odd':
        return summary.days.filter((d) => d.isOddLastTen);
      case 'all':
      default:
        return summary.days;
    }
  }, [filter, summary.days]);

  const ramadanStatus = useMemo(() => {
    const now = new Date();
    const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startDate = summary.days[0].gregorianDate;
    const startMidnight = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate()
    );
    const diffDays = Math.round(
      (startMidnight.getTime() - todayLocal.getTime()) / 86_400_000
    );

    if (diffDays > 0) {
      return {
        mode: 'upcoming' as const,
        daysRemaining: diffDays,
      };
    }
    const dayIndex = Math.abs(diffDays) + 1;
    if (dayIndex >= 1 && dayIndex <= 30) {
      return {
        mode: 'active' as const,
        currentRamadanDay: dayIndex,
      };
    }
    return {
      mode: 'past' as const,
      daysRemaining: 0,
    };
  }, [summary.days]);

  const handleExportCsv = () => {
    const headers = [
      'Ramadan Day',
      'Hijri Date',
      'Weekday',
      'Gregorian Date',
      `Imsak (-${imsakLeadMins}m)`,
      'Fajr',
      'Sunrise',
      'Dhuhr',
      'Asr',
      'Maghrib (Iftar)',
      'Isha',
      'Fasting Duration',
    ];
    const rows = summary.days.map((d) => [
      d.ramadanDay,
      `${d.ramadanDay} Ramadan 1448`,
      d.weekdayEn,
      d.dateIso,
      d.imsak,
      d.fajr,
      d.sunrise,
      d.dhuhr,
      d.asr,
      d.maghrib,
      d.isha,
      d.fastingDurationEn,
    ]);
    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `imsakiyah-ramadan-2027-${location.city.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const day1 = summary.days[0];
  const day29 = summary.days[28];

  const getSpecialTag = (day: RamadanDaySchedule): string | null => {
    if (day.ramadanDay === 1) {
      return isAr ? 'غرة رمضان ١٤٤٨ هـ' : '1st of Ramadan 1448 AH';
    }
    if (day.ramadanDay === 17) {
      return isAr ? 'غزوة بدر الكبرى' : 'Day of Badr';
    }
    if (day.isLaylatAlQadr27) {
      return isAr ? 'ليلة ٢٧ (ليلة القدر المرتجاة)' : '27th Night (Laylat al-Qadr)';
    }
    if (day.isOddLastTen) {
      return isAr ? 'ليلة وترية · العشر الأواخر' : 'Odd Night · Last 10';
    }
    if (day.isConditionalDay30) {
      return isAr ? 'المتمم للثلاثين (إن تعذر الهلال)' : 'Day 30 (if crescent unseen)';
    }
    if (day.isFriday) {
      return isAr ? 'جمعة مباركة' : "Jumu'ah";
    }
    return null;
  };

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'إمساكية رمضان ٢٠٢٧ (١٤٤٨ هـ)' : 'Ramadan 2027 Imsakiyah (1448 AH)'}
      subtitle={
        isAr
          ? `جدول مواقيت الإمساك والفجر والإفطار والصلوات الخمس كاملاً لمدينة ${location.city}`
          : `Complete 30-day Ramadan 2027 fasting & prayer schedule computed accurately for ${location.city}`
      }
      patternId="ramadan-imsakiyah-zakharef"
      className="animate-fadeIn"
    >
      {/* Illuminated Hero Banner */}
      <section className="relative rounded-[22px] sm:rounded-[26px] bg-gradient-to-br from-[#062217] via-[#0d3b29] to-[#051a11] text-white border-2 border-[var(--noor-gold-border)] p-4 sm:p-6 md:p-7 overflow-hidden">
        <CornerZakharefSVG position="tl" className="w-8 h-8 opacity-70" />
        <CornerZakharefSVG position="tr" className="w-8 h-8 opacity-70" />
        <CornerZakharefSVG position="bl" className="w-8 h-8 opacity-55" />
        <CornerZakharefSVG position="br" className="w-8 h-8 opacity-55" />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-300">
                <Moon className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'رمضان ١٤٤٨ هـ · فبراير – مارس ٢٠٢٧ م' : 'Ramadan 1448 AH · February – March 2027'}</span>
                <span aria-hidden="true">·</span>
                <span>{location.city}</span>
              </div>
              <h2 className="font-editorial text-xl sm:text-2xl md:text-3xl font-bold text-white leading-snug">
                {ramadanStatus.mode === 'upcoming'
                  ? isAr
                    ? `متبقي ${toArabicIndic(ramadanStatus.daysRemaining)} يوماً على غرة رمضان ٢٠٢٧`
                    : `${ramadanStatus.daysRemaining} Days Until Ramadan 2027`
                  : ramadanStatus.mode === 'active'
                  ? isAr
                    ? `اليوم ${toArabicIndic(ramadanStatus.currentRamadanDay)} رمضان ١٤٤٨ هـ`
                    : `Day ${ramadanStatus.currentRamadanDay} of Ramadan 1448 AH`
                  : isAr
                  ? 'جدول إمساكية رمضان لعام ٢٠٢٧ / ١٤٤٨ هـ'
                  : 'Complete Ramadan 2027 / 1448 AH Schedule'}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/85 flex flex-wrap items-center gap-1.5">
                {isSyncedOfficial ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                ) : (
                  <RefreshCw
                    className={`w-3.5 h-3.5 text-amber-300 shrink-0 ${
                      syncStatus === 'syncing' ? 'animate-spin' : ''
                    }`}
                  />
                )}
                <span>
                  {isSyncedOfficial
                    ? `${officialResult?.authorityName} · ${isAr ? 'متزامن مع المرجع الرسمي (AlAdhan)' : 'Official Authority Sync'}`
                    : `${activeMethodLabel} · ${isAr ? 'حساب فلكي محلي' : 'Astronomical Local Calculation'}`}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isAr
                    ? summary.madhab === 'Hanafi'
                      ? 'العصر: الحنفي'
                      : 'العصر: الجمهور'
                    : `Asr: ${summary.madhab}`}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
              <button
                type="button"
                onClick={onOpenLocation}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{isAr ? `المدينة: ${location.city}` : `City: ${location.city}`}</span>
              </button>
              <button
                type="button"
                onClick={() => setUseOfficialSync((v) => !v)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-amber-300/35 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {useOfficialSync
                    ? isAr
                      ? 'المصدر: الهيئات الرسمية'
                      : 'Source: Official Authorities'
                    : isAr
                    ? 'المصدر: فلكي مباشر'
                    : 'Source: Local Astronomical'}
                </span>
              </button>
            </div>
          </div>

          {/* 4-Metric Key Overview Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 pt-2 border-t border-amber-300/20 tabular-nums">
            <div className="rounded-xl bg-black/25 border border-amber-300/20 p-3">
              <div className="text-[11px] text-emerald-100/75">
                {isAr ? '١ رمضان ٢٠٢٧' : '1 Ramadan 2027'}
              </div>
              <div className="text-sm sm:text-base font-bold text-amber-200 mt-0.5">
                {isAr
                  ? `${day1.weekdayAr} ${day1.miladiShortAr}`
                  : `${day1.weekdayEn.slice(0, 3)}, ${day1.miladiShortEn}`}
              </div>
              <div className="text-[11px] text-emerald-100/70 font-mono mt-0.5">
                {isAr
                  ? `فجر ${day1.fajrAr} · مغرب ${day1.maghribAr}`
                  : `Fajr ${day1.fajr} · Iftar ${day1.maghrib}`}
              </div>
            </div>

            <div className="rounded-xl bg-black/25 border border-amber-300/20 p-3">
              <div className="text-[11px] text-emerald-100/75">
                {isAr ? '٢٩ رمضان ٢٠٢٧' : '29 Ramadan 2027'}
              </div>
              <div className="text-sm sm:text-base font-bold text-amber-200 mt-0.5">
                {isAr
                  ? `${day29.weekdayAr} ${day29.miladiShortAr}`
                  : `${day29.weekdayEn.slice(0, 3)}, ${day29.miladiShortEn}`}
              </div>
              <div className="text-[11px] text-emerald-100/70 font-mono mt-0.5">
                {isAr
                  ? `فجر ${day29.fajrAr} · مغرب ${day29.maghribAr}`
                  : `Fajr ${day29.fajr} · Iftar ${day29.maghrib}`}
              </div>
            </div>

            <div className="rounded-xl bg-black/25 border border-amber-300/20 p-3">
              <div className="text-[11px] text-emerald-100/75">
                {isAr ? 'ساعات الصيام' : 'Fasting Window'}
              </div>
              <div className="text-sm sm:text-base font-bold text-white mt-0.5">
                {formatFastRange(summary.minFastMins, isAr)} — {formatFastRange(summary.maxFastMins, isAr)}
              </div>
              <div className="text-[11px] text-emerald-100/70 mt-0.5">
                {isAr ? 'من الفجر حتى أذان المغرب' : 'Fajr to Maghrib duration'}
              </div>
            </div>

            <div className="rounded-xl bg-black/25 border border-amber-300/20 p-3">
              <div className="text-[11px] text-emerald-100/75">
                {isAr ? 'عيد الفطر المتوقع (أم القرى)' : 'Expected Eid al-Fitr'}
              </div>
              <div className="text-sm sm:text-base font-bold text-amber-300 mt-0.5">
                {startOffsetDays === 0
                  ? isAr
                    ? 'الثلاثاء ٩ مارس ٢٠٢٧'
                    : 'Tue, 9 Mar 2027'
                  : startOffsetDays < 0
                  ? isAr
                    ? 'الإثنين ٨ مارس ٢٠٢٧'
                    : 'Mon, 8 Mar 2027'
                  : isAr
                  ? 'الأربعاء ١٠ مارس ٢٠٢٧'
                  : 'Wed, 10 Mar 2027'}
              </div>
              <div className="text-[11px] text-emerald-100/70 mt-0.5">
                {isAr ? 'رهناً بالرؤية الشرعية للهلال' : 'Subject to crescent moon sighting'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Inline Calculation Authority & Madhab Controls */}
      <div className="rounded-2xl bg-[var(--noor-surface-muted)] p-3.5 sm:p-4 border border-[var(--noor-gold-border)]/45 space-y-3 print:hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-7 space-y-1">
            <label className="block text-xs font-bold text-[var(--noor-text)]">
              {isAr ? 'هيئة وطريقة حساب المواقيت (لمطابقة بلدك):' : 'Prayer Calculation Authority:'}
            </label>
            <select
              value={activeCalcMethod}
              onChange={(e) => onUpdateMethod(e.target.value as CalcMethodKey)}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[var(--noor-gold-border)]/60 bg-[var(--noor-surface)] text-xs sm:text-sm font-semibold text-[var(--noor-text)]"
            >
              {calcMethods.map((m) => (
                <option key={m.key} value={m.key}>
                  {isAr ? m.labelAr : m.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-5 space-y-1">
            <div className="text-xs font-bold text-[var(--noor-text)]">
              {isAr ? 'مذهب صلاة العصر:' : 'Asr Juristic School:'}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(['Shafi', 'Hanafi'] as MadhabKey[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdateMadhab(m)}
                  className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                    activeMadhab === m
                      ? 'bg-amber-400 text-emerald-950'
                      : 'bg-[var(--noor-surface)] border border-[var(--noor-gold-border)]/45 text-[var(--noor-text)]'
                  }`}
                >
                  {m === 'Shafi'
                    ? isAr
                      ? 'الجمهور (الشافعي)'
                      : 'Standard (Shafi)'
                    : isAr
                    ? 'الحنفي'
                    : 'Hanafi'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 pt-2 border-t border-[color:var(--noor-gold-border)]/25 text-[11px] sm:text-xs text-[var(--noor-text-muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--noor-gold)] shrink-0 mt-0.5" />
          <span>
            {isAr
              ? 'لماذا قد تختلف الأرقام بين الإمساكيات على Google؟ يعتمد كل موقع على «هيئة حساب» وزوايا فجر وعشاء مختلفة (مثل الهيئة المصرية أو أم القرى أو رابطة العالم الإسلامي أو أوقاف بلدك) أو هامش إمساك (١٠ أو ١٥ دقيقة) أو إحداثيات وسط المدينة مقابل موقعك الدقيق. تأكد من اختيار مدينتك وهيئة الحساب المطابقة لبلدك أعلاه.'
              : 'Why do Google Ramadan charts sometimes differ by a few minutes? Each publisher uses a different Calculation Authority (e.g., Umm al-Qura, Egyptian Survey, MWL, ISNA, or local Ministry adjustments), Shafi vs Hanafi Asr, or 10m vs 15m Imsak buffer. Selecting your city and local authority above aligns Noor with your local mosques.'}
          </span>
        </div>
      </div>

      {/* Filters, Imsak Margin, Sighting Calibration & Export */}
      <div className="space-y-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Ashrah Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', en: 'All 30 Days', ar: 'الشهر كاملاً (٣٠)' },
                { id: 'first10', en: 'First 10 (Mercy)', ar: 'أول ١٠ (الرحمة)' },
                { id: 'middle10', en: 'Middle 10 (Forgiveness)', ar: 'الأوسط (المغفرة)' },
                { id: 'last10', en: 'Last 10 Nights', ar: 'العشر الأواخر' },
                { id: 'odd', en: 'Odd Nights', ar: 'الليالي الوترية' },
              ] as { id: AshrahFilter; en: string; ar: string }[]
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  filter === btn.id ? 'btn-noor-primary' : 'btn-noor-secondary'
                }`}
              >
                {isAr ? btn.ar : btn.en}
              </button>
            ))}
          </div>

          {/* Export / Print */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="btn-noor-secondary min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isAr ? 'تنزيل الجدول (CSV)' : 'Download CSV'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-noor-primary min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isAr ? 'طباعة الإمساكية' : 'Print'}</span>
            </button>
          </div>
        </div>

        {/* Imsak Lead & Moon Sighting Adjustment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[var(--noor-surface-muted)] p-3.5 rounded-2xl border border-[var(--noor-gold-border)]/45">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--noor-text)]">
              {isAr ? 'احتياط وقت الإمساك قبل الفجر:' : 'Imsak Buffer Before Fajr:'}
            </span>
            <div className="flex items-center gap-1">
              {[10, 15, 0].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setImsakLeadMins(mins)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    imsakLeadMins === mins
                      ? 'bg-amber-400 text-emerald-950'
                      : 'bg-[var(--noor-surface)] border border-[var(--noor-gold-border)]/45 text-[var(--noor-text)]'
                  }`}
                >
                  {mins === 0
                    ? isAr
                      ? 'عند الفجر'
                      : 'At Fajr'
                    : isAr
                    ? `${toArabicIndic(mins)} د`
                    : `-${mins}m`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--noor-text)]">
              {isAr ? 'ضبط بداية الشهر (رؤية الهلال):' : 'Ramadan Start (Moon Sighting):'}
            </span>
            <div className="flex items-center gap-1">
              {[
                { offset: -1, ar: '٧ فبراير', en: '7 Feb' },
                { offset: 0, ar: '٨ فبراير (أم القرى)', en: '8 Feb (Umm al-Qura)' },
                { offset: 1, ar: '٩ فبراير', en: '9 Feb' },
              ].map((opt) => (
                <button
                  key={opt.offset}
                  type="button"
                  onClick={() => setStartOffsetDays(opt.offset)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    startOffsetDays === opt.offset
                      ? 'bg-amber-400 text-emerald-950'
                      : 'bg-[var(--noor-surface)] border border-[var(--noor-gold-border)]/45 text-[var(--noor-text)]'
                  }`}
                >
                  {isAr ? opt.ar : opt.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ZakharefDivider />

      {/* Desktop Full 10-Column Editorial Table */}
      <div className="hidden md:block rounded-2xl border border-[var(--noor-gold-border)]/55 overflow-hidden bg-[var(--noor-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full text-xs lg:text-[13px] border-collapse tabular-nums">
            <thead>
              <tr className="bg-[#092e20] text-amber-200 border-b border-[var(--noor-gold-border)]/50">
                <th className="py-3 px-3 text-start font-bold whitespace-nowrap">
                  {isAr ? 'رمضان' : 'Ramadan'}
                </th>
                <th className="py-3 px-3 text-start font-bold whitespace-nowrap">
                  {isAr ? 'اليوم والتاريخ' : 'Day & Miladi'}
                </th>
                <th className="py-3 px-2.5 text-center font-bold whitespace-nowrap text-amber-300">
                  {isAr ? 'الإمساك' : 'Imsak'}
                </th>
                <th className="py-3 px-2.5 text-center font-bold whitespace-nowrap">
                  {isAr ? 'الفجر' : 'Fajr'}
                </th>
                <th className="py-3 px-2.5 text-center font-bold whitespace-nowrap opacity-85">
                  {isAr ? 'الشروق' : 'Sunrise'}
                </th>
                <th className="py-3 px-2.5 text-center font-bold whitespace-nowrap">
                  {isAr ? 'الظهر' : 'Dhuhr'}
                </th>
                <th className="py-3 px-2.5 text-center font-bold whitespace-nowrap">
                  {isAr ? 'العصر' : 'Asr'}
                </th>
                <th className="py-3 px-2.5 text-center font-bold whitespace-nowrap text-amber-300">
                  {isAr ? 'المغرب (الإفطار)' : 'Maghrib (Iftar)'}
                </th>
                <th className="py-3 px-2.5 text-center font-bold whitespace-nowrap">
                  {isAr ? 'العشاء' : 'Isha'}
                </th>
                <th className="py-3 px-3 text-end font-bold whitespace-nowrap">
                  {isAr ? 'مدة الصيام' : 'Fast'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[color:var(--noor-gold-border)]/25">
              {filteredDays.map((day) => {
                const specialTag = getSpecialTag(day);
                const isHighlightedNight = day.isLaylatAlQadr27;
                const isOddNight = day.isOddLastTen && !day.isLaylatAlQadr27;

                return (
                  <tr
                    key={day.ramadanDay}
                    className={`transition-colors ${
                      isHighlightedNight
                        ? 'bg-amber-400/20 dark:bg-amber-400/15 font-semibold'
                        : isOddNight
                        ? 'bg-amber-400/10 dark:bg-amber-400/[0.08]'
                        : day.isFriday
                        ? 'bg-emerald-900/[0.05] dark:bg-emerald-400/[0.06]'
                        : 'hover:bg-[var(--noor-surface-muted)]/75'
                    } ${day.isConditionalDay30 ? 'opacity-80' : ''}`}
                  >
                    <td className="py-3 px-3 font-bold text-[var(--noor-accent)] whitespace-nowrap">
                      <div>
                        {isAr
                          ? `${toArabicIndic(day.ramadanDay)} رمضان`
                          : `${day.ramadanDay} Ramadan`}
                      </div>
                      {specialTag && (
                        <div className="text-[10px] font-semibold text-[var(--noor-gold)] mt-0.5">
                          {specialTag}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-[var(--noor-text)]">
                      <span className="font-semibold">
                        {isAr ? day.weekdayAr : day.weekdayEn.slice(0, 3)}
                      </span>
                      <span className="mx-1.5 opacity-45">·</span>
                      <span className="text-[var(--noor-text-muted)]">
                        {isAr ? day.miladiShortAr : day.miladiShortEn}
                      </span>
                    </td>
                    <td className="py-3 px-2.5 text-center font-mono font-bold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                      {isAr ? day.imsakAr : day.imsak}
                    </td>
                    <td className="py-3 px-2.5 text-center font-mono font-bold text-[var(--noor-text)] whitespace-nowrap">
                      {isAr ? day.fajrAr : day.fajr}
                    </td>
                    <td className="py-3 px-2.5 text-center font-mono text-[var(--noor-text-muted)] whitespace-nowrap">
                      {isAr ? day.sunriseAr : day.sunrise}
                    </td>
                    <td className="py-3 px-2.5 text-center font-mono text-[var(--noor-text)] whitespace-nowrap">
                      {isAr ? day.dhuhrAr : day.dhuhr}
                    </td>
                    <td className="py-3 px-2.5 text-center font-mono text-[var(--noor-text)] whitespace-nowrap">
                      {isAr ? day.asrAr : day.asr}
                    </td>
                    <td className="py-3 px-2.5 text-center font-mono font-bold text-emerald-800 dark:text-amber-200 bg-amber-400/10 whitespace-nowrap">
                      {isAr ? day.maghribAr : day.maghrib}
                    </td>
                    <td className="py-3 px-2.5 text-center font-mono text-[var(--noor-text)] whitespace-nowrap">
                      {isAr ? day.ishaAr : day.isha}
                    </td>
                    <td className="py-3 px-3 text-end font-mono text-[11px] font-semibold text-[var(--noor-text-muted)] whitespace-nowrap">
                      {isAr ? day.fastingDurationAr : day.fastingDurationEn}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Compact Cards (Zero Horizontal Overflow) */}
      <div className="md:hidden space-y-2.5 tabular-nums">
        {filteredDays.map((day) => {
          const specialTag = getSpecialTag(day);
          return (
            <article
              key={day.ramadanDay}
              className={`rounded-2xl border p-3.5 space-y-2.5 ${
                day.isLaylatAlQadr27
                  ? 'border-[var(--noor-gold)] bg-amber-400/15'
                  : day.isOddLastTen
                  ? 'border-[var(--noor-gold-border)]/80 bg-amber-400/[0.07]'
                  : 'border-[var(--noor-gold-border)]/45 bg-[var(--noor-surface-muted)]/60'
              } ${day.isConditionalDay30 ? 'opacity-85' : ''}`}
            >
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-[color:var(--noor-gold-border)]/25">
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[var(--noor-accent)]">
                    {isAr
                      ? `${toArabicIndic(day.ramadanDay)} رمضان ١٤٤٨ هـ`
                      : `${day.ramadanDay} Ramadan 1448 AH`}
                  </div>
                  <div className="text-xs text-[var(--noor-text-muted)]">
                    {isAr
                      ? `${day.weekdayAr} · ${day.miladiShortAr} ٢٠٢٧`
                      : `${day.weekdayEn} · ${day.miladiShortEn} 2027`}
                  </div>
                  {specialTag && (
                    <div className="text-[11px] font-bold text-[var(--noor-gold)] mt-0.5">
                      {specialTag}
                    </div>
                  )}
                </div>
                <div className="text-end shrink-0">
                  <div className="text-[10px] text-[var(--noor-text-muted)]">
                    {isAr ? 'الصيام' : 'Fasting'}
                  </div>
                  <div className="text-xs font-mono font-bold text-[var(--noor-text)]">
                    {isAr ? day.fastingDurationAr : day.fastingDurationEn}
                  </div>
                </div>
              </div>

              {/* Primary Fasting Milestones: Imsak, Fajr, Maghrib (Iftar) */}
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-gold-border)]/35 py-2 px-1.5">
                  <div className="text-[10px] font-bold text-amber-700 dark:text-amber-300">
                    {isAr ? 'الإمساك' : 'Imsak'}
                  </div>
                  <div className="text-xs font-mono font-bold text-[var(--noor-text)] mt-0.5">
                    {isAr ? day.imsakAr : day.imsak}
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-gold-border)]/35 py-2 px-1.5">
                  <div className="text-[10px] font-bold text-[var(--noor-accent)]">
                    {isAr ? 'الفجر' : 'Fajr'}
                  </div>
                  <div className="text-xs font-mono font-bold text-[var(--noor-text)] mt-0.5">
                    {isAr ? day.fajrAr : day.fajr}
                  </div>
                </div>
                <div className="rounded-xl bg-[#092e20] text-white border border-[var(--noor-gold-border)] py-2 px-1.5">
                  <div className="text-[10px] font-bold text-amber-300">
                    {isAr ? 'المغرب (الإفطار)' : 'Iftar'}
                  </div>
                  <div className="text-xs font-mono font-bold mt-0.5">
                    {isAr ? day.maghribAr : day.maghrib}
                  </div>
                </div>
              </div>

              {/* Secondary Prayers: Sunrise, Dhuhr, Asr, Isha */}
              <div className="grid grid-cols-4 gap-1.5 text-center pt-0.5">
                {[
                  { ar: 'الشروق', en: 'Sunrise', val: isAr ? day.sunriseAr : day.sunrise },
                  { ar: 'الظهر', en: 'Dhuhr', val: isAr ? day.dhuhrAr : day.dhuhr },
                  { ar: 'العصر', en: 'Asr', val: isAr ? day.asrAr : day.asr },
                  { ar: 'العشاء', en: 'Isha', val: isAr ? day.ishaAr : day.isha },
                ].map((slot) => (
                  <div key={slot.en} className="rounded-lg bg-[var(--noor-surface)]/70 py-1.5 px-1">
                    <div className="text-[10px] text-[var(--noor-text-muted)]">
                      {isAr ? slot.ar : slot.en}
                    </div>
                    <div className="text-[11px] font-mono font-semibold text-[var(--noor-text)] mt-0.5">
                      {slot.val}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {/* Explanatory Note & Authentic Ramadan Duas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div className="rounded-2xl border border-[var(--noor-gold-border)]/45 bg-[var(--noor-surface-muted)]/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--noor-accent)]">
            <Sun className="w-4 h-4 text-[var(--noor-gold)] shrink-0" />
            <span>
              {isAr ? 'الفرق بين وقت الإمساك وأذان الفجر' : 'Understanding Imsak vs Fajr'}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[var(--noor-text-muted)]">
            {isAr
              ? `وقت الإمساك (${imsakLeadMins} دقائق قبل الفجر) هو تنبيه احتياطي للاستعداد والكف عن الطعام والشراب قبل دخول وقت الفجر الصادق، بينما يبدأ الصيام شرعاً بطلوع الفجر الصادق (أذان الفجر) وينتهي بغروب الشمس (أذان المغرب).`
              : `Imsak (${imsakLeadMins} minutes before Fajr) is a cautionary buffer to finish Suhoor peacefully. Legally, the fast begins at true dawn (Fajr Adhan) and ends at sunset (Maghrib Adhan).`}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--noor-gold-border)]/45 bg-[var(--noor-surface-muted)]/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--noor-accent)]">
            <Calendar className="w-4 h-4 text-[var(--noor-gold)] shrink-0" />
            <span>{isAr ? 'من أدعية الإفطار وليلة القدر' : 'Authentic Ramadan Supplications'}</span>
          </div>
          <p dir="rtl" className="text-right font-serif text-base leading-loose text-[var(--noor-text)]">
            «ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ»
          </p>
          <p className="text-[11px] text-[var(--noor-text-muted)] leading-relaxed">
            {isAr
              ? 'ودعاء العشر الأواخر: «اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي».'
              : 'Iftar Dua (Abu Dawud): "Thirst is gone, the veins are quenched, and the reward is confirmed, if Allah wills."'}
          </p>
        </div>
      </div>
    </IslamicPageFrame>
  );
}
