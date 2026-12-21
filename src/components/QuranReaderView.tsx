import React, { useState, useEffect, useRef } from 'react';
import {
  Bookmark,
  BookOpenCheck,
  Maximize2,
  Minimize2,
  ScrollText,
  X,
  ChevronDown,
  Search,
} from 'lucide-react';
import { ALL_114_SURAHS } from '../data/surahs114';
import { Bookmark as BookmarkType, Language, QuranSurahFull } from '../types';
import {
  AyahEndRosette,
  CornerZakharefSVG,
  IslamicPageFrame,
  SurahUnwanCartouche,
  ZakharefDivider,
  toArabicIndic,
} from './IslamicOrnament';

interface Props {
  lang: Language;
  selectedSurah: number;
  setSelectedSurah: (num: number) => void;
  bookmarks: BookmarkType[];
  toggleBookmark: (surah: number, ayah: number, text: string) => void;
  onBack: () => void;
  focusMode: boolean;
  setFocusMode: (val: boolean) => void;
  targetAyah?: number | null;
}

let quranCache: QuranSurahFull[] | null = null;

const QURAN_PREFS_KEY = 'noor_quran_reader_prefs_v1';
type LineSpacingMode = 'compact' | 'balanced' | 'airy';
type ReadingSurfaceMode = 'auto' | 'parchment' | 'midnight';

