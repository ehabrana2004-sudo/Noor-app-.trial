import React from 'react';
import { Play, Pause, SkipBack, SkipForward, X, Volume2 } from 'lucide-react';
import { ALL_114_SURAHS } from '../data/surahs114';
import { useQuranAudio } from '../context/QuranAudioContext';
import { Language } from '../types';

interface Props {
  lang: Language;
  onOpenPlayer: () => void;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function MiniAudioPlayer({ lang, onOpenPlayer }: Props) {
  const isAr = lang === 'ar';
  const {
    hasActiveSession,
    selectedReciter,
    surahNum,
    isPlaying,
    isLoading,
    duration,
    currentTime,
    togglePlayPause,
    nextSurah,
    prevSurah,
    closePlayer,
  } = useQuranAudio();

  if (!hasActiveSession) return null;

  const surah = ALL_114_SURAHS.find((s) => s.number === surahNum) || ALL_114_SURAHS[0];
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className="fixed bottom-[calc(64px+env(safe-area-inset-bottom))] lg:bottom-5 inset-x-3 lg:inset-x-auto lg:end-6 lg:w-[420px] z-30 rounded-2xl noor-glass border-2 border-[var(--noor-gold-border)] shadow-2xl overflow-hidden animate-fadeIn"
      role="region"
      aria-label={isAr ? 'مشغل القرآن المصغر' : 'Persistent Quran Audio Bar'}
    >
      <div className="h-[3px] w-full bg-[var(--noor-surface-muted)]">
        <div
          className="h-full bg-gradient-to-r from-[var(--noor-accent)] to-[var(--noor-gold)] transition-all duration-150"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="px-3.5 py-2 flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onOpenPlayer}
          className="flex items-center gap-2.5 min-w-0 text-start flex-1"
        >
          <span className="w-9 h-9 rounded-xl btn-noor-primary flex items-center justify-center shrink-0">
            {isPlaying ? (
              <span className="flex items-end gap-[2px] h-3.5" aria-hidden="true">
                <span className="w-[2.5px] bg-current rounded-full animate-[pulse_0.8s_ease-in-out_infinite] h-2" />
                <span className="w-[2.5px] bg-current rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-3.5" />
                <span className="w-[2.5px] bg-current rounded-full animate-[pulse_0.9s_ease-in-out_infinite] h-2.5" />
              </span>
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[var(--noor-text)] truncate">
              {surah.number}. {isAr ? surah.name : surah.englishName}
            </div>
            <div className="text-[11px] text-[var(--noor-text-muted)] truncate tabular-nums">
              {isAr ? selectedReciter.nameAr : selectedReciter.nameEn} · {formatClock(currentTime)}
              {duration > 0 ? ` / ${formatClock(duration)}` : ''}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={prevSurah}
            disabled={surahNum <= 1}
            className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center text-[var(--noor-text)] hover:bg-[var(--noor-surface-muted)] disabled:opacity-35"
            aria-label={isAr ? 'السورة السابقة' : 'Previous Surah'}
          >
            <SkipBack className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={togglePlayPause}
            className="btn-noor-primary min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center"
            aria-label={isPlaying ? (isAr ? 'إيقاف مؤقت' : 'Pause') : isAr ? 'تشغيل' : 'Play'}
          >
            {isLoading ? (
              <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={nextSurah}
            disabled={surahNum >= 114}
            className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center text-[var(--noor-text)] hover:bg-[var(--noor-surface-muted)] disabled:opacity-35"
            aria-label={isAr ? 'السورة التالية' : 'Next Surah'}
          >
            <SkipForward className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={closePlayer}
            className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center text-[var(--noor-text-muted)] hover:text-[var(--noor-text)]"
            aria-label={isAr ? 'إغلاق المشغل' : 'Close Player'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
