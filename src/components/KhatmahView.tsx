import React, { useState, useEffect } from 'react';
import { BookOpen, RotateCcw, CheckCircle2 } from 'lucide-react';
import { Language } from '../types';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider } from './IslamicOrnament';

interface Props {
  lang: Language;
  onOpenQuranSurah: (surah: number) => void;
  onBack: () => void;
}

const TOTAL_MUSHAF_PAGES = 604;
const TOTAL_JUZ = 30;
const STORAGE_KEY = 'noor_khatmah_state';

// Starting Surah number for each Juz (1..30)
const JUZ_START_SURAH: number[] = [
  1, 2, 2, 3, 4, 4, 5, 6, 7, 8,
  9, 11, 12, 15, 17, 18, 21, 23, 25, 27,
  29, 33, 36, 39, 41, 46, 51, 58, 67, 78,
];

interface KhatmahState {
  targetDays: number;
  pagesCompleted: number;
  startedAt: string;
}

export default function KhatmahView({ lang, onOpenQuranSurah, onBack }: Props) {
  const isAr = lang === 'ar';
  const [state, setState] = useState<KhatmahState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      targetDays: 30,
      pagesCompleted: 0,
      startedAt: new Date().toISOString().slice(0, 10),
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const dailyPages = Math.ceil(TOTAL_MUSHAF_PAGES / Math.max(1, state.targetDays));
  const pagesPerPrayer = (dailyPages / 5).toFixed(1);
  const progressPct = Math.min(100, Math.round((state.pagesCompleted / TOTAL_MUSHAF_PAGES) * 100));
  const currentJuz = Math.min(TOTAL_JUZ, Math.floor((state.pagesCompleted / TOTAL_MUSHAF_PAGES) * TOTAL_JUZ) + 1);
  const remainingPages = Math.max(0, TOTAL_MUSHAF_PAGES - state.pagesCompleted);
  const estimatedDaysLeft = Math.ceil(remainingPages / dailyPages);

  const addPages = (delta: number) => {
    setState((prev) => ({
      ...prev,
      pagesCompleted: Math.max(0, Math.min(TOTAL_MUSHAF_PAGES, prev.pagesCompleted + delta)),
    }));
  };

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع للرئيسية' : 'Back to Home'}
      title={isAr ? 'خطة ختم القرآن الكريم' : 'Quran Khatmah Planner'}
      subtitle={isAr ? `${TOTAL_MUSHAF_PAGES} صفحة · ٣٠ جزءاً · متابعة يومية ميسرة` : '604 Mushaf Pages · 30 Juz Milestone Planner'}
      patternId="khatmah-zakharef"
      className="animate-fadeIn"
    >
      {/* Plan Duration Selector */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-[var(--noor-text-muted)]">
          {isAr ? 'اختر مدة الختمة (عدد الأيام):' : 'Select Completion Goal (Days):'}
        </div>
        <div className="flex flex-wrap gap-2">
          {[15, 30, 45, 60, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setState((prev) => ({ ...prev, targetDays: d }))}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition-all tabular-nums ${
                state.targetDays === d ? 'btn-noor-primary' : 'btn-noor-secondary'
              }`}
            >
              {d} {isAr ? 'يوماً' : 'Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Progress & Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative p-5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] space-y-1 overflow-hidden">
          <CornerZakharefSVG position="top-right" className="w-6 h-6 opacity-55" />
          <div className="text-xs font-semibold text-[var(--noor-text-muted)]">
            {isAr ? 'الورد اليومي المطلوب' : 'Daily Reading Target'}
          </div>
          <div className="font-editorial text-2xl font-extrabold tabular-nums text-[var(--noor-accent)]">
            {dailyPages} {isAr ? 'صفحة / يوم' : 'Pages / Day'}
          </div>
          <div className="text-xs text-[var(--noor-text-muted)] tabular-nums">
            ≈ {pagesPerPrayer} {isAr ? 'صفحة بعد كل صلاة' : 'pages after each prayer'}
          </div>
        </div>

        <div className="relative p-5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] space-y-1 overflow-hidden">
          <CornerZakharefSVG position="top-right" className="w-6 h-6 opacity-55" />
          <div className="text-xs font-semibold text-[var(--noor-text-muted)]">
            {isAr ? 'إجمالي الإنجاز' : 'Overall Progress'}
          </div>
          <div className="font-editorial text-2xl font-extrabold tabular-nums text-[var(--noor-accent)]">
            {state.pagesCompleted} / {TOTAL_MUSHAF_PAGES}
          </div>
          <div className="text-xs text-[var(--noor-text-muted)] tabular-nums">
            {progressPct}% · {isAr ? `الجزء ${currentJuz} من ٣٠` : `Juz ${currentJuz} of 30`}
          </div>
        </div>

        <div className="relative p-5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] space-y-1 overflow-hidden">
          <CornerZakharefSVG position="top-right" className="w-6 h-6 opacity-55" />
          <div className="text-xs font-semibold text-[var(--noor-text-muted)]">
            {isAr ? 'المتبقي للختمة' : 'Remaining to Complete'}
          </div>
          <div className="font-editorial text-2xl font-extrabold tabular-nums text-[var(--noor-accent)]">
            {remainingPages} {isAr ? 'صفحة' : 'Pages'}
          </div>
          <div className="text-xs text-[var(--noor-text-muted)] tabular-nums">
            {remainingPages === 0
              ? isAr
                ? 'مبارك إتمام الختمة!'
                : 'Khatmah Completed!'
              : isAr
              ? `حوالي ${estimatedDaysLeft} يوماً متبقياً`
              : `~${estimatedDaysLeft} days remaining`}
          </div>
        </div>
      </div>

      {/* Visual Progress Bar */}
      <div className="space-y-2">
        <div className="h-3 w-full rounded-full bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[var(--noor-accent)] to-[var(--noor-gold)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap gap-2">
          {[
            { delta: 1, labelEn: '+1 Page', labelAr: '+١ صفحة' },
            { delta: 4, labelEn: '+4 Pages (Rub’)', labelAr: '+٤ صفحات (ربع)' },
            { delta: dailyPages, labelEn: `+${dailyPages} (Daily Goal)`, labelAr: `+${dailyPages} (ورد اليوم)` },
            { delta: -1, labelEn: '-1', labelAr: '-١' },
          ].map((btn) => (
            <button
              key={btn.labelEn}
              type="button"
              onClick={() => addPages(btn.delta)}
              className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs transition-all ${
                btn.delta === dailyPages
                  ? 'bg-amber-400 hover:bg-amber-300 text-emerald-950 border border-amber-500 shadow-sm'
                  : 'btn-noor-secondary'
              }`}
            >
              {isAr ? btn.labelAr : btn.labelEn}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenQuranSurah(JUZ_START_SURAH[currentJuz - 1] || 1)}
            className="btn-noor-primary min-h-[44px] px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            <span>{isAr ? `قراءة الجزء ${currentJuz}` : `Read Juz ${currentJuz}`}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setState((prev) => ({
                ...prev,
                pagesCompleted: 0,
                startedAt: new Date().toISOString().slice(0, 10),
              }))
            }
            className="btn-noor-secondary min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
          </button>
        </div>
      </div>

      <ZakharefDivider />

      {/* 30 Juz Overview Grid */}
      <div className="space-y-3">
        <div className="text-xs font-bold text-[var(--noor-gold)]">
          {isAr ? 'خريطة الأجزاء (٣٠ جزءاً)' : '30 Juz Milestone Map'}
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {Array.from({ length: 30 }, (_, idx) => {
            const juzNum = idx + 1;
            const juzEndPage = Math.round((juzNum / 30) * TOTAL_MUSHAF_PAGES);
            const completed = state.pagesCompleted >= juzEndPage;
            return (
              <button
                key={juzNum}
                type="button"
                onClick={() => onOpenQuranSurah(JUZ_START_SURAH[idx] || 1)}
                className={`min-h-[42px] rounded-xl text-xs font-bold flex items-center justify-center gap-1 tabular-nums transition-all ${
                  completed
                    ? 'btn-noor-primary'
                    : juzNum === currentJuz
                    ? 'bg-amber-400 text-emerald-950 border border-amber-500 shadow-sm'
                    : 'btn-noor-secondary'
                }`}
              >
                {completed && <CheckCircle2 className="w-3 h-3" />}
                <span>{juzNum}</span>
              </button>
            );
          })}
        </div>
      </div>
    </IslamicPageFrame>
  );
}