export default function QuranReaderView({
  lang,
  selectedSurah,
  setSelectedSurah,
  bookmarks,
  toggleBookmark,
  onBack,
  focusMode,
  setFocusMode,
  targetAyah,
}: Props) {
  const isAr = lang === 'ar';
  const [surahData, setSurahData] = useState<QuranSurahFull | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [surahDropdownOpen, setSurahDropdownOpen] = useState<boolean>(false);

  const initialPrefs = (() => {
    try {
      const raw = localStorage.getItem(QURAN_PREFS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  })();

  const [arabicFontSize, setArabicFontSize] = useState<number>(
    typeof initialPrefs.arabicFontSize === 'number' ? initialPrefs.arabicFontSize : 1.85
  );
  const [lineSpacing, setLineSpacing] = useState<LineSpacingMode>(
    initialPrefs.lineSpacing === 'compact' || initialPrefs.lineSpacing === 'airy'
      ? initialPrefs.lineSpacing
      : 'balanced'
  );
  const [readingSurface, setReadingSurface] = useState<ReadingSurfaceMode>(
    initialPrefs.readingSurface === 'parchment' || initialPrefs.readingSurface === 'midnight'
      ? initialPrefs.readingSurface
      : 'auto'
  );
  const [showTranslation, setShowTranslation] = useState<boolean>(true);
  const [mushafPaperMode, setMushafPaperMode] = useState<boolean>(false);
  const [drawerTafsirAyah, setDrawerTafsirAyah] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        QURAN_PREFS_KEY,
        JSON.stringify({ arabicFontSize, lineSpacing, readingSurface })
      );
    } catch {}
  }, [arabicFontSize, lineSpacing, readingSurface]);

  const arabicLeadingClass =
    lineSpacing === 'compact'
      ? 'leading-[1.95]'
      : lineSpacing === 'airy'
      ? 'leading-[2.75]'
      : 'leading-[2.3]';

  const surfaceToneClass =
    readingSurface === 'parchment'
      ? 'bg-[#fcf5e3] text-[#1f1a12] border-[#c8a45c]/55'
      : readingSurface === 'midnight'
      ? 'bg-[#04120c] text-[#f5efe0] border-amber-400/35'
      : mushafPaperMode
      ? 'bg-[#fcf6e8] dark:bg-[#081b12] text-stone-900 dark:text-amber-50/95 border-[var(--noor-gold-border)]'
      : 'bg-transparent text-stone-900 dark:text-stone-100';

  const meta = ALL_114_SURAHS.find((s) => s.number === selectedSurah) || ALL_114_SURAHS[0];

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSurahDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setDrawerTafsirAyah(null);
      try {
        if (!quranCache) {
          const res = await fetch('/data/quran-full.json');
          if (res.ok) {
            quranCache = await res.json();
          }
        }
        if (active && quranCache) {
          const found = quranCache.find((s) => s.number === selectedSurah) || null;
          setSurahData(found);
          setLoading(false);
          return;
        }
      } catch {}
      try {
        const [r1, r2, r3] = await Promise.all([
          fetch(`https://api.alquran.cloud/v1/surah/${selectedSurah}/quran-uthmani`).then((r) => r.json()),
          fetch(`https://api.alquran.cloud/v1/surah/${selectedSurah}/en.sahih`).then((r) => r.json()),
          fetch(`https://api.alquran.cloud/v1/surah/${selectedSurah}/ar.muyassar`).then((r) => r.json()),
        ]);
        if (active && r1.code === 200) {
          setSurahData({
            number: selectedSurah,
            ayahs: r1.data.ayahs.map((a: { numberInSurah: number; text: string }, i: number) => ({
              n: a.numberInSurah,
              ar: a.text,
              en: r2.data?.ayahs?.[i]?.text || '',
              tf: r3.data?.ayahs?.[i]?.text || '',
            })),
          });
        }
      } catch {
        if (active) setSurahData(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [selectedSurah]);

  useEffect(() => {
    if (!targetAyah || !surahData) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(`ayah-node-${selectedSurah}-${targetAyah}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [targetAyah, surahData, selectedSurah, mushafPaperMode]);

  const filteredSurahs = ALL_114_SURAHS.filter(
    (s) =>
      s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.name.includes(searchQuery) ||
      String(s.number) === searchQuery.trim()
  );

  const activeTafsirObj =
    drawerTafsirAyah !== null && surahData
      ? surahData.ayahs.find((a) => a.n === drawerTafsirAyah) || null
      : null;

  return (
    <IslamicPageFrame
      onBack={focusMode ? undefined : onBack}
      backLabel={isAr ? 'رجوع لبوابة القرآن' : 'Back to Quran'}
      title={
        focusMode
          ? `${meta.number}. ${isAr ? meta.name : meta.englishName}`
          : isAr
          ? 'القرآن الكريم والتفسير'
          : 'Holy Quran & Tafsir'
      }
      subtitle={
        isAr
          ? `${meta.name} · ${toArabicIndic(meta.numberOfAyahs)} آية · قراءة وتدبر وتفسير ميسر`
          : `${meta.englishName} · ${meta.numberOfAyahs} Ayahs · Pure Reading & Al-Tafsir Al-Muyassar`
      }
      patternId="quran-zakharef-frame"
      className={`${focusMode ? 'max-w-4xl mx-auto' : ''} animate-fadeIn`}
      rightSlot={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMushafPaperMode(!mushafPaperMode)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
              mushafPaperMode ? 'btn-noor-primary' : 'btn-noor-secondary'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5" />
            <span>{isAr ? 'صفحة المصحف' : 'Mushaf Page'}</span>
          </button>

          <button
            type="button"
            onClick={() => setFocusMode(!focusMode)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
              focusMode ? 'btn-noor-primary' : 'btn-noor-secondary'
            }`}
          >
            {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>
              {focusMode ? (isAr ? 'إنهاء التركيز' : 'Exit Focus') : isAr ? 'وضع التركيز' : 'Focus Mushaf'}
            </span>
          </button>
        </div>
      }
    >
      <div className={`grid grid-cols-1 ${focusMode ? '' : 'lg:grid-cols-4'} gap-5 lg:gap-6`}>
        {/* Mobile & Focus Compact Closed-by-Default Searchable Surah Dropdown */}
        {!focusMode && (
          <div ref={dropdownRef} className="lg:hidden relative">
            <button
              type="button"
              onClick={() => setSurahDropdownOpen((v) => !v)}
              className="btn-noor-secondary w-full min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between gap-2"
            >
              <span className="truncate">
                {meta.number}. {isAr ? meta.name : `${meta.englishName} (${meta.name})`}
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform ${surahDropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {surahDropdownOpen && (
              <div className="absolute z-30 mt-2 inset-x-0 rounded-2xl bg-[var(--noor-surface)] border-2 border-[var(--noor-gold-border)] shadow-2xl p-2.5 space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-[var(--noor-text-muted)]" />
                  <input
                    type="search"
                    autoFocus
                    placeholder={isAr ? 'ابحث باسم أو رقم السورة...' : 'Search Surah (1-114)...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="noor-input w-full ps-9 pe-3 py-2 rounded-xl text-xs"
                  />
                </div>
                <div className="max-h-60 overflow-y-auto space-y-1">
                  {filteredSurahs.map((s) => (
                    <button
                      key={s.number}
                      type="button"
                      onClick={() => {
                        setSelectedSurah(s.number);
                        setSurahDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl text-xs flex items-center justify-between gap-2 text-start ${
                        selectedSurah === s.number
                          ? 'btn-noor-primary font-bold'
                          : 'hover:bg-[var(--noor-surface-muted)] text-[var(--noor-text)]'
                      }`}
                    >
                      <span className="truncate tabular-nums">
                        {s.number}. {isAr ? s.name : s.englishName}
                      </span>
                      <span className="font-serif text-base shrink-0">{s.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Desktop All 114 Surahs Sidebar */}
        {!focusMode && (
          <div className="hidden lg:block lg:col-span-1 border-e border-[var(--noor-gold-border)] pe-4 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-3 text-[var(--noor-text-muted)]" />
              <input
                type="search"
                placeholder={isAr ? 'ابحث عن سورة...' : 'Search Surah...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="noor-input w-full ps-8 pe-3 py-2 rounded-xl text-xs"
              />
            </div>
            <div className="max-h-[600px] overflow-y-auto space-y-1 pe-1">
              {filteredSurahs.map((s) => (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => setSelectedSurah(s.number)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-start transition-all ${
                    selectedSurah === s.number
                      ? 'btn-noor-primary font-bold'
                      : 'hover:bg-[var(--noor-surface-muted)] text-[var(--noor-text)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-bold opacity-75 tabular-nums w-6 shrink-0">
                      {s.number}.
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold leading-tight truncate">{s.englishName}</div>
                      <div className="text-[11px] opacity-75 truncate">
                        {s.revelationType} · {s.numberOfAyahs} {isAr ? 'آية' : 'Ayahs'}
                      </div>
                    </div>
                  </div>
                  <span className="font-serif text-lg shrink-0">{s.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Pure Reader Pane */}
        <div className={`${focusMode ? 'w-full' : 'lg:col-span-3'} space-y-5`}>
          <SurahUnwanCartouche
            surahNumber={meta.number}
            arabicName={meta.name}
            englishName={meta.englishName}
            meaning={meta.englishNameTranslation}
            revelationType={meta.revelationType}
            ayahCount={meta.numberOfAyahs}
            isAr={isAr}
          />

          {/* Reading Comfort Bar (Font Size · Line Spacing · Surface Tone) */}
          <div className="rounded-2xl bg-[var(--noor-surface-muted)]/75 border border-[var(--noor-gold-border)]/45 p-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setArabicFontSize((p) => Math.max(1.35, Number((p - 0.15).toFixed(2))))}
                className="btn-noor-secondary min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-bold"
                aria-label={isAr ? 'تصغير الخط' : 'Decrease font size'}
              >
                A-
              </button>
              <span className="text-[11px] font-mono font-semibold text-[var(--noor-text-muted)] tabular-nums px-1">
                {Math.round(arabicFontSize * 16)}px
              </span>
              <button
                type="button"
                onClick={() => setArabicFontSize((p) => Math.min(2.75, Number((p + 0.15).toFixed(2))))}
                className="btn-noor-secondary min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-bold"
                aria-label={isAr ? 'تكبير الخط' : 'Increase font size'}
              >
                A+
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Line Spacing Segmented Control */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-hairline)]">
                {(
                  [
                    { id: 'compact', en: 'Tight', ar: 'متقارب' },
                    { id: 'balanced', en: 'Balanced', ar: 'متوازن' },
                    { id: 'airy', en: 'Airy', ar: 'مريح' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLineSpacing(opt.id)}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      lineSpacing === opt.id
                        ? 'btn-noor-primary'
                        : 'text-[var(--noor-text-muted)] hover:text-[var(--noor-text)]'
                    }`}
                  >
                    {isAr ? opt.ar : opt.en}
                  </button>
                ))}
              </div>

              {/* Surface Tone Segmented Control */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--noor-surface)] border border-[var(--noor-hairline)]">
                {(
                  [
                    { id: 'auto', en: 'Theme', ar: 'تلقائي' },
                    { id: 'parchment', en: 'Parchment', ar: 'ورق دافئ' },
                    { id: 'midnight', en: 'Midnight', ar: 'ليلي داكن' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setReadingSurface(opt.id)}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      readingSurface === opt.id
                        ? 'btn-noor-primary'
                        : 'text-[var(--noor-text-muted)] hover:text-[var(--noor-text)]'
                    }`}
                  >
                    {isAr ? opt.ar : opt.en}
                  </button>
                ))}
              </div>

              {!mushafPaperMode && (
                <button
                  type="button"
                  onClick={() => setShowTranslation(!showTranslation)}
                  className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold ${
                    showTranslation ? 'btn-noor-primary' : 'btn-noor-secondary'
                  }`}
                >
                  {isAr ? 'الترجمة' : 'Translation'}
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center text-[var(--noor-text-muted)]">
              {isAr ? 'جاري تحميل السورة والتفسير الميسر...' : 'Loading Surah & Full Tafsir...'}
            </div>
          ) : !surahData ? (
            <div className="py-16 text-center text-[var(--noor-text-muted)]">
              {isAr ? 'تعذر تحميل بيانات السورة.' : 'Could not load Surah data.'}
            </div>
          ) : mushafPaperMode ? (
            /* Classic Flowing Madani Manuscript Paper Mode */
            <div
              className={`relative rounded-3xl p-4 sm:p-7 md:p-11 border-2 shadow-inner space-y-6 transition-colors ${surfaceToneClass} ${
                focusMode ? '' : 'max-h-[640px] overflow-y-auto'
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-2xl border border-[var(--noor-gold-border)] opacity-60"
              />
              <CornerZakharefSVG position="top-left" className="w-8 h-8 sm:w-11 sm:h-11 opacity-85" />
              <CornerZakharefSVG position="top-right" className="w-8 h-8 sm:w-11 sm:h-11 opacity-85" />
              <CornerZakharefSVG position="bottom-left" className="w-8 h-8 sm:w-11 sm:h-11 opacity-85" />
              <CornerZakharefSVG position="bottom-right" className="w-8 h-8 sm:w-11 sm:h-11 opacity-85" />

              {selectedSurah !== 9 && selectedSurah !== 1 && (
                <div className="relative z-10 text-center space-y-3 pb-2">
                  <div className="font-serif text-2xl md:text-3xl text-current opacity-90">
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </div>
                  <ZakharefDivider />
                </div>
              )}

              <div
                dir="rtl"
                className={`relative z-10 text-justify font-serif ${arabicLeadingClass}`}
                style={{ fontSize: `${arabicFontSize}rem` }}
              >
                {surahData.ayahs.map((ayah) => {
                  const isSelected = drawerTafsirAyah === ayah.n;
                  return (
                    <span
                      key={ayah.n}
                      onClick={() => setDrawerTafsirAyah(ayah.n)}
                      className={`cursor-pointer rounded-lg px-1 transition-colors hover:bg-amber-200/35 dark:hover:bg-amber-400/15 ${
                        isSelected ? 'bg-amber-300/35 dark:bg-amber-400/20' : ''
                      }`}
                      title={isAr ? `اضغط لعرض التفسير — آية ${ayah.n}` : `Tap for Tafsir — Ayah ${ayah.n}`}
                    >
                      {ayah.ar}
                      <AyahEndRosette number={ayah.n} />{' '}
                    </span>
                  );
                })}
              </div>

              <div className="relative z-10 pt-3 text-center text-xs text-[var(--noor-text-muted)]">
                {isAr
                  ? 'اضغط على أي آية لعرض التفسير الميسر في لوحة جانبية.'
                  : 'Tap any verse in Manuscript Page mode to open Tafsir.'}
              </div>
            </div>
          ) : (
            /* Verse-by-Verse Study & Tafsir Mode */
            <div
              className={`divide-y divide-stone-200/70 dark:divide-emerald-800/40 rounded-2xl transition-colors ${
                readingSurface !== 'auto' ? `${surfaceToneClass} px-4 sm:px-6 border` : ''
              } ${focusMode ? '' : 'max-h-[620px] overflow-y-auto pe-1'}`}
            >
              {selectedSurah !== 9 && selectedSurah !== 1 && (
                <div className="text-center font-serif text-2xl md:text-3xl opacity-90 py-4">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </div>
              )}
              {surahData.ayahs.map((ayah) => {
                const isBookmarked = bookmarks.some(
                  (b) => b.surah === selectedSurah && b.ayah === ayah.n
                );

                return (
                  <article
                    key={ayah.n}
                    id={`ayah-node-${selectedSurah}-${ayah.n}`}
                    className={`py-5 space-y-3 transition-colors ${
                      targetAyah === ayah.n
                        ? 'bg-amber-400/12 dark:bg-amber-400/10 rounded-2xl px-3 -mx-3 ring-1 ring-[var(--noor-gold-border)]'
                        : ''
                    }`}
                  >
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <span className="text-xs font-bold opacity-75 tabular-nums">
                        {selectedSurah}:{ayah.n}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setDrawerTafsirAyah(drawerTafsirAyah === ayah.n ? null : ayah.n)
                          }
                          className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                            drawerTafsirAyah === ayah.n
                              ? 'bg-amber-400 text-emerald-950'
                              : 'bg-stone-100 dark:bg-[#143225] text-emerald-900 dark:text-emerald-200 hover:bg-stone-200/70 dark:hover:bg-[#1a3e2e]'
                          }`}
                        >
                          <BookOpenCheck className="w-3.5 h-3.5" />
                          <span>{isAr ? 'التفسير الميسر' : 'Tafsir'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(selectedSurah, ayah.n, ayah.ar)}
                          className={`min-h-[34px] min-w-[34px] p-1.5 rounded-lg transition-colors flex items-center justify-center ${
                            isBookmarked
                              ? 'bg-amber-400 text-emerald-950'
                              : 'bg-stone-100 dark:bg-[#143225] text-stone-500 dark:text-stone-300'
                          }`}
                          title="Bookmark"
                        >
                          <Bookmark className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    </div>

                    <p
                      className={`text-right font-serif ${arabicLeadingClass}`}
                      style={{ fontSize: `${arabicFontSize}rem` }}
                      dir="rtl"
                    >
                      {ayah.ar}
                      <AyahEndRosette number={ayah.n} />
                    </p>

                    {showTranslation && ayah.en && (
                      <p
                        className="text-sm opacity-80 leading-relaxed max-w-3xl"
                        dir="ltr"
                      >
                        {ayah.en}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Smooth Slide-Over Tafsir & Verse Study Sheet (Pure Reading + Bookmark) */}
      {activeTafsirObj && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm p-0 md:p-6 animate-fadeIn"
          onClick={() => setDrawerTafsirAyah(null)}
        >
          <div
            className="relative w-full max-w-xl rounded-t-3xl md:rounded-3xl noor-zakharef-frame p-5 sm:p-6 md:p-8 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <CornerZakharefSVG position="top-left" className="w-8 h-8 opacity-75" />
            <CornerZakharefSVG position="top-right" className="w-8 h-8 opacity-75" />
            <div className="relative z-10 flex items-center justify-between pb-3 border-b border-[var(--noor-gold-border)]">
              <div>
                <div className="text-xs font-bold text-[var(--noor-gold)]">
                  {isAr ? 'التفسير الميسر' : 'Al-Tafsir Al-Muyassar'}
                </div>
                <div className="font-bold text-base text-[var(--noor-text)]">
                  {meta.name} · {isAr ? `آية ${toArabicIndic(activeTafsirObj.n)}` : `Ayah ${activeTafsirObj.n}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerTafsirAyah(null)}
                className="btn-noor-secondary min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center"
                aria-label="Close Tafsir drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p
              dir="rtl"
              className="relative z-10 font-serif text-2xl leading-[2.2] text-[var(--noor-accent)] text-right"
            >
              {activeTafsirObj.ar}
              <AyahEndRosette number={activeTafsirObj.n} />
            </p>

            {activeTafsirObj.en && (
              <p className="relative z-10 text-xs text-[var(--noor-text-muted)] leading-relaxed">
                {activeTafsirObj.en}
              </p>
            )}

            <div className="relative z-10 p-4 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)] space-y-1.5" dir="rtl">
              <div className="text-xs font-bold text-[var(--noor-gold)]">
                تفسير الآية الكريمة:
              </div>
              <p className="font-serif text-lg leading-loose text-[var(--noor-text)]">
                {activeTafsirObj.tf ||
                  (isAr ? 'التفسير غير متوفر لهذه الآية.' : 'Tafsir unavailable for this verse.')}
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => toggleBookmark(selectedSurah, activeTafsirObj.n, activeTafsirObj.ar)}
                className="btn-noor-primary min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Bookmark className="w-4 h-4" />
                <span>{isAr ? 'حفظ الآية في المفضلة' : 'Bookmark Ayah'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </IslamicPageFrame>
  );
}
