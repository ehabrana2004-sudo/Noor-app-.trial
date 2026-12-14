import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getHijriFormatted,
  getHijriParts,
  HIJRI_MONTHS_AR,
  HIJRI_MONTHS_EN,
  hijriToGregorian,
} from '../utils/prayerEngine';
import { Language } from '../types';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider } from './IslamicOrnament';

interface Props {
  lang: Language;
  onBack: () => void;
  onOpenRamadanImsakiyah?: () => void;
}

const ISLAMIC_EVENTS: Record<string, { en: string; ar: string }> = {
  '1-1': { en: 'Islamic New Year (1 Muharram)', ar: 'رأس السنة الهجرية (١ محرم)' },
  '1-10': { en: 'Day of Ashura (10 Muharram)', ar: 'يوم عاشوراء (١٠ محرم)' },
  '3-12': { en: "Mawlid al-Nabi (12 Rabi' al-Awwal)", ar: 'المولد النبوي الشريف' },
  '7-27': { en: "Al-Isra wal-Mi'raj (27 Rajab)", ar: 'الإسراء والمعراج (٢٧ رجب)' },
  '9-1': { en: 'Start of Ramadan (1 Ramadan)', ar: 'بداية شهر رمضان المبارك' },
  '9-27': { en: 'Laylat al-Qadr (27 Ramadan)', ar: 'ليلة القدر المباركة' },
  '10-1': { en: 'Eid al-Fitr (1 Shawwal)', ar: 'عيد الفطر المبارك' },
  '12-9': { en: 'Day of Arafah (9 Dhul-Hijjah)', ar: 'يوم عرفة (٩ ذو الحجة)' },
  '12-10': { en: 'Eid al-Adha (10 Dhul-Hijjah)', ar: 'عيد الأضحى المبارك' },
};

