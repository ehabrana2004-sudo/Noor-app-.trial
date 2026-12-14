import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, BookOpenCheck, Search, Sparkles } from 'lucide-react';
import { ALL_114_SURAHS } from '../data/surahs114';
import { Language, QuranSurahFull } from '../types';
import {
  loadFullQuran,
  QURAN_CURATED_TOPICS,
  QuranVerseHit,
  searchQuranVerses,
} from '../utils/quranSearch';
import {
  AyahEndRosette,
  IslamicPageFrame,
  ZakharefDivider,
  toArabicIndic,
} from './IslamicOrnament';

interface Props {
  lang: Language;
  onOpenVerse: (surahNumber: number, ayahNumber: number) => void;
  onBack: () => void;
}

const QUICK_SEARCH_EXAMPLES = [
  { ar: 'ألا بذكر الله', en: 'remembrance of Allah' },
  { ar: 'فإن مع العسر يسرا', en: 'with hardship comes ease' },
  { ar: 'الحي القيوم', en: 'Ever-Living' },
  { ar: 'ادعوني أستجب لكم', en: 'Call upon Me' },
];

export default function QuranSearchView({ lang, onOpenVerse, onBack }: Props) {
  const isAr = lang === 'ar';
  const [quranData, setQuranData] = useState<QuranSurahFull[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [query, setQuery] = useState<string>('');
  const [activeTopicId, setActiveTopicId] = useState<string>(QURAN_CURATED_TOPICS[0].id);
  const [expandedTafsirKey, setExpandedTafsirKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadFullQuran()
      .then((data) => {
        if (active) setQuranData(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const searchHits: QuranVerseHit[] = useMemo(() => {
    if (!quranData || query.trim().length < 2) return [];
    return searchQuranVerses(quranData, query, 40);
  }, [quranData, query]);

  const activeTopic =
    QURAN_CURATED_TOPICS.find((t) => t.id === activeTopicId) || QURAN_CURATED_TOPICS[0];

  const topicVerses: QuranVerseHit[] = useMemo(() => {
    if (!quranData) return [];
    return activeTopic.verses
      .map((ref) => {
        const s = quranData.find((item) => item.number === ref.surah);
        const a = s?.ayahs.find((v) => v.n === ref.ayah);
        const meta = ALL_114_SURAHS.find((m) => m.number === ref.surah);
        if (!a) return null;
        return {
          surahNumber: ref.surah,
          surahNameAr: meta?.name || `سورة ${ref.surah}`,
          surahNameEn: meta?.englishName || `Surah ${ref.surah}`,
          ayahNumber: a.n,
          ar: a.ar,
          en: a.en,
          tf: a.tf,
          score: 100,
        };
      })
      .filter((v): v is QuranVerseHit => v !== null);
  }, [quranData, activeTopic]);

  const isSearching = query.trim().length >= 2;
  const displayedVerses = isSearching ? searchHits : topicVerses;

  return (
    <IslamicPageFrame
      onBack={onBack}
      backLabel={isAr ? 'رجوع لبوابة القرآن' : 'Back to Quran Hub'}
      title={isAr ? 'البحث الشامل في آيات القرآن' : 'Full-Text Quran Verse Search'}
      subtitle={
        isAr
          ? 'ابحث عن أي كلمة أو جزء من آية بدون تشكيل في ٦٢٣٦ آية، أو تصفح الآيات حسب الموضوع'
          : 'Search across all 6,236 verses in Arabic (no diacritics needed) or English, or browse by theme'
      }
      patternId="quran-search-zakharef"
      className="animate-fadeIn"
    >
      {/* Search Bar & Quick Examples */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--noor-gold)] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isAr
                ? 'اكتب كلمة أو جزءاً من آية (مثال: ألا بذكر الله، الحي القيوم، الصبر)...'
                : 'Type any Arabic phrase (without tashkeel) or English words...'
            }
            dir="auto"
            className="noor-input w-full min-h-[48px] ps-11 pe-4 py-3 rounded-2xl text-sm sm:text-base font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-[var(--noor-text-muted)] me-1">
            {isAr ? 'أمثلة سريعة:' : 'Try:'}
          </span>
          {QUICK_SEARCH_EXAMPLES.map((ex) => {
            const label = isAr ? ex.ar : ex.en;
            return (
              <button
                key={ex.ar}
                type="button"
                onClick={() => setQuery(label)}
                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/45 text-[11px] font-semibold text-[var(--noor-text)] hover:border-[var(--noor-gold)] transition-colors"
              >
                {label}
              </button>
            );
          })}
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold text-[var(--noor-gold)] hover:underline"
            >
              {isAr ? 'مسح البحث' : 'Clear'}
            </button>
          )}
        </div>
      </div>

      {/* Topic Explorer (Shown when not actively typing a query) */}
      {!isSearching && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--noor-gold)]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAr ? 'أو تصفح آيات مختارة حسب الموضوع:' : 'Or explore verses by Quranic theme:'}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {QURAN_CURATED_TOPICS.map((topic) => {
              const active = topic.id === activeTopicId;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setActiveTopicId(topic.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-center ${
                    active ? 'btn-noor-primary' : 'btn-noor-secondary'
                  }`}
                >
                  {isAr ? topic.titleAr : topic.titleEn}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[var(--noor-text-muted)]">
            {isAr ? activeTopic.descAr : activeTopic.descEn}
          </p>
        </div>
      )}

      <ZakharefDivider />

      {/* Results Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="font-bold text-[var(--noor-accent)]">
          {loading
            ? isAr
              ? 'جاري تجهيز فهرس المصحف الشريف...'
              : 'Indexing the Holy Quran...'
            : isSearching
            ? isAr
              ? `نتائج البحث: ${toArabicIndic(displayedVerses.length)} آية مطابقة`
              : `Search results: ${displayedVerses.length} matching verses`
            : isAr
            ? `${activeTopic.titleAr} (${toArabicIndic(displayedVerses.length)} آيات)`
            : `${activeTopic.titleEn} (${displayedVerses.length} verses)`}
        </div>
      </div>

      {/* Verse Results List */}
      {!loading && displayedVerses.length === 0 ? (
        <div className="py-12 text-center space-y-2 rounded-2xl bg-[var(--noor-surface-muted)]/60 border border-[var(--noor-gold-border)]/40">
          <BookOpen className="w-8 h-8 text-[var(--noor-gold)] mx-auto opacity-80" />
          <p className="text-sm font-semibold text-[var(--noor-text)]">
            {isAr ? 'لم يتم العثور على آيات مطابقة لهذا النص' : 'No matching verses found for that query'}
          </p>
          <p className="text-xs text-[var(--noor-text-muted)]">
            {isAr ? 'جرّب كلمات أقصر أو ابحث بالعربية بدون تشكيل.' : 'Try shorter keywords or Arabic without diacritics.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[color:var(--noor-gold-border)]/30">
          {displayedVerses.map((v) => {
            const key = `${v.surahNumber}:${v.ayahNumber}`;
            const tafsirOpen = expandedTafsirKey === key;
            return (
              <article key={key} className="py-4 sm:py-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[var(--noor-gold)] tabular-nums">
                    {isAr
                      ? `${v.surahNameAr} · آية ${toArabicIndic(v.ayahNumber)}`
                      : `${v.surahNameEn} (${v.surahNameAr}) · Ayah ${v.ayahNumber}`}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {v.tf && (
                      <button
                        type="button"
                        onClick={() => setExpandedTafsirKey(tafsirOpen ? null : key)}
                        className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                          tafsirOpen ? 'bg-amber-400 text-emerald-950' : 'btn-noor-secondary'
                        }`}
                      >
                        <BookOpenCheck className="w-3.5 h-3.5" />
                        <span>{isAr ? 'التفسير' : 'Tafsir'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenVerse(v.surahNumber, v.ayahNumber)}
                      className="btn-noor-primary min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5"
                    >
                      <span>{isAr ? 'فتح في المصحف' : 'Open in Quran'}</span>
                      <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                <p
                  dir="rtl"
                  className="text-right font-serif text-xl sm:text-2xl leading-[2.2] text-[var(--noor-text)]"
                >
                  {v.ar}
                  <AyahEndRosette number={v.ayahNumber} />
                </p>

                {v.en && (
                  <p dir="ltr" className="text-xs sm:text-sm text-[var(--noor-text-muted)] leading-relaxed">
                    {v.en}
                  </p>
                )}

                {tafsirOpen && v.tf && (
                  <div
                    dir="rtl"
                    className="p-3.5 rounded-2xl bg-[var(--noor-surface-muted)] border border-[var(--noor-gold-border)]/55 text-sm font-serif leading-loose text-[var(--noor-text)]"
                  >
                    <span className="font-sans text-[11px] font-bold text-[var(--noor-gold)] block mb-1">
                      {isAr ? 'التفسير الميسر:' : 'Al-Tafsir Al-Muyassar:'}
                    </span>
                    {v.tf}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </IslamicPageFrame>
  );
}
