import React from 'react';
import { Check, Sparkles, Target, ArrowRight } from 'lucide-react';
import { ObligatoryPrayerKey, PrayerScheduleKey } from '../utils/prayerEngine';
import { Language } from '../types';
import { CornerZakharefSVG } from './IslamicOrnament';

interface Props {
  lang: Language;
  todayPrayers: Record<ObligatoryPrayerKey, boolean>;
  onTogglePrayer: (key: ObligatoryPrayerKey) => void;
  nextPrayerKey: PrayerScheduleKey;
  khatmahPages: number;
  khatmahPct: number;
  onOpenKhatmah: () => void;
  onOpenAthkar: () => void;
  prayerNames: Record<ObligatoryPrayerKey, string>;
}

const OBLIGATORY_KEYS: ObligatoryPrayerKey[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export default function DailyTimelineCard({
  lang,
  todayPrayers,
  onTogglePrayer,
  nextPrayerKey,
  khatmahPages,
  khatmahPct,
  onOpenKhatmah,
  onOpenAthkar,
  prayerNames,
}: Props) {
  const isAr = lang === 'ar';
  const doneCount = OBLIGATORY_KEYS.filter((k) => todayPrayers[k]).length;
  const railProgressPct = (doneCount / 5) * 100;

  let dhikrPrompt = {
    titleEn: 'Evening Athkar & Protection',
    titleAr: 'أذكار المساء والتحصين',
    subEn: 'Recommended between Asr & sunset',
    subAr: 'يُستحب قراءتها بين العصر والمغرب',
  };

  if (nextPrayerKey === 'Dhuhr' || nextPrayerKey === 'Sunrise') {
    dhikrPrompt = {
      titleEn: 'Morning Athkar & Duha',
      titleAr: 'أذكار الصباح والاستفتاح',
      subEn: 'Start your morning in remembrance',
      subAr: 'حصن يومك بأذكار الصباح المأثورة',
    };
  } else if (nextPrayerKey === 'Asr') {
    dhikrPrompt = {
      titleEn: 'Midday Tasbih & Istighfar',
      titleAr: 'التسبيح والاستغفار اليومي',
      subEn: 'Quiet remembrance between Dhuhr & Asr',
      subAr: 'جدّد ذكرك لله بين الظهر والعصر',
    };
  } else if (nextPrayerKey === 'Fajr') {
    dhikrPrompt = {
      titleEn: 'Sleep Athkar & Night Peace',
      titleAr: 'أذكار النوم والوتر',
      subEn: 'Close the night with Surah Al-Mulk',
      subAr: 'اختم يومك بأذكار النوم والسكينة',
    };
  }

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (Math.min(100, khatmahPct) / 100) * circumference;

  return (
    <section className="noor-zakharef-frame relative rounded-[26px] overflow-hidden">
      <div
        className="pointer-events-none absolute inset-[6px] rounded-[20px] border border-[var(--noor-gold-border)] opacity-55"
        aria-hidden="true"
      />
      <CornerZakharefSVG
        position="tl"
        className="absolute top-[6px] left-[6px] w-8 h-8 text-[var(--noor-gold)] opacity-75"
      />
      <CornerZakharefSVG
        position="tr"
        className="absolute top-[6px] right-[6px] w-8 h-8 text-[var(--noor-gold)] opacity-75"
      />
      <CornerZakharefSVG
        position="bl"
        className="absolute bottom-[6px] left-[6px] w-8 h-8 text-[var(--noor-gold)] opacity-75"
      />
      <CornerZakharefSVG
        position="br"
        className="absolute bottom-[6px] right-[6px] w-8 h-8 text-[var(--noor-gold)] opacity-75"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Connected 5-Prayer Milestone Rail */}
        <div className="lg:col-span-6 p-4 sm:p-6 md:p-7 space-y-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-editorial text-lg font-bold text-[var(--noor-text)]">
              {isAr ? 'متابعة الصلوات الخمس اليوم' : 'Today’s Prayer Flow'}
            </h2>
            <span className="text-xs font-mono font-bold text-[var(--noor-gold)] tabular-nums">
              {doneCount}/5 {isAr ? 'مكتملة' : 'Prayed'}
            </span>
          </div>

          <div className="relative pt-1">
            <div
              className="hidden sm:block absolute top-[23px] inset-x-8 h-[2px] bg-[var(--noor-hairline-strong)] rounded-full overflow-hidden pointer-events-none"
              aria-hidden="true"
            >
              <div
                className="h-full bg-gradient-to-r from-[var(--noor-accent)] to-[var(--noor-gold)] transition-all duration-300"
                style={{ width: `${railProgressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-5 gap-1 sm:gap-1.5 relative z-10">
              {OBLIGATORY_KEYS.map((pKey) => {
                const checked = !!todayPrayers[pKey];
                return (
                  <button
                    key={pKey}
                    type="button"
                    onClick={() => onTogglePrayer(pKey)}
                    aria-pressed={checked}
                    className="group min-h-[58px] px-0.5 sm:px-1 py-1.5 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center transition-all hover:bg-[var(--noor-surface-muted)] active:scale-[0.96]"
                  >
                    <span
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all border ${
                        checked
                          ? 'bg-[var(--noor-accent)] border-[var(--noor-gold)] text-[var(--noor-accent-contrast)] shadow-sm'
                          : 'bg-[var(--noor-surface)] border-[var(--noor-gold-border)] text-transparent group-hover:border-[var(--noor-gold)]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.6]" />
                    </span>
                    <span
                      className={`text-[10px] sm:text-[11px] leading-tight truncate w-full transition-colors ${
                        checked
                          ? 'font-bold text-[var(--noor-accent)]'
                          : 'font-medium text-[var(--noor-text-muted)]'
                      }`}
                    >
                      {prayerNames[pKey]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Open Hairline-Divided Khatmah & Contextual Dhikr Actions */}
        <div className="lg:col-span-6 border-t lg:border-t-0 lg:border-s border-[var(--noor-gold-border)]/45 grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[color:var(--noor-gold-border)]/35">
          <button
            type="button"
            onClick={onOpenKhatmah}
            className="p-4 sm:p-6 flex items-center gap-3.5 text-start hover:bg-[var(--noor-surface-muted)]/75 transition-colors active:scale-[0.99]"
          >
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 50 50" aria-hidden="true">
                <circle
                  cx="25"
                  cy="25"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  className="text-[var(--noor-hairline-strong)]"
                />
                <circle
                  cx="25"
                  cy="25"
                  r={radius}
                  fill="none"
                  stroke="var(--noor-gold)"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <Target className="w-4 h-4 absolute text-[var(--noor-accent)]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[var(--noor-text)] truncate">
                {isAr ? 'تقدم الختمة' : 'Khatmah Progress'}
              </div>
              <div className="text-xs font-mono text-[var(--noor-text-muted)] tabular-nums mt-1">
                {khatmahPct}% · {khatmahPages}/604
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenAthkar}
            className="p-6 flex items-center justify-between gap-3 text-start hover:bg-[var(--noor-surface-muted)]/75 transition-colors active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-full border border-[var(--noor-gold-border)] bg-[var(--noor-surface-muted)] text-[var(--noor-gold)] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--noor-text)] truncate">
                  {isAr ? dhikrPrompt.titleAr : dhikrPrompt.titleEn}
                </div>
                <div className="text-[11px] text-[var(--noor-text-muted)] truncate mt-1">
                  {isAr ? dhikrPrompt.subAr : dhikrPrompt.subEn}
                </div>
              </div>
            </div>
            <ArrowRight
              className={`w-4 h-4 text-[var(--noor-gold)] shrink-0 ${
                isAr ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>
    </section>
  );
}
