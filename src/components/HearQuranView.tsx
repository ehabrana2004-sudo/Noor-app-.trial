import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Download,
  SkipBack,
  SkipForward,
  CheckCircle2,
  Play,
  Pause,
  ChevronDown,
  Search,
  BookOpen,
} from 'lucide-react';
import { ALL_114_SURAHS } from '../data/surahs114';
import { useQuranAudio } from '../context/QuranAudioContext';
import { Language } from '../types';
import { CornerZakharefSVG, IslamicPageFrame, ZakharefDivider, toArabicIndic } from './IslamicOrnament';

interface Props {
  lang: Language;
  onBack: () => void;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function HearQuranView({ lang, onBack }: Props) {
  const isAr = lang === 'ar';
  const {
    reciters,
    selectedReciter,
    surahNum,
    isPlaying,
    isLoading,
    isCached,
    duration,
    currentTime,
    errorMsg,
    selectReciter,
    playSurah,
    togglePlayPause,
    nextSurah,
    prevSurah,
    seekTo,
    saveCurrentOffline,
  } = useQuranAudio();

  const [reciterSearch, setReciterSearch] = useState<string>('');
  const [surahSearch, setSurahSearch] = useState<string>('');
  const [reciterDropdownOpen, setReciterDropdownOpen] = useState<boolean>(false);
  const [surahDropdownOpen, setSurahDropdownOpen] = useState<boolean>(false);
  const [offlineStatus, setOfflineStatus] = useState<string>('');

  const reciterMenuRef = useRef<HTMLDivElement | null>(null);
  const surahMenuRef = useRef<HTMLDivElement | null>(null);

  const currentSurah = ALL_114_SURAHS.find((s) => s.number === surahNum) || ALL_114_SURAHS[0];

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (reciterMenuRef.current && !reciterMenuRef.current.contains(e.target as Node)) {
        setReciterDropdownOpen(false);
      }
      if (surahMenuRef.current && !surahMenuRef.current.contains(e.target as Node)) {
        setSurahDropdownOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReciterDropdownOpen(false);
        setSurahDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const handleSaveOffline = async () => {
    setOfflineStatus(
      isAr ? 'جاري حفظ السورة للاستماع بدون إنترنت...' : 'Saving Surah for offline playback...'
    );
    const ok = await saveCurrentOffline();
    if (ok) {
      setOfflineStatus(
        isAr ? 'تم الحفظ بنجاح للاستماع بدون إنترنت.' : 'Saved offline successfully.'
      );
    } else {
      setOfflineStatus(
        isAr ? 'تعذر التحميل، تأكد من الاتصال بالإنترنت.' : 'Download failed. Check connection.'
      );
    }
  };

  const normalizeAr = (text: string) =>
    text
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .trim()
      .toLowerCase();

  const normalizedReciterQuery = normalizeAr(reciterSearch);
  const filteredReciters = reciters.filter(
    (r) =>
      r.nameEn.toLowerCase().includes(reciterSearch.trim().toLowerCase()) ||
      normalizeAr(r.nameAr).includes(normalizedReciterQuery)
  );

  const normalizedSurahQuery = normalizeAr(surahSearch);
  const filteredSurahs = ALL_114_SURAHS.filter(
    (s) =>
      s.englishName.toLowerCase().includes(surahSearch.trim().toLowerCase()) ||
      normalizeAr(s.name).includes(normalizedSurahQuery) ||
      String(s.number) === surahSearch.trim()
  );

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع لبوابة القرآن' : 'Back to Quran'}
      title={isAr ? 'استماع القرآن الكريم' : 'Listen to Holy Quran'}
      subtitle={
        isAr
          ? `اختر القارئ والسورة من القوائم المنسدلة (${reciters.length} قارئاً · ١١٤ سورة) مع استمرار الصوت أثناء التصفح`
          : `Pick any of ${reciters.length} reciters and 114 Surahs from clean searchable dropdowns — playback continues as you browse`
      }
      patternId="hear-quran-zakharef"
      className="animate-fadeIn"
    >
      {/* Closed-by-Default Searchable Dropdown Pickers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Reciter Searchable Dropdown */}
        <div ref={reciterMenuRef} className="relative space-y-1.5">
          <label className="block text-xs font-bold text-[var(--noor-gold)]">
            {isAr ? `القارئ (${reciters.length})` : `Reciter (${reciters.length})`}
          </label>
          <button
            type="button"
            onClick={() => {
              setReciterDropdownOpen((prev) => !prev);
              setSurahDropdownOpen(false);
            }}
            aria-expanded={reciterDropdownOpen}
            className="btn-noor-secondary w-full min-h-[52px] px-4 py-2.5 rounded-2xl text-start flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[var(--noor-accent)] text-[var(--noor-accent-contrast)] flex items-center justify-center shrink-0">
                <Volume2 className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="font-bold text-sm truncate text-[var(--noor-text)]">
                  {isAr ? selectedReciter.nameAr : selectedReciter.nameEn}
                </div>
                <div className="text-[11px] text-[var(--noor-text-muted)] truncate">
                  {isAr ? selectedReciter.nameEn : selectedReciter.nameAr} · {selectedReciter.rewaya || 'Hafs'}
                </div>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[var(--noor-gold)] shrink-0 transition-transform ${
                reciterDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {reciterDropdownOpen && (
            <div className="absolute z-30 mt-1.5 inset-x-0 rounded-2xl bg-[var(--noor-surface)] border-2 border-[var(--noor-gold-border)] shadow-2xl p-3 space-y-2.5 animate-fadeIn">
              <div className="relative">
                <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-[var(--noor-text-muted)]" />
                <input
                  type="search"
                  autoFocus
                  value={reciterSearch}
                  onChange={(e) => setReciterSearch(e.target.value)}
                  placeholder={isAr ? 'ابحث باسم القارئ...' : 'Search reciter name...'}
                  className="noor-input w-full ps-9 pe-3 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div className="max-h-64 overflow-y-auto space-y-1 pe-1">
                {filteredReciters.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[var(--noor-text-muted)]">
                    {isAr ? 'لا توجد نتائج مطابقة.' : 'No matching reciter found.'}
                  </div>
                ) : (
                  filteredReciters.map((rec) => {
                    const active = selectedReciter.id === rec.id;
                    return (
                      <button
                        key={rec.id}
                        type="button"
                        onClick={() => {
                          selectReciter(rec.id);
                          setReciterDropdownOpen(false);
                          setReciterSearch('');
                        }}
                        className={`w-full flex items-center justify-between p-3 rounded-xl text-start transition-all ${
                          active ? 'btn-noor-primary font-bold' : 'hover:bg-[var(--noor-surface-muted)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-sm truncate">
                            {isAr ? rec.nameAr : rec.nameEn}
                          </div>
                          <div className="text-[11px] opacity-75 truncate">
                            {isAr ? rec.nameEn : rec.nameAr} · {rec.rewaya || 'Hafs'}
                          </div>
                        </div>
                        <Volume2 className="w-4 h-4 opacity-75 shrink-0" />
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Surah Searchable Dropdown */}
        <div ref={surahMenuRef} className="relative space-y-1.5">
          <label className="block text-xs font-bold text-[var(--noor-gold)]">
            {isAr ? 'السورة (١ - ١١٤)' : 'Surah (1 - 114)'}
          </label>
          <button
            type="button"
            onClick={() => {
              setSurahDropdownOpen((prev) => !prev);
              setReciterDropdownOpen(false);
            }}
            aria-expanded={surahDropdownOpen}
            className="btn-noor-secondary w-full min-h-[52px] px-4 py-2.5 rounded-2xl text-start flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[var(--noor-accent)] text-[var(--noor-accent-contrast)] flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="font-bold text-sm truncate text-[var(--noor-text)] tabular-nums">
                  {isAr
                    ? `${toArabicIndic(currentSurah.number)}. ${currentSurah.name}`
                    : `${currentSurah.number}. ${currentSurah.englishName} (${currentSurah.name})`}
                </div>
                <div className="text-[11px] text-[var(--noor-text-muted)] truncate tabular-nums">
                  {currentSurah.revelationType} · {currentSurah.numberOfAyahs} {isAr ? 'آية' : 'Ayahs'}
                </div>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[var(--noor-gold)] shrink-0 transition-transform ${
                surahDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {surahDropdownOpen && (
            <div className="absolute z-30 mt-1.5 inset-x-0 rounded-2xl bg-[var(--noor-surface)] border-2 border-[var(--noor-gold-border)] shadow-2xl p-3 space-y-2.5 animate-fadeIn">
              <div className="relative">
                <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-[var(--noor-text-muted)]" />
                <input
                  type="search"
                  autoFocus
                  value={surahSearch}
                  onChange={(e) => setSurahSearch(e.target.value)}
                  placeholder={isAr ? 'ابحث باسم أو رقم السورة...' : 'Search Surah name or number (1-114)...'}
                  className="noor-input w-full ps-9 pe-3 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div className="max-h-64 overflow-y-auto space-y-1 pe-1">
                {filteredSurahs.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[var(--noor-text-muted)]">
                    {isAr ? 'لا توجد سورة مطابقة.' : 'No matching Surah found.'}
                  </div>
                ) : (
                  filteredSurahs.map((s) => {
                    const active = surahNum === s.number;
                    return (
                      <button
                        key={s.number}
                        type="button"
                        onClick={() => {
                          playSurah(s.number, undefined, true);
                          setSurahDropdownOpen(false);
                          setSurahSearch('');
                        }}
                        className={`w-full p-2.5 rounded-xl text-start text-xs flex items-center justify-between gap-2 transition-all ${
                          active ? 'btn-noor-primary font-bold' : 'hover:bg-[var(--noor-surface-muted)]'
                        }`}
                      >
                        <span className="truncate tabular-nums font-semibold">
                          {s.number}. {s.englishName}
                        </span>
                        <span className="font-serif text-base shrink-0">{s.name}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Illuminated Audio Player Sanctuary Card */}
      <div className="relative bg-[var(--noor-surface-muted)] border-2 border-[var(--noor-gold-border)] p-5 sm:p-7 rounded-3xl space-y-5 overflow-hidden">
        <CornerZakharefSVG position="top-left" className="w-8 h-8 opacity-65" />
        <CornerZakharefSVG position="top-right" className="w-8 h-8 opacity-65" />
        <CornerZakharefSVG position="bottom-left" className="w-8 h-8 opacity-55" />
        <CornerZakharefSVG position="bottom-right" className="w-8 h-8 opacity-55" />

        <div className="relative z-10 text-center space-y-1.5 pt-1">
          <div className="text-xs font-bold text-[var(--noor-gold)] flex items-center justify-center gap-2">
            <span>{isAr ? 'التلاوة الحالية' : 'Now Playing'}</span>
            {isCached && (
              <span className="inline-flex items-center gap-1 text-[var(--noor-accent)]">
                · <CheckCircle2 className="w-3.5 h-3.5" /> {isAr ? 'محفوظة بدون إنترنت' : 'Offline Ready'}
              </span>
            )}
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-bold text-[var(--noor-accent)]">
            {currentSurah.name}
          </div>
          <div className="font-bold text-base sm:text-lg text-[var(--noor-text)]">
            {isAr ? selectedReciter.nameAr : selectedReciter.nameEn}
          </div>
          <div className="text-xs sm:text-sm text-[var(--noor-text-muted)] tabular-nums">
            {currentSurah.number}. {currentSurah.englishName} · {currentSurah.numberOfAyahs}{' '}
            {isAr ? 'آية' : 'Ayahs'}
          </div>
        </div>

        <ZakharefDivider />

        {/* Scrubber + Controls */}
        <div className="relative z-10 space-y-4">
          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={duration > 0 ? Math.floor(duration) : 100}
              value={duration > 0 ? Math.floor(currentTime) : 0}
              onChange={(e) => seekTo(Number(e.target.value))}
              disabled={!duration}
              className="w-full accent-[var(--noor-accent)] cursor-pointer"
              aria-label="Audio Seek Scrubber"
            />
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-[var(--noor-text-muted)]">
              <span>{formatClock(currentTime)}</span>
              <span>{duration > 0 ? formatClock(duration) : '--:--'}</span>
            </div>
          </div>

          {errorMsg && (
            <div className="text-xs text-center font-semibold text-[var(--noor-gold)]">{errorMsg}</div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="grid grid-cols-3 sm:flex items-center gap-2">
              <button
                type="button"
                disabled={surahNum <= 1}
                onClick={prevSurah}
                className="btn-noor-secondary min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-40"
              >
                <SkipBack className="w-3.5 h-3.5" />
                <span>{isAr ? 'السابقة' : 'Prev'}</span>
              </button>

              <button
                type="button"
                onClick={togglePlayPause}
                className="btn-noor-primary min-h-[44px] px-4 sm:px-6 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                <span>
                  {isPlaying
                    ? isAr
                      ? 'إيقاف'
                      : 'Pause'
                    : isAr
                    ? 'استماع'
                    : 'Play'}
                </span>
              </button>

              <button
                type="button"
                disabled={surahNum >= 114}
                onClick={nextSurah}
                className="btn-noor-secondary min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-40"
              >
                <span>{isAr ? 'التالية' : 'Next'}</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleSaveOffline}
              className="btn-noor-secondary min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isAr ? 'حفظ بدون نت' : 'Save Offline'}</span>
            </button>
          </div>

          {offlineStatus && (
            <div className="text-xs text-center font-semibold text-[var(--noor-accent)]">
              {offlineStatus}
            </div>
          )}
        </div>
      </div>
    </IslamicPageFrame>
  );
}