export default function CalendarView({ lang, onBack, onOpenRamadanImsakiyah }: Props) {
  const isAr = lang === 'ar';
  const today = new Date();
  const [viewYear, setViewYear] = useState<number>(today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth()); // 0..11
  const [selectedDate, setSelectedDate] = useState<Date>(today);

  // Bidirectional Date Converter state
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;
  const todayHijri = getHijriParts(today, lang);
  const [convMode, setConvMode] = useState<'m2h' | 'h2m'>('m2h');
  const [miladiInput, setMiladiInput] = useState<string>(todayIso);
  const [hijriDayIn, setHijriDayIn] = useState<number>(todayHijri.dayNum);
  const [hijriMonthIn, setHijriMonthIn] = useState<number>(todayHijri.monthNum);
  const [hijriYearIn, setHijriYearIn] = useState<number>(todayHijri.yearNum);

  const m2hDate = useMemo(() => {
    const parts = miladiInput.split('-').map(Number);
    if (parts.length === 3 && parts[0] >= 1900 && parts[0] <= 2100 && parts[1] >= 1 && parts[2] >= 1) {
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    return today;
  }, [miladiInput]);

  const h2mDate = useMemo(
    () => hijriToGregorian(hijriYearIn || 1448, hijriMonthIn || 1, hijriDayIn || 1),
    [hijriYearIn, hijriMonthIn, hijriDayIn]
  );

  const jumpCalendarTo = (target: Date) => {
    setViewYear(target.getFullYear());
    setViewMonth(target.getMonth());
    setSelectedDate(target);
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const startWeekday = firstDayOfMonth.getDay(); // 0=Sun..6=Sat

  const miladiMonthLabel = new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(firstDayOfMonth);

  const hijriStart = getHijriParts(firstDayOfMonth, lang);
  const hijriEnd = getHijriParts(new Date(viewYear, viewMonth, daysInMonth), lang);
  const hijriSpanLabel =
    hijriStart.month === hijriEnd.month
      ? `${hijriStart.month} ${hijriStart.year}`
      : `${hijriStart.month} — ${hijriEnd.month} ${hijriEnd.year}`;

  const weekdays = isAr
    ? ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedHijri = getHijriParts(selectedDate, lang);
  const eventMatch = ISLAMIC_EVENTS[`${selectedHijri.monthNum}-${selectedHijri.dayNum}`];

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(viewYear, viewMonth, d));

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'التقويم الهجري والميلادي' : 'Hijri & Miladi Calendar'}
      subtitle={
        isAr
          ? 'تقويم أم القرى بالأسماء الهجرية المعتمدة والمناسبات الإسلامية'
          : 'Synchronized Islamic Lunar Hijri & Gregorian dates with key sacred occasions'
      }
      patternId="calendar-zakharef"
      className="animate-fadeIn"
    >
      {/* Selected Day Dual Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        <div className="relative p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#072419] to-[#0f3e2b] text-white border-2 border-[var(--noor-gold-border)] space-y-1 overflow-hidden">
          <CornerZakharefSVG position="top-right" className="w-7 h-7 opacity-75" />
          <CornerZakharefSVG position="bottom-left" className="w-7 h-7 opacity-65" />
          <div className="relative z-10 text-xs font-bold text-amber-300 uppercase">
            {isAr ? 'التاريخ الهجري (أم القرى)' : 'Hijri Date (Umm al-Qura)'}
          </div>
          <div className="relative z-10 text-base sm:text-lg font-bold font-serif">
            {getHijriFormatted(selectedDate, lang)}
          </div>
        </div>
        <div className="relative p-4 sm:p-5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] space-y-1 overflow-hidden">
          <CornerZakharefSVG position="top-right" className="w-6 h-6 opacity-50" />
          <div className="relative z-10 text-xs font-bold text-[var(--noor-gold)] uppercase">
            {isAr ? 'التاريخ الميلادي' : 'Miladi (Gregorian) Date'}
          </div>
          <div className="relative z-10 text-base sm:text-lg font-bold text-[var(--noor-text)]">
            {new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }).format(selectedDate)}
          </div>
        </div>
      </div>

      {eventMatch && (
        <div className="p-3.5 rounded-xl bg-amber-400/20 border border-[var(--noor-gold-border)] text-[var(--noor-text)] text-sm font-bold text-center">
          🌙 {isAr ? eventMatch.ar : eventMatch.en}
        </div>
      )}

      {onOpenRamadanImsakiyah && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/60 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-bold text-sm text-[var(--noor-accent)]">
              {isAr ? 'إمساكية رمضان ٢٠٢٧ (١٤٤٨ هـ)' : 'Ramadan 2027 Imsakiyah (1448 AH)'}
            </div>
            <div className="text-xs text-[var(--noor-text-muted)]">
              {isAr
                ? 'مواقيت الإمساك والفجر والإفطار والصلوات الخمس لرمضان كاملاً حسب مدينتك'
                : 'Complete 30-day Suhoor, Imsak, Iftar & prayer times calculated for your city'}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenRamadanImsakiyah}
            className="btn-noor-primary min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap"
          >
            {isAr ? 'عرض إمساكية رمضان ٢٠٢٧' : 'Open Ramadan 2027 Schedule'}
          </button>
        </div>
      )}

      {/* Month Switcher */}
      <div className="flex items-center justify-between gap-2 bg-[var(--noor-surface-muted)] p-2.5 sm:p-3 rounded-2xl border border-[var(--noor-gold-border)]">
        <button
          type="button"
          onClick={goPrevMonth}
          className="btn-noor-secondary min-h-[38px] min-w-[38px] p-2 rounded-xl flex items-center justify-center shrink-0"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 rtl:rotate-180" />
        </button>
        <div className="text-center min-w-0">
          <div className="font-bold text-sm sm:text-base text-[var(--noor-text)] truncate">{miladiMonthLabel}</div>
          <div className="text-[11px] sm:text-xs text-[var(--noor-gold)] font-semibold truncate">{hijriSpanLabel}</div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setViewYear(today.getFullYear());
              setViewMonth(today.getMonth());
              setSelectedDate(today);
            }}
            className="btn-noor-primary min-h-[38px] px-2.5 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold"
          >
            {isAr ? 'اليوم' : 'Today'}
          </button>
          <button
            type="button"
            onClick={goNextMonth}
            className="btn-noor-secondary min-h-[38px] min-w-[38px] p-2 rounded-xl flex items-center justify-center"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <ZakharefDivider />

      {/* Dual Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {weekdays.map((w) => (
          <div key={w} className="text-center text-[10px] sm:text-xs font-bold text-[var(--noor-text-muted)] py-1">
            {w}
          </div>
        ))}
        {cells.map((dateObj, idx) => {
          if (!dateObj) return <div key={`empty-${idx}`} />;
          const isToday =
            dateObj.getDate() === today.getDate() &&
            dateObj.getMonth() === today.getMonth() &&
            dateObj.getFullYear() === today.getFullYear();
          const isSelected =
            dateObj.getDate() === selectedDate.getDate() &&
            dateObj.getMonth() === selectedDate.getMonth() &&
            dateObj.getFullYear() === selectedDate.getFullYear();
          const hParts = getHijriParts(dateObj, lang);
          const shortHijriMonth = isAr
            ? hParts.month.split(' ')[0]
            : hParts.month.slice(0, 3);

          return (
            <button
              key={dateObj.toISOString()}
              type="button"
              onClick={() => setSelectedDate(dateObj)}
              className={`p-1 sm:p-2 rounded-xl text-center flex flex-col items-center justify-between min-h-[52px] sm:min-h-[62px] transition-all tabular-nums ${
                isSelected
                  ? 'btn-noor-primary shadow-md'
                  : isToday
                  ? 'bg-amber-400/25 border-2 border-[var(--noor-gold-border)] text-[var(--noor-text)] font-bold'
                  : 'btn-noor-secondary'
              }`}
            >
              <span className="text-xs sm:text-sm font-bold">{dateObj.getDate()}</span>
              <span
                className={`text-[9px] sm:text-[10px] leading-tight truncate max-w-full ${
                  isSelected ? 'text-amber-200 dark:text-emerald-950 font-semibold' : 'text-[var(--noor-gold)]'
                }`}
              >
                {hParts.day} {shortHijriMonth}
              </span>
            </button>
          );
        })}
      </div>

      <ZakharefDivider />

      {/* Bidirectional Hijri <-> Miladi Date Converter */}
      <section className="rounded-2xl bg-[var(--noor-surface-muted)]/70 border border-[var(--noor-gold-border)]/55 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-[var(--noor-accent)]">
              {isAr ? 'محوّل التاريخ (هجري ⇄ ميلادي)' : 'Hijri ⇄ Miladi Date Converter'}
            </h3>
            <p className="text-xs text-[var(--noor-text-muted)]">
              {isAr
                ? 'حوّل أي تاريخ ميلادي أو هجري (مثل تاريخ الميلاد أو المناسبات) بدقة تقويم أم القرى'
                : 'Convert any past or future date between Gregorian and Islamic Umm al-Qura'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConvMode('m2h')}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                convMode === 'm2h' ? 'btn-noor-primary' : 'btn-noor-secondary'
              }`}
            >
              {isAr ? 'ميلادي ← هجري' : 'Miladi → Hijri'}
            </button>
            <button
              type="button"
              onClick={() => setConvMode('h2m')}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                convMode === 'h2m' ? 'btn-noor-primary' : 'btn-noor-secondary'
              }`}
            >
              {isAr ? 'هجري ← ميلادي' : 'Hijri → Miladi'}
            </button>
          </div>
        </div>

        {convMode === 'm2h' ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 space-y-1">
              <label className="text-xs font-bold text-[var(--noor-text)] block">
                {isAr ? 'اختر التاريخ الميلادي:' : 'Select Miladi Date:'}
              </label>
              <input
                type="date"
                value={miladiInput}
                min="1900-01-01"
                max="2100-12-31"
                onChange={(e) => setMiladiInput(e.target.value)}
                className="noor-input w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-semibold tabular-nums"
              />
            </div>
            <div className="hidden md:flex md:col-span-1 justify-center">
              <ArrowLeftRight className="w-4 h-4 text-[var(--noor-gold)]" />
            </div>
            <div className="md:col-span-6 p-3.5 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-gold-border)]/45 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[var(--noor-gold)]">
                  {isAr ? 'الموافق هجرياً (أم القرى)' : 'Corresponding Hijri Date'}
                </div>
                <div className="font-serif text-base sm:text-lg font-bold text-[var(--noor-text)]">
                  {getHijriFormatted(m2hDate, lang)}
                </div>
                <div className="text-[11px] text-[var(--noor-text-muted)]">
                  {new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', { weekday: 'long' }).format(m2hDate)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => jumpCalendarTo(m2hDate)}
                className="btn-noor-secondary min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap"
              >
                {isAr ? 'عرض في التقويم' : 'Show on Grid'}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-6 grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[var(--noor-text)] block">
                  {isAr ? 'اليوم' : 'Day'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={hijriDayIn}
                  onChange={(e) => setHijriDayIn(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
                  className="noor-input w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-bold tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[var(--noor-text)] block">
                  {isAr ? 'الشهر الهجري' : 'Hijri Month'}
                </label>
                <select
                  value={hijriMonthIn}
                  onChange={(e) => setHijriMonthIn(Number(e.target.value))}
                  className="noor-input w-full min-h-[42px] px-2 py-2 rounded-xl text-xs sm:text-sm font-semibold"
                >
                  {(isAr ? HIJRI_MONTHS_AR : HIJRI_MONTHS_EN).map((mName, idx) => (
                    <option key={mName} value={idx + 1}>
                      {idx + 1}. {mName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[var(--noor-text)] block">
                  {isAr ? 'السنة الهجرية' : 'Hijri Year'}
                </label>
                <input
                  type="number"
                  min={1300}
                  max={1600}
                  value={hijriYearIn}
                  onChange={(e) => setHijriYearIn(Math.max(1300, Math.min(1600, Number(e.target.value) || 1448)))}
                  className="noor-input w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-bold tabular-nums"
                />
              </div>
            </div>
            <div className="md:col-span-6 p-3.5 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-gold-border)]/45 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[var(--noor-gold)]">
                  {isAr ? 'الموافق ميلادياً' : 'Corresponding Miladi Date'}
                </div>
                <div className="text-base sm:text-lg font-bold text-[var(--noor-text)]">
                  {new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  }).format(h2mDate)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => jumpCalendarTo(h2mDate)}
                className="btn-noor-secondary min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap"
              >
                {isAr ? 'عرض في التقويم' : 'Show on Grid'}
              </button>
            </div>
          </div>
        )}
      </section>
    </IslamicPageFrame>
  );
}
